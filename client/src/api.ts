import { handleDemoRequest } from './demoEngine';

const API_BASE = '/api';

// Demo Mode runs completely in the browser without requiring a live backend server.
// Set VITE_USE_BACKEND=true to route requests to an Express backend instead.
export const IS_DEMO_MODE = import.meta.env.VITE_USE_BACKEND !== 'true';

export function getStoredToken(): string | null {
  return localStorage.getItem('classrescue_token') || sessionStorage.getItem('classrescue_token');
}

export async function apiFetch<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getStoredToken();

  if (IS_DEMO_MODE) {
    return handleDemoRequest<T>(path, options, token);
  }

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...((options.headers as Record<string, string>) || {}),
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status})`);
  }
  return data as T;
}
