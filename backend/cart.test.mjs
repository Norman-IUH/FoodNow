import assert from 'node:assert/strict';
import { test } from 'node:test';
import { client, actions } from '../src/store/client.ts';
import { foods } from './catalog.mjs';

test('Redux thêm, gộp, cập nhật số lượng và xóa món', () => {
  const line = { ...foods[0], quantity: 1, note: '' };
  let state = client.reducer(undefined, actions.add(line));
  state = client.reducer(state, actions.add(line));
  assert.equal(state.cart[0].quantity, 2);
  state = client.reducer(state, actions.add({ ...line, note: 'Không hành' }));
  assert.equal(state.cart.length, 2);
  state = client.reducer(state, actions.quantity({ index: 0, value: 99 }));
  state = client.reducer(state, actions.add(line));
  assert.equal(state.cart[0].quantity, 99);
  state = client.reducer(state, actions.quantity({ index: 0, value: 0 }));
  assert.equal(state.cart.length, 1);
  assert.equal(client.reducer(state, actions.clear()).cart.length, 0);
});

test('Đổi tài khoản và phiên hết hạn giữ đúng giỏ hàng', () => {
  const login = id => actions.session({ token: 'demo-' + id, user: { id, name: id, email: id + '@example.com' } });
  let state = client.reducer(undefined, login('A'));
  state = client.reducer(state, actions.add({ ...foods[0], quantity: 1, note: '' }));
  state = client.reducer(state, actions.session(null));
  assert.equal(state.cart.length, 1);
  state = client.reducer(state, login('A'));
  assert.equal(state.cart.length, 1);
  state = client.reducer(state, login('B'));
  assert.equal(state.cart.length, 0);
  state = client.reducer(state, actions.add({ ...foods[0], quantity: 1, note: '' }));
  assert.equal(client.reducer(state, actions.logout()).cart.length, 0);
});
test('Hydrate không hiển thị giỏ của tài khoản khi mất session', () => {
  const cart = [{ ...foods[0], quantity: 1, note: '' }];
  const stale = client.reducer(undefined, actions.restore({ cart, favorites: ['1-1'], ownerId: 'A', session: null }));
  assert.equal(stale.cart.length, 0);
  assert.equal(stale.favorites.length, 0);
  const guest = client.reducer(undefined, actions.restore({ cart, ownerId: null, session: null }));
  assert.equal(guest.cart.length, 1);
});
test('Checkout được khôi phục và chỉ trừ món một lần', () => {
  const session = { token: 'demo', user: { id: 'A', name: 'A', email: 'a@example.com' } };
  const key = JSON.stringify(['https://example.com/api', 'A']);
  const line = { ...foods[0], quantity: 1, note: 'Ít hành' };
  const attempt = { requestId: 'test-checkout', items: [line], address: 'Demo', note: '', code: '', payment: 'COD' };
  let state = client.reducer(undefined, actions.session(session));
  state = client.reducer(state, actions.add(line));
  state = client.reducer(state, actions.beginCheckout({ key, attempt }));
  state = client.reducer(state, actions.beginCheckout({ key, attempt: { ...attempt, address: 'Khác' } }));
  const { cart, ownerId, pendingOrders } = JSON.parse(JSON.stringify(state));
  state = client.reducer(undefined, actions.restore({ cart, ownerId, pendingOrders, session }));
  assert.deepEqual(state.pendingOrders[key], attempt);
  state = client.reducer(state, actions.add(line));
  const finished = actions.finishCheckout({ key, requestId: attempt.requestId, userId: 'A', placed: true });
  state = client.reducer(state, finished);
  assert.equal(state.pendingOrders[key], undefined);
  assert.equal(state.cart[0].quantity, 1);
  assert.equal(client.reducer(state, finished).cart[0].quantity, 1);
});
