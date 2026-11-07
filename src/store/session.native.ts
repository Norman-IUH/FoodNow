import * as SecureStore from 'expo-secure-store';
export const readSession = () => SecureStore.getItemAsync('foodnow-session');
export async function writeSession(value: string | null) {
  if (value) await SecureStore.setItemAsync('foodnow-session', value);
  else await SecureStore.deleteItemAsync('foodnow-session');
}
