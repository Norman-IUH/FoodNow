import assert from 'node:assert/strict';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { once } from 'node:events';
import { test } from 'node:test';
import axios from 'axios';
import { createApp } from './server.mjs';
import { foods } from './catalog.mjs';
import { totals } from '../shared/pricing.mjs';
import { recommend } from '../shared/recommend.mjs';

test('tính tiền VND, mã giảm giá và giỏ rỗng', () => {
  const lines = [{ price: 39000, quantity: 2 }];
  assert.deepEqual(totals(lines, 'FOODNOW10'), { subtotal: 78000, discount: 7800, delivery: 15000, total: 85200 });
  assert.equal(totals(lines, 'invalid').total, 93000);
  assert.equal(totals([]).total, 0);
});
test('gợi ý nhận biết ngân sách, món cay và giới hạn kết quả', () => {
  const items = recommend(foods, 'Tôi có 50.000 đồng, muốn ăn món cay');
  assert.equal(items.length, 5);
  assert(items[0].food.tags.includes('cay'));
  assert(items.every(({ food }) => food.price <= 50000));
  assert(recommend(foods, 'Không cay, dưới 40k').every(({ food }) => !food.tags.includes('cay') && food.price <= 40000));
  assert.equal(recommend(foods, 'Dưới 1k').length, 0);
});
test('chấm điểm theo bữa ăn, khẩu vị và danh mục tiếng Việt', () => {
  const dinner = recommend(foods, 'Bữa tối món chay dưới 45 nghìn');
  assert(dinner[0].food.tags.includes('ăn tối'));
  assert.equal(dinner[0].food.category, 'Món chay');
  assert(dinner[0].score >= 9);
  assert(!dinner[0].reason.includes('Trong ngân sách'));
  assert(dinner.every(({ food }) => food.price <= 45000));
  assert.equal(recommend(foods, 'Cho tôi một ly trà dưới 35k')[0].food.category, 'Đồ uống');
  assert(recommend(foods, 'Ăn sáng tối đa 40000').every(({ food }) => food.price <= 40000));
});

test('gợi ý giới hạn đúng loại món và không thêm món ngoài yêu cầu', () => {
  for (const [prompt, ids] of [
    ['cơm dưới 50k', ['4-3', '1-1', '1-2', '1-3']],
    ['phở dưới 50k', ['2-1', '2-2']],
    ['bánh mì dưới 30k', ['3-1', '3-2', '3-3']],
    ['món chay dưới 45k', ['4-1', '4-2', '4-3', '4-4']],
    ['trà dưới 35k', ['6-1', '6-2', '6-3']],
    ['phở dưới 10k', []],
  ]) {
    assert.deepEqual(recommend(foods, prompt).map(({ food }) => food.id).sort(), ids.sort(), prompt);
  }
  const mild = recommend(foods, 'không cay dưới 40k');
  assert(mild.length > 0 && mild.every(({ food }) => !food.tags.includes('cay') && food.price <= 40000));
});

test('đăng ký và đăng nhập áp dụng giới hạn mật khẩu theo môi trường', async t => {
  const directory = await mkdtemp(join(tmpdir(), 'foodnow-auth-'));
  t.after(() => rm(directory, { recursive: true, force: true }));
  for (const demo of [true, false]) {
    const server = createApp(join(directory, demo + '.json'), { demo }).listen(0, '127.0.0.1');
    await once(server, 'listening');
    try {
      const api = axios.create({ baseURL: 'http://127.0.0.1:' + server.address().port + '/api', validateStatus: () => true });
      const passwords = ['1', '123', 'abc123', 'x'.repeat(128), '', 'x'.repeat(129)];
      for (const [i, password] of passwords.entries()) {
        const email = `account${i}@example.com`;
        const body = { email, name: 'Khách thử', password };
        const accepted = i === 3 || (demo && i < 3);
        assert.equal((await api.post('/auth/register', body)).status, accepted ? 200 : 400);
        assert.equal((await api.post('/auth/login', { email, password })).status, accepted ? 200 : 401);
        if (accepted) assert.equal((await api.post('/auth/register', body)).status, 409);
      }
      assert.equal((await api.post('/auth/register', { email: 'invalid', name: 'Test', password: 'Password1' })).data.message, 'Email không hợp lệ.');
    } finally {
      await new Promise(resolve => server.close(resolve));
    }
  }
});

