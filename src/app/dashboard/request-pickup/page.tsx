"use client";
import Link from "next/link";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import { CheckCircle2, Loader2, Recycle, ArrowLeft, ArrowRight } from "lucide-react";
import { btn, btnGhost, input, label, card, SkeletonGrid, Empty, ErrorBox, FieldError } from "@/components/ui";
import { useCategories, useAreas } from "@/lib/hooks";
import { apiTry, objFrom } from "@/lib/api";
import { Category, idOf, imageOf, priceOf, money, TIME_SLOTS, fmtDate } from "@/lib/types";
import { ImageUpload } from "@/components/ImageUpload";

interface Sel { kg: string; description: string; imageUrl: string; }
const STEPS = ["Select Categories", "Estimated Quantity", "Pickup Information", "Review & Submit"];

export default function RequestPickup() {
  const { data: cats, loading, error, reload } = useCategories();
  const { data: areas } = useAreas();
  const [step, setStep] = useState(0);
  const [selected, setSelected] = useState<Record<string, Sel>>({});
  const [form, setForm] = useState({ address: "", areaId: "", date: "", timeSlot: TIME_SLOTS[0], instructions: "" });
  const [errors, setErrors] = useState<any>({}); const [busy, setBusy] = useState(false); const [done, setDone] = useState<any>(null);
  const chosen: Category[] = useMemo(() => cats.filter((c) => selected[idOf(c)]), [cats, selected]);
  const estFee = chosen.reduce((a, c) => a + (parseFloat(selected[idOf(c)].kg) || 0) * priceOf(c), 0);
  const area = areas.find((a) => idOf(a) === form.areaId);

  const toggle = (c: Category) => setSelected((s) => { const n = { ...s }; if (n[idOf(c)]) delete n[idOf(c)]; else n[idOf(c)] = { kg: "", description: "", imageUrl: "" }; return n; });
  const next = () => {
    const er: any = {};
    if (step === 0 && chosen.length === 0) er.step = "Select at least one waste category.";
    if (step === 1) chosen.forEach((c) => { const kg = parseFloat(selected[idOf(c)].kg); if (!kg || kg <= 0) er[idOf(c)] = "Estimated weight must be greater than 0 kg."; });
    if (step === 2) {
      if (form.address.trim().length < 5) er.address = "Enter your full pickup address.";
      if (areas.length && !form.areaId) er.areaId = "Select your service area.";
      if (!form.date) er.date = "Select a preferred pickup date.";
      else if (new Date(form.date) < new Date(new Date().toDateString())) er.date = "Preferred date cannot be in the past.";
      if (!form.timeSlot) er.timeSlot = "Select a time slot.";
    }
    setErrors(er); if (!Object.keys(er).length) setStep(step + 1);
  };
  const submit = async () => {
    setBusy(true);
    const items = chosen.map((c) => ({ categoryId: idOf(c), category: idOf(c), categoryName: c.name,
      estimatedWeight: parseFloat(selected[idOf(c)].kg), estimatedKg: parseFloat(selected[idOf(c)].kg),
      pricePerKg: priceOf(c), unitPrice: priceOf(c),
      description: selected[idOf(c)].description || undefined, image: selected[idOf(c)].imageUrl || undefined, imageUrl: selected[idOf(c)].imageUrl || undefined }));
    const body = { items, categories: items, pickupAddress: form.address.trim(), address: form.address.trim(),
      areaId: form.areaId || undefined, area: form.areaId || undefined, city: area?.city || area?.name,
      preferredDate: form.date, preferredTimeSlot: form.timeSlot, timeSlot: form.timeSlot,
      instructions: form.instructions.trim() || undefined, estimatedFee: estFee };
    try {
      const data: any = await apiTry(["/api/requests", "/api/customer/requests"], { method: "POST", body: JSON.stringify(body) });
      setDone(objFrom(data, ["request"])); toast.success("Pickup request submitted!");
    } catch (e: any) { toast.error(e.message || "Failed to submit request."); }
    finally { setBusy(false); }
  };

  if (done) return <div className="mx-auto max-w-lg py-10 text-center">
    <CheckCircle2 className="mx-auto h-16 w-16 text-eco-600" />
    <h2 className="mt-4 text-2xl font-extrabold">Request Submitted!</h2>
    <p className="mt-2 text-gray-600">Your request number is <b className="text-eco-800">{done.requestNumber || done._id || done.id || "—"}</b>.
      Our admin will review it and assign an operator. You'll be notified at every step.</p>
    <div className="mt-7 flex flex-wrap justify-center gap-3">
      <Link href="/dashboard/requests" className={btn}>View My Requests</Link>
      <button className={btnGhost} onClick={() => { setDone(null); setSelected({}); setStep(0); }}>New Request</button>
    </div></div>;

  return <div className="mx-auto max-w-4xl space-y-6">
    <div><h2 className="text-2xl font-extrabold">Request Waste Pickup</h2><p className="text-sm text-gray-500">Estimated weight is for planning — final fee uses actual weight at collection.</p></div>
    <ol className="grid grid-cols-2 gap-2 sm:grid-cols-4">{STEPS.map((s, i) => (
      <li key={s} className={`rounded-xl px-3 py-2.5 text-center text-xs font-bold sm:text-sm ${i === step ? "bg-eco-600 text-white" : i < step ? "bg-eco-100 text-eco-800" : "bg-white text-gray-500 border border-eco-100"}`}>{i + 1}. {s}</li>))}</ol>
    <FieldError msg={errors.step} />

    {step === 0 && (loading ? <SkeletonGrid /> : error ? <ErrorBox msg={error} retry={reload} />
      : cats.length === 0 ? <Empty msg="No active categories available" sub="Pickup requests open once categories are activated." />
      : <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{cats.map((c) => { const on = !!selected[idOf(c)]; return (
        <button key={idOf(c)} type="button" onClick={() => toggle(c)} aria-pressed={on}
          className={`overflow-hidden rounded-2xl border-2 bg-white text-left shadow-sm transition ${on ? "border-eco-600 ring-2 ring-eco-100" : "border-eco-100 hover:border-eco-300"}`}>
          {imageOf(c) ? <img src={imageOf(c)} alt={c.name} className="h-32 w-full object-cover" /> : <div className="flex h-32 items-center justify-center bg-eco-100 text-eco-500"><Recycle className="h-10 w-10" /></div>}
          <div className="p-4"><div className="flex items-start justify-between gap-2"><h3 className="font-bold">{c.name}</h3>
            <span className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 ${on ? "border-eco-600 bg-eco-600 text-white" : "border-gray-300"}`}>{on && "✓"}</span></div>
            <p className="mt-1 line-clamp-2 text-sm text-gray-600">{c.description}</p>
            <p className="mt-2 font-extrabold text-eco-700">{money(priceOf(c))}<span className="text-xs font-semibold text-gray-500"> / kg</span></p></div>
        </button>); })}</div>)}

    {step === 1 && <div className="space-y-4">{chosen.map((c) => { const s = selected[idOf(c)]; const upd = (k: keyof Sel, v: string) => setSelected((x) => ({ ...x, [idOf(c)]: { ...x[idOf(c)], [k]: v } })); return (
      <div key={idOf(c)} className={card}><div className="flex flex-wrap items-center justify-between gap-2"><h3 className="font-bold">{c.name}</h3>
        <span className="text-sm font-semibold text-eco-700">{money(priceOf(c))} / kg{s.kg ? ` · est. ${money((parseFloat(s.kg) || 0) * priceOf(c))}` : ""}</span></div>
        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          <div><label className={label}>Estimated weight (kg) *</label>
            <input type="number" min="0.1" step="0.1" value={s.kg} onChange={(e) => upd("kg", e.target.value)} className={input} placeholder="e.g. 10" />
            <FieldError msg={errors[idOf(c)]} /></div>
          <div><label className={label}>Description (optional)</label>
            <input value={s.description} onChange={(e) => upd("description", e.target.value)} className={input} placeholder="e.g. plastic bottles" /></div>
          </div>
          <div className="mt-4"><ImageUpload labelText="Waste image (optional)" value={s.imageUrl} onChange={(url) => upd("imageUrl", url)} previewClass="h-32" /></div>
        </div>); })}</div>}

    {step === 2 && <div className={card}><div className="grid gap-4 sm:grid-cols-2">
      <div className="sm:col-span-2"><label className={label}>Pickup address *</label>
        <textarea value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} className={input} rows={2} placeholder="House, road, block…" /><FieldError msg={errors.address} /></div>
      <div><label className={label}>City / service area *</label>
        <select value={form.areaId} onChange={(e) => setForm({ ...form, areaId: e.target.value })} className={input}>
          <option value="">Select area…</option>{areas.map((a) => <option key={idOf(a)} value={idOf(a)}>{a.name}{a.city ? ` — ${a.city}` : ""}</option>)}</select>
        {areas.length === 0 && <p className="mt-1 text-xs text-amber-600">No active service areas published yet — you can still submit with your address.</p>}
        <FieldError msg={errors.areaId} /></div>
      <div><label className={label}>Preferred pickup date *</label>
        <input type="date" value={form.date} min={new Date().toISOString().slice(0, 10)} onChange={(e) => setForm({ ...form, date: e.target.value })} className={input} /><FieldError msg={errors.date} /></div>
      <div><label className={label}>Preferred time slot *</label>
        <select value={form.timeSlot} onChange={(e) => setForm({ ...form, timeSlot: e.target.value })} className={input}>
          {TIME_SLOTS.map((t) => <option key={t}>{t}</option>)}</select><FieldError msg={errors.timeSlot} /></div>
      <div><label className={label}>Additional instructions (optional)</label>
        <input value={form.instructions} onChange={(e) => setForm({ ...form, instructions: e.target.value })} className={input} placeholder="e.g. call before arriving" /></div>
    </div></div>}

    {step === 3 && <div className={card}><h3 className="mb-4 font-bold">Review Your Request</h3>
      <div className="overflow-x-auto"><table className="w-full min-w-[440px] text-sm">
        <thead><tr className="border-b text-left text-xs uppercase text-gray-400"><th className="pb-2">Category</th><th className="pb-2">Est. kg</th><th className="pb-2">Unit price</th><th className="pb-2 text-right">Est. amount</th></tr></thead>
        <tbody>{chosen.map((c) => <tr key={idOf(c)} className="border-b border-gray-50">
          <td className="py-2.5 font-semibold">{c.name}</td><td className="py-2.5">{selected[idOf(c)].kg} kg</td>
          <td className="py-2.5">{money(priceOf(c))}/kg</td><td className="py-2.5 text-right font-semibold">{money((parseFloat(selected[idOf(c)].kg) || 0) * priceOf(c))}</td></tr>)}</tbody>
        <tfoot><tr><td colSpan={3} className="pt-3 font-bold">Estimated collection fee</td><td className="pt-3 text-right text-lg font-extrabold text-eco-700">{money(estFee)}</td></tr></tfoot>
      </table></div>
      <dl className="mt-5 space-y-2 text-sm">
        <div className="flex justify-between gap-4"><dt className="text-gray-500">Pickup address</dt><dd className="text-right font-semibold">{form.address}</dd></div>
        <div className="flex justify-between gap-4"><dt className="text-gray-500">Area</dt><dd className="font-semibold">{area ? `${area.name}${area.city ? ", " + area.city : ""}` : "—"}</dd></div>
        <div className="flex justify-between gap-4"><dt className="text-gray-500">Preferred date &amp; time</dt><dd className="font-semibold">{fmtDate(form.date)} · {form.timeSlot}</dd></div>
        {form.instructions && <div className="flex justify-between gap-4"><dt className="text-gray-500">Instructions</dt><dd className="text-right font-semibold">{form.instructions}</dd></div>}
      </dl>
      <p className="mt-4 rounded-xl bg-eco-50 px-4 py-3 text-sm text-eco-900">Final fee is calculated after collection from actual weight × saved unit prices. Payment is due only then.</p>
    </div>}

    <div className="flex justify-between gap-3">
      <button className={btnGhost} disabled={step === 0 || busy} onClick={() => setStep(step - 1)}><ArrowLeft className="h-4 w-4" /> Back</button>
      {step < 3 ? <button className={btn} onClick={next}>Continue <ArrowRight className="h-4 w-4" /></button>
        : <button className={btn} disabled={busy} onClick={submit}>{busy && <Loader2 className="h-4 w-4 animate-spin" />} Submit Request</button>}
    </div>
  </div>;
}
