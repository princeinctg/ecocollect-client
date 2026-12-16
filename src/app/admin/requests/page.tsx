"use client";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Eye, CheckCircle2, XCircle, RefreshCcw, Loader2 } from "lucide-react";
import { Skeleton, Empty, ErrorBox, SearchInput, Pagination, SortSelect, Modal, Confirm, btn, btnGhost, btnDanger, input, label, FieldError, useListControls } from "@/components/ui";
import { RequestTable, RequestDetailBody, reqNo, customerName } from "@/components/RequestViews";
import { useFetch } from "@/lib/hooks";
import { apiTry, listFrom } from "@/lib/api";
import { WasteRequest, STATUSES, itemsOf, itemName, idOf, isActive } from "@/lib/types";

export default function AdminRequests() {
  const [status, setStatus] = useState(""); const [payStatus, setPayStatus] = useState("");
  const { data, loading, error, reload } = useFetch(async () =>
    listFrom(await apiTry(["/api/admin/requests", "/api/requests"]), ["requests"]) as WasteRequest[]);
  const [operators, setOperators] = useState<any[]>([]);
  const [selected, setSelected] = useState<WasteRequest | null>(null);
  const [operatorId, setOperatorId] = useState(""); const [reason, setReason] = useState("");
  const [action, setAction] = useState<"" | "approve" | "reject" | "reassign">("");
  const [busy, setBusy] = useState(false); const [errors, setErrors] = useState<any>({});
  useEffect(() => { apiTry(["/api/admin/operators", "/api/operators"]).then((d) => setOperators(listFrom(d, ["operators", "users"]).filter(isActive))).catch(() => {}); }, []);
  const rows = (data || []).filter((r) => (!status || r.status === status) && (!payStatus || (r.paymentStatus || "UNPAID") === payStatus));
  const c = useListControls(rows, { searchText: (r) => `${reqNo(r)} ${customerName(r)} ${itemsOf(r).map(itemName).join(" ")}` });

  const act = async () => {
    if (!selected) return;
    const er: any = {};
    if ((action === "approve" || action === "reassign") && !operatorId) er.operatorId = "Select an active operator.";
    if (action === "reject" && reason.trim().length < 3) er.reason = "Enter a rejection reason.";
    setErrors(er); if (Object.keys(er).length) return;
    setBusy(true); const id = idOf(selected);
    try {
      if (action === "approve") await apiTry([`/api/admin/requests/${id}/approve`, `/api/requests/${id}/approve`], { method: "PATCH", body: JSON.stringify({ operatorId, assignedOperator: operatorId }) });
      if (action === "reassign") await apiTry([`/api/admin/requests/${id}/reassign`, `/api/admin/requests/${id}/assign`, `/api/requests/${id}/reassign`], { method: "PATCH", body: JSON.stringify({ operatorId, assignedOperator: operatorId }) });
      if (action === "reject") await apiTry([`/api/admin/requests/${id}/reject`, `/api/requests/${id}/reject`], { method: "PATCH", body: JSON.stringify({ reason: reason.trim(), rejectionReason: reason.trim() }) });
      toast.success(action === "approve" ? "Request approved and operator assigned." : action === "reassign" ? "Operator reassigned." : "Request rejected.");
      setAction(""); setSelected(null); setOperatorId(""); setReason(""); reload();
    } catch (e: any) { toast.error(e.message || "Action failed."); } finally { setBusy(false); }
  };
  const openDetail = (r: WasteRequest) => { setSelected(r); setAction(""); setOperatorId(""); setReason(""); setErrors({}); };
  // Replace View link behaviour: intercept via table wrapper click is complex — render own actions below table instead
  return <div className="space-y-5">
    <div><h2 className="text-2xl font-extrabold">Collection Requests</h2><p className="text-sm text-gray-500">{c.total} request(s) · click a request number row action to review</p></div>
    <div className="flex flex-wrap gap-3">
      <SearchInput value={c.search} onChange={c.setSearch} placeholder="Search request no. or customer name…" />
      <select value={status} onChange={(e) => setStatus(e.target.value)} className="rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm" aria-label="Filter by status">
        <option value="">All statuses</option>{STATUSES.map((s) => <option key={s} value={s}>{s.replace(/_/g, " ")}</option>)}</select>
      <select value={payStatus} onChange={(e) => setPayStatus(e.target.value)} className="rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm" aria-label="Filter by payment status">
        <option value="">All payment statuses</option>{["UNPAID", "PENDING", "PAID", "FAILED"].map((s) => <option key={s}>{s}</option>)}</select>
      <SortSelect value={c.sort} onChange={c.setSort} /></div>
    {loading ? <div className="space-y-3">{[1,2,3,4].map(i => <Skeleton key={i} className="h-16" />)}</div>
      : error ? <ErrorBox msg={error} retry={reload} />
      : c.pageRows.length === 0 ? <Empty msg="No requests found" />
      : <><div onClickCapture={(e) => {
            const a = (e.target as HTMLElement).closest("a"); if (!a) return;
            const id = a.getAttribute("href")?.split("/").pop();
            const r = c.pageRows.find((x) => idOf(x) === id);
            if (r) { e.preventDefault(); openDetail(r); }
          }}>
          <RequestTable rows={c.pageRows} basePath="/admin/requests" showCustomer /></div>
        <Pagination page={c.page} totalPages={c.totalPages} onPage={c.setPage} /></>}

    <Modal open={!!selected} onClose={() => setSelected(null)} title={selected ? `Request ${reqNo(selected)}` : "Request"} wide>
      {selected && <div className="space-y-5">
        <RequestDetailBody r={selected} showCustomer />
        {["REQUESTED", "APPROVED", "SCHEDULED"].includes(selected.status) && <div className="rounded-3xl border border-eco-100 bg-eco-50/50 p-5">
          <h3 className="mb-3 font-bold">Admin Actions</h3>
          {!action && <div className="flex flex-wrap gap-3">
            {selected.status === "REQUESTED" && <button className={btn} onClick={() => setAction("approve")}><CheckCircle2 className="h-4 w-4" /> Approve &amp; Assign Operator</button>}
            {["APPROVED", "SCHEDULED"].includes(selected.status) && <button className={btn} onClick={() => setAction("reassign")}><RefreshCcw className="h-4 w-4" /> Reassign Operator</button>}
            <button className={btnDanger} onClick={() => setAction("reject")}><XCircle className="h-4 w-4" /> Reject Request</button>
          </div>}
          {(action === "approve" || action === "reassign") && <div className="space-y-3">
            <div><label className={label}>Select active operator *</label>
              <select value={operatorId} onChange={(e) => setOperatorId(e.target.value)} className={input}>
                <option value="">Choose operator…</option>
                {operators.map((o: any) => <option key={idOf(o)} value={idOf(o)}>{o.name} ({o.email})</option>)}</select>
              {operators.length === 0 && <p className="mt-1 text-xs text-amber-600">No active operators found — create one from the Operators page.</p>}
              <FieldError msg={errors.operatorId} /></div>
            <div className="flex gap-3"><button className={btnGhost} onClick={() => setAction("")}>Back</button>
              <button className={btn} disabled={busy} onClick={act}>{busy && <Loader2 className="h-4 w-4 animate-spin" />}{action === "approve" ? "Approve & Assign" : "Reassign"}</button></div>
          </div>}
          {action === "reject" && <div className="space-y-3">
            <div><label className={label}>Rejection reason *</label>
              <textarea value={reason} onChange={(e) => setReason(e.target.value)} className={input} rows={2} placeholder="Reason shown to the customer…" />
              <FieldError msg={errors.reason} /></div>
            <div className="flex gap-3"><button className={btnGhost} onClick={() => setAction("")}>Back</button>
              <button className={btnDanger} disabled={busy} onClick={act}>{busy && <Loader2 className="h-4 w-4 animate-spin" />} Reject Request</button></div>
          </div>}
        </div>}
      </div>}
    </Modal>
  </div>;
}
