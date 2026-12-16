"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ReactNode, useEffect, useRef, useState } from "react";
import { Menu, X, Bell, LogOut, CheckCheck } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { Logo } from "./Navbar";
import { api, patch, listFrom } from "@/lib/api";
import { NotificationItem, Role, fmtDate, idOf } from "@/lib/types";
import { Skeleton } from "./ui";

export interface NavItem { href: string; label: string; icon: ReactNode; }

function Notifications() {
  const [open, setOpen] = useState(false); const [items, setItems] = useState<NotificationItem[]>([]); const [loading, setLoading] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const load = async () => { setLoading(true); try { const d = await api("/api/notifications"); setItems(listFrom(d, ["notifications"])); } catch {} finally { setLoading(false); } };
  useEffect(() => { load(); }, []);
  useEffect(() => { const h = (e: MouseEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false); }; document.addEventListener("mousedown", h); return () => document.removeEventListener("mousedown", h); }, []);
  const unread = items.filter((n) => !(n.isRead ?? n.read)).length;
  const markRead = async (n: NotificationItem) => {
    setItems((xs) => xs.map((x) => idOf(x) === idOf(n) ? { ...x, isRead: true, read: true } : x));
    try { await patch(`/api/notifications/${idOf(n)}/read`); } catch {}
  };
  const markAll = async () => { setItems((xs) => xs.map((x) => ({ ...x, isRead: true, read: true }))); try { await patch("/api/notifications/read-all"); } catch {} };
  return <div className="relative" ref={ref}>
    <button onClick={() => { setOpen(!open); if (!open) load(); }} aria-label="Notifications" className="relative rounded-full p-2.5 hover:bg-eco-50">
      <Bell className="h-5 w-5 text-gray-700" />
      {unread > 0 && <span className="absolute right-1 top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-600 px-1 text-[10px] font-bold text-white">{unread}</span>}
    </button>
    {open && <div className="absolute right-0 z-50 mt-2 w-[min(340px,calc(100vw-2rem))] overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-xl">
      <div className="flex items-center justify-between border-b px-4 py-3"><p className="font-bold">Notifications</p>
        {unread > 0 && <button onClick={markAll} className="flex items-center gap-1 text-xs font-semibold text-eco-700 hover:underline"><CheckCheck className="h-3.5 w-3.5" /> Mark all read</button>}</div>
      <div className="max-h-80 overflow-y-auto">
        {loading ? <div className="space-y-2 p-4"><Skeleton className="h-12" /><Skeleton className="h-12" /></div>
        : items.length === 0 ? <p className="px-4 py-8 text-center text-sm text-gray-500">No notifications yet.</p>
        : items.map((n) => { const read = n.isRead ?? n.read; return (
          <button key={idOf(n)} onClick={() => markRead(n)} className={`block w-full border-b px-4 py-3 text-left hover:bg-eco-50 ${read ? "opacity-70" : "bg-eco-50/60"}`}>
            <p className="text-sm font-semibold text-gray-900">{n.title || "Notification"}{!read && <span className="ml-2 inline-block h-2 w-2 rounded-full bg-eco-500" />}</p>
            {n.message && <p className="mt-0.5 text-sm text-gray-600">{n.message}</p>}
            <p className="mt-1 text-xs text-gray-400">{fmtDate(n.createdAt)}</p></button>); })}
      </div></div>}
  </div>;
}

export default function DashboardShell({ role, title, nav, children }: { role: Role; title: string; nav: NavItem[]; children: ReactNode }) {
  const { user, loading, logout } = useAuth(); const router = useRouter(); const pathname = usePathname();
  const [open, setOpen] = useState(false);
  useEffect(() => {
    if (loading) return;
    if (!user) router.replace(`/login?next=${encodeURIComponent(pathname)}`);
    else if (user.role !== role) router.replace("/access-denied");
  }, [loading, user, role, router, pathname]);
  useEffect(() => setOpen(false), [pathname]);

  if (loading || !user || user.role !== role)
    return <div className="mx-auto max-w-7xl space-y-5 px-4 py-10"><Skeleton className="h-10 w-64" /><div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">{[1,2,3,4].map(i => <Skeleton key={i} className="h-28" />)}</div><Skeleton className="h-72" /></div>;

  const sidebar = <div className="flex h-full flex-col">
    <div className="px-5 py-5"><Logo /></div>
    <div className="mx-4 mb-4 flex items-center gap-3 rounded-2xl bg-eco-50 p-3">
      {user.image ? <img src={user.image} alt="" className="h-10 w-10 rounded-full object-cover" /> :
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-eco-600 font-bold text-white">{user.name?.[0]?.toUpperCase()}</span>}
      <div className="min-w-0"><p className="truncate text-sm font-bold">{user.name}</p><p className="truncate text-xs capitalize text-gray-500">{user.role}</p></div>
    </div>
    <nav className="flex-1 space-y-1 px-3">
      {nav.map((n) => { const active = pathname === n.href || (n.href.split("/").length > 2 && pathname.startsWith(n.href + "/")); return (
        <Link key={n.href} href={n.href} className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold ${active ? "bg-eco-600 text-white" : "text-gray-700 hover:bg-eco-50"}`}>
          <span className="[&>svg]:h-5 [&>svg]:w-5">{n.icon}</span>{n.label}</Link>); })}
    </nav>
    <div className="p-3"><button onClick={logout} className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold text-red-600 hover:bg-red-50"><LogOut className="h-5 w-5" /> Logout</button></div>
  </div>;

  return <div className="min-h-screen bg-eco-50/50 lg:flex">
    <aside className="sticky top-0 hidden h-screen w-72 shrink-0 border-r border-eco-100 bg-white lg:block">{sidebar}</aside>
    {open && <div className="fixed inset-0 z-[65] lg:hidden"><div className="absolute inset-0 bg-black/50" onClick={() => setOpen(false)} />
      <aside className="absolute left-0 top-0 h-full w-72 max-w-[85vw] bg-white shadow-xl">{sidebar}</aside></div>}
    <div className="min-w-0 flex-1">
      <div className="sticky top-0 z-40 flex h-16 items-center justify-between gap-3 border-b border-eco-100 bg-white/95 px-4 backdrop-blur sm:px-6">
        <div className="flex items-center gap-3">
          <button className="rounded-lg p-2 hover:bg-eco-50 lg:hidden" onClick={() => setOpen(true)} aria-label="Open menu"><Menu /></button>
          <h1 className="truncate text-lg font-extrabold text-gray-900 sm:text-xl">{title}</h1>
        </div>
        <div className="flex items-center gap-2"><Notifications />
          <span className="hidden text-sm font-semibold text-gray-700 sm:block">{user.name}</span></div>
      </div>
      <main className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6">{children}</main>
    </div>
  </div>;
}
