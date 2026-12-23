
import { useAuthStore, isValidToken } from '../store/authStore';

const API_BASE_URL = (import.meta.env.VITE_API_URL || '/api').replace(/\/+$/, '');

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
    public details?: unknown,
    public body?: Record<string, unknown>,
  ) {
    super(message);
  }
}

/** Small fetch wrapper: adds the JWT, parses JSON and throws ApiError on failure. */
export async function api<T>(path: string, options: RequestInit = {}): Promise<T> {
  let token: string | null = useAuthStore.getState().token;

  if (!token) {
    token = localStorage.getItem('robolearn_token');
  }

  if (!token) {
    try {
      const auth = JSON.parse(localStorage.getItem('robolearn-auth') || '{}');
      if (auth.token) token = auth.token;
    } catch {
      // Ignore parse errors
    }
  }

  if (token && !isValidToken(token)) {
    useAuthStore.getState().logout();
    token = null;
  }

  const headers = new Headers(options.headers);

  if (options.body && !(options.body instanceof FormData)) {
    headers.set('Content-Type', 'application/json');
  }

  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  const normalizedPath = path.startsWith('/') ? path : `/${path}`;

  const res = await fetch(`${API_BASE_URL}${normalizedPath}`, {
    ...options,
    headers,
  });

  if (res.status === 204) return undefined as T;

  const data = await res.json().catch(() => ({}));

  const isAuthAttempt =
    path === '/auth/login' || path === '/auth/register';

  if (res.status === 401 && !isAuthAttempt) {
    useAuthStore.getState().logout();
  }

  if (!res.ok) {
    throw new ApiError(
      res.status,
      data.error ?? res.statusText,
      data.details,
      data,
    );
  }

  return data as T;
}

export const post = <T>(path: string, body?: unknown) =>
  api<T>(path, {
    method: 'POST',
    body: body === undefined ? undefined : JSON.stringify(body),
  });

export const put = <T>(path: string, body: unknown) =>
  api<T>(path, {
    method: 'PUT',
    body: JSON.stringify(body),
  });

export interface UploadedFile {
  url: string;
  mimeType: string;
  size: number;
  originalName: string;
}

export function uploadFile(
  kind: 'reference-image' | 'component-image',
  file: File,
): Promise<UploadedFile> {
  const form = new FormData();
  form.append('file', file);

  return api<UploadedFile>(`/uploads/${kind}`, {
    method: 'POST',
    body: form,
  });
}

/** Turns an API error into one readable sentence, including Zod field messages. */
export function errorText(err: unknown): string {
  if (err instanceof ApiError) {
    const d = err.details;

    if (Array.isArray(d) && d.length) {
      const first = d[0] as { path?: string; message?: string } | string;

      return typeof first === 'string'
        ? `${err.message}: ${first}`
        : `${err.message}: ${first.path ? first.path + ' ' : ''}${first.message ?? ''}`;
    }

    return err.message;
  }

  return err instanceof Error ? err.message : 'Something went wrong';
}
