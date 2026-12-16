"use client";
import Link from "next/link";
import { useState } from "react";
import { CheckCircle2, Recycle } from "lucide-react";
import PublicLayout from "@/components/PublicLayout";
import CategoryCard, { examplesOf, usePickupHref } from "@/components/CategoryCard";
import { SkeletonGrid, Empty, ErrorBox, Modal, btn } from "@/components/ui";
import { useCategories } from "@/lib/hooks";
import { Category, idOf, imageOf, priceOf, money } from "@/lib/types";

export default function WasteCategories() {
  const { data, loading, error, reload } = useCategories();
  const [selected, setSelected] = useState<Category | null>(null);
  const pickup = usePickupHref();
  return <PublicLayout>
    <section className="bg-eco-950"><div className="mx-auto max-w-7xl px-4 py-16 text-center sm:px-6">
      <h1 className="text-4xl font-extrabold text-white">Waste Categories</h1>
      <p className="mx-auto mt-3 max-w-2xl text-eco-100">Everything we currently collect, with per-kilogram pricing. Final fees are based on the actual weight recorded at pickup.</p>
    </div></section>
    <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
      {loading ? <SkeletonGrid /> : error ? <ErrorBox msg={error} retry={reload} />
        : data.length === 0 ? <Empty msg="No active waste categories yet" sub="Please check back soon — categories are published by our admin team." />
        : <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{data.map((c) => <CategoryCard key={idOf(c)} c={c} showPrice onLearnMore={setSelected} />)}</div>}
    </div>
    <Modal open={!!selected} onClose={() => setSelected(null)} title={selected?.name || "Category"} wide>
      {selected && <div>
        {imageOf(selected) ? <img src={imageOf(selected)} alt={selected.name} className="mb-5 h-60 w-full rounded-2xl object-cover" />
          : <div className="mb-5 flex h-44 items-center justify-center rounded-2xl bg-eco-100 text-eco-500"><Recycle className="h-14 w-14" /></div>}
        <p className="leading-relaxed text-gray-700">{selected.description || "Collected and processed responsibly by EcoCollect."}</p>
        {priceOf(selected) > 0 && <p className="mt-4 text-xl font-extrabold text-eco-700">{money(priceOf(selected))}<span className="text-sm font-semibold text-gray-500"> / kg collection price</span></p>}
        {examplesOf(selected).length > 0 && <div className="mt-5"><h4 className="font-bold">Accepted examples</h4>
          <ul className="mt-2 grid gap-2 sm:grid-cols-2">{examplesOf(selected).map((e) =>
            <li key={e} className="flex items-center gap-2 text-sm text-gray-700"><CheckCircle2 className="h-4 w-4 shrink-0 text-eco-600" />{e}</li>)}</ul></div>}
        <Link href={pickup} className={`${btn} mt-7 w-full sm:w-auto`}>Request Pickup</Link>
      </div>}
    </Modal>
  </PublicLayout>;
}
