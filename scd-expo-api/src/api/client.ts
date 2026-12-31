import { clearTokens, getTokens, setTokens } from './tokens';

const BASE_URL = process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:8000';
const TIMEOUT_MS = 10_000;

/** status 0 means the server could not be reached */
export class ApiError extends Error {
  constructor(public status: number, public body: unknown = null) {
    super(`API error ${status}`);
  }
}

async function send(path: string, method: string, body?: unknown, access?: string) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    return await fetch(`${BASE_URL}${path}`, {
      method,
      signal: controller.signal,
      headers: {
        'Content-Type': 'application/json',
        ...(access ? { Authorization: `Bearer ${access}` } : {}),
      },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    throw new ApiError(0);
  } finally {
    clearTimeout(timer);
  }
}

async function parse<T>(res: Response): Promise<T> {
  const data = res.status === 204 ? undefined : await res.json().catch(() => null);
  if (!res.ok) throw new ApiError(res.status, data);
  return data as T;
}

export async function publicRequest<T>(path: string, method: string, body?: unknown) {
  return parse<T>(await send(path, method, body));
}

// Only one refresh at a time, shared by all waiting requests.
let refreshing: Promise<string> | null = null;

function refreshAccess(): Promise<string> {
  refreshing ??= (async () => {
    const tokens = await getTokens();
    if (!tokens) throw new ApiError(401);
    try {
      const { access } = await publicRequest<{ access: string }>(
        '/api/token/refresh/', 'POST', { refresh: tokens.refresh });
      await setTokens({ access, refresh: tokens.refresh });
      return access;
    } catch (e) {
      // Log out only if the server rejected us, not when offline.
      if (e instanceof ApiError && e.status === 401) await clearTokens();
      throw e;
    }
  })().finally(() => { refreshing = null; });
  return refreshing;
}

export async function request<T>(path: string, method = 'GET', body?: unknown): Promise<T> {
  const tokens = await getTokens();
  if (!tokens) throw new ApiError(401);
  let res = await send(path, method, body, tokens.access);
  if (res.status === 401) res = await send(path, method, body, await refreshAccess());
  return parse<T>(res);
}
