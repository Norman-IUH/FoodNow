import { useState } from 'react';
import { Animated, AccessibilityInfo, Platform } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { Text, XStack } from 'tamagui';
import { Action, Copy, Feedback, Field, FoodGrid, FoodPhoto, money, Page, Panel, RestaurantGrid, Title } from '../components/ui';
import { get } from '../services/api';
import { actions, useAppDispatch, useClient } from '../store';
import { colors } from '../theme/config';
import type { Food, Restaurant } from '../types';
import { recommend } from '../../shared/recommend.mjs';

const useFoods = () => useQuery({ queryKey: ['foods'], queryFn: () => get<Food[]>('/foods') });
const entries = (foods: Food[]) => foods.map(food => ({ food }));
const normalized = (text: string) => text.toLowerCase().normalize('NFD').replace(/\p{Diacritic}/gu, '').replaceAll('đ', 'd');

export function Onboarding() {
  return <Page><Panel dark><Text color={colors.peach} fontWeight="700">FOODNOW / GIAO MÓN DEMO</Text>
    <Text color={colors.white} fontSize={38} fontWeight="800">Món ngon, ngay hôm nay.</Text>
    <Text color={colors.white} fontSize={17}>Khám phá thực đơn, lưu món yêu thích và đặt bữa theo ngân sách của bạn.</Text>
    <Action onPress={() => router.replace('/home')}>Bắt đầu khám phá</Action>
    <Action secondary onPress={() => router.push('/login')}>Đăng nhập</Action>
  </Panel></Page>;
}
export function Home() {
  const menu = useFoods();
  const restaurants = useQuery({ queryKey: ['restaurants'], queryFn: () => get<Restaurant[]>('/restaurants') });
  const count = useClient(s => s.cart.reduce((sum, line) => sum + line.quantity, 0));
  return <Page><Panel dark>
    <Text color={colors.peach} fontWeight="700">FOODNOW  /  THỰC ĐƠN SÀI GÒN</Text>
    <Text color={colors.white} fontSize={34} fontWeight="800">Hôm nay ăn gì?</Text>
    <Text color={colors.white} fontSize={16}>Khám phá thực đơn · Giảm 10% với FOODNOW10.</Text>
    <XStack gap={8} flexWrap="wrap">
      <Action onPress={() => router.push('/search')}>Tìm món</Action>
      <Action secondary onPress={() => router.push('/assistant')}>Gợi ý món</Action>
      <Action secondary onPress={() => router.push('/cart')}>{'Giỏ hàng · ' + count}</Action>
    </XStack>
  </Panel>
    <Title>Danh mục</Title><XStack flexWrap="wrap" gap={8}>{[...new Set(menu.data?.map(food => food.category))].map(category =>
      <Action secondary key={category} onPress={() => router.push({ pathname: '/search', params: { category } })}>{category}</Action>)}</XStack>
    <Title>Quán nổi bật</Title>
    <Feedback loading={restaurants.isPending} error={restaurants.error} retry={() => void restaurants.refetch()} />
    {restaurants.data && <RestaurantGrid items={restaurants.data} />}
    <Title>Món nổi bật</Title><Feedback loading={menu.isPending} error={menu.error} retry={() => void menu.refetch()} />
    {menu.data && <FoodGrid entries={entries(menu.data.filter((_, index) => index % 5 === 0))} />}
  </Page>;
}
export function Search() {
  const { category: initial } = useLocalSearchParams<{ category?: string }>();
  const [category, setCategory] = useState(initial ?? '');
  const [term, setTerm] = useState('');
  const [min, setMin] = useState('');
  const [max, setMax] = useState('');
  const [sort, setSort] = useState<'none' | 'low' | 'high'>('none');
  const menu = useFoods();
  const results = (menu.data ?? []).filter(food => (!category || category === food.category) &&
    normalized(food.name).includes(normalized(term.trim())) && (!min || food.price >= Number(min)) && (!max || food.price <= Number(max)));
  if (sort !== 'none') results.sort((a, b) => sort === 'low' ? a.price - b.price : b.price - a.price);
  return <Page><Title>Tìm món theo khẩu vị</Title><Field label="Tên món" value={term} onChangeText={setTerm} />
    <XStack flexWrap="wrap" gap={8}>{['', ...new Set(menu.data?.map(food => food.category))].map(item =>
      <Action key={item} secondary={category !== item} onPress={() => setCategory(item)}>{item || 'Tất cả'}</Action>)}</XStack>
    <Field label="Từ bao nhiêu đồng?" value={min} onChangeText={text => setMin(text.replace(/\D/g, ''))} numeric />
    <Field label="Tối đa bao nhiêu đồng?" value={max} onChangeText={text => setMax(text.replace(/\D/g, ''))} numeric />
    <XStack gap={8} flexWrap="wrap"><Action secondary={sort !== 'low'} onPress={() => setSort(sort === 'low' ? 'none' : 'low')}>Giá tăng dần</Action>
      <Action secondary={sort !== 'high'} onPress={() => setSort(sort === 'high' ? 'none' : 'high')}>Giá giảm dần</Action></XStack>
    <Feedback loading={menu.isPending} error={menu.error} retry={() => void menu.refetch()} />
    {menu.data && <FoodGrid entries={entries(results)} />}
  </Page>;
}
export function RestaurantDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const restaurant = useQuery({ queryKey: ['restaurant', id], queryFn: () => get<Restaurant>('/restaurants/' + id) });
  const menu = useFoods();
  return <Page><Feedback loading={restaurant.isPending || menu.isPending} error={restaurant.error || menu.error}
    retry={() => { void restaurant.refetch(); void menu.refetch(); }} />
    {restaurant.data && <Panel><Title>{restaurant.data.name}</Title><FoodPhoto food={restaurant.data} height={170} /><Copy>{restaurant.data.description}</Copy>
      <Copy>Trạng thái mô phỏng · {restaurant.data.open ? 'Đang mở' : 'Đã đóng'}</Copy></Panel>}
    {menu.data && <FoodGrid entries={entries(menu.data.filter(food => food.restaurantId === id))} />}
  </Page>;
}
export function FoodDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const query = useQuery({ queryKey: ['food', id], queryFn: () => get<Food>('/foods/' + id) });
  const dispatch = useAppDispatch();
  const favorite = useClient(s => s.favorites.includes(id));
  const ready = useClient(s => s.ready);
  const [quantity, setQuantity] = useState(1);
  const [note, setNote] = useState('');
  const [added, setAdded] = useState(false);
  const [opacity] = useState(() => new Animated.Value(1));
  const food = query.data;
  async function add(item: Food) {
    dispatch(actions.add({ ...item, quantity, note: note.trim().slice(0, 180) }));
    setAdded(true);
    if (!(await AccessibilityInfo.isReduceMotionEnabled())) {
      opacity.setValue(0);
      Animated.timing(opacity, { toValue: 1, duration: 220, useNativeDriver: Platform.OS !== 'web' }).start();
    }
  }
  return <Page><Feedback loading={query.isPending} error={query.error} retry={() => void query.refetch()} />
    {food && <><FoodPhoto key={food.id} food={food} height={240} /><Title>{food.name}</Title><Copy>{food.description}</Copy>
      <Copy>{food.tags.join(' · ')} · {money(food.price)}</Copy>
      <Action secondary disabled={!ready} onPress={() => dispatch(actions.favorite(id))}>{favorite ? 'Bỏ yêu thích' : 'Lưu yêu thích'}</Action>
      <Field label="Ghi chú cho món" value={note} onChangeText={setNote} />
      <XStack alignItems="center" gap={12}>
        <Action secondary disabled={quantity === 1} onPress={() => setQuantity(n => n - 1)}>Bớt</Action>
        <Copy>{quantity}</Copy><Action secondary disabled={quantity === 99} onPress={() => setQuantity(n => n + 1)}>Thêm</Action>
      </XStack>
      <Action disabled={!ready} onPress={() => void add(food)}>{'Thêm vào giỏ · ' + money(food.price * quantity)}</Action>
      {added && <Animated.View style={{ opacity }}><Panel><Text aria-live="polite" color={colors.green}>Đã thêm vào giỏ hàng.</Text>
        <Action secondary onPress={() => router.push('/cart')}>Xem giỏ hàng</Action></Panel></Animated.View>}
    </>}
  </Page>;
}
export function Favorites() {
  const menu = useFoods();
  const favorites = useClient(s => s.favorites);
  return <Page><Title>Món đã lưu</Title>
    <Feedback loading={menu.isPending} error={menu.error} retry={() => void menu.refetch()} />
    {menu.data && <FoodGrid entries={entries(menu.data.filter(food => favorites.includes(food.id)))} />}
    <Action secondary onPress={() => router.push('/search')}>Tìm món để lưu</Action>
  </Page>;
}
export function Assistant() {
  const menu = useFoods();
  const [input, setInput] = useState('');
  const [prompt, setPrompt] = useState('');
  return <Page><Title>FoodNow AI · Hôm nay ăn gì?</Title>
    <Copy>Xếp hạng theo giá, khẩu vị, bữa ăn và nhóm món. Ví dụ: “Bữa tối món chay dưới 45k”.</Copy>
    <Field label="Bạn muốn ăn gì?" value={input} onChangeText={setInput} />
    <Action disabled={!input.trim() || !menu.data} onPress={() => setPrompt(input.trim())}>Tìm món phù hợp</Action>
    <Feedback loading={menu.isPending} error={menu.error} retry={() => void menu.refetch()} />
    {!!prompt && menu.data && <FoodGrid entries={recommend(menu.data, prompt)} />}
  </Page>;
}
