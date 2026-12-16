import { createAuthClient } from "better-auth/react";
import { jwtClient } from "better-auth/client/plugins";

export const authClient = createAuthClient({
  baseURL: process.env.NEXT_PUBLIC_BETTER_AUTH_URL || undefined,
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
