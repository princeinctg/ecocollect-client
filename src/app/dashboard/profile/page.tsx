"use client";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";
import { btn, input, label, card, Skeleton, FieldError, emailOk } from "@/components/ui";
import { useAuth } from "@/context/AuthContext";
import { apiTry, objFrom, USER_KEY } from "@/lib/api";
import { ImageUpload } from "@/components/ImageUpload";

export default function Profile() {
  const { user } = useAuth();
  const [form, setForm] = useState({ name: "", email: "", phone: "", image: "" });
  const [loading, setLoading] = useState(true); const [busy, setBusy] = useState(false); const [errors, setErrors] = useState<any>({});
  useEffect(() => {
    if (user) setForm({ name: user.name || "", email: user.email || "", phone: user.phone || "", image: user.image || "" });
    apiTry(["/api/users/profile", "/api/profile", "/api/auth/me"]).then((d) => {
      const p = objFrom(d, ["user", "profile"]);
      if (p?.email) setForm({ name: p.name || "", email: p.email, phone: p.phone || "", image: p.image || "" });
    }).catch(() => {}).finally(() => setLoading(false));
  }, [user]);
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const er: any = {};
    if (form.name.trim().length < 2) er.name = "Enter your full name.";
    if (!emailOk(form.email)) er.email = "Enter a valid email address.";
    if (form.phone && form.phone.replace(/\D/g, "").length < 10) er.phone = "Enter a valid phone number.";
    setErrors(er); if (Object.keys(er).length) return;
    setBusy(true);
    try {
      await apiTry(["/api/auth/profile", "/api/profile"], { method: "PATCH", body: JSON.stringify({ name: form.name.trim(), phone: form.phone.trim(), image: form.image.trim() || undefined }) });
      if (user) localStorage.setItem(USER_KEY, JSON.stringify({ ...user, name: form.name.trim(), phone: form.phone.trim(), image: form.image.trim() || undefined }));
      toast.success("Profile updated.");
    } catch (err: any) { toast.error(err.message || "Could not update profile."); }
    finally { setBusy(false); }
  };
  if (loading) return <div className="mx-auto max-w-2xl space-y-4"><Skeleton className="h-32" /><Skeleton className="h-64" /></div>;
  return <div className="mx-auto max-w-2xl space-y-5">
    <h2 className="text-2xl font-extrabold">My Profile</h2>
    <div className={`${card} flex items-center gap-4`}>
      {form.image ? <img src={form.image} alt="" className="h-16 w-16 rounded-full object-cover" />
        : <span className="flex h-16 w-16 items-center justify-center rounded-full bg-eco-600 text-2xl font-bold text-white">{form.name?.[0]?.toUpperCase() || "U"}</span>}
      <div><p className="text-lg font-bold">{form.name}</p><p className="text-sm text-gray-500">{form.email}</p>
        <span className="mt-1 inline-block rounded-full bg-eco-100 px-2.5 py-0.5 text-xs font-bold capitalize text-eco-800">{user?.role}</span></div>
    </div>
    <form onSubmit={submit} noValidate className={`${card} space-y-4`}>
      <div><label className={label}>Full name *</label><input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className={input} /><FieldError msg={errors.name} /></div>
      <div><label className={label}>Email address</label><input value={form.email} disabled className={`${input} bg-gray-50 text-gray-500`} />
        <p className="mt-1 text-xs text-gray-400">Email cannot be changed.</p></div>
      <div><label className={label}>Phone number</label><input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className={input} placeholder="+880 1XXX-XXXXXX" /><FieldError msg={errors.phone} /></div>
      <ImageUpload labelText="Profile image (optional)" value={form.image} onChange={(url) => setForm({ ...form, image: url })} previewClass="h-24 w-24" />
      <button className={btn} disabled={busy}>{busy && <Loader2 className="h-4 w-4 animate-spin" />} Save Changes</button>
    </form>
  </div>;
}
