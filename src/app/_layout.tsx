import { useEffect, useState, type ReactNode } from 'react';
import { AccessibilityInfo, ActivityIndicator } from 'react-native';
import { Stack } from 'expo-router';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Provider } from 'react-redux';
import { TamaguiProvider } from 'tamagui';
import { colors, config } from '../theme/config';
import { hydrate, store, useClient } from '../store';

const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false, staleTime: 30_000 } } });
const titles = {
  index: 'FoodNow', login: 'Đăng nhập', register: 'Đăng ký', search: 'Tìm món',
  'restaurant/[id]': 'Nhà hàng', 'food/[id]': 'Chi tiết món', cart: 'Giỏ hàng', checkout: 'Thanh toán',
  'success/[id]': 'Đặt hàng thành công', 'order/[id]': 'Chi tiết đơn', assistant: 'FoodNow AI',
};
function Hydrated({ children }: { children: ReactNode }) {
  const ready = useClient(state => state.ready);
  return ready ? children : <ActivityIndicator accessibilityLabel='Đang khôi phục dữ liệu' />;
}
export default function RootLayout() {
  const [reduceMotion, setReduceMotion] = useState(true);
  useEffect(() => { void hydrate(); }, []);
  useEffect(() => {
    let active = true;
    void AccessibilityInfo.isReduceMotionEnabled().then(enabled => {
      if (active) setReduceMotion(enabled);
    }).catch(() => {});
    const subscription = AccessibilityInfo.addEventListener('reduceMotionChanged', setReduceMotion);
    return () => {
      active = false;
      subscription.remove();
    };
  }, []);
  return <TamaguiProvider config={config} defaultTheme="light">
    <Provider store={store}><QueryClientProvider client={queryClient}>
      <Hydrated><Stack screenOptions={{ headerTintColor: colors.ink, headerStyle: { backgroundColor: colors.cream }, animation: reduceMotion ? 'none' : 'fade' }}>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        {Object.entries(titles).map(([name, title]) => <Stack.Screen key={name} name={name} options={{ title }} />)}
      </Stack></Hydrated>
    </QueryClientProvider></Provider>
  </TamaguiProvider>;
}
