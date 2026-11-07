export const promotions: Record<string, number>;
export function totals(lines: { price: number; quantity: number }[], code?: string): {
  subtotal: number; discount: number; delivery: number; total: number;
};
