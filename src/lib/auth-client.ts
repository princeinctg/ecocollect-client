import { createAuthClient } from "better-auth/react";
import { jwtClient } from "better-auth/client/plugins";

export const authClient = createAuthClient({
  // Strip trailing slash(es): a pasted "https://…vercel.app/" value must
  // not produce double-slash auth URLs. Unset = same origin (correct for
  // both the Vercel and Render frontends).
  baseURL: process.env.NEXT_PUBLIC_BETTER_AUTH_URL?.trim().replace(/\/+$/, "") || undefined,
  plugins: [jwtClient()],
});
export const { useSession, signIn, signUp, signOut, getSession } = authClient;

let cached: { token: string; exp: number } | null = null;
export async function getBetterAuthToken(): Promise<string | null> {
  if (cached && cached.exp > Date.now() + 30000) return cached.token;
  try {
    const { data } = await authClient.token();
    if (!data?.token) return null;
    let exp = Date.now() + 50 * 60 * 1000;
    try { const p = JSON.parse(atob(data.token.split(".")[1])); if (p.exp) exp = p.exp * 1000; } catch {}
    cached = { token: data.token, exp };
    return data.token;
  } catch { return null; }
}
export function clearTokenCache() { cached = null; }
