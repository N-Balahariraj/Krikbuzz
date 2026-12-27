import { User } from "./types/cricket";

// Server address: from .env when deployed, localhost in dev
export const BASE_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:3000';

export const saveSession = (token: string, user: User) => {
  localStorage.setItem('krikbuzz-token', token);
  localStorage.setItem('krikbuzz-user', JSON.stringify(user));   // storage holds only strings
};
export const clearSession = () => {
  localStorage.removeItem('krikbuzz-token');
  localStorage.removeItem('krikbuzz-user');
};

// localStorage survives a page refresh; React state doesn't
export const getToken = () => localStorage.getItem('krikbuzz-token');
export const saveToken = (token: string) => localStorage.setItem('krikbuzz-token', token);
export const clearToken = () => localStorage.removeItem('krikbuzz-token');

export const getUser = (): User | null => JSON.parse(localStorage.getItem('krikbuzz-user') ?? 'null');

export async function api<T>(path: string, body?: object): Promise<T> {
  const headers: Record<string, string> = {};
  const token = getToken();
  if (body) headers['Content-Type'] = 'application/json';   // lets express.json() read it
  if (token) headers.Authorization = `Bearer ${token}`;     // read by verifyAccessToken

  const res = await fetch(BASE_URL + path, {
    method: body ? 'POST' : 'GET',                          // your routes only use these two
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });

  const data = await res.json().catch(() => ({}));          // survives a non-JSON error page

  // fetch doesn't throw on 401, 422 or 429, so check it here
  if (!res.ok) throw new Error(data.message ?? 'Request failed');

  return data as T;                                         // T is the shape you expect back
}