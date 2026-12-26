import { getBetterAuthToken } from "./auth-client";

// Render is retired for EcoCollect (free instance hours exhausted, service
// suspended 2026-12-26). Hardcode the Vercel API so a stale
// NEXT_PUBLIC_API_URL in the Vercel project can never point the live site
// back at the dead Render backend.
export const API_URL = "https://ecocollect-api-backup.vercel.app";
export const TOKEN_KEY = "ecocollect_token";
export const USER_KEY = "ecocollect_user";

export function storedToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(TOKEN_KEY);
}
export async function authToken(): Promise<string | null> {
  return storedToken() || (await getBetterAuthToken());
}

export class ApiError extends Error { status: number; constructor(msg: string, status: number) { super(msg); this.status = status; } }

export async function api<T = any>(path: string, opts: RequestInit & { auth?: boolean } = {}): Promise<T> {
  const headers: Record<string, string> = { "Content-Type": "application/json", ...(opts.headers as any) };
  if (opts.auth !== false) {
    const t = await authToken();
    if (t) headers.Authorization = `Bearer ${t}`;
  }
  let res: Response;
  try {
    res = await fetch(`${API_URL}${path.startsWith("/") ? path : "/" + path}`, { ...opts, headers, cache: "no-store" });
  } catch {
    throw new ApiError("Cannot reach the server. Please check your connection and try again.", 0);
  }
  const text = await res.text();
  let data: any = null;
  try { data = text ? JSON.parse(text) : null; } catch { data = { message: text }; }
  if (!res.ok) throw new ApiError(data?.message || data?.error || `Request failed (${res.status})`, res.status);
  return data as T;
}

/** Try endpoints in order; only fall through on 404 (endpoint naming variants). */
export async function apiTry<T = any>(paths: string[], opts: RequestInit & { auth?: boolean } = {}): Promise<T> {
  let last: any;
  for (const p of paths) {
    try { return await api<T>(p, opts); } catch (e: any) { last = e; if (e?.status !== 404) throw e; }
  }
  throw last;
}

export const post = (path: string, body: any, auth = true) => api(path, { method: "POST", body: JSON.stringify(body), auth });
export const patch = (path: string, body: any = {}) => api(path, { method: "PATCH", body: JSON.stringify(body) });
export const put = (path: string, body: any) => api(path, { method: "PUT", body: JSON.stringify(body) });
export const del = (path: string) => api(path, { method: "DELETE" });

/** Normalise list responses: [], {data:[]}, {categories:[]}, {data:{items:[]}}, paginated {data:[],total} */
export function listFrom(data: any, keys: string[] = []): any[] {
  if (Array.isArray(data)) return data;
  if (!data || typeof data !== "object") return [];
  for (const k of [...keys, "data", "items", "results", "docs"]) {
    if (Array.isArray(data[k])) return data[k];
    if (data[k] && typeof data[k] === "object") { const inner = listFrom(data[k], keys); if (inner.length) return inner; }
  }
  return [];
}
export function objFrom(data: any, keys: string[] = []): any {
  if (!data || typeof data !== "object") return data;
  for (const k of [...keys, "data", "result"]) if (data[k] && typeof data[k] === "object" && !Array.isArray(data[k])) return data[k];
  return data;
}
export function totalFrom(data: any, fallback: number): number {
  return Number(data?.total ?? data?.pagination?.total ?? data?.meta?.total ?? data?.data?.total ?? fallback);
}
export const qs = (params: Record<string, any>) => {
  const p = new URLSearchParams();
  Object.entries(params).forEach(([k, v]) => { if (v !== undefined && v !== null && v !== "") p.set(k, String(v)); });
  const s = p.toString(); return s ? `?${s}` : "";
};
