import { ApiError } from './client';

export function errorMessage(e: unknown): string {
  if (!(e instanceof ApiError)) return 'Something went wrong.';
  if (e.status === 0) return 'Cannot reach the server.';
  if (e.status === 401) return 'Wrong username or password, or your session ended.';
  if (e.status === 429) return 'Too many tries. Wait a minute.';
  if (e.status === 400 && e.body) return Object.values(e.body as object).flat().join(' ');
  return `Server error (${e.status}).`;
}
