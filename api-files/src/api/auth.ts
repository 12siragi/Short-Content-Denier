import { publicRequest, request } from './client';
import { clearTokens, setTokens } from './tokens';
import type { Credentials, Tokens } from './types';

export async function login(c: Credentials) {
  await setTokens(await publicRequest<Tokens>('/api/token/', 'POST', c));
}
export async function register(c: Credentials) {
  await publicRequest('/api/register/', 'POST', c);
  await login(c);
}
export const logout = () => clearTokens();

export async function deleteAccount() {
  await request<void>('/api/me/', 'DELETE');
  await clearTokens();
}
