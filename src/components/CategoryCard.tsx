"use client";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, Recycle } from "lucide-react";
import { Category, imageOf, priceOf, money } from "@/lib/types";
import { useAuth } from "@/context/AuthContext";
import { Tilt } from "./motion";

export const pickupHref = (user: any) => user?.role === "customer" ? "/dashboard/request-pickup" : user ? "/dashboard" : "/login?next=/dashboard/request-pickup";
export function usePickupHref() { const { user } = useAuth(); return pickupHref(user); }

export default function CategoryCard({ c, onLearnMore, showPrice }: { c: Category; onLearnMore?: (c: Category) => void; showPrice?: boolean }) {
  const href = usePickupHref(); const img = imageOf(c);
  return <Tilt className="h-full"><motion.article initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.35 }} whileHover={{ y: -6 }}
    className="flex h-full flex-col overflow-hidden rounded-3xl border border-eco-100 bg-white shadow-sm hover:shadow-xl">
    {img ? <img src={img} alt={c.name} className="h-44 w-full object-cover" loading="lazy" />
      : <div className="flex h-44 w-full items-center justify-center bg-eco-100 text-eco-500"><Recycle className="h-14 w-14" /></div>}
    <div className="flex flex-1 flex-col p-5">
      <h3 className="text-lg font-bold text-gray-900">{c.name}</h3>
      <p className="mt-1.5 line-clamp-3 flex-1 text-sm leading-relaxed text-gray-600">{c.description || "Collected and processed responsibly by EcoCollect."}</p>
      {showPrice && priceOf(c) > 0 && <p className="mt-3 font-extrabold text-eco-700">{money(priceOf(c))}<span className="text-sm font-semibold text-gray-500"> / kg</span></p>}
      <div className="mt-4 flex flex-wrap gap-2">
        {onLearnMore
          ? <button onClick={() => onLearnMore(c)} className="inline-flex items-center gap-1.5 rounded-lg border border-eco-600 px-3.5 py-2 text-sm font-semibold text-eco-700 hover:bg-eco-50">Learn More <ArrowRight className="h-4 w-4" /></button>
          : <Link href="/waste-categories" className="inline-flex items-center gap-1.5 rounded-lg border border-eco-600 px-3.5 py-2 text-sm font-semibold text-eco-700 hover:bg-eco-50">Learn More <ArrowRight className="h-4 w-4" /></Link>}
        <Link href={href} className="rounded-lg bg-eco-600 px-3.5 py-2 text-sm font-semibold text-white hover:bg-eco-700">Request Pickup</Link>
      </div>
    </div></motion.article></Tilt>;
}
export const examplesOf = (c: Category): string[] => {
  const e: any = c.examples ?? c.acceptedExamples;
  if (Array.isArray(e)) return e; if (typeof e === "string") return e.split(",").map((s) => s.trim()).filter(Boolean); return [];
};
