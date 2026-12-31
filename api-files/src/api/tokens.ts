import * as SecureStore from 'expo-secure-store';
import type { Tokens } from './types';

const KEY = 'scd.tokens';

export async function getTokens(): Promise<Tokens | null> {
  const raw = await SecureStore.getItemAsync(KEY);
  return raw ? (JSON.parse(raw) as Tokens) : null;
}
export const setTokens = (t: Tokens) => SecureStore.setItemAsync(KEY, JSON.stringify(t));
export const clearTokens = () => SecureStore.deleteItemAsync(KEY);