test('REST lưu đơn, tính giá trên server, kiểm tra tài khoản và lỗi API', async t => {
  const directory = await mkdtemp(join(tmpdir(), 'foodnow-'));
  const dataFile = join(directory, 'data.json');
  const server = createApp(dataFile).listen(0, '127.0.0.1');
  await once(server, 'listening');
  t.after(async () => { await new Promise(resolve => server.close(resolve)); await rm(directory, { recursive: true, force: true }); });
  const api = axios.create({ baseURL: 'http://127.0.0.1:' + server.address().port + '/api', timeout: 3000 });
  assert.equal((await api.get('/restaurants')).data.length, 6);
  const menu = (await api.get('/foods')).data;
  assert.equal(menu.length, 30);
  assert.equal(new Set(menu.map(food => food.image)).size, 30);
  assert.match((await api.head(menu[0].image)).headers['content-type'], /^image\/jpeg/);
  await assert.rejects(api.get('/orders'), { status: 401 });
  const demo = await api.post('/auth/login', { email: 'demo@foodnow.vn', password: 'FoodNow123' });
  api.defaults.headers.common.Authorization = 'Bearer ' + demo.data.token;
  const body = { requestId: 'test-request-1', items: [{ id: foods[0].id, quantity: 2, price: 1 }], address: '12 Nguyễn Văn Bảo', payment: 'COD', code: 'FOODNOW10' };
  await assert.rejects(api.post('/orders', { ...body, items: [] }), { status: 400 });
  await assert.rejects(api.post('/orders', { ...body, items: [{ id: foods[0].id, quantity: 0 }] }), { status: 400 });
  await assert.rejects(api.post('/orders', { ...body, code: 'FAKE' }), { status: 400 });
  const created = await api.post('/orders', body);
  assert.equal(created.status, 201);
  assert.equal((await api.post('/orders', body)).data.id, created.data.id);
  await assert.rejects(api.post('/orders', { ...body, address: 'Địa chỉ khác' }), { status: 409 });
  assert.equal(created.data.total, 85200);
  assert.equal((await api.patch('/orders/' + created.data.id)).data.status, 'Đang chuẩn bị');
  assert((await api.get('/orders')).data.some(item => item.id === created.data.id));
  const registered = await api.post('/auth/register', { email: 'user@example.com', name: 'Khách mới', password: 'Pass1234' });
  api.defaults.headers.common.Authorization = 'Bearer ' + registered.data.token;
  await assert.rejects(api.get('/orders/' + created.data.id), { status: 404 });
  assert.deepEqual((await api.get('/orders')).data, []);
  const restarted = createApp(dataFile).listen(0, '127.0.0.1');
  await once(restarted, 'listening');
  t.after(() => new Promise(resolve => restarted.close(resolve)));
  api.defaults.baseURL = 'http://127.0.0.1:' + restarted.address().port + '/api';
  assert.deepEqual((await api.get('/orders')).data, []);
  api.defaults.headers.common.Authorization = 'Bearer ' + demo.data.token;
  const persisted = (await api.get('/orders/' + created.data.id)).data;
  assert.equal(persisted.total, 85200);
  assert.equal(persisted.status, 'Đang chuẩn bị');
  await api.post('/auth/logout');
  await assert.rejects(api.get('/orders'), { status: 401 });
});

test('API giới hạn đăng nhập và chỉ cấp CORS cho origin web đã cấu hình', async t => {
  const before = process.env.FOODNOW_WEB_ORIGINS;
  process.env.FOODNOW_WEB_ORIGINS = 'https://foodnow.example.com';
  const app = createApp();
  if (before === undefined) delete process.env.FOODNOW_WEB_ORIGINS;
  else process.env.FOODNOW_WEB_ORIGINS = before;

  const server = app.listen(0, '127.0.0.1');
  await once(server, 'listening');
  t.after(() => new Promise(resolve => server.close(resolve)));
  const api = axios.create({
    baseURL: 'http://127.0.0.1:' + server.address().port + '/api',
    validateStatus: () => true,
    timeout: 3000,
  });
  const allowed = await api.get('/foods', { headers: { Origin: 'https://foodnow.example.com' } });
  assert.equal(allowed.headers['access-control-allow-origin'], 'https://foodnow.example.com');
  const other = await api.get('/foods', { headers: { Origin: 'https://other.example.com' } });
  assert.equal(other.headers['access-control-allow-origin'], undefined);
  for (let i = 0; i < 30; i++) {
    assert.equal((await api.post('/auth/login', {})).status, 401);
  }
  const blocked = await api.post('/auth/login', {});
  assert.equal(blocked.status, 429);
  assert(Number(blocked.headers['retry-after']) > 0);
  assert.equal((await api.get('/foods')).status, 200);
});
