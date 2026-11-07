export const promotions = { FOODNOW10: 10, ANNGON15: 15 };
export function totals(lines, code = '') {
  const subtotal = lines.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const discount = Math.floor(subtotal * (promotions[code] ?? 0) / 100);
  const delivery = subtotal ? 15000 : 0;
  return { subtotal, discount, delivery, total: subtotal - discount + delivery };
}
