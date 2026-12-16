"use client";
import Link from "next/link";
import { CheckCircle2, Circle } from "lucide-react";
import { Badge, card } from "./ui";
import { WasteRequest, itemsOf, itemName, estKg, actKg, unitPrice, fmtDate, money, idOf } from "@/lib/types";

export const reqNo = (r: WasteRequest) => r.requestNumber || `#${idOf(r).slice(-6).toUpperCase()}`;
export const areaName = (r: WasteRequest) => typeof r.area === "object" ? (r.area?.name || "") : (r.area || r.city || "");
export const operatorName = (r: WasteRequest) => r.operatorName || (typeof (r.assignedOperator || r.operator) === "object" ? (r.assignedOperator || r.operator)?.name : (r.assignedOperator || r.operator)) || "Not assigned yet";
export const customerName = (r: WasteRequest) => r.customerName || (typeof r.customer === "object" ? r.customer?.name : r.customer) || "Customer";

export function Timeline({ status }: { status: string }) {
  const steps = ["REQUESTED", "APPROVED", "SCHEDULED", "COLLECTED", "AWAITING_PAYMENT", "PAID", "COMPLETED"];
  if (status === "REJECTED" || status === "CANCELLED")
    return <div className="rounded-xl bg-red-50 px-4 py-3 font-semibold text-red-700">This request was {status.toLowerCase()}.</div>;
  const idx = steps.indexOf(status);
  return <ol className="flex flex-col gap-0 sm:flex-row sm:items-start">
    {steps.map((s, i) => <li key={s} className="flex flex-1 gap-3 sm:flex-col sm:items-center sm:text-center">
      <div className="flex flex-col items-center sm:w-full sm:flex-row">
        <span className={`hidden h-0.5 flex-1 sm:block ${i === 0 ? "bg-transparent" : i <= idx ? "bg-eco-500" : "bg-gray-200"}`} />
        {i <= idx ? <CheckCircle2 className="h-6 w-6 shrink-0 text-eco-600" /> : <Circle className="h-6 w-6 shrink-0 text-gray-300" />}
        <span className={`hidden h-0.5 flex-1 sm:block ${i === steps.length - 1 ? "bg-transparent" : i < idx ? "bg-eco-500" : "bg-gray-200"}`} />
        <span className={`h-8 w-0.5 sm:hidden ${i === steps.length - 1 ? "bg-transparent" : i < idx ? "bg-eco-500" : "bg-gray-200"}`} />
      </div>
      <span className={`pb-4 text-xs font-bold sm:pb-0 sm:pt-2 ${i <= idx ? "text-eco-800" : "text-gray-400"}`}>{s.replace(/_/g, " ")}</span>
    </li>)}
  </ol>;
}

