"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Truck, ShieldCheck, Leaf, Clock, Wallet, Recycle, ClipboardList, CheckCircle2, CalendarClock, CreditCard, Sprout, Quote, MapPin, Star } from "lucide-react";
import PublicLayout from "@/components/PublicLayout";
import CategoryCard, { usePickupHref } from "@/components/CategoryCard";
import { SkeletonGrid, Empty, ErrorBox } from "@/components/ui";
import { useCategories, useAreas } from "@/lib/hooks";
import { apiTry, objFrom } from "@/lib/api";
import { Reveal, Float, Counter, HoverCard, FloatingLeaves, Marquee, Wave, Magnetic } from "@/components/motion";
import { idOf } from "@/lib/types";

const Section = ({ title, sub, children, bg }: any) => (
  <section className={bg ? "bg-eco-50/70" : ""}><div className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
    <Reveal className="mx-auto mb-10 max-w-2xl text-center"><h2 className="eco-gradient-text eco-gradient-text-slow pb-1 text-3xl font-extrabold sm:text-4xl">{title}</h2>
    {sub && <p className="mt-3 text-gray-600">{sub}</p>}</Reveal>{children}</div></section>
);

export default function Home() {
  const { data: cats, loading, error, reload } = useCategories();
  const { data: areas } = useAreas();
  const pickup = usePickupHref();
  const [stats, setStats] = useState<any>(null);
  useEffect(() => { apiTry(["/api/stats/public", "/api/public/stats", "/api/stats"], { auth: false }).then((d) => setStats(objFrom(d, ["stats"]))).catch(() => setStats(null)); }, []);
  const statCards = stats ? [
    ["Collection requests", stats.totalRequests ?? stats.requests], ["Waste collected (kg)", stats.totalWasteCollected ?? stats.totalCollectedKg],
    ["Waste recycled (kg)", stats.totalRecycled ?? stats.totalRecycledKg], ["Happy customers", stats.totalCustomers ?? stats.customers],
  ].filter(([, v]) => v !== undefined && v !== null) : [];

  return <PublicLayout>
    {/* Hero — Design 1: clean green professional */}
    <section className="relative overflow-hidden bg-gradient-to-br from-white via-eco-50/70 to-eco-100/60">
      <FloatingLeaves /><div className="pointer-events-none absolute -left-24 top-24 h-72 w-72 rounded-full bg-eco-200/40 blur-3xl" />
      <div className="pointer-events-none absolute -right-16 bottom-0 h-80 w-80 rounded-full bg-eco-300/30 blur-3xl" />
      <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:py-24">
        <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.55 }}>
          <span className="inline-flex items-center gap-2 rounded-full bg-eco-100 px-4 py-1.5 text-sm font-semibold text-eco-800"><Leaf className="h-4 w-4" /> Smart Waste Collection &amp; Recycling Platform</span>
          <h1 className="mt-6 text-5xl font-extrabold leading-[1.05] tracking-tight text-eco-950 sm:text-6xl lg:text-7xl" aria-label="Clean City, Green Future">
            {["Clean", "City,"].map((w, i) => (
              <motion.span key={w} className="mr-3 inline-block sm:mr-4"
                initial={{ opacity: 0, y: 34, rotateX: -40 }} animate={{ opacity: 1, y: 0, rotateX: 0 }}
                transition={{ duration: 0.55, delay: 0.15 + i * 0.16, ease: "easeOut" }}>{w}</motion.span>))}
            <br />
            {["Green", "Future"].map((w, i) => (
              <motion.span key={w} className="eco-gradient-text mr-3 inline-block pb-2 sm:mr-4"
                initial={{ opacity: 0, y: 34, rotateX: -40 }} animate={{ opacity: 1, y: 0, rotateX: 0 }}
                transition={{ duration: 0.55, delay: 0.47 + i * 0.16, ease: "easeOut" }}>{w}</motion.span>))}
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-gray-600">EcoCollect makes waste collection smarter, faster and more sustainable. Schedule pickups, sort waste responsibly, and track your impact — all in one platform.</p>
          <div className="mt-9 flex flex-wrap gap-4">
            <Magnetic><motion.span className="inline-block" whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.98 }}>
              <Link href={pickup} className="inline-flex items-center gap-3 rounded-full bg-gradient-to-r from-eco-500 to-eco-700 py-2 pl-7 pr-2 font-bold text-white shadow-lg shadow-eco-200">
                Request Waste Pickup <span className="flex h-10 w-10 items-center justify-center rounded-full bg-white/25"><Truck className="h-5 w-5" /></span></Link></motion.span></Magnetic>
            <motion.span whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.98 }}>
              <Link href="/services" className="inline-flex items-center gap-3 rounded-full border border-eco-300 bg-white py-2 pl-7 pr-2 font-bold text-eco-900 shadow-sm">
                Explore Services <span className="flex h-10 w-10 items-center justify-center rounded-full bg-eco-50 text-eco-700">→</span></Link></motion.span>
          </div>
          <div className="mt-10 flex flex-wrap gap-x-8 gap-y-3 text-sm text-gray-600">
            <span className="inline-flex items-center gap-2"><ShieldCheck className="h-5 w-5 text-eco-600" /> Verified operators</span>
            <span className="inline-flex items-center gap-2"><Wallet className="h-5 w-5 text-eco-600" /> Fair per-kg pricing</span>
            <span className="inline-flex items-center gap-2"><Recycle className="h-5 w-5 text-eco-600" /> Traceable recycling</span>
          </div>
        </motion.div>
        <motion.div initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.6, delay: 0.15 }} className="relative">
          <img src="https://images.unsplash.com/photo-1532996122724-e3c354a0b15b?auto=format&fit=crop&w=1400&q=80" alt="Sorted recycling bins for waste collection"
            className="h-[420px] w-full rounded-[2rem] object-cover shadow-2xl shadow-eco-200 lg:h-[520px]" />
          <Float className="absolute right-4 top-4" delay={0.4}>
            <div className="flex items-center gap-3 rounded-2xl bg-white/95 px-4 py-3 shadow-lg backdrop-blur">
              <span className="flex h-11 w-11 items-center justify-center rounded-full bg-eco-500 text-white"><CalendarClock className="h-5 w-5" /></span>
              <span><span className="block text-xs font-medium text-gray-500">Next step</span><span className="block font-extrabold text-eco-950">Pickup scheduled</span></span>
            </div></Float>
          <Float className="absolute -left-2 bottom-10 sm:left-4">
            <div className="flex items-center gap-3 rounded-2xl bg-white/95 px-4 py-3 shadow-lg backdrop-blur">
              <span className="flex h-11 w-11 items-center justify-center rounded-full bg-eco-100 text-eco-700"><CheckCircle2 className="h-6 w-6" /></span>
              <span><span className="block font-extrabold text-eco-950">Pickup Completed</span><span className="block text-xs text-gray-500">Weighed · Paid · Sorted for recycling</span></span>
            </div></Float>
          <Float className="absolute bottom-4 right-4" delay={0.9}>
            <div className="flex items-center gap-2 rounded-2xl bg-white/95 px-4 py-2.5 shadow-lg backdrop-blur">
              <Leaf className="h-5 w-5 text-eco-600" /><span className="text-sm"><span className="block text-xs text-gray-500">Every kg sorted</span><b className="text-eco-950">Less landfill waste</b></span>
            </div></Float>
        </motion.div>
      </div>
    </section>

    <Marquee items={["Sort plastic, paper, glass & metal separately", "Rinse containers before pickup", "Flatten cardboard to save space",
      "Keep batteries & e-waste apart", "Reduce, reuse, then recycle", "Book a pickup in under a minute",
      ...(cats.length ? [`Now collecting: ${cats.map((c) => c.name).join(" · ")}`] : [])]} />
    <section className="bg-white"><div className="mx-auto grid max-w-7xl grid-cols-2 gap-6 px-4 py-10 text-center sm:px-6 lg:grid-cols-4">
      {([[cats.length, "Active waste categories"], [areas.length, "Active service areas"], [5, "Simple collection steps"], [3, "Dashboards: customer, operator, admin"]] as const).map(([v, l]) => (
        <Reveal key={l}><p className="eco-gradient-text text-4xl font-extrabold"><Counter value={v} /></p>
        <p className="mt-1 text-sm font-medium text-gray-500">{l}</p></Reveal>))}
    </div><Wave className="text-eco-50" /></section>

    {/* Dynamic categories */}
    <Section title="Sort Waste. Make a Difference." sub="Active collection categories, updated live by our team. Prices are per kilogram and confirmed on actual weight.">
      {loading ? <SkeletonGrid /> : error ? <ErrorBox msg={error} retry={reload} />
        : cats.length === 0 ? <Empty msg="No active waste categories yet" sub="Categories will appear here as soon as our team activates them." />
        : <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{cats.map((c) => <CategoryCard key={idOf(c)} c={c} showPrice />)}</div>}
    </Section>

    {/* Why choose us */}
    <Section bg title="Why Choose EcoCollect?" sub="A transparent, door-to-door service built for households and businesses.">
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {[[Truck, "Doorstep Pickup", "We come to your home or business at a time slot you choose — no trips to a dumping point."],
          [Wallet, "Fair, Transparent Pricing", "Clear per-kilogram rates. Your final fee is calculated from the actual weighed quantity, never guessed."],
          [ShieldCheck, "Verified Operators", "Assigned, accountable collection operators record actual weights and proof for every pickup."],
          [Recycle, "Real Recycling", "Collected waste is sorted into recyclable and non-recyclable, and you can see the recycling summary."]].map(([Icon, t, d]: any) => (
          <div key={t} className="rounded-3xl border border-eco-100 bg-white p-6 shadow-sm transition duration-300 hover:-translate-y-1.5 hover:shadow-xl"><div className="mb-4 inline-flex rounded-xl bg-eco-50 p-3 text-eco-600"><Icon className="h-7 w-7" /></div>
            <h3 className="font-bold text-gray-900">{t}</h3><p className="mt-2 text-sm leading-relaxed text-gray-600">{d}</p></div>))}
      </div>
    </Section>

    {/* How it works */}
    <Section title="Simple Steps to a Cleaner Tomorrow" sub="Getting started with EcoCollect is easy — from request to recycling in five simple steps.">
      <ol className="grid gap-5 sm:grid-cols-2 lg:grid-cols-5">
        {[[ClipboardList, "Submit a Request", "Choose categories, estimated weight, address and a preferred time."],
          [CheckCircle2, "Admin Approves", "Our admin reviews your request and assigns a collection operator."],
          [CalendarClock, "Operator Collects", "The operator confirms the schedule, collects and weighs your waste."],
          [CreditCard, "You Pay Online", "Pay the final fee — based on actual weight — through a secure gateway."],
          [Recycle, "Sorted & Recycled", "Waste is sorted; recyclable material is processed and reported to you."]].map(([Icon, t, d]: any, i) => (
          <li key={t} className="relative rounded-2xl border border-eco-100 bg-white p-6 text-center shadow-sm">
            <span className="absolute right-4 top-4 text-4xl font-extrabold text-eco-100">{i + 1}</span>
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-eco-600 text-white"><Icon className="h-7 w-7" /></div>
            <h3 className="font-bold">{t}</h3><p className="mt-2 text-sm text-gray-600">{d}</p></li>))}
      </ol>
    </Section>

    {/* Recycling awareness */}
    <Wave className="bg-white text-eco-700" /><section className="relative overflow-hidden bg-eco-700"><FloatingLeaves count={6} /><div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-16 sm:px-6 lg:grid-cols-2">
      <div><span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3.5 py-1.5 text-sm font-semibold text-eco-50"><Sprout className="h-4 w-4" /> Recycling Awareness</span>
        <h2 className="mt-4 text-3xl font-extrabold text-white sm:text-4xl">Small sorting habits, big environmental impact</h2>
        <p className="mt-4 leading-relaxed text-eco-100">Plastic, paper, glass and metal can all live a second life when they are separated from general waste. Keeping recyclables clean and dry, flattening cardboard, and rinsing containers makes recycling far more effective — and keeps harmful waste out of rivers and soil.</p>
        <ul className="mt-6 space-y-3 text-eco-50">
          {["Separate plastic, paper, glass and metal from food waste", "Rinse bottles and containers before pickup", "Keep batteries and e-waste apart — never mix with household waste", "Reduce first: reuse bags, bottles and containers where you can"].map((t) =>
            <li key={t} className="flex gap-2.5"><CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-eco-300" />{t}</li>)}
        </ul>
        <Link href={pickup} className="mt-8 inline-block rounded-xl bg-white px-6 py-3.5 font-bold text-eco-800 hover:bg-eco-50">Start Recycling With Us</Link></div>
      <img src="https://images.unsplash.com/photo-1611284446314-60a58ac0deb9?auto=format&fit=crop&w=1200&q=80" alt="Sorted recyclable materials" className="h-80 w-full rounded-3xl object-cover shadow-xl lg:h-full" loading="lazy" />
    </div></section>

    {/* Extra 1: impact (real stats only) */}
    <Section title="Our Impact" sub={statCards.length ? "Live figures from completed EcoCollect collections." : "Every pickup is weighed, recorded and sorted — impact you can trace, request by request."}>
      {statCards.length ? <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {statCards.map(([label, v]: any) => <div key={label} className="rounded-2xl bg-eco-600 p-6 text-center text-white shadow-sm">
          <p className="text-3xl font-extrabold"><Counter value={Number(v)} /></p><p className="mt-1 text-sm text-eco-100">{label}</p></div>)}
      </div> : <div className="grid gap-5 sm:grid-cols-3">
        {[[Leaf, "Less landfill", "Sorted recyclables are diverted from dumping grounds and open burning."],
          [Clock, "On-time collection", "Scheduled time slots with notifications at every step of your request."],
          [ShieldCheck, "Traceable records", "Weights, fees, payments and recycling summaries saved on every request."]].map(([Icon, t, d]: any) => (
          <div key={t} className="rounded-2xl border border-eco-100 bg-white p-6 text-center shadow-sm">
            <Icon className="mx-auto h-9 w-9 text-eco-600" /><h3 className="mt-3 font-bold">{t}</h3><p className="mt-2 text-sm text-gray-600">{d}</p></div>))}
      </div>}
    </Section>

    {/* Extra 2: service areas + testimonials */}
    <Section bg title="Where We Collect" sub="Active service areas managed by our team. Don't see your area? Check back — coverage grows regularly.">
      {areas.length ? <div className="flex flex-wrap justify-center gap-3">
        {areas.map((a) => <span key={idOf(a)} className="inline-flex items-center gap-2 rounded-full border border-eco-200 bg-white px-4 py-2 font-semibold text-eco-900 shadow-sm">
          <MapPin className="h-4 w-4 text-eco-600" />{a.name}{a.city ? `, ${a.city}` : ""}</span>)}
      </div> : <Empty msg="Service areas are being set up" sub="Active areas will be listed here once published by our admin team." />}
      <div className="mt-12 grid gap-5 md:grid-cols-3">
        {[["Fatima Rahman", "Household customer", "Booking a pickup takes a minute, and I can see exactly how much of my waste was recycled. Very transparent."],
          ["Tanvir Hasan", "Small business owner", "Our shop's cardboard and plastic are collected on schedule every week. Fair per-kilo pricing, no surprises."],
          ["Sharmin Akter", "Apartment resident", "The operator weighed everything in front of me and the final bill matched the actual weight. Highly recommended."]].map(([n, r, t]) => (
          <figure key={n} className="rounded-3xl bg-white p-6 shadow-sm transition duration-300 hover:-translate-y-1.5 hover:shadow-xl"><Quote className="h-7 w-7 text-eco-300" />
            <div className="mt-2 flex gap-0.5 text-amber-400">{[1,2,3,4,5].map(i => <Star key={i} className="h-4 w-4 fill-current" />)}</div>
            <blockquote className="mt-3 text-sm leading-relaxed text-gray-700">“{t}”</blockquote>
            <figcaption className="mt-4"><p className="font-bold text-gray-900">{n}</p><p className="text-xs text-gray-500">{r}</p></figcaption></figure>))}
      </div>
    </Section>

    <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6"><div className="rounded-3xl bg-eco-950 px-6 py-12 text-center">
      <h2 className="text-3xl font-extrabold text-white">Ready for a cleaner home and city?</h2>
      <p className="mx-auto mt-3 max-w-xl text-eco-200">Create a free customer account and request your first waste pickup today.</p>
      <div className="mt-7 flex flex-wrap justify-center gap-3">
        <Link href={pickup} className="rounded-xl bg-eco-500 px-6 py-3.5 font-bold text-white hover:bg-eco-400">Request Waste Pickup</Link>
        <Link href="/waste-categories" className="rounded-xl border border-white/30 px-6 py-3.5 font-bold text-white hover:bg-white/10">View Categories</Link>
      </div></div></section>
  </PublicLayout>;
}
