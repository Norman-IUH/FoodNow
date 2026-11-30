import { fileURLToPath } from 'node:url';
import express from 'express';
import cors from 'cors';
import { randomUUID, scryptSync, timingSafeEqual } from 'node:crypto';
import { readFileSync, writeFileSync, renameSync } from 'node:fs';
import { foods, restaurants } from './catalog.mjs';
import { totals, promotions } from '../shared/pricing.mjs';
import { isValidEmail, isValidPassword } from '../shared/auth.mjs';

const stages = ['Đã xác nhận', 'Đang chuẩn bị', 'Đang giao', 'Đã giao'];
const hash = (password, salt) => scryptSync(password, salt, 32).toString('hex');
const emailOf = value => typeof value === 'string' ? value.trim().toLowerCase() : '';
const clean = (value, max) => typeof value === 'string' ? value.trim().slice(0, max) : '';
const publicUser = ({ id, name, email }) => ({ id, name, email });
const fail = (res, status, message) => res.status(status).json({ message });

// shortcut: quotas are shared by the demo process, use an edge limiter for public traffic.
function limitPerMinute(limit) {
  let resetAt = 0;
  let count = 0;
  return (_req, res, next) => {
    const now = Date.now();
    if (now >= resetAt) {
      resetAt = now + 60_000;
      count = 0;
    }
    if (++count <= limit) return next();
    res.set('Retry-After', String(Math.ceil((resetAt - now) / 1000)));
    return fail(res, 429, 'Quá nhiều yêu cầu. Vui lòng thử lại sau.');
  };
}

