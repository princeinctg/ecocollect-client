"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { toast } from "sonner";
import { ArrowLeft, CalendarClock, PackageCheck, Loader2 } from "lucide-react";
import { Skeleton, ErrorBox, btn, input, label, card, FieldError, Confirm } from "@/components/ui";
import { RequestDetailBody, reqNo } from "@/components/RequestViews";
import { useFetch } from "@/lib/hooks";
import { apiTry, objFrom } from "@/lib/api";
import { WasteRequest, TIME_SLOTS, itemsOf, itemName, estKg, unitPrice, money } from "@/lib/types";
import { ImageUpload } from "@/components/ImageUpload";

export default function OperatorRequestDetails() {
  const { id } = useParams<{ id: string }>();
  const { data: r, loading, error, reload } = useFetch(async () =>
    objFrom(await apiTry([`/api/operator/requests/${id}`, `/api/requests/${id}`]), ["request"]) as WasteRequest, [id]);
  const [sched, setSched] = useState({ date: "", timeSlot: TIME_SLOTS[0] });
  const [actual, setActual] = useState<Record<number, string>>({});
  const [proof, setProof] = useState(""); const [notes, setNotes] = useState("");
  const [errors, setErrors] = useState<any>({}); const [busy, setBusy] = useState(""); const [confirmCollect, setConfirmCollect] = useState(false);
  useEffect(() => { if (r?.scheduledDate) setSched({ date: r.scheduledDate.slice(0, 10), timeSlot: r.scheduledTimeSlot || TIME_SLOTS[0] }); }, [r]);

  if (loading) return <div className="space-y-5"><Skeleton className="h-10 w-72" /><Skeleton className="h-72" /></div>;
  if (error || !r) return <ErrorBox msg={error || "Request not found"} retry={reload} />;
  const items = itemsOf(r);
  const finalFee = items.reduce((a, i, ix) => a + (parseFloat(actual[ix]) || 0) * unitPrice(i), 0);

  const schedule = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!sched.date) { setErrors({ date: "Select a confirmed pickup date." }); return; }
    setBusy("schedule");
    try {
      await apiTry([`/api/operator/requests/${id}/schedule`, `/api/requests/${id}/schedule`],
        { method: "POST", body: JSON.stringify({ scheduledDate: sched.date, date: sched.date, scheduledTimeSlot: sched.timeSlot, timeSlot: sched.timeSlot }) });
      toast.success("Pickup schedule confirmed."); reload();
    } catch (err: any) { toast.error(err.message || "Could not save schedule."); } finally { setBusy(""); }
  };
  const collect = async () => {
    const er: any = {};
    items.forEach((_, ix) => { const v = parseFloat(actual[ix]); if (!v || v <= 0) er[ix] = "Actual weight must be greater than 0 kg."; });
    setErrors(er); if (Object.keys(er).length) { setConfirmCollect(false); return; }
    setBusy("collect");
    const body = { items: items.map((i, ix) => ({ itemId: (i as any)._id, category: (i as any).categoryId || (typeof i.category === "object" ? i.category?._id : i.category),
        categoryId: (i as any).categoryId || (typeof i.category === "object" ? i.category?._id : i.category),
        categoryName: itemName(i), actualWeight: parseFloat(actual[ix]), actualKg: parseFloat(actual[ix]) })),
      proofImage: proof.trim() || undefined, collectionProof: proof.trim() || undefined,
      collectionNotes: notes.trim() || undefined, notes: notes.trim() || undefined, collectedAt: new Date().toISOString() };
    try {
      await apiTry([`/api/operator/requests/${id}/collect`, `/api/requests/${id}/collect`], { method: "POST", body: JSON.stringify(body) });
      toast.success("Collection recorded. Final fee sent to customer for payment."); setConfirmCollect(false); reload();
    } catch (err: any) { toast.error(err.message || "Could not record collection."); } finally { setBusy(""); }
  };
  const canSchedule = ["APPROVED", "SCHEDULED"].includes(r.status);
  const canCollect = ["SCHEDULED", "APPROVED"].includes(r.status);
  return <div className="space-y-5">
    <div><Link href="/operator/requests" className="inline-flex items-center gap-1.5 text-sm font-semibold text-eco-700 hover:underline"><ArrowLeft className="h-4 w-4" /> Assigned Requests</Link>
      <h2 className="mt-1 text-2xl font-extrabold">Request {reqNo(r)}</h2></div>
    <RequestDetailBody r={r} showCustomer />
    {canSchedule && <form onSubmit={schedule} className={card}>
      <h3 className="mb-4 flex items-center gap-2 font-bold"><CalendarClock className="h-5 w-5 text-eco-600" /> Confirm Pickup Schedule</h3>
      <div className="grid gap-4 sm:grid-cols-3">
        <div><label className={label}>Confirmed pickup date *</label>
          <input type="date" value={sched.date} min={new Date().toISOString().slice(0, 10)} onChange={(e) => setSched({ ...sched, date: e.target.value })} className={input} />
          <FieldError msg={errors.date} /></div>
        <div><label className={label}>Pickup time slot *</label>
          <select value={sched.timeSlot} onChange={(e) => setSched({ ...sched, timeSlot: e.target.value })} className={input}>{TIME_SLOTS.map((t) => <option key={t}>{t}</option>)}</select></div>
        <div className="flex items-end"><button className={`${btn} w-full`} disabled={busy === "schedule"}>
          {busy === "schedule" && <Loader2 className="h-4 w-4 animate-spin" />} Save Schedule</button></div>
      </div></form>}
    {canCollect && <div className={card}>
      <h3 className="mb-1 flex items-center gap-2 font-bold"><PackageCheck className="h-5 w-5 text-eco-600" /> Record Waste Collection</h3>
      <p className="mb-4 text-sm text-gray-500">Enter the actual weighed quantity for each category. The final fee is calculated by the system from actual weight × saved unit price.</p>
      <div className="space-y-3">{items.map((i, ix) => (
        <div key={ix} className="grid items-start gap-3 rounded-2xl bg-eco-50/60 p-4 sm:grid-cols-3">
          <div><p className="font-bold">{itemName(i)}</p><p className="text-xs text-gray-500">Estimated {estKg(i)} kg · {money(unitPrice(i))}/kg</p></div>
          <div><label className={label}>Actual weight (kg) *</label>
            <input type="number" min="0.1" step="0.1" value={actual[ix] || ""} onChange={(e) => setActual({ ...actual, [ix]: e.target.value })} className={input} placeholder="0.0" />
            <FieldError msg={errors[ix]} /></div>
          <p className="text-sm sm:pt-8">Amount: <b className="text-eco-800">{money((parseFloat(actual[ix]) || 0) * unitPrice(i))}</b></p>
        </div>))}</div>
      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <ImageUpload labelText="Collection proof image (optional)" value={proof} onChange={setProof} previewClass="h-28" />
        <div><label className={label}>Collection notes (optional)</label>
          <textarea value={notes} onChange={(e) => setNotes(e.target.value)} className={input} rows={3} placeholder="Notes about this collection…" /></div>
      </div>
      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-eco-700 px-5 py-4 text-white">
        <span className="font-semibold">Final collection fee (system-calculated)</span><span className="text-2xl font-extrabold">{money(finalFee)}</span></div>
      <button className={`${btn} mt-5`} onClick={() => setConfirmCollect(true)}>Submit Collection</button>
    </div>}
    {["COLLECTED", "AWAITING_PAYMENT", "PAID", "COMPLETED"].includes(r.status) &&
      <div className="rounded-2xl border border-eco-200 bg-eco-50 px-5 py-4 text-sm text-eco-900">
        Collection recorded. Final fee: <b>{money(r.finalFee)}</b>. {r.status === "PAID" ? "Payment received — record recycling from the Recycling page." : r.status === "COMPLETED" ? "This request is completed." : "Waiting for customer payment."}</div>}
    <Confirm open={confirmCollect} busy={busy === "collect"} title="Submit collection?" confirmLabel="Yes, submit"
      msg={`Actual weights will be saved and the final fee (${money(finalFee)}) sent to the customer for payment. Unit prices cannot be changed.`}
      onCancel={() => setConfirmCollect(false)} onConfirm={collect} />
  </div>;
}
