import { create, isAxiosError } from 'axios';
import Constants from 'expo-constants';
import { Platform } from 'react-native';
import { actions, store } from '../store';

const host = Constants.expoConfig?.hostUri?.split(':')[0];
const baseURL = process.env.EXPO_PUBLIC_API_URL || (Platform.OS === 'web'
  ? 'http://localhost:3001/api'
  : host ? `http://${host}:3001/api` : undefined);
export const api = create({ baseURL, timeout: 8000 });
api.interceptors.request.use(config => {
  if (!baseURL) throw new Error('Cần cấu hình EXPO_PUBLIC_API_URL trước khi chạy bản cài đặt.');
  const token = store.getState().client.session?.token;
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});
api.interceptors.response.use(response => response, error => {
  const token = store.getState().client.session?.token;
  if (error.response?.status === 401 && token && error.config?.headers?.Authorization === 'Bearer ' + token) {
    store.dispatch(actions.logout());
  }
  return Promise.reject(error);
});
export function errorText(error: unknown) {
  if (isAxiosError(error)) {
    return error.response?.data?.message ?? 'Không kết nối được máy chủ. Kiểm tra mạng và thử lại.';
  }
  return error instanceof Error ? error.message : 'Có lỗi xảy ra. Vui lòng thử lại.';
}
export async function get<T>(path: string) {
  return (await api.get<T>(path)).data;
}
