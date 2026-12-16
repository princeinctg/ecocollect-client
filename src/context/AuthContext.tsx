"use client";
import { createContext, useContext, useEffect, useState, ReactNode, useCallback } from "react";
import { useRouter } from "next/navigation";
import { authClient, clearTokenCache, getBetterAuthToken } from "@/lib/auth-client";
import { TOKEN_KEY, USER_KEY, API_URL } from "@/lib/api";
import { User, dashboardFor } from "@/lib/types";

interface Ctx { user: User | null; loading: boolean; setAuth: (token: string, user: User) => void; refresh: () => Promise<void>; logout: () => Promise<void>; }
const AuthCtx = createContext<Ctx>({ user: null, loading: true, setAuth: () => {}, refresh: async () => {}, logout: async () => {} });
export const useAuth = () => useContext(AuthCtx);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  const refresh = useCallback(async () => {
    try {
      const raw = localStorage.getItem(USER_KEY);
      const tok = localStorage.getItem(TOKEN_KEY);
      // A live Better Auth (Google/email) session wins over a stale local demo login.
      try {
        const { data: sess } = await authClient.getSession();
        if (sess?.user) {
          const localEmail = raw ? JSON.parse(raw)?.email : null;
          if (!tok || localEmail !== sess.user.email) {
            const u: User = { id: sess.user.id, name: sess.user.name, email: sess.user.email, image: sess.user.image || undefined, role: ((sess.user as any).role || "customer"), phone: (sess.user as any).phone || "" };
            const baTok = await getBetterAuthToken();
            if (baTok) localStorage.setItem(TOKEN_KEY, baTok);
            localStorage.setItem(USER_KEY, JSON.stringify(u));
            setUser(u); return;
          }
        }
      } catch {}
      if (raw && tok) {
        setUser(JSON.parse(raw));
        try {
          const res = await fetch(`${API_URL}/api/auth/me`, { headers: { Authorization: `Bearer ${tok}` }, cache: "no-store" });
          if (res.ok) { const d = await res.json(); const u = d?.data || d; if (u?.email) { const merged = { ...JSON.parse(raw), ...u }; setUser(merged); localStorage.setItem(USER_KEY, JSON.stringify(merged)); } }
        } catch {}
        return;
      }
      const { data } = await authClient.getSession();
      if (data?.user) {
        const u: User = { id: data.user.id, name: data.user.name, email: data.user.email, image: data.user.image || undefined, role: ((data.user as any).role || "customer"), phone: (data.user as any).phone || "" };
        setUser(u); localStorage.setItem(USER_KEY, JSON.stringify(u));
      } else setUser(null);
    } catch { setUser(null); } finally { setLoading(false); }
  }, []);

  useEffect(() => { refresh(); }, [refresh]);

  const setAuth = (token: string, u: User) => {
    localStorage.setItem(TOKEN_KEY, token);
    localStorage.setItem(USER_KEY, JSON.stringify(u));
    setUser(u); setLoading(false);
  };
  const logout = async () => {
    localStorage.removeItem(TOKEN_KEY); localStorage.removeItem(USER_KEY);
    clearTokenCache(); setUser(null);
    try { await authClient.signOut(); } catch {}
    router.push("/login");
  };
  return <AuthCtx.Provider value={{ user, loading, setAuth, refresh, logout }}>{children}</AuthCtx.Provider>;
}
export { dashboardFor };
