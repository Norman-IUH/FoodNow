export const isValidEmail = email => email.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

export function isValidPassword(value, minimum) {
  const length = typeof value === 'string' ? [...value].length : 0;
  return length >= minimum && length <= 128;
}
