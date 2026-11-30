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
const namedTypes = [
  /\bcom\b/, /\bpho\b(?! mai\b)/, /\bbun\b/, /\bhu tieu\b/,
  /\bbanh mi\b/, /\bxoi\b/, /\bbanh bao\b/, /\bpizza\b/,
  /\btra\b/, /\bca phe\b/, /\bnuoc cam\b/,
];
const categories = [
  [/\bmon nuoc\b/, 'món nước'],
  [/\b(mon chay|an chay|do chay)\b/, 'món chay'],
  [/\b(mon an vat|do an vat)\b/, 'ăn vặt'],
  [/\b(giai khat|do uong|nuoc uong)\b/, 'đồ uống'],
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
  const types = namedTypes.filter(pattern => pattern.test(query));
  const words = new Set(query.split(/\W+/));
  return foods.filter(food => (budget === null || food.price <= budget) && (!avoidSpicy || !food.tags.includes('cay')))
    .filter(food => (!types.length || types.some(pattern => pattern.test(normalize(food.name ?? '')))) &&
      (!wantedCategories.length || wantedCategories.some(category => normalize(food.category ?? '') === normalize(category))))
    .map(food => {
      const matches = wants.filter(([, tag]) => food.tags.includes(tag));
      const category = wantedCategories.some(value => normalize(food.category ?? '') === normalize(value));
      const nameMatch = normalize(food.name ?? '').split(' ').some(word => word.length > 2 && words.has(word));
      const score = matches.reduce((sum, [, , weight]) => sum + weight, 0) + (category ? 3 : 0) + (nameMatch ? 2 : 0);
      const reason = [
        matches.length ? matches.map(([, tag]) => tag).join(', ') : '',
        avoidSpicy ? 'Không cay' : '',
      ].filter(Boolean).join(' · ');
      return { food, reason, score };
    })
    .sort((a, b) => b.score - a.score || a.food.price - b.food.price)
    .slice(0, 5);
}
