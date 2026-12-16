"use client";
import { useState } from "react";
import { Skeleton, Empty, ErrorBox, SearchInput, Pagination, SortSelect, useListControls } from "@/components/ui";
import { RequestTable, reqNo, customerName } from "@/components/RequestViews";
import { useFetch } from "@/lib/hooks";
import { apiTry, listFrom } from "@/lib/api";
import { WasteRequest, STATUSES, itemsOf, itemName } from "@/lib/types";

export default function OperatorRequests() {
  const [status, setStatus] = useState("");
  const { data, loading, error, reload } = useFetch(async () =>
    listFrom(await apiTry(["/api/operator/requests", "/api/requests/assigned"]), ["requests"]) as WasteRequest[]);
  const rows = (data || []).filter((r) => !status || r.status === status);
  const c = useListControls(rows, { searchText: (r) => `${reqNo(r)} ${customerName(r)} ${r.pickupAddress || ""} ${itemsOf(r).map(itemName).join(" ")}` });
  return <div className="space-y-5">
    <div><h2 className="text-2xl font-extrabold">My Assigned Requests</h2><p className="text-sm text-gray-500">{c.total} request(s) assigned to you</p></div>
    <div className="flex flex-wrap gap-3">
      <SearchInput value={c.search} onChange={c.setSearch} placeholder="Search request no., customer, address…" />
      <select value={status} onChange={(e) => setStatus(e.target.value)} className="rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm" aria-label="Filter by status">
        <option value="">All statuses</option>{STATUSES.map((s) => <option key={s} value={s}>{s.replace(/_/g, " ")}</option>)}</select>
      <SortSelect value={c.sort} onChange={c.setSort} /></div>
    {loading ? <div className="space-y-3">{[1,2,3,4].map(i => <Skeleton key={i} className="h-16" />)}</div>
      : error ? <ErrorBox msg={error} retry={reload} />
      : c.pageRows.length === 0 ? <Empty msg="No assigned requests found" />
      : <><RequestTable rows={c.pageRows} basePath="/operator/requests" showCustomer /><Pagination page={c.page} totalPages={c.totalPages} onPage={c.setPage} /></>}
  </div>;
}
