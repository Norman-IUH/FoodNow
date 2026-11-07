const normalize = text => text.toLowerCase().normalize('NFD').replace(/\p{Diacritic}/gu, '').replaceAll('đ', 'd');

const criteria = [
  [/\b(bua sang|an sang|buoi sang)\b/, 'ăn sáng', 4],
  [/\b(bua trua|an trua|buoi trua)\b/, 'ăn trưa', 4],
  [/\b(bua toi|an toi|buoi toi)\b/, 'ăn tối', 4],
  [/\b(an nhe|an vat|xe bua)\b/, 'ăn nhẹ', 3],
  [/\b(no bung|an no|mon chinh)\b/, 'no bụng', 3],
  [/\b(it dau mo|thanh dam|nhe bung)\b/, 'ít dầu mỡ', 4],
  [/\b(an chay|mon chay|do chay)\b/, 'món chay', 5],
  [/\b(cay|cay nong)\b/, 'cay', 5],
  [/\b(giai khat|do uong|nuoc uong)\b/, 'giải khát', 4],
];
const categories = [
  [/\b(com|gao)\b/, 'cơm'],
  [/\b(pho|bun|hu tieu|mon nuoc)\b/, 'món nước'],
  [/\b(banh mi|xoi|banh bao)\b/, 'ăn sáng'],
  [/\b(pizza)\b/, 'ăn vặt'],
  [/\b(tra|ca phe|nuoc cam)\b/, 'đồ uống'],
];

function readBudget(query) {
  const match = query.match(/\b(\d{1,3}(?:[., ]\d{3})+|\d+(?:[.,]\d+)?)\s*(k|nghin|ngan|dong|vnd)\b/);
  if (match) {
    const [, amount, unit] = match;
    return /^(k|nghin|ngan)$/.test(unit)
      ? Number(amount.replace(/ (?=\d)/g, '').replace(',', '.')) * 1000
      : Number(amount.replace(/\D/g, ''));
  }
  return Number(query.match(/\b(?:duoi|toi da|ngan sach)\s+(\d{4,})\b/)?.[1]) || null;
}

export function recommend(foods, prompt) {
  const query = normalize(prompt);
  const budget = readBudget(query);
  const avoidSpicy = /\b(khong cay|it cay|khong an cay)\b/.test(query);
  const wants = criteria.filter(([pattern, tag]) => pattern.test(query) && !(avoidSpicy && tag === 'cay'));
  const wantedCategories = categories.filter(([pattern]) => pattern.test(query)).map(([, category]) => category);
  return foods.filter(food => (budget === null || food.price <= budget) && (!avoidSpicy || !food.tags.includes('cay')))
    .map(food => {
      const matches = wants.filter(([, tag]) => food.tags.includes(tag));
      const category = wantedCategories.some(value => normalize(food.category ?? '') === normalize(value));
      const nameMatch = normalize(food.name ?? '').split(' ').some(word => word.length > 2 && query.split(' ').includes(word));
      const score = matches.reduce((sum, [, , weight]) => sum + weight, 0) + (category ? 3 : 0) + (nameMatch ? 2 : 0);
      const reason = [
        matches.length ? matches.map(([, tag]) => tag).join(', ') : '',
        category ? 'Đúng nhóm món' : '',
        budget !== null ? 'Trong ngân sách' : '',
        avoidSpicy ? 'Không cay' : '',
      ].filter(Boolean).join(' · ') || 'Lựa chọn giá dễ chịu trong thực đơn';
      return { food, reason, score };
    })
    .sort((a, b) => b.score - a.score || a.food.price - b.food.price)
    .slice(0, 5);
}
