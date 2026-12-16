import Link from "next/link";
import { Leaf, Target, Eye, Recycle, Users, ShieldCheck } from "lucide-react";
import PublicLayout from "@/components/PublicLayout";

export default function About() {
  return <PublicLayout>
    <section className="bg-eco-950"><div className="mx-auto max-w-7xl px-4 py-16 text-center sm:px-6">
      <h1 className="text-4xl font-extrabold text-white">About EcoCollect</h1>
      <p className="mx-auto mt-3 max-w-2xl text-eco-100">A smart waste collection and recycling platform helping households and businesses dispose of waste responsibly.</p>
    </div></section>
    <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
      <div className="grid items-center gap-10 lg:grid-cols-2">
        <img src="https://images.unsplash.com/photo-1604187351574-c75ca79f5807?auto=format&fit=crop&w=1200&q=80" alt="Recycling facility" className="h-80 w-full rounded-3xl object-cover shadow-lg" loading="lazy" />
        <div><h2 className="text-3xl font-extrabold text-eco-950">Making proper waste disposal the easy choice</h2>
          <p className="mt-4 leading-relaxed text-gray-700">Improper waste disposal pollutes our streets, rivers and soil — often simply because responsible options are hard to access. EcoCollect closes that gap: customers request a pickup online, our operators collect and weigh the waste at the door, payment happens securely online, and the collected material is sorted for recycling with a summary shared back to the customer.</p>
          <p className="mt-3 leading-relaxed text-gray-700">Admins manage categories, pricing and service areas; operators handle assigned collections and recycling records; customers track everything from one dashboard.</p>
          <Link href="/services" className="mt-6 inline-block rounded-xl bg-eco-600 px-6 py-3 font-bold text-white hover:bg-eco-700">Explore Our Services</Link></div>
      </div>
      <div className="mt-14 grid gap-5 md:grid-cols-3">
        {[[Target, "Our Mission", "Make waste collection effortless and recycling the default for every household and business we serve."],
          [Eye, "Our Vision", "Clean cities where valuable materials circulate back into use instead of ending up in landfill."],
          [Leaf, "Our Promise", "Transparent per-kilogram pricing, verified operators and traceable recycling records on every request."]].map(([Icon, t, d]: any) => (
          <div key={t} className="rounded-2xl border border-eco-100 bg-white p-6 shadow-sm">
            <div className="mb-4 inline-flex rounded-xl bg-eco-50 p-3 text-eco-600"><Icon className="h-7 w-7" /></div>
            <h3 className="font-bold">{t}</h3><p className="mt-2 text-sm leading-relaxed text-gray-600">{d}</p></div>))}
      </div>
      <div className="mt-14 grid gap-5 md:grid-cols-3">
        {[[Users, "For Customers", "Request pickups, track status, pay online and view recycling summaries."],
          [Recycle, "For Operators", "Manage assigned collections, record actual weights and recycling outcomes."],
          [ShieldCheck, "For Admins", "Control categories, pricing, areas, operators and every collection request."]].map(([Icon, t, d]: any) => (
          <div key={t} className="rounded-2xl bg-eco-50 p-6"><Icon className="h-8 w-8 text-eco-600" />
            <h3 className="mt-3 font-bold">{t}</h3><p className="mt-2 text-sm text-gray-600">{d}</p></div>))}
      </div>
    </div>
  </PublicLayout>;
}
