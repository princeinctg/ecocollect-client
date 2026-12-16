"use client";
import { useState } from "react";
import { Eye } from "lucide-react";
import { Skeleton, Empty, ErrorBox, SearchInput, Pagination, SortSelect, Badge, Modal, useListControls } from "@/components/ui";
import { useFetch } from "@/lib/hooks";
import { apiTry, listFrom } from "@/lib/api";
import { Payment, fmtDate, money, idOf } from "@/lib/types";

const reqNoOf = (p: Payment) => p.requestNumber || (typeof p.request === "object" ? p.request?.requestNumber : "") || "—";
export default function Payments() {
  const [selected, setSelected] = useState<Payment | null>(null); const [status, setStatus] = useState("");
  const { data, loading, error, reload } = useFetch(async () =>
    listFrom(await apiTry(["/api/payments/my", "/api/customer/payments", "/api/payments"]), ["payments"]) as Payment[]);
  const rows = (data || []).filter((p) => !status || (p.status || "").toUpperCase() === status);
  const c = useListControls(rows, { searchText: (p) => `${reqNoOf(p)} ${p.transactionId || ""}` });
  return <div className="space-y-5">
    <div><h2 className="text-2xl font-extrabold">Payment History</h2><p className="text-sm text-gray-500">{c.total} transaction(s)</p></div>
    <div className="flex flex-wrap gap-3">
      <SearchInput value={c.search} onChange={c.setSearch} placeholder="Search request no. or transaction ID…" />
      <select value={status} onChange={(e) => setStatus(e.target.value)} className="rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm" aria-label="Filter by payment status">
        <option value="">All statuses</option>{["PAID", "PENDING", "FAILED", "UNPAID"].map((s) => <option key={s}>{s}</option>)}</select>
      <SortSelect value={c.sort} onChange={c.setSort} /></div>
    {loading ? <div className="space-y-3">{[1,2,3].map(i => <Skeleton key={i} className="h-16" />)}</div>
      : error ? <ErrorBox msg={error} retry={reload} />
      : c.pageRows.length === 0 ? <Empty msg="No payments yet" sub="Payments appear here after you pay a collection fee." />
      : <><div className="overflow-x-auto rounded-2xl border border-eco-100 bg-white shadow-sm"><table className="w-full min-w-[680px] text-sm">
          <thead><tr className="border-b bg-eco-50/70 text-left text-xs uppercase tracking-wide text-gray-500">
            <th className="px-4 py-3">Request</th><th className="px-4 py-3">Transaction ID</th><th className="px-4 py-3">Amount</th>
            <th className="px-4 py-3">Method</th><th className="px-4 py-3">Date</th><th className="px-4 py-3">Status</th><th className="px-4 py-3"></th></tr></thead>
          <tbody>{c.pageRows.map((p) => <tr key={idOf(p)} className="border-b border-gray-50 last:border-0 hover:bg-eco-50/40">
            <td className="px-4 py-3 font-bold text-eco-900">{reqNoOf(p)}</td>
            <td className="max-w-[180px] truncate px-4 py-3 font-mono text-xs">{p.transactionId || "—"}</td>
            <td className="px-4 py-3 font-semibold">{money(p.amount)}</td>
            <td className="px-4 py-3 capitalize">{p.method || p.paymentMethod || "Online"}</td>
            <td className="px-4 py-3">{fmtDate(p.paidAt || p.createdAt)}</td>
            <td className="px-4 py-3"><Badge value={p.status} /></td>
            <td className="px-4 py-3 text-right"><button onClick={() => setSelected(p)} className="inline-flex items-center gap-1 font-bold text-eco-700 hover:underline"><Eye className="h-4 w-4" /> Details</button></td>
          </tr>)}</tbody></table></div>
        <Pagination page={c.page} totalPages={c.totalPages} onPage={c.setPage} /></>}
    <Modal open={!!selected} onClose={() => setSelected(null)} title="Payment Details">
      {selected && <dl className="space-y-3 text-sm">
        {([["Request number", reqNoOf(selected)], ["Transaction ID", selected.transactionId || "—"], ["Amount", money(selected.amount)],
           ["Payment method", selected.method || selected.paymentMethod || "Online"], ["Date", fmtDate(selected.paidAt || selected.createdAt)]] as const).map(([k, v]) => (
          <div key={k} className="flex justify-between gap-4 border-b border-gray-50 pb-2.5"><dt className="text-gray-500">{k}</dt><dd className="text-right font-semibold">{v}</dd></div>))}
        <div className="flex justify-between gap-4"><dt className="text-gray-500">Status</dt><dd><Badge value={selected.status} /></dd></div>
      </dl>}
    </Modal>
  </div>;
}
