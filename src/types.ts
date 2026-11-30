export type Food = { id: string; name: string; restaurantId: string; category: string; price: number; description: string; image: string; tags: string[] };
export type Restaurant = { id: string; name: string; category: string; open: boolean; description: string; image: string };
export type Line = Food & { quantity: number; note: string };
export type User = { id: string; name: string; email: string };
export type Session = { token: string; user: User };
export type Order = {
  id: string; requestId?: string; lines: Line[]; subtotal: number; discount: number; delivery: number; total: number;
  address: string; payment: 'COD' | 'DEMO'; note?: string; status: string; createdAt: string;
};

export type CheckoutAttempt = {
  requestId: string;
  items: Line[];
  address: string;
  note: string;
  code: string;
  payment: 'COD' | 'DEMO';
};
