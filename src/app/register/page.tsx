"use client";
import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Loader2, Recycle } from "lucide-react";
import PublicLayout from "@/components/PublicLayout";
import { btn, input, label, FieldError, emailOk } from "@/components/ui";
import { post, objFrom } from "@/lib/api";
import { authClient, getBetterAuthToken } from "@/lib/auth-client";
import { useAuth } from "@/context/AuthContext";

export default function Register() {
  const [form, setForm] = useState({ name: "", email: "", password: "", phone: "" });
  const [errors, setErrors] = useState<any>({}); const [busy, setBusy] = useState(false); const [gBusy, setGBusy] = useState(false);
  const router = useRouter(); const { setAuth } = useAuth();
  const set = (k: string, v: string) => setForm((f) => ({ ...f, [k]: v }));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const er: any = {};
    if (form.name.trim().length < 2) er.name = "Enter your full name.";
    if (!emailOk(form.email)) er.email = "Enter a valid email address.";
    if (form.password.length < 6) er.password = "Password must be at least 6 characters.";
    if (form.phone.replace(/\D/g, "").length < 10) er.phone = "Enter a valid phone number.";
    setErrors(er); if (Object.keys(er).length) return;
    setBusy(true);
    const payload = { name: form.name.trim(), email: form.email.trim(), password: form.password, phone: form.phone.trim() };
    try {
      // Better Auth first (Customer role is forced server-side, input:false)
      const { data, error } = await authClient.signUp.email(payload as any);
      if (error || !data?.user) throw new Error(error?.message || "Registration failed");
      const baToken = await getBetterAuthToken();
      if (baToken) setAuth(baToken, { id: data.user.id, name: data.user.name, email: data.user.email, image: data.user.image || undefined, role: "customer", phone: form.phone.trim() } as any);
      toast.success("Account created! Welcome to EcoCollect.");
      router.push("/dashboard");
    } catch (err: any) {
      // Fallback: Express register (also Customer-only)
      try {
        const data: any = await post("/api/auth/register", payload, false);
        const token = data?.token || data?.data?.token;
        const user = data?.data?.user || data?.user || objFrom(data, ["user"]);
        if (token && user?.email) { setAuth(token, { ...user, role: "customer" }); toast.success("Account created! Welcome to EcoCollect."); router.push("/dashboard"); }
        else { toast.success("Account created! Please log in."); router.push("/login"); }
      } catch (e2: any) { toast.error(e2.message || err.message || "Registration failed. Try again."); }
    } finally { setBusy(false); }
  };
  const google = async () => {
    setGBusy(true);
    try { const { error } = await authClient.signIn.social({ provider: "google", callbackURL: "/dashboard" }); if (error) throw new Error(error.message || "Google sign-in is not configured."); }
    catch (e: any) { toast.error(e.message || "Google sign-in unavailable."); setGBusy(false); }
  };
  return <PublicLayout><div className="mx-auto max-w-md px-4 py-14">
    <div className="rounded-3xl border border-eco-100 bg-white p-7 shadow-sm">
      <div className="mb-6 text-center"><span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-eco-600 text-white"><Recycle className="h-8 w-8" /></span>
        <h1 className="mt-4 text-2xl font-extrabold">Create your account</h1>
        <p className="mt-1 text-sm text-gray-500">Register as a Customer and request your first pickup</p></div>
      <form onSubmit={submit} noValidate className="space-y-4">
        {([["name", "Full name", "text", "Your full name", "name"], ["email", "Email address", "email", "you@example.com", "email"],
           ["phone", "Phone number", "tel", "+880 1XXX-XXXXXX", "tel"], ["password", "Password", "password", "At least 6 characters", "new-password"]] as const).map(([k, l, t, ph, ac]) => (
          <div key={k}><label className={label} htmlFor={k}>{l}</label>
            <input id={k} type={t} value={(form as any)[k]} onChange={(e) => set(k, e.target.value)} className={input} placeholder={ph} autoComplete={ac} />
            <FieldError msg={errors[k]} /></div>))}
        <button className={`${btn} w-full py-3`} disabled={busy}>{busy && <Loader2 className="h-4 w-4 animate-spin" />} Register</button>
      </form>
      <div className="my-5 flex items-center gap-3 text-xs font-semibold text-gray-400"><span className="h-px flex-1 bg-gray-200" />OR<span className="h-px flex-1 bg-gray-200" /></div>
      <button onClick={google} disabled={gBusy} className="flex w-full items-center justify-center gap-3 rounded-lg border border-gray-300 py-3 text-sm font-semibold hover:bg-gray-50 disabled:opacity-50">
        {gBusy ? <Loader2 className="h-4 w-4 animate-spin" /> : <svg viewBox="0 0 24 24" className="h-5 w-5"><path fill="#4285F4" d="M23.5 12.3c0-.9-.1-1.5-.3-2.2H12v4.3h6.5c-.1 1.1-.8 2.7-2.4 3.8l3.7 2.9c2.3-2.1 3.7-5.2 3.7-8.8z"/><path fill="#34A853" d="M12 24c3.2 0 5.9-1.1 7.9-2.9l-3.7-2.9c-1 .7-2.4 1.2-4.2 1.2-3.2 0-5.9-2.1-6.8-5l-3.9 3C3.3 21.3 7.3 24 12 24z"/><path fill="#FBBC05" d="M5.2 14.4c-.2-.7-.4-1.5-.4-2.4s.1-1.7.4-2.4l-3.9-3C.5 8.2 0 10 0 12s.5 3.8 1.3 5.4l3.9-3z"/><path fill="#EA4335" d="M12 4.7c1.8 0 3 .8 3.7 1.4l3.3-3.2C17.9 1.1 15.2 0 12 0 7.3 0 3.3 2.7 1.3 6.6l3.9 3c.9-2.8 3.6-4.9 6.8-4.9z"/></svg>}
        Continue with Google</button>
      <p className="mt-6 text-center text-sm text-gray-600">Already have an account? <Link href="/login" className="font-bold text-eco-700 hover:underline">Login</Link></p>
    </div></div></PublicLayout>;
}
