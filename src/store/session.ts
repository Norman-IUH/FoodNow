// Web demo session stays in this browser session.
export const readSession = async () => typeof sessionStorage === 'undefined' ? null : sessionStorage.getItem('foodnow-session');
export async function writeSession(value: string | null) {
  if (typeof sessionStorage === 'undefined') return;
  if (value) sessionStorage.setItem('foodnow-session', value);
  else sessionStorage.removeItem('foodnow-session');
}
