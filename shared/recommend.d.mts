export function recommend<T extends { price: number; tags: string[]; category?: string; name?: string }>(foods: T[], prompt: string): { food: T; reason: string; score: number }[];
