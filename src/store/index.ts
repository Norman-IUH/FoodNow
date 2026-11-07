import AsyncStorage from '@react-native-async-storage/async-storage';
import { configureStore } from '@reduxjs/toolkit';
import { useDispatch, useSelector } from 'react-redux';
import { actions, client } from './client';
import type { CheckoutAttempt } from '../types';
import { readSession, writeSession } from './session';
export { actions } from './client';

export const store = configureStore({ reducer: { client: client.reducer } });
export const useAppDispatch = useDispatch.withTypes<typeof store.dispatch>();
export const useClient = <T,>(selector: (state: ReturnType<typeof client.reducer>) => T) => useSelector((state: ReturnType<typeof store.getState>) => selector(state.client));
const key = 'foodnow-client-v1';
let writes = Promise.resolve();
let saved = '';
let savedSession = '';
function validPendingOrders(value: unknown): Record<string, CheckoutAttempt> {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return {};
  return Object.fromEntries(Object.entries(value).filter(([, entry]) =>
    entry && typeof entry.requestId === 'string' && typeof entry.address === 'string' &&
    typeof entry.note === 'string' && typeof entry.code === 'string' &&
    ['COD', 'DEMO'].includes(entry.payment) && Array.isArray(entry.items) &&
    entry.items.length > 0 && entry.items.every((line: CheckoutAttempt['items'][number]) =>
      line && typeof line.id === 'string' && typeof line.name === 'string' &&
      typeof line.note === 'string' && Number.isFinite(line.price) &&
      Number.isInteger(line.quantity) && line.quantity >= 1 && line.quantity <= 99)
  ));
}

export async function hydrate() {
  try {
    const [stored, auth] = await Promise.all([AsyncStorage.getItem(key), readSession()]);
    const { cart, favorites, addresses, ownerId, pendingOrders } = JSON.parse(stored ?? '{}');
    const session = auth ? JSON.parse(auth) : null;
    if ((cart && (!Array.isArray(cart) || !cart.every((item: { id?: unknown; price?: unknown; quantity: number }) => item && typeof item.id === 'string' && typeof item.price === 'number' && Number.isInteger(item.quantity) && item.quantity >= 1 && item.quantity <= 99))) || (favorites && (!Array.isArray(favorites) || !favorites.every((item: unknown) => typeof item === 'string'))) ||
        (addresses && (typeof addresses !== 'object' || Array.isArray(addresses) || !Object.values(addresses).every(items => Array.isArray(items) && items.every(item => typeof item === 'string')))) || (session && (!session.token || !session.user?.id))) {
      throw new Error('Dữ liệu cục bộ không hợp lệ');
    }
    store.dispatch(actions.restore({ cart: cart ?? [], favorites: favorites ?? [], addresses: addresses ?? {}, session, ownerId: ownerId ?? null, pendingOrders: validPendingOrders(pendingOrders) }));
  } catch {
    store.dispatch(actions.restore({}));
  }
}
function persistClientData() {
  const { ready, cart, favorites, addresses, ownerId, pendingOrders, session } = store.getState().client;
  if (!ready) return;
  const value = JSON.stringify({ cart, favorites, addresses, ownerId, pendingOrders });
  const auth = JSON.stringify(session);
  if (value !== saved || auth !== savedSession) {
    saved = value; savedSession = auth;
    writes = writes.catch(() => undefined).then(async () => {
      await AsyncStorage.setItem(key, value);
      await writeSession(session ? auth : null);
    });
    void writes.catch(() => {
      if (saved === value && savedSession === auth) { saved = ''; savedSession = ''; }
    });
  }
  return writes;
}
store.subscribe(() => { void persistClientData(); });

export function flushClientData() { return persistClientData() ?? Promise.resolve(); }
