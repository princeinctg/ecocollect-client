"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Leaf, Menu, X, ChevronDown, LayoutDashboard, User as UserIcon, LogOut } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { dashboardFor } from "@/lib/types";

const links = [{ href: "/", label: "Home" }, { href: "/about", label: "About Us" }, { href: "/services", label: "Services" }, { href: "/waste-categories", label: "Categories" }];
export const Logo = ({ light }: { light?: boolean }) => (
  <Link href="/" className="flex items-center gap-2">
    <span className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-eco-400 to-eco-700 text-white shadow-sm"><Leaf className="h-6 w-6" /></span>
    <span className="leading-none"><span className={`text-xl font-extrabold tracking-tight ${light ? "text-white" : "text-eco-950"}`}>Eco<span className="text-eco-600">Collect</span></span><span className={`mt-0.5 block text-[10px] font-medium ${light ? "text-eco-200" : "text-gray-500"}`}>Smart Waste Collection &amp; Recycling</span></span>
  </Link>
);

export default function Navbar() {
  const { user, loading, logout } = useAuth();
  const [open, setOpen] = useState(false); const [drop, setDrop] = useState(false);
  const ref = useRef<HTMLDivElement>(null); const pathname = usePathname(); const router = useRouter();
  useEffect(() => { setOpen(false); setDrop(false); }, [pathname]);
  useEffect(() => {
    const h = (e: MouseEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) setDrop(false); };
    document.addEventListener("mousedown", h); return () => document.removeEventListener("mousedown", h);
  }, []);
  const profileHref = user?.role === "customer" ? "/dashboard/profile" : dashboardFor(user?.role);
  return (
    <header className="sticky top-0 z-50 border-b border-eco-100 bg-white/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
        <Logo />
        <nav className="hidden items-center gap-7 md:flex">
          {links.map((l) => <Link key={l.href} href={l.href} className={`border-b-2 pb-1 text-sm font-semibold hover:text-eco-600 ${pathname === l.href ? "border-eco-500 text-eco-600" : "border-transparent text-gray-800"}`}>{l.label}</Link>)}
        </nav>
        <div className="hidden items-center gap-3 md:flex">
          {loading ? <div className="h-9 w-32 animate-pulse rounded-lg bg-eco-100" /> : user ? (<>
            <Link href={dashboardFor(user.role)} className="inline-flex items-center gap-2 rounded-full bg-eco-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-eco-700"><LayoutDashboard className="h-4 w-4" /> Dashboard</Link>
            <div className="relative" ref={ref}>
              <button onClick={() => setDrop(!drop)} className="flex items-center gap-2 rounded-full border border-eco-100 py-1 pl-1 pr-2 hover:bg-eco-50">
                {user.image ? <img src={user.image} alt="" className="h-8 w-8 rounded-full object-cover" /> :
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-eco-600 text-sm font-bold text-white">{user.name?.[0]?.toUpperCase() || "U"}</span>}
                <span className="max-w-[120px] truncate text-sm font-semibold text-gray-800">{user.name}</span><ChevronDown className="h-4 w-4 text-gray-500" />
              </button>
              {drop && <div className="absolute right-0 mt-2 w-56 overflow-hidden rounded-xl border border-gray-100 bg-white shadow-lg">
                <div className="border-b px-4 py-3"><p className="truncate text-sm font-bold">{user.name}</p><p className="truncate text-xs text-gray-500">{user.email}</p>
                  <span className="mt-1 inline-block rounded-full bg-eco-100 px-2 py-0.5 text-[11px] font-bold capitalize text-eco-800">{user.role}</span></div>
                <Link href={profileHref} className="flex items-center gap-2 px-4 py-2.5 text-sm hover:bg-eco-50"><UserIcon className="h-4 w-4" /> Profile</Link>
                <Link href={dashboardFor(user.role)} className="flex items-center gap-2 px-4 py-2.5 text-sm hover:bg-eco-50"><LayoutDashboard className="h-4 w-4" /> Dashboard</Link>
                <button onClick={logout} className="flex w-full items-center gap-2 px-4 py-2.5 text-left text-sm text-red-600 hover:bg-red-50"><LogOut className="h-4 w-4" /> Logout</button>
              </div>}
            </div></>) : (<>
            <Link href="/login" className="px-2 py-2 text-sm font-semibold text-gray-800 hover:text-eco-600">Login</Link>
            <Link href="/register" className="rounded-full bg-gradient-to-r from-eco-500 to-eco-700 px-6 py-2.5 text-sm font-semibold text-white shadow-md shadow-eco-200 hover:opacity-95">Register</Link></>)}
        </div>
        <button className="rounded-lg p-2 hover:bg-eco-50 md:hidden" onClick={() => setOpen(!open)} aria-label="Menu">{open ? <X /> : <Menu />}</button>
      </div>
      {open && <div className="border-t border-eco-100 bg-white px-4 py-4 md:hidden">
        <div className="flex flex-col gap-1">
          {links.map((l) => <Link key={l.href} href={l.href} className="rounded-lg px-3 py-2.5 font-semibold text-gray-700 hover:bg-eco-50">{l.label}</Link>)}
          {user ? <>
            <div className="px-3 py-2 text-sm text-gray-500">{user.name} · <span className="capitalize">{user.role}</span></div>
            <Link href={dashboardFor(user.role)} className="rounded-lg px-3 py-2.5 font-semibold text-eco-700 hover:bg-eco-50">Dashboard</Link>
            <Link href={profileHref} className="rounded-lg px-3 py-2.5 font-semibold text-gray-700 hover:bg-eco-50">Profile</Link>
            <button onClick={logout} className="rounded-lg px-3 py-2.5 text-left font-semibold text-red-600 hover:bg-red-50">Logout</button>
          </> : <div className="mt-2 flex gap-3">
            <Link href="/login" className="flex-1 rounded-lg border border-eco-600 px-4 py-2.5 text-center font-semibold text-eco-700">Login</Link>
            <Link href="/register" className="flex-1 rounded-lg bg-eco-600 px-4 py-2.5 text-center font-semibold text-white">Register</Link></div>}
        </div></div>}
    </header>
  );
}
