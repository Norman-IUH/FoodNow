import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { CheckoutAttempt, Line, Session, User } from '../types';
const initialState = {
  cart: [] as Line[], favorites: [] as string[], addresses: {} as Record<string, string[]>,
  pendingOrders: {} as Record<string, CheckoutAttempt>,
  session: null as Session | null, ownerId: null as string | null, ready: false,
};
type ClientData = Pick<typeof initialState, 'cart' | 'favorites' | 'addresses' | 'session' | 'ownerId' | 'pendingOrders'>;
export const client = createSlice({
  name: 'client', initialState,
  reducers: {
    restore(state, { payload }: PayloadAction<Partial<ClientData>>) {
      Object.assign(state, payload, { ready: true });
      if (state.ownerId && state.ownerId !== state.session?.user.id) {
        state.cart = []; state.favorites = []; state.ownerId = null;
      }
    },
    add(state, { payload }: PayloadAction<Line>) {
      const item = state.cart.find(line => line.id === payload.id && line.note === payload.note);
      if (item) item.quantity = Math.min(99, item.quantity + payload.quantity);
      else state.cart.push(payload);
    },
    quantity(state, { payload }: PayloadAction<{ index: number; value: number }>) {
      if (payload.value <= 0) state.cart.splice(payload.index, 1);
      else state.cart[payload.index].quantity = Math.min(99, payload.value);
    },
    clear(state) { state.cart = []; },
    beginCheckout(state, { payload }: PayloadAction<{ key: string; attempt: CheckoutAttempt }>) {
      state.pendingOrders[payload.key] ??= payload.attempt;
    },
    finishCheckout(state, { payload }: PayloadAction<{ key: string; requestId: string; userId: string; placed: boolean }>) {
      const attempt = state.pendingOrders[payload.key];
      if (!attempt || attempt.requestId !== payload.requestId) return;
      delete state.pendingOrders[payload.key];
      if (!payload.placed || state.ownerId !== payload.userId) return;
      for (const line of attempt.items) {
        const index = state.cart.findIndex(item => item.id === line.id && item.note === line.note);
        if (index < 0) continue;
        state.cart[index].quantity -= line.quantity;
        if (state.cart[index].quantity <= 0) state.cart.splice(index, 1);
      }
    },
    favorite(state, { payload }: PayloadAction<string>) {
      state.favorites = state.favorites.includes(payload) ? state.favorites.filter(id => id !== payload) : [...state.favorites, payload];
    },
    session(state, { payload }: PayloadAction<Session | null>) {
      if (payload && state.ownerId && state.ownerId !== payload.user.id) { state.cart = []; state.favorites = []; }
      if (payload) state.ownerId = payload.user.id;
      state.session = payload;
    },
    logout(state) { state.session = null; state.ownerId = null; state.cart = []; state.favorites = []; },
    user(state, { payload }: PayloadAction<User>) { if (state.session) state.session.user = payload; },
    addresses(state, { payload }: PayloadAction<string[]>) {
      if (state.session) state.addresses[state.session.user.id] = payload;
    },
  },
});
export const actions = client.actions;
