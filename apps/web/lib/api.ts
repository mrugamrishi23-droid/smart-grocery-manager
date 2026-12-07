const API = process.env.NEXT_PUBLIC_API_URL || '/api';
export function token() { if (typeof window === 'undefined') return ''; return localStorage.getItem('grocery_token') || ''; }
export function saveToken(value: string) { if (typeof window !== 'undefined') localStorage.setItem('grocery_token', value); }
export function clearToken() { if (typeof window !== 'undefined') localStorage.removeItem('grocery_token'); }
export async function api<T = any>(path: string, options: RequestInit = {}): Promise<T> {
  const headers = new Headers(options.headers || {});
  if (!(options.body instanceof FormData)) headers.set('Content-Type', 'application/json');
  const jwt = token(); if (jwt) headers.set('Authorization', `Bearer ${jwt}`);
  const response = await fetch(`${API}${path}`, { ...options, headers });
  if (!response.ok) { const message = await response.text(); throw new Error(message || `Request failed (${response.status})`); }
  if (response.status === 204) return undefined as T;
  return response.json();
}
