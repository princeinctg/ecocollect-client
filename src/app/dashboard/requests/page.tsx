"use client";
import Link from "next/link";
import { PlusCircle } from "lucide-react";
import { Skeleton, Empty, ErrorBox, SearchInput, Pagination, SortSelect, btn, useListControls } from "@/components/ui";
import { RequestTable, reqNo } from "@/components/RequestViews";
import { useFetch } from "@/lib/hooks";
import { apiTry, listFrom } from "@/lib/api";
import { WasteRequest, STATUSES, itemsOf, itemName } from "@/lib/types";
import { useState } from "react";

export default function MyRequests() {
  const [status, setStatus] = useState("");
  const { data, loading, error, reload } = useFetch(async () =>
    listFrom(await apiTry(["/api/requests/my", "/api/customer/requests", "/api/requests"]), ["requests"]) as WasteRequest[]);
  const rows = (data || []).filter((r) => !status || r.status === status);
  const c = useListControls(rows, { searchText: (r) => `${reqNo(r)} ${itemsOf(r).map(itemName).join(" ")} ${r.pickupAddress || ""}` });
  return <div className="space-y-5">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div><h2 className="text-2xl font-extrabold">My Collection Requests</h2><p className="text-sm text-gray-500">{c.total} request(s)</p></div>
      <Link href="/dashboard/request-pickup" className={btn}><PlusCircle className="h-4 w-4" /> New Request</Link></div>
    <div className="flex flex-wrap gap-3">
      <SearchInput value={c.search} onChange={c.setSearch} placeholder="Search by request number…" />
      <select value={status} onChange={(e) => setStatus(e.target.value)} className="rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm" aria-label="Filter by status">
        <option value="">All statuses</option>{STATUSES.map((s) => <option key={s} value={s}>{s.replace(/_/g, " ")}</option>)}</select>
      <SortSelect value={c.sort} onChange={c.setSort} />
    </div>
    {loading ? <div className="space-y-3">{[1,2,3,4].map(i => <Skeleton key={i} className="h-16" />)}</div>
      : error ? <ErrorBox msg={error} retry={reload} />
      : c.pageRows.length === 0 ? <Empty msg="No requests found" sub="Try a different search or create a new pickup request." />
      : <><RequestTable rows={c.pageRows} basePath="/dashboard/requests" /><Pagination page={c.page} totalPages={c.totalPages} onPage={c.setPage} /></>}
  </div>;
}
