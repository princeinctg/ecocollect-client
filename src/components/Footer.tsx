"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Mail, Phone, MapPin } from "lucide-react";
import { Logo } from "./Navbar";
import { api, listFrom } from "@/lib/api";
import { Category, idOf, isActive } from "@/lib/types";


const svgIcon = (path: string) => (
  <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current"><path d={path} /></svg>
);
const Facebook = () => svgIcon("M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z");
const Instagram = () => svgIcon("M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838a6.162 6.162 0 1 0 0 12.324 6.162 6.162 0 0 0 0-12.324zm0 10.162a4 4 0 1 1 0-8 4 4 0 0 1 0 8zm6.406-11.845a1.44 1.44 0 1 0 0 2.881 1.44 1.44 0 0 0 0-2.88z");
const Linkedin = () => svgIcon("M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 1 1 0-4.124 2.062 2.062 0 0 1 0 4.124zM7.119 20.452H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z");
const Youtube = () => svgIcon("M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z");

const XLogo = () => (
  <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current" aria-label="X"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" /></svg>
);

export default function Footer() {
  const [cats, setCats] = useState<Category[]>([]);
  useEffect(() => { api("/api/categories", { auth: false }).then((d) => setCats(listFrom(d, ["categories"]).filter(isActive).slice(0, 6))).catch(() => {}); }, []);
  return (
    <footer className="bg-eco-950 text-eco-100">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-2 lg:grid-cols-4">
        <div><Logo light />
          <p className="mt-4 text-sm leading-relaxed text-eco-200">EcoCollect makes waste collection easy for households and businesses — request a pickup, pay online, and let us sort and recycle responsibly.</p>
          <div className="mt-5 flex gap-3">
            {[["Facebook", <Facebook key="f" />], ["X", <XLogo key="x" />], ["Instagram", <Instagram key="i" />], ["LinkedIn", <Linkedin key="l" />], ["YouTube", <Youtube key="y" />]].map(([name, icon]: any) => (
              <a key={name} href="#" aria-label={name} className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 hover:bg-eco-600">{icon}</a>))}
          </div></div>
        <div><h4 className="font-bold text-white">Quick Links</h4><ul className="mt-4 space-y-2.5 text-sm">
          {[["/", "Home"], ["/about", "About Us"], ["/services", "Services"], ["/waste-categories", "Waste Categories"], ["/login", "Login"], ["/register", "Register"]].map(([h, l]) =>
            <li key={h}><Link href={h} className="hover:text-white">{l}</Link></li>)}</ul></div>
        <div><h4 className="font-bold text-white">Waste Categories</h4><ul className="mt-4 space-y-2.5 text-sm">
          {cats.length ? cats.map((c) => <li key={idOf(c)}><Link href="/waste-categories" className="hover:text-white">{c.name}</Link></li>)
            : <li><Link href="/waste-categories" className="hover:text-white">View all categories</Link></li>}</ul></div>
        <div><h4 className="font-bold text-white">Contact Us</h4><ul className="mt-4 space-y-3 text-sm">
          <li className="flex gap-2"><MapPin className="h-4 w-4 shrink-0 text-eco-400" /> Dhaka, Bangladesh</li>
          <li className="flex gap-2"><Mail className="h-4 w-4 shrink-0 text-eco-400" /><a href="mailto:support@ecocollect.example" className="hover:text-white">support@ecocollect.example</a></li>
          <li className="flex gap-2"><Phone className="h-4 w-4 shrink-0 text-eco-400" /><a href="tel:+8801700000000" className="hover:text-white">+880 1700-000000</a></li></ul>
          <div className="mt-5 flex gap-4 text-sm"><Link href="/privacy" className="hover:text-white">Privacy Policy</Link><Link href="/terms" className="hover:text-white">Terms &amp; Conditions</Link></div></div>
      </div>
      <div className="border-t border-white/10 py-5 text-center text-sm text-eco-300">© {new Date().getFullYear()} EcoCollect. All rights reserved.</div>
    </footer>
  );
}
