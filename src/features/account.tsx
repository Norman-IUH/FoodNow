import { useState } from 'react';
import { router, useLocalSearchParams } from 'expo-router';
import { useMutation } from '@tanstack/react-query';
import { Action, Copy, Feedback, Field, Page, Panel, Title } from '../components/ui';
import { api } from '../services/api';
import { actions, useAppDispatch, useClient } from '../store';
import type { Session, User } from '../types';
import { isValidEmail, isValidPassword } from '../../shared/auth.mjs';

function AccountForm({ register = false }: { register?: boolean }) {
  const dispatch = useAppDispatch();
  const { returnTo } = useLocalSearchParams<{ returnTo?: string }>();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const submit = useMutation({
    mutationFn: async () => {
      const normalizedEmail = email.trim().toLowerCase();
      if (!isValidEmail(normalizedEmail)) throw new Error('Email không hợp lệ.');
      const minimum = __DEV__ ? 1 : 8;
      if (!isValidPassword(password, minimum)) throw new Error(`Mật khẩu phải có từ ${minimum} đến 128 ký tự.`);
      return (await api.post<Session>(register ? '/auth/register' : '/auth/login', { name, email: normalizedEmail, password })).data;
    },
    onSuccess: session => { dispatch(actions.session(session)); router.replace(returnTo === 'checkout' ? '/checkout' : '/home'); },
  });
  return <Page><Title>{register ? 'Tạo tài khoản' : 'Đăng nhập'}</Title>
    {register && <Field label="Tên hiển thị" value={name} onChangeText={setName} />}
    <Field label="Email" value={email} onChangeText={setEmail} />
    <Field label="Mật khẩu" value={password} onChangeText={setPassword} secret />
    <Feedback error={submit.error} />
    <Action disabled={submit.isPending || !email.trim() || !password || (register && !name.trim())}
      onPress={() => submit.mutate()}>{register ? 'Đăng ký' : 'Đăng nhập'}</Action>
    {!register && <Action secondary onPress={() => router.replace({ pathname: '/register', params: { returnTo } })}>Tạo tài khoản</Action>}
    {register && <Action secondary onPress={() => router.replace({ pathname: '/login', params: { returnTo } })}>Đã có tài khoản</Action>}
  </Page>;
}
export function Login() { return <AccountForm />; }
export function Register() { return <AccountForm register />; }
export function SignInNotice({ checkout = false }: { checkout?: boolean }) {
  return <Panel><Copy>Đăng nhập để tiếp tục.</Copy><Action onPress={() => router.push({ pathname: '/login', params: { returnTo: checkout ? 'checkout' : undefined } })}>Đăng nhập</Action></Panel>;
}
export function Profile() {
  const session = useClient(s => s.session);
  return <Page><Title>Tài khoản</Title>{session ? <ProfileForm key={session.user.id} user={session.user} /> : <SignInNotice />}</Page>;
}
function ProfileForm({ user }: { user: User }) {
  const [name, setName] = useState(user.name);
  const [address, setAddress] = useState('');
  const [editing, setEditing] = useState<number | null>(null);
  const addresses = useClient(s => s.addresses[user.id]) ?? [];
  const dispatch = useAppDispatch();
  const update = useMutation({
    mutationFn: async () => (await api.patch<User>('/profile', { name })).data,
    onSuccess: next => dispatch(actions.user(next)),
  });
  const logout = useMutation({
    mutationFn: () => api.post('/auth/logout'),
    onSuccess: () => dispatch(actions.logout()),
  });
  return <>
    <Copy>{user.email}</Copy><Field label="Tên hiển thị" value={name} onChangeText={setName} />
    <Action disabled={!name.trim() || name.trim() === user.name || update.isPending} onPress={() => update.mutate()}>Lưu tên</Action>
    {update.isSuccess && <Copy>Đã lưu tên.</Copy>}<Feedback error={update.error || logout.error} />
    <Title>Địa chỉ giao hàng</Title>
    {addresses.map((item, i) => <Panel key={item}><Copy>{item}</Copy>
      <Action secondary onPress={() => { setEditing(i); setAddress(item); }}>Sửa địa chỉ</Action>
      <Action secondary onPress={() => {
        dispatch(actions.addresses(addresses.filter((_, index) => index !== i)));
        setEditing(null); setAddress('');
      }}>Xóa địa chỉ</Action></Panel>)}
    {!addresses.length && <Copy>Chưa có địa chỉ đã lưu.</Copy>}
    <Field label="Địa chỉ" value={address} onChangeText={setAddress} />
    <Action disabled={!address.trim()} onPress={() => {
      const next = [...addresses];
      if (editing === null) next.push(address.trim().slice(0, 250));
      else next[editing] = address.trim().slice(0, 250);
      dispatch(actions.addresses([...new Set(next)])); setAddress(''); setEditing(null);
    }}>{editing === null ? 'Thêm địa chỉ' : 'Lưu địa chỉ'}</Action>
    {editing !== null && <Action secondary onPress={() => { setEditing(null); setAddress(''); }}>Hủy sửa địa chỉ</Action>}
    <Action secondary disabled={logout.isPending} onPress={() => logout.mutate()}>Đăng xuất</Action>
  </>;
}
