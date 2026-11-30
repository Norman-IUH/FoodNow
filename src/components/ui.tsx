import { useState, type ReactNode } from 'react';
import { Image, ScrollView, useWindowDimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Button, Input, Label, Text, XStack, YStack } from 'tamagui';
import { colors } from '../theme/config';
import type { Food, Restaurant } from '../types';
import { api, errorText } from '../services/api';
export const money = (value: number) => new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(value);

export function Page({ children }: { children: ReactNode }) {
  return <SafeAreaView edges={['bottom']} style={{ flex: 1, backgroundColor: colors.cream }}>
    <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ alignItems: 'center', padding: 20 }}>
      <YStack width="100%" maxWidth={960} gap={16}>{children}</YStack>
    </ScrollView>
  </SafeAreaView>;
}
export function Title({ children }: { children: ReactNode }) {
  return <Text role="heading" fontSize={28} fontWeight="800" color={colors.ink}>{children}</Text>;
}
export function Copy({ children }: { children: ReactNode }) {
  return <Text fontSize={16} color={colors.muted}>{children}</Text>;
}
export function Panel({ children, dark = false }: { children: ReactNode; dark?: boolean }) {
  return <YStack gap={10} padding={16} borderRadius={18} backgroundColor={dark ? colors.ink : colors.white} borderWidth={1} borderColor={dark ? colors.ink : colors.line}>{children}</YStack>;
}
export function Action({ children, onPress, secondary, disabled }: { children: string; onPress: () => void; secondary?: boolean; disabled?: boolean }) {
  return <Button disabled={disabled} opacity={disabled ? 0.55 : 1}
    minHeight={46} borderRadius={12} backgroundColor={secondary ? colors.peach : colors.orange} color={secondary ? colors.ink : colors.white}
    fontWeight="700" onPress={onPress}>{children}</Button>;
}
export function Field({ label, value, onChangeText, secret, numeric }: { label: string; value: string; onChangeText: (text: string) => void; secret?: boolean; numeric?: boolean }) {
  return <YStack gap={4}>
    <Label color={colors.ink} fontWeight="700">{label}</Label>
    <Input aria-label={label} minHeight={46} borderColor={colors.line} color={colors.ink} backgroundColor={colors.white}
      value={value} onChangeText={onChangeText} secureTextEntry={secret} keyboardType={numeric ? 'number-pad' : 'default'} autoCapitalize="none" />
  </YStack>;
}
export function Feedback({ error, loading, retry }: { error?: unknown; loading?: boolean; retry?: () => void }) {
  if (loading) return <YStack gap={8} aria-label="Đang tải"><Copy>Đang tải…</Copy>
    {[0, 1, 2].map(i => <YStack key={i} height={34} borderRadius={10} backgroundColor={colors.line} />)}</YStack>;
  if (!error) return null;
  return <Panel><Text role="alert" color={colors.orange}>{errorText(error)}</Text>{retry && <Action secondary onPress={retry}>Thử lại</Action>}</Panel>;
}
export function FoodPhoto({ food, height = 140 }: { food: Pick<Food, 'name' | 'category' | 'image'>; height?: number }) {
  const [failed, setFailed] = useState(false);
  return failed ? <YStack height={height} backgroundColor={colors.peach} justifyContent="center" alignItems="center" borderRadius={12}><Copy>{food.category}</Copy></YStack>
    : <Image accessibilityLabel={food.name} source={{ uri: api.getUri({ url: food.image }) }} onError={() => setFailed(true)}
        style={{ width: '100%', height, borderRadius: 12, backgroundColor: colors.peach }} />;
}
export function FoodGrid({ entries }: { entries: { food: Food; reason?: string; score?: number }[] }) {
  const { width } = useWindowDimensions();
  const columns = width >= 900 ? 3 : width >= 620 ? 2 : 1;
  const cardWidth = (Math.min(width - 40, 960) - 12 * (columns - 1)) / columns;
  if (!entries.length) return <Panel><Copy>Chưa có món phù hợp.</Copy></Panel>;
  return <XStack flexWrap="wrap" gap={12}>{entries.map(({ food, reason, score }) => <YStack key={food.id} width={cardWidth}>
    <Panel><FoodPhoto food={food} /><Text fontSize={18} fontWeight="700" color={colors.ink}>{food.name}</Text>
      <Copy>{money(food.price)} · {food.category}</Copy>{!!reason && <Copy>{reason}{score ? ` · ${score} điểm` : ''}</Copy>}
      <Action secondary onPress={() => router.push({ pathname: '/food/[id]', params: { id: food.id } })}>Xem món</Action>
    </Panel>
  </YStack>)}</XStack>;
}

export function RestaurantGrid({ items }: { items: Restaurant[] }) {
  const { width } = useWindowDimensions();
  const columns = width >= 900 ? 3 : width >= 360 ? 2 : 1;
  const cardWidth = (Math.min(width - 40, 960) - 12 * (columns - 1)) / columns;
  if (!items.length) return <Panel><Copy>Chưa có nhà hàng để hiển thị.</Copy></Panel>;
  return <XStack flexWrap="wrap" gap={12}>{items.map(item => <YStack width={cardWidth} key={item.id}
    padding={10} gap={8} borderRadius={16} borderWidth={1} borderColor={colors.line} backgroundColor={colors.white}>
    <FoodPhoto food={item} height={104} />
    <Text fontSize={17} fontWeight="800" color={colors.ink}>{item.name}</Text>
    <Text fontSize={13} fontWeight="700" color={item.open ? colors.green : colors.orange}>
      {item.open ? 'Đang mở' : 'Đã đóng'} · Mô phỏng
    </Text>
    <Copy>{item.category}</Copy>
    <Action secondary onPress={() => router.push({ pathname: '/restaurant/[id]', params: { id: item.id } })}>Xem quán</Action>
  </YStack>)}</XStack>;
}
