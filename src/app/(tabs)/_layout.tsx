import Ionicons from '@expo/vector-icons/Ionicons';
import { Tabs } from 'expo-router';
import { colors } from '../../theme/config';

const tabs = [
  ['home', 'Trang chủ', 'home-outline'],
  ['favorites', 'Yêu thích', 'heart-outline'],
  ['orders', 'Đơn hàng', 'receipt-outline'],
  ['profile', 'Tài khoản', 'person-circle-outline'],
] as const;

export default function MainTabs() {
  return <Tabs screenOptions={{
    headerStyle: { backgroundColor: colors.cream },
    headerTintColor: colors.ink,
    tabBarActiveTintColor: colors.orange,
    tabBarInactiveTintColor: colors.muted,
    tabBarStyle: { backgroundColor: colors.white, borderTopColor: colors.line },
  }}>{tabs.map(([name, title, icon]) => <Tabs.Screen key={name} name={name} options={{
    title, tabBarIcon: ({ color, size }) => <Ionicons name={icon} color={color} size={size} />,
  }} />)}</Tabs>;
}