export function createApp(file = new URL('./data.json', import.meta.url), { demo = false } = {}) {
  const minPassword = demo ? 1 : 8;
  let db;
  try {
    db = JSON.parse(readFileSync(file, 'utf8'));
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
    const salt = randomUUID();
    const lines = [{ ...foods[0], quantity: 1, note: '' }];
    db = {
      users: [{ id: 'demo', name: 'Khách demo', email: 'demo@foodnow.vn', salt, password: hash('FoodNow123', salt) }],
      orders: [{ id: 'FN-DEMO', userId: 'demo', lines, ...totals(lines), status: stages[3], address: '12 Nguyễn Văn Bảo, Gò Vấp', createdAt: '2026-01-01T12:00:00Z', payment: 'COD' }],
    };
  }
  function save(next) {
    const temp = file instanceof URL ? new URL(file.href + '.tmp') : file + '.tmp';
    writeFileSync(temp, JSON.stringify(next));
    renameSync(temp, file);
    db = next;
  }
  db.sessions ??= [];
  const tokenHash = token => hash(token, 'foodnow-session');
  const app = express();
  const api = express.Router();
  const webOrigins = process.env.FOODNOW_WEB_ORIGINS?.split(',').map(origin => origin.trim()).filter(Boolean);
  app.use(cors(webOrigins?.length ? { origin: webOrigins } : {}));
  app.use(['/api/auth/login', '/api/auth/register'], limitPerMinute(30));
  app.use(['/api/orders', '/api/auth/logout', '/api/profile'], limitPerMinute(180));
  app.use(express.json({ limit: '24kb' }));
  app.use('/api/images', express.static(fileURLToPath(new URL('../assets/menu/', import.meta.url)), { maxAge: '1d' }));
  app.use('/api', api);
  api.get('/restaurants', (_, res) => res.json(restaurants));
  api.get('/restaurants/:id', (req, res) => {
    const restaurant = restaurants.find(item => item.id === req.params.id);
    return restaurant ? res.json(restaurant) : fail(res, 404, 'Không tìm thấy nhà hàng.');
  });
  api.get('/foods', (req, res) => res.json(foods.filter(food => !req.query.category || food.category === req.query.category)));
  api.get('/foods/:id', (req, res) => {
    const food = foods.find(item => item.id === req.params.id);
    return food ? res.json(food) : fail(res, 404, 'Không tìm thấy món.');
  });
  api.get('/promotions', (_, res) => res.json(promotions));
  function signIn(res, user) {
    const token = randomUUID();
    const sessions = db.sessions.filter(item => item.expiresAt > Date.now());
    sessions.push({ tokenHash: tokenHash(token), userId: user.id, expiresAt: Date.now() + 7 * 86400000 });
    save({ ...db, sessions });
    return res.json({ token, user: publicUser(user) });
  }
  api.post('/auth/register', (req, res) => {
    const { email, name, password } = req.body ?? {};
    const normalized = emailOf(email);
    if (!isValidEmail(normalized)) {
      return fail(res, 400, 'Email không hợp lệ.');
    }
    if (!clean(name, 80)) return fail(res, 400, 'Nhập tên hiển thị.');
    if (!isValidPassword(password, minPassword)) return fail(res, 400, `Mật khẩu phải có từ ${minPassword} đến 128 ký tự.`);
    if (db.users.some(user => user.email === normalized)) return fail(res, 409, 'Email đã được đăng ký.');
    const salt = randomUUID();
    const user = { id: randomUUID(), email: normalized, name: clean(name, 80), salt, password: hash(password, salt) };
    save({ ...db, users: [...db.users, user] });
    return signIn(res, user);
  });
  api.post('/auth/login', (req, res) => {
    const { email, password } = req.body ?? {};
    const user = db.users.find(item => item.email === emailOf(email));
    if (!user || !isValidPassword(password, minPassword) ||
        !timingSafeEqual(Buffer.from(hash(password, user.salt), 'hex'), Buffer.from(user.password, 'hex'))) {
      return fail(res, 401, 'Email hoặc mật khẩu chưa đúng.');
    }
    return signIn(res, user);
  });
  // Tokens are stored hashed on the server and expire after seven days.
  api.use(['/orders', '/auth/logout', '/profile'], (req, res, next) => {
    const token = /^Bearer ([0-9a-f-]{36})$/i.exec(req.get('authorization') ?? '')?.[1];
    if (!token) return fail(res, 401, 'Phiên đăng nhập đã hết. Vui lòng đăng nhập lại.');
    const digest = tokenHash(token);
    const now = Date.now();
    const session = db.sessions.find(item => item.tokenHash === digest && item.expiresAt > now);
    const user = db.users.find(item => item.id === session?.userId);
    if (!user) return fail(res, 401, 'Phiên đăng nhập đã hết. Vui lòng đăng nhập lại.');
    req.user = user;
    req.tokenHash = digest;
    next();
  });
  api.post('/auth/logout', (req, res) => {
    save({ ...db, sessions: db.sessions.filter(item => item.tokenHash !== req.tokenHash) });
    res.sendStatus(204);
  });
  api.patch('/profile', (req, res) => {
    const name = clean(req.body?.name, 80);
    if (!name) return fail(res, 400, 'Vui lòng nhập tên.');
    const user = { ...req.user, name };
    save({ ...db, users: db.users.map(item => item.id === user.id ? user : item) });
    res.json(publicUser(user));
  });
  api.get('/orders', (req, res) => res.json(db.orders.filter(item => item.userId === req.user.id).reverse()));
  api.post('/orders', (req, res) => {
    const { items, address, payment, code, note, requestId } = req.body ?? {};
    if (typeof requestId !== 'string' || requestId.length < 8 || requestId.length > 100) return fail(res, 400, 'Thiếu mã yêu cầu đặt hàng.');
    const existing = db.orders.find(item => item.userId === req.user.id && item.requestId === requestId);
    const fingerprint = JSON.stringify({ items, address, payment, code, note });
    if (existing) {
      if (existing.fingerprint !== fingerprint) return fail(res, 409, 'Mã yêu cầu đã dùng cho nội dung đơn khác.');
      return res.json(existing);
    }
    const deliveryAddress = clean(address, 250);
    const promo = clean(code, 30).toUpperCase();
    if (!Array.isArray(items) || items.length === 0 || items.length > 30 || !deliveryAddress || !['COD', 'DEMO'].includes(payment)) {
      return fail(res, 400, 'Cần có món, địa chỉ và phương thức thanh toán.');
    }
    if (promo && !Object.hasOwn(promotions, promo)) return fail(res, 400, 'Mã giảm giá không hợp lệ.');
    const lines = [];
    for (const item of items) {
      const food = foods.find(food => food.id === item?.id);
      if (!food || !Number.isInteger(item.quantity) || item.quantity < 1 || item.quantity > 99) {
        return fail(res, 400, 'Món hoặc số lượng không hợp lệ.');
      }
      lines.push({ ...food, quantity: item.quantity, note: clean(item.note, 180) });
    }
    const order = {
      id: 'FN-' + randomUUID().slice(0, 8).toUpperCase(), userId: req.user.id, requestId, fingerprint, lines,
      ...totals(lines, promo), code: promo, address: deliveryAddress, payment,
      note: clean(note, 180), status: stages[0], createdAt: new Date().toISOString(),
    };
    save({ ...db, orders: [...db.orders, order] });
    return res.status(201).json(order);
  });
  api.route('/orders/:id')
    .get((req, res) => {
      const order = db.orders.find(item => item.id === req.params.id && item.userId === req.user.id);
      return order ? res.json(order) : fail(res, 404, 'Không tìm thấy đơn hàng.');
    })
    .patch((req, res) => {
      const order = db.orders.find(item => item.id === req.params.id && item.userId === req.user.id);
      if (!order) return fail(res, 404, 'Không tìm thấy đơn hàng.');
      const index = stages.indexOf(order.status);
      const updated = { ...order, status: stages[Math.min(index + 1, stages.length - 1)] };
      save({ ...db, orders: db.orders.map(item => item.id === order.id ? updated : item) });
      return res.json(updated);
    });
  api.use((_, res) => fail(res, 404, 'Không tìm thấy API.'));
  app.use((error, _req, res, _next) => fail(res, error.status ?? 500, 'Không thể xử lý yêu cầu.'));
  return app;
}