export function RequestDetailBody({ r, showCustomer }: { r: WasteRequest; showCustomer?: boolean }) {
  const items = itemsOf(r);
  const recycling: any[] = Array.isArray(r.recycling) ? r.recycling : (r.recyclingSummary?.items || r.recycling?.items || []);
  const rows: [string, any][] = [
    ["Request number", reqNo(r)], ["Status", <Badge key="s" value={r.status} />], ["Payment status", <Badge key="p" value={r.paymentStatus || "UNPAID"} />],
    ...(showCustomer ? [["Customer", customerName(r)], ["Customer email", r.customerEmail || (typeof r.customer === "object" ? r.customer?.email : "") || "—"],
      ["Customer phone", r.customerPhone || (typeof r.customer === "object" ? r.customer?.phone : "") || "—"]] as [string, any][] : []),
    ["Assigned operator", operatorName(r)], ["Pickup address", r.pickupAddress || r.address || "—"], ["Area", areaName(r) || "—"],
    ["Preferred date", `${fmtDate(r.preferredDate)}${r.preferredTimeSlot || r.timeSlot ? ` · ${r.preferredTimeSlot || r.timeSlot}` : ""}`],
    ["Scheduled pickup", r.scheduledDate ? `${fmtDate(r.scheduledDate)}${r.scheduledTimeSlot ? ` · ${r.scheduledTimeSlot}` : ""}` : "Not scheduled yet"],
    ["Estimated fee", money(r.estimatedFee)], ["Final fee", r.finalFee ? money(r.finalFee) : "Calculated after collection"],
    ["Instructions", r.instructions || "—"], ["Collection notes", r.collectionNotes || "—"],
    ...(r.rejectionReason ? [["Rejection reason", r.rejectionReason]] as [string, any][] : []),
    ["Requested on", fmtDate(r.createdAt)],
  ];
  return <div className="space-y-5">
    <div className={card}><h3 className="mb-4 font-bold">Progress</h3><Timeline status={r.status} /></div>
    <div className="grid gap-5 lg:grid-cols-2">
      <div className={card}><h3 className="mb-4 font-bold">Request Information</h3>
        <dl className="space-y-3">{rows.map(([k, v]) => <div key={k} className="flex items-start justify-between gap-4 border-b border-gray-50 pb-2.5 last:border-0">
          <dt className="text-sm text-gray-500">{k}</dt><dd className="text-right text-sm font-semibold text-gray-900">{v}</dd></div>)}</dl>
        {r.proofImage && <div className="mt-4"><p className="mb-2 text-sm font-semibold">Collection proof</p><img src={r.proofImage} alt="Collection proof" className="h-48 w-full rounded-xl object-cover" /></div>}
      </div>
      <div className="space-y-5">
        <div className={card}><h3 className="mb-4 font-bold">Waste Categories</h3>
          {items.length === 0 ? <p className="text-sm text-gray-500">No category details recorded.</p> :
          <div className="overflow-x-auto"><table className="w-full min-w-[420px] text-sm">
            <thead><tr className="border-b text-left text-xs uppercase tracking-wide text-gray-400"><th className="pb-2 pr-3">Category</th><th className="pb-2 pr-3">Est. kg</th><th className="pb-2 pr-3">Actual kg</th><th className="pb-2 pr-3">Price/kg</th><th className="pb-2">Amount</th></tr></thead>
            <tbody>{items.map((i, ix) => <tr key={ix} className="border-b border-gray-50 last:border-0">
              <td className="py-2.5 pr-3 font-semibold">{itemName(i)}{i.description && <span className="block text-xs font-normal text-gray-500">{i.description}</span>}</td>
              <td className="py-2.5 pr-3">{estKg(i) || "—"}</td><td className="py-2.5 pr-3">{actKg(i) || "—"}</td>
              <td className="py-2.5 pr-3">{money(unitPrice(i))}</td>
              <td className="py-2.5 font-semibold">{money((actKg(i) || estKg(i)) * unitPrice(i))}</td></tr>)}</tbody></table></div>}
        </div>
        <div className={card}><h3 className="mb-3 font-bold">Recycling Summary</h3>
          {recycling.length ? <ul className="space-y-2.5 text-sm">{recycling.map((x: any, i: number) => (
            <li key={i} className="flex flex-wrap justify-between gap-2 border-b border-gray-50 pb-2.5 last:border-0">
              <span className="font-semibold">{x.categoryName || x.name || x.category?.name || "Waste"}</span>
              <span className="text-gray-600">Recyclable <b className="text-eco-700">{x.recyclableWeight ?? x.recyclableKg ?? 0} kg</b> · Non-recyclable <b>{x.nonRecyclableWeight ?? x.nonRecyclableKg ?? 0} kg</b>
              {x.recyclingCenter?.name || x.centerName ? ` · ${x.recyclingCenter?.name || x.centerName}` : ""}</span></li>))}</ul>
          : items.some((i) => i.recyclableWeight !== undefined) ? <ul className="space-y-2.5 text-sm">{items.map((i, ix) => (
              <li key={ix} className="flex justify-between gap-2"><span className="font-semibold">{itemName(i)}</span>
              <span className="text-gray-600">Recyclable <b className="text-eco-700">{i.recyclableWeight ?? 0} kg</b> · Non-recyclable <b>{i.nonRecyclableWeight ?? 0} kg</b></span></li>))}</ul>
          : <p className="text-sm text-gray-500">Recycling details will appear here after payment and processing{r.processingStatus ? <> · Processing: <Badge value={r.processingStatus} /></> : ""}.</p>}
        </div>
      </div>
    </div>
  </div>;
}

export function RequestTable({ rows, basePath, showCustomer }: { rows: WasteRequest[]; basePath: string; showCustomer?: boolean }) {
  return <div className="overflow-x-auto rounded-2xl border border-eco-100 bg-white shadow-sm">
    <table className="w-full min-w-[720px] text-sm">
      <thead><tr className="border-b bg-eco-50/70 text-left text-xs uppercase tracking-wide text-gray-500">
        <th className="px-4 py-3">Request</th>{showCustomer && <th className="px-4 py-3">Customer</th>}
        <th className="px-4 py-3">Categories</th><th className="px-4 py-3">Pickup</th><th className="px-4 py-3">Status</th><th className="px-4 py-3">Payment</th><th className="px-4 py-3">Fee</th><th className="px-4 py-3"></th></tr></thead>
      <tbody>{rows.map((r) => <tr key={idOf(r)} className="border-b border-gray-50 last:border-0 hover:bg-eco-50/40">
        <td className="px-4 py-3"><p className="font-bold text-eco-900">{reqNo(r)}</p><p className="text-xs text-gray-500">{fmtDate(r.createdAt)}</p></td>
        {showCustomer && <td className="px-4 py-3">{customerName(r)}</td>}
        <td className="max-w-[200px] truncate px-4 py-3">{itemsOf(r).map(itemName).join(", ") || "—"}</td>
        <td className="max-w-[200px] px-4 py-3"><span className="line-clamp-1">{r.pickupAddress || r.address || areaName(r) || "—"}</span>
          <span className="text-xs text-gray-500">{fmtDate(r.scheduledDate || r.preferredDate)}</span></td>
        <td className="px-4 py-3"><Badge value={r.status} /></td>
        <td className="px-4 py-3"><Badge value={r.paymentStatus || "UNPAID"} /></td>
        <td className="px-4 py-3 font-semibold">{money(r.finalFee || r.estimatedFee)}</td>
        <td className="px-4 py-3 text-right"><Link href={`${basePath}/${idOf(r)}`} className="font-bold text-eco-700 hover:underline">View</Link></td>
      </tr>)}</tbody></table></div>;
}
