"use client";
import Link from "next/link";
import { Truck, Recycle, Building2, Home } from "lucide-react";
import PublicLayout from "@/components/PublicLayout";
import CategoryCard, { usePickupHref } from "@/components/CategoryCard";
import { SkeletonGrid, Empty, ErrorBox } from "@/components/ui";
import { useCategories } from "@/lib/hooks";
import { idOf } from "@/lib/types";

export default function Services() {
  const { data, loading, error, reload } = useCategories();
  const pickup = usePickupHref();
  return <PublicLayout>
    <section className="bg-eco-950"><div className="mx-auto max-w-7xl px-4 py-16 text-center sm:px-6">
      <h1 className="text-4xl font-extrabold text-white">Our Services</h1>
      <p className="mx-auto mt-3 max-w-2xl text-eco-100">Doorstep waste collection and responsible recycling for households and businesses. Available services below come directly from our active waste categories.</p>
    </div></section>
    <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
      <div className="mb-12 grid gap-5 md:grid-cols-3">
        {[[Home, "Household Collection", "Scheduled pickup of sorted household waste from your door."],
          [Building2, "Business Collection", "Regular collection for shops, offices and restaurants with recorded weights."],
          [Recycle, "Sorting & Recycling", "Collected waste is sorted into recyclable and non-recyclable streams."]].map(([Icon, t, d]: any) => (
          <div key={t} className="rounded-2xl border border-eco-100 bg-white p-6 shadow-sm">
            <div className="mb-4 inline-flex rounded-xl bg-eco-50 p-3 text-eco-600"><Icon className="h-7 w-7" /></div>
            <h2 className="font-bold">{t}</h2><p className="mt-2 text-sm text-gray-600">{d}</p>
            <Link href={pickup} className="mt-4 inline-flex items-center gap-2 font-semibold text-eco-700 hover:underline"><Truck className="h-4 w-4" /> Request Pickup</Link></div>))}
      </div>
      <h2 className="mb-6 text-2xl font-extrabold text-eco-950">Collection Services by Category</h2>
      {loading ? <SkeletonGrid /> : error ? <ErrorBox msg={error} retry={reload} />
        : data.length === 0 ? <Empty msg="No services available yet" sub="Active waste categories will appear here once published." />
        : <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{data.map((c) => <CategoryCard key={idOf(c)} c={c} showPrice />)}</div>}
    </div>
  </PublicLayout>;
}
