import { create, isAxiosError } from 'axios';
import Constants from 'expo-constants';
import { Platform } from 'react-native';
import { actions, store } from '../store';

const host = Constants.expoConfig?.hostUri?.split(':')[0];
const baseURL = process.env.EXPO_PUBLIC_API_URL || (__DEV__ && Platform.OS === 'web'
  ? 'http://localhost:3001/api'
  : __DEV__ && host ? `http://${host}:3001/api` : undefined);
export const api = create({ baseURL, timeout: 15_000 });
api.interceptors.request.use(config => {
  if (!baseURL) throw new Error('Cần cấu hình EXPO_PUBLIC_API_URL trước khi chạy bản cài đặt.');
  if (!__DEV__ && !baseURL.startsWith('https://')) throw new Error('Bản cài đặt yêu cầu địa chỉ API HTTPS.');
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
    if (error.code === 'ECONNABORTED' || error.code === 'ETIMEDOUT') {
      return 'Máy chủ phản hồi quá chậm. Vui lòng thử lại.';
    }
    const message = error.response?.data?.message;
    if (typeof message === 'string' && message) return message;
    if (error.response) return `Máy chủ trả lỗi (${error.response.status}). Vui lòng thử lại.`;
    return 'Không kết nối được máy chủ. Kiểm tra mạng và thử lại.';
  }
  return error instanceof Error ? error.message : 'Có lỗi xảy ra. Vui lòng thử lại.';
}
export async function get<T>(path: string) {
  return (await api.get<T>(path)).data;
}
