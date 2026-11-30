import { useEffect, useRef, useState } from 'react';
import { router, useLocalSearchParams } from 'expo-router';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { isAxiosError } from 'axios';
import { XStack } from 'tamagui';
import { totals } from '../../shared/pricing.mjs';
import { Action, Copy, Feedback, Field, money, Page, Panel, Title } from '../components/ui';
import { api, get } from '../services/api';
import { actions, flushClientData, store, useAppDispatch, useClient } from '../store';
import type { CheckoutAttempt, Order, Session } from '../types';
import { SignInNotice } from './account';

function Summary({ value }: { value: ReturnType<typeof totals> }) {
  return <Panel><Copy>Tiền món: {money(value.subtotal)}</Copy><Copy>Giảm giá: {money(value.discount)}</Copy>
    <Copy>Giao hàng: {money(value.delivery)}</Copy><Title>{money(value.total)}</Title></Panel>;
}
export function Cart() {
  const cart = useClient(s => s.cart);
  const ready = useClient(s => s.ready);
  const dispatch = useAppDispatch();
  const session = useClient(s => s.session);
  const pendingKey = JSON.stringify([api.defaults.baseURL, session?.user.id]);
  const pending = useClient(s => s.pendingOrders[pendingKey]);
  return <Page><Title>Giỏ hàng</Title><Feedback loading={!ready} />
    {pending && <Panel><Copy>Có đơn đang chờ đối chiếu.</Copy><Action onPress={() => router.push('/checkout')}>Đối chiếu đơn đã gửi</Action></Panel>}
    {ready && !cart.length && <Panel><Copy>Giỏ hàng đang trống.</Copy><Action onPress={() => router.push('/search')}>Tìm món</Action></Panel>}
    {cart.map((line, index) => <Panel key={JSON.stringify([line.id, line.note])}><Copy>{line.name} · {money(line.price)}</Copy>
      {!!line.note && <Copy>{line.note}</Copy>}
      <XStack gap={8} alignItems="center" flexWrap="wrap">
        <Action secondary disabled={line.quantity <= 1} onPress={() => dispatch(actions.quantity({ index, value: line.quantity - 1 }))}>Bớt</Action>
        <Copy>{line.quantity}</Copy>
        <Action secondary disabled={line.quantity >= 99} onPress={() => dispatch(actions.quantity({ index, value: line.quantity + 1 }))}>Thêm</Action>
        <Action secondary onPress={() => dispatch(actions.quantity({ index, value: 0 }))}>Xóa món</Action>
      </XStack></Panel>)}
    {!!cart.length && <><Summary value={totals(cart)} /><Action onPress={() => router.push('/checkout')}>Đến thanh toán</Action></>}
  </Page>;
}
export function Checkout() {
  const session = useClient(s => s.session);
  return <Page><Title>Giao món đến bạn</Title>{session ? <CheckoutForm session={session} /> : <SignInNotice checkout />}</Page>;
}
function CheckoutForm({ session }: { session: Session }) {
  const addresses = useClient(s => s.addresses[session.user.id]) ?? [];
  const cart = useClient(s => s.cart);
  const ready = useClient(s => s.ready);
  const [address, setAddress] = useState(addresses[0] ?? '');
  const [note, setNote] = useState('');
  const [code, setCode] = useState('');
  const [applied, setApplied] = useState('');
  const pendingKey = JSON.stringify([api.defaults.baseURL, session.user.id]);
  const pending = useClient(s => s.pendingOrders[pendingKey]);
  const mounted = useRef(true);
  useEffect(() => {
    mounted.current = true;
    return () => { mounted.current = false; };
  }, []);
  const [codeError, setCodeError] = useState('');
  const [payment, setPayment] = useState<'COD' | 'DEMO'>('COD');
  const dispatch = useAppDispatch();
  const cache = useQueryClient();
  const promos = useQuery({ queryKey: ['promotions'], queryFn: () => get<Record<string, number>>('/promotions') });
  const place = useMutation({
    mutationFn: async (attempt: CheckoutAttempt) => {
      await flushClientData();
      if (store.getState().client.session?.token !== session.token) {
        throw new Error('Phiên đăng nhập đã thay đổi. Hãy đăng nhập lại.');
      }
      try {
        return (await api.post<Order>('/orders', attempt)).data;
      } catch (error) {
        if (isAxiosError(error) && (!error.response || error.response.status >= 500) &&
            store.getState().client.session?.token === session.token) {
          // The server may have saved the order before the response was lost.
          const orders = await get<Order[]>('/orders').catch(() => undefined);
          const saved = orders?.find(order => order.requestId === attempt.requestId);
          if (saved) return saved;
        }
        throw error;
      }
    },
    onError: (error, attempt) => {
      const status = isAxiosError(error) ? error.response?.status : undefined;
      if (status === 400 || status === 422) {
        dispatch(actions.finishCheckout({ key: pendingKey, requestId: attempt.requestId, userId: session.user.id, placed: false }));
      }
    },
    onSuccess: async (order, attempt) => {
      cache.setQueryData(['order', session.user.id, order.id], order);
      void cache.invalidateQueries({ queryKey: ['orders', session.user.id] });
      dispatch(actions.finishCheckout({ key: pendingKey, requestId: attempt.requestId, userId: session.user.id, placed: true }));
      await flushClientData().catch(() => undefined);
      if (mounted.current && store.getState().client.session?.user.id === session.user.id) {
        router.replace({ pathname: '/success/[id]', params: { id: order.id } });
      }
    },
  });
  function submit() {
    const original = store.getState().client.pendingOrders[pendingKey];
    const attempt = original ?? {
      requestId: Date.now().toString(36) + Math.random().toString(36).slice(2),
      items: cart.map(line => ({ ...line })), address, note, code: applied, payment,
    };
    dispatch(actions.beginCheckout({ key: pendingKey, attempt }));
    place.mutate(attempt);
  }

  if (!ready) return <Feedback loading />;
  if (pending) {
    const original = pending;
    return <Panel>
      <Title>Đối chiếu đơn đã gửi</Title>
      <Copy>{place.isPending ? 'Đang kiểm tra đơn với máy chủ…' : 'Đơn này đang chờ xác nhận. Gửi lại cùng thông tin để tránh đặt trùng.'}</Copy>
      <Copy>{original.address}</Copy><Copy>Thanh toán: {original.payment === 'COD' ? 'Tiền mặt demo' : 'Ví mô phỏng'}</Copy>
      <Copy>Mã giảm giá: {original.code || 'Không dùng'} · Ghi chú: {original.note || 'Không có'}</Copy>
      {original.items.map((line, index) => <Copy key={index}>{line.quantity} × {line.name} · {line.note}</Copy>)}
      <Summary value={totals(original.items, original.code)} /><Feedback error={place.error} />
      <Action disabled={place.isPending} onPress={submit}>Đối chiếu và gửi lại đơn này</Action>
    </Panel>;
  }
  if (!cart.length) return <Panel><Copy>Giỏ trống. Vui lòng thêm món trước khi đặt.</Copy><Action onPress={() => router.replace('/cart')}>Về giỏ hàng</Action></Panel>;
  return <>
    <Field label="Địa chỉ giao hàng" value={address} onChangeText={setAddress} />
    {addresses.map(item => <Action secondary key={item} onPress={() => setAddress(item)}>{item}</Action>)}
    <Field label="Ghi chú cho đơn" value={note} onChangeText={setNote} />
    <Field label="Mã giảm giá" value={code} onChangeText={value => { setCode(value); setApplied(''); setCodeError(''); }} />
    <Action secondary disabled={!promos.data} onPress={() => {
      const value = code.trim().toUpperCase();
      const valid = !!promos.data && Object.hasOwn(promos.data, value);
      setApplied(valid ? value : ''); setCodeError(valid ? '' : 'Mã giảm giá không hợp lệ.');
    }}>Áp dụng mã</Action>
    <Feedback error={codeError ? new Error(codeError) : promos.error} retry={promos.error ? () => void promos.refetch() : undefined} />
    {!!applied && <Copy>Đã áp dụng {applied}</Copy>}
    <Title>Thanh toán</Title><Copy>Chọn cách thanh toán mô phỏng.</Copy>
    <XStack flexWrap="wrap" gap={8}>
      <Action secondary={payment !== 'COD'} onPress={() => setPayment('COD')}>Tiền mặt khi nhận</Action>
      <Action secondary={payment !== 'DEMO'} onPress={() => setPayment('DEMO')}>Ví mô phỏng</Action>
    </XStack>
    <Summary value={totals(cart, applied)} /><Feedback error={place.error} />
    <Action disabled={!address.trim() || place.isPending} onPress={submit}>{place.isPending ? 'Đang gửi đơn…' : 'Đặt hàng demo'}</Action>
  </>;
}
export function Success() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const session = useClient(state => state.session);
  const query = useQuery({ queryKey: ['verified-order', session?.user.id, id], queryFn: () => get<Order>('/orders/' + id), enabled: !!session });
  if (!session) return <Page><SignInNotice /></Page>;
  if (!query.data) return <Page><Feedback loading={query.isPending} error={query.error} retry={() => void query.refetch()} /></Page>;
  return <Page><Panel><Title>Đơn của bạn đã được tạo</Title><Copy>Mã đơn: {id}</Copy>
    <Action onPress={() => router.replace({ pathname: '/order/[id]', params: { id } })}>Xem trạng thái</Action>
    <Action secondary onPress={() => router.replace('/home')}>Về trang chủ</Action>
  </Panel></Page>;
}
export function Orders() {
  const session = useClient(s => s.session);
  const query = useQuery({ queryKey: ['orders', session?.user.id], queryFn: () => get<Order[]>('/orders'), enabled: !!session });
  return <Page><Title>Lịch sử đặt món</Title>{!session ? <SignInNotice /> : <>
    <Feedback loading={query.isPending} error={query.error} retry={() => void query.refetch()} />
    {query.data?.length === 0 && <Copy>Bạn chưa có đơn hàng.</Copy>}
    {query.data?.map(order => <Panel key={order.id}>
      <Copy>{order.id} · {money(order.total)} · {order.status}</Copy>
      <Action secondary onPress={() => router.push({ pathname: '/order/[id]', params: { id: order.id } })}>Xem chi tiết</Action>
    </Panel>)}
  </>}</Page>;
}
export function OrderDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const session = useClient(s => s.session);
  const cache = useQueryClient();
  const key = ['order', session?.user.id, id];
  const query = useQuery({ queryKey: key, queryFn: () => get<Order>('/orders/' + id), enabled: !!session });
  const advance = useMutation({
    mutationFn: async () => (await api.patch<Order>('/orders/' + id)).data,
    onSuccess: order => { cache.setQueryData(key, order); void cache.invalidateQueries({ queryKey: ['orders', session?.user.id] }); },
  });
  const order = query.data;
  return <Page>{!session ? <SignInNotice /> : <>
    <Feedback loading={query.isPending} error={query.error || advance.error} retry={query.error ? () => void query.refetch() : undefined} />
    {order && <><Title>{order.id}</Title><Panel><Copy>{order.status} · giao hàng demo</Copy>
      <Copy>{new Date(order.createdAt).toLocaleString('vi-VN')}</Copy><Copy>{order.address}</Copy>
      <Copy>{order.payment === 'COD' ? 'Tiền mặt khi nhận · demo' : 'Ví mô phỏng'}</Copy>
      {!!order.note && <Copy>Ghi chú: {order.note}</Copy>}
      {order.lines.map((line, i) => <Copy key={i}>{line.quantity} × {line.name} {line.note ? '· ' + line.note : ''}</Copy>)}
      </Panel><Summary value={order} />
      {order.status !== 'Đã giao' && <Action disabled={advance.isPending} onPress={() => advance.mutate()}>Mô phỏng bước giao hàng tiếp theo</Action>}
    </>}
  </>}</Page>;
}
