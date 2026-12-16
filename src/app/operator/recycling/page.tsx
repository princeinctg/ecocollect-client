"use client";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Loader2, Recycle, CheckCircle2 } from "lucide-react";
import { Skeleton, Empty, ErrorBox, btn, input, label, card, FieldError, Badge, Confirm } from "@/components/ui";
import { reqNo, customerName } from "@/components/RequestViews";
import { useFetch } from "@/lib/hooks";
import { api, apiTry, listFrom } from "@/lib/api";
import { WasteRequest, itemsOf, itemName, actKg, idOf, isActive } from "@/lib/types";

interface Row { recyclable: string; nonRecyclable: string; }
export default function Recycling() {
  const { data, loading, error, reload } = useFetch(async () => {
    const d = await apiTry(["/api/operator/recycling", "/api/operator/requests"]);
    return (listFrom(d, ["requests"]) as WasteRequest[]).filter((r) => ["PAID", "COMPLETED"].includes(r.status) || r.paymentStatus === "PAID");
  });
  const [centers, setCenters] = useState<any[]>([]);
  const [openId, setOpenId] = useState<string>("");
  const [rows, setRows] = useState<Record<string, Row[]>>({});
  const [center, setCenter] = useState<Record<string, string>>({});
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(""); const [confirmDone, setConfirmDone] = useState<WasteRequest | null>(null);
  useEffect(() => { api("/api/recycling-centers").then((d) => setCenters(listFrom(d, ["centers", "recyclingCenters"]).filter(isActive))).catch(() => {}); }, []);

  const getRows = (r: WasteRequest): Row[] => rows[idOf(r)] || itemsOf(r).map((i) => ({
    recyclable: i.recyclableWeight !== undefined ? String(i.recyclableWeight) : "",
    nonRecyclable: i.nonRecyclableWeight !== undefined ? String(i.nonRecyclableWeight) : "",
  }));
  const setRow = (r: WasteRequest, ix: number, k: keyof Row, v: string) => {
    const cur = getRows(r).map((x) => ({ ...x })); cur[ix][k] = v;
    setRows({ ...rows, [idOf(r)]: cur });
  };
  const validate = (r: WasteRequest) => {
    const er: Record<string, string> = {};
    itemsOf(r).forEach((i, ix) => {
      const rec = parseFloat(getRows(r)[ix]?.recyclable), non = parseFloat(getRows(r)[ix]?.nonRecyclable), actual = actKg(i);
      if (isNaN(rec) || isNaN(non) || rec < 0 || non < 0) er[`${idOf(r)}-${ix}`] = "Enter recyclable and non-recyclable weights (0 or more).";
      else if (Math.abs(rec + non - actual) > 0.001) er[`${idOf(r)}-${ix}`] = `Recyclable + non-recyclable must equal actual collected weight (${actual} kg). Currently ${Math.round((rec + non) * 100) / 100} kg.`;
    });
    setErrors(er); return Object.keys(er).length === 0;
  };
  const save = async (r: WasteRequest, complete: boolean) => {
    if (!validate(r)) { toast.error("Please fix the recycling weights first."); return; }
    setBusy(idOf(r) + (complete ? "-done" : ""));
    const body = { items: itemsOf(r).map((i, ix) => ({ itemId: (i as any)._id, category: (i as any).categoryId || (typeof i.category === "object" ? i.category?._id : i.category),
        categoryId: (i as any).categoryId || (typeof i.category === "object" ? i.category?._id : i.category),
        categoryName: itemName(i), actualWeight: actKg(i),
        recyclableKg: parseFloat(getRows(r)[ix].recyclable), nonRecyclableKg: parseFloat(getRows(r)[ix].nonRecyclable),
        recyclableWeight: parseFloat(getRows(r)[ix].recyclable), nonRecyclableWeight: parseFloat(getRows(r)[ix].nonRecyclable),
        recyclingCenter: center[idOf(r)] || undefined })),
      recyclingCenterId: center[idOf(r)] || undefined, centerId: center[idOf(r)] || undefined,
      notes: notes[idOf(r)] || undefined, processingNotes: notes[idOf(r)] || undefined,
      processingStatus: "PROCESSED", complete };
    try {
      await apiTry([`/api/operator/recycling/${idOf(r)}`, `/api/operator/requests/${idOf(r)}/recycling`, `/api/requests/${idOf(r)}/recycling`],
        { method: "POST", body: JSON.stringify(body) });
      if (complete) {
        try { await apiTry([`/api/operator/recycling/${idOf(r)}/complete`, `/api/operator/requests/${idOf(r)}/complete`], { method: "POST", body: "{}" }); } catch {}
        toast.success("Request marked as completed.");
      } else toast.success("Recycling information saved.");
      setConfirmDone(null); reload();
    } catch (e: any) { toast.error(e.message || "Could not save recycling information."); }
    finally { setBusy(""); }
  };

  return <div className="space-y-5">
    <div><h2 className="text-2xl font-extrabold">Waste Sorting &amp; Recycling</h2>
      <p className="text-sm text-gray-500">Paid collections waiting for recycling records. Recyclable + non-recyclable must equal the actual collected weight.</p></div>
    {loading ? <div className="space-y-3">{[1,2,3].map(i => <Skeleton key={i} className="h-24" />)}</div>
      : error ? <ErrorBox msg={error} retry={reload} />
      : !data?.length ? <Empty msg="No paid collections to process" sub="Requests appear here after the customer pays the final fee." />
      : data.map((r) => { const open = openId === idOf(r); return (
        <div key={idOf(r)} className={card}>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div><p className="font-extrabold text-eco-950">{reqNo(r)} <span className="ml-2"><Badge value={r.status} /></span>
              {r.processingStatus && <span className="ml-2"><Badge value={r.processingStatus} /></span>}</p>
              <p className="mt-1 text-sm text-gray-500">{customerName(r)} · {itemsOf(r).map((i) => `${itemName(i)} ${actKg(i)}kg`).join(", ")}</p></div>
            <button className={btn} onClick={() => setOpenId(open ? "" : idOf(r))}><Recycle className="h-4 w-4" /> {open ? "Close" : r.status === "COMPLETED" ? "View / Update" : "Record Recycling"}</button>
          </div>
          {open && <div className="mt-5 space-y-3">
            {itemsOf(r).map((i, ix) => { const row = getRows(r)[ix] || { recyclable: "", nonRecyclable: "" };
              const sum = (parseFloat(row.recyclable) || 0) + (parseFloat(row.nonRecyclable) || 0); const ok = Math.abs(sum - actKg(i)) <= 0.001;
              return <div key={ix} className="rounded-2xl bg-eco-50/60 p-4">
                <div className="grid items-start gap-3 sm:grid-cols-4">
                  <div><p className="font-bold">{itemName(i)}</p><p className="text-xs text-gray-500">Actual collected: {actKg(i)} kg</p></div>
                  <div><label className={label}>Recyclable (kg) *</label>
                    <input type="number" min="0" step="0.1" value={row.recyclable} onChange={(e) => setRow(r, ix, "recyclable", e.target.value)} className={input} /></div>
                  <div><label className={label}>Non-recyclable (kg) *</label>
                    <input type="number" min="0" step="0.1" value={row.nonRecyclable} onChange={(e) => setRow(r, ix, "nonRecyclable", e.target.value)} className={input} /></div>
                  <p className={`text-sm font-semibold sm:pt-8 ${ok ? "text-eco-700" : "text-amber-600"}`}>Total {Math.round(sum * 100) / 100} / {actKg(i)} kg {ok ? "✓" : ""}</p>
                </div><FieldError msg={errors[`${idOf(r)}-${ix}`]} /></div>; })}
            <div className="grid gap-4 sm:grid-cols-2">
              <div><label className={label}>Recycling center (optional)</label>
                <select value={center[idOf(r)] || ""} onChange={(e) => setCenter({ ...center, [idOf(r)]: e.target.value })} className={input}>
                  <option value="">Select center…</option>{centers.map((c: any) => <option key={idOf(c)} value={idOf(c)}>{c.name}</option>)}</select>
                {centers.length === 0 && <p className="mt-1 text-xs text-gray-400">No recycling centers published yet.</p>}</div>
              <div><label className={label}>Processing notes (optional)</label>
                <input value={notes[idOf(r)] || ""} onChange={(e) => setNotes({ ...notes, [idOf(r)]: e.target.value })} className={input} placeholder="Notes…" /></div>
            </div>
            <div className="flex flex-wrap gap-3">
              <button className={btn} disabled={!!busy} onClick={() => save(r, false)}>
                {busy === idOf(r) && <Loader2 className="h-4 w-4 animate-spin" />} Save Recycling Info</button>
              {r.status !== "COMPLETED" && <button className={btn} disabled={!!busy} onClick={() => { if (validate(r)) setConfirmDone(r); else toast.error("Fix recycling weights first."); }}>
                <CheckCircle2 className="h-4 w-4" /> Complete Request</button>}
            </div>
          </div>}
        </div>); })}
    <Confirm open={!!confirmDone} busy={busy.endsWith("-done")} title="Complete this request?" confirmLabel="Yes, complete"
      msg="Recycling information will be saved and the request marked COMPLETED. The customer will be notified and can view the recycling summary."
      onCancel={() => setConfirmDone(null)} onConfirm={() => confirmDone && save(confirmDone, true)} />
  </div>;
}
