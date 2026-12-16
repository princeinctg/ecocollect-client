"use client";
import Link from "next/link";
import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";
import { Loader2, Recycle, ShieldCheck, Truck, User as UserIcon } from "lucide-react";
import PublicLayout from "@/components/PublicLayout";
import { btn, input, label, FieldError, emailOk } from "@/components/ui";
import { post, objFrom } from "@/lib/api";
import { authClient, getBetterAuthToken } from "@/lib/auth-client";
import { useAuth } from "@/context/AuthContext";
import { dashboardFor } from "@/lib/types";

const DEMOS = [
  { label: "Admin Demo", email: "admin@smartwaste.com", password: "Admin123", icon: ShieldCheck },
  { label: "Operator Demo", email: "operator@smartwaste.com", password: "Operator123", icon: Truck },
  { label: "Customer Demo", email: "customer@smartwaste.com", password: "Customer123", icon: UserIcon },
];

function LoginForm() {
  const [email, setEmail] = useState(""); const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<any>({}); const [busy, setBusy] = useState(false); const [gBusy, setGBusy] = useState(false);
  const router = useRouter(); const params = useSearchParams(); const { setAuth } = useAuth();

  const go = (role: string) => {
    const next = params.get("next");
    router.push(next && role === "customer" ? next : dashboardFor(role));
  };
  const expressLogin = async (em: string, pw: string) => {
    const data: any = await post("/api/auth/login", { email: em, password: pw }, false);
    const token = data?.token || data?.data?.token || data?.accessToken || data?.data?.accessToken;
    const user = data?.data?.user || data?.user || objFrom(data, ["user"]);
    if (!token || !user?.email) throw new Error("Unexpected login response from server.");
    setAuth(token, { ...user, role: user.role || "customer" });
    toast.success(`Welcome back, ${user.name || "there"}!`);
    go(user.role || "customer");
  };
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const er: any = {};
    if (!emailOk(email)) er.email = "Enter a valid email address.";
    if (password.length < 6) er.password = "Password must be at least 6 characters.";
    setErrors(er); if (Object.keys(er).length) return;
    setBusy(true);
    try { await expressLogin(email.trim(), password); }
    catch (err: any) {
      // Fall back to Better Auth (registered/Google users may not exist in Express login)
      try {
        const { data, error } = await authClient.signIn.email({ email: email.trim(), password });
        if (error || !data?.user) throw new Error(error?.message || err.message);
        const role = (data.user as any).role || "customer";
        const baToken = await getBetterAuthToken();
        if (baToken) setAuth(baToken, { id: data.user.id, name: data.user.name, email: data.user.email, image: data.user.image || undefined, role, phone: (data.user as any).phone || "" } as any);
        toast.success(`Welcome back, ${data.user.name}!`);
        go(role);
      } catch (e2: any) { toast.error(e2.message || "Login failed. Check your email and password."); }
    } finally { setBusy(false); }
  };
  const demo = (d: typeof DEMOS[number]) => { setEmail(d.email); setPassword(d.password); setErrors({}); toast.info(`${d.label} credentials filled — press Login.`); };
  const google = async () => {
    setGBusy(true);
    try {
      const { error } = await authClient.signIn.social({ provider: "google", callbackURL: "/dashboard" });
      if (error) throw new Error(error.message || "Google sign-in is not configured.");
    } catch (e: any) { toast.error(e.message || "Google sign-in unavailable."); setGBusy(false); }
  };
  return (
    <div className="mx-auto max-w-md px-4 py-14">
      <div className="rounded-3xl border border-eco-100 bg-white p-7 shadow-sm">
        <div className="mb-6 text-center"><span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-eco-600 text-white"><Recycle className="h-8 w-8" /></span>
          <h1 className="mt-4 text-2xl font-extrabold">Welcome back</h1><p className="mt-1 text-sm text-gray-500">Log in to your EcoCollect account</p></div>
        <div className="mb-5 grid grid-cols-3 gap-2">
          {DEMOS.map((d) => <button key={d.label} type="button" onClick={() => demo(d)}
            className="flex flex-col items-center gap-1.5 rounded-xl border border-eco-200 bg-eco-50 px-2 py-3 text-xs font-bold text-eco-800 hover:bg-eco-100">
            <d.icon className="h-5 w-5" />{d.label}</button>)}
        </div>
        <form onSubmit={submit} noValidate className="space-y-4">
          <div><label className={label} htmlFor="email">Email address</label>
            <input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} className={input} placeholder="you@example.com" autoComplete="email" />
            <FieldError msg={errors.email} /></div>
          <div><label className={label} htmlFor="password">Password</label>
            <input id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} className={input} placeholder="••••••••" autoComplete="current-password" />
            <FieldError msg={errors.password} /></div>
          <button className={`${btn} w-full py-3`} disabled={busy}>{busy && <Loader2 className="h-4 w-4 animate-spin" />} Login</button>
        </form>
        <div className="my-5 flex items-center gap-3 text-xs font-semibold text-gray-400"><span className="h-px flex-1 bg-gray-200" />OR<span className="h-px flex-1 bg-gray-200" /></div>
        <button onClick={google} disabled={gBusy} className="flex w-full items-center justify-center gap-3 rounded-lg border border-gray-300 py-3 text-sm font-semibold hover:bg-gray-50 disabled:opacity-50">
          {gBusy ? <Loader2 className="h-4 w-4 animate-spin" /> : <svg viewBox="0 0 24 24" className="h-5 w-5"><path fill="#4285F4" d="M23.5 12.3c0-.9-.1-1.5-.3-2.2H12v4.3h6.5c-.1 1.1-.8 2.7-2.4 3.8l3.7 2.9c2.3-2.1 3.7-5.2 3.7-8.8z"/><path fill="#34A853" d="M12 24c3.2 0 5.9-1.1 7.9-2.9l-3.7-2.9c-1 .7-2.4 1.2-4.2 1.2-3.2 0-5.9-2.1-6.8-5l-3.9 3C3.3 21.3 7.3 24 12 24z"/><path fill="#FBBC05" d="M5.2 14.4c-.2-.7-.4-1.5-.4-2.4s.1-1.7.4-2.4l-3.9-3C.5 8.2 0 10 0 12s.5 3.8 1.3 5.4l3.9-3z"/><path fill="#EA4335" d="M12 4.7c1.8 0 3 .8 3.7 1.4l3.3-3.2C17.9 1.1 15.2 0 12 0 7.3 0 3.3 2.7 1.3 6.6l3.9 3c.9-2.8 3.6-4.9 6.8-4.9z"/></svg>}
          Continue with Google</button>
        <p className="mt-6 text-center text-sm text-gray-600">New to EcoCollect? <Link href="/register" className="font-bold text-eco-700 hover:underline">Create an account</Link></p>
      </div></div>
  );
}
export default function Login() {
  return <PublicLayout><Suspense fallback={<div className="mx-auto max-w-md px-4 py-14"><div className="h-96 animate-pulse rounded-3xl bg-eco-100" /></div>}><LoginForm /></Suspense></PublicLayout>;
}
