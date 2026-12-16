"use client";
import { ReactNode, useState } from "react";
import { X, Search, ChevronLeft, ChevronRight, Loader2, Inbox } from "lucide-react";

export const btn = "inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-eco-500 to-eco-700 px-5 py-2.5 shadow-sm text-sm font-semibold text-white hover:bg-eco-700 disabled:opacity-50 transition";
export const btnGhost = "inline-flex items-center justify-center gap-2 rounded-lg border border-eco-200 bg-white px-4 py-2.5 text-sm font-semibold text-eco-800 hover:bg-eco-50 disabled:opacity-50 transition";
export const btnDanger = "inline-flex items-center justify-center gap-2 rounded-lg bg-red-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-50 transition";
export const input = "w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-eco-500 focus:ring-2 focus:ring-eco-100 bg-white";
export const label = "block text-sm font-medium text-gray-700 mb-1";
export const card = "rounded-3xl transition-shadow hover:shadow-md border border-eco-100 bg-white p-5 shadow-sm";

export function Skeleton({ className = "h-24" }: { className?: string }) {
  return <div className={`animate-pulse rounded-2xl bg-eco-100/70 ${className}`} aria-hidden />;
}
export function SkeletonGrid({ n = 6 }: { n?: number }) {
  return <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{Array.from({ length: n }).map((_, i) => <Skeleton key={i} className="h-56" />)}</div>;
}
export function Empty({ msg = "Nothing here yet.", sub }: { msg?: string; sub?: string }) {
  return <div className="flex flex-col items-center gap-2 rounded-2xl border border-dashed border-eco-200 bg-eco-50/50 px-6 py-12 text-center">
    <Inbox className="h-10 w-10 text-eco-400" /><p className="font-semibold text-gray-700">{msg}</p>{sub && <p className="text-sm text-gray-500">{sub}</p>}
  </div>;
}
export function ErrorBox({ msg, retry }: { msg: string; retry?: () => void }) {
  return <div className="rounded-2xl border border-red-200 bg-red-50 px-6 py-8 text-center">
    <p className="font-semibold text-red-700">{msg}</p>
    {retry && <button onClick={retry} className={`${btnGhost} mt-4`}>Try again</button>}
  </div>;
}
const badgeColors: Record<string, string> = {
  REQUESTED: "bg-amber-100 text-amber-800", APPROVED: "bg-blue-100 text-blue-800", SCHEDULED: "bg-indigo-100 text-indigo-800",
  COLLECTED: "bg-cyan-100 text-cyan-800", AWAITING_PAYMENT: "bg-orange-100 text-orange-800", PAID: "bg-eco-100 text-eco-800",
  COMPLETED: "bg-eco-600 text-white", REJECTED: "bg-red-100 text-red-800", CANCELLED: "bg-gray-200 text-gray-700",
  UNPAID: "bg-orange-100 text-orange-800", PENDING: "bg-amber-100 text-amber-800", FAILED: "bg-red-100 text-red-800",
  PROCESSED: "bg-eco-100 text-eco-800", ACTIVE: "bg-eco-100 text-eco-800", INACTIVE: "bg-gray-200 text-gray-700",
};
export function Badge({ value }: { value?: string }) {
  const v = (value || "—").toUpperCase();
  return <span className={`inline-block whitespace-nowrap rounded-full px-2.5 py-1 text-[11px] font-bold tracking-wide ${badgeColors[v] || "bg-gray-100 text-gray-700"}`}>{v.replace(/_/g, " ")}</span>;
}
export function Modal({ open, onClose, title, children, wide }: { open: boolean; onClose: () => void; title: string; children: ReactNode; wide?: boolean }) {
  if (!open) return null;
  return <div className="fixed inset-0 z-[70] flex items-end justify-center bg-black/50 p-0 sm:items-center sm:p-4" onClick={onClose}>
    <div className={`max-h-[92vh] w-full overflow-y-auto rounded-t-2xl bg-white p-6 shadow-xl sm:rounded-2xl ${wide ? "max-w-3xl" : "max-w-lg"}`} onClick={(e) => e.stopPropagation()}>
      <div className="mb-4 flex items-start justify-between gap-4"><h3 className="text-lg font-bold text-gray-900">{title}</h3>
        <button onClick={onClose} aria-label="Close" className="rounded-full p-1 hover:bg-gray-100"><X className="h-5 w-5" /></button></div>
      {children}
    </div></div>;
}
export function Confirm({ open, title, msg, confirmLabel = "Confirm", danger, busy, onCancel, onConfirm }: {
  open: boolean; title: string; msg: string; confirmLabel?: string; danger?: boolean; busy?: boolean; onCancel: () => void; onConfirm: () => void;
}) {
  return <Modal open={open} onClose={onCancel} title={title}>
    <p className="text-sm text-gray-600">{msg}</p>
    <div className="mt-6 flex justify-end gap-3">
      <button className={btnGhost} onClick={onCancel} disabled={busy}>Cancel</button>
      <button className={danger ? btnDanger : btn} onClick={onConfirm} disabled={busy}>{busy && <Loader2 className="h-4 w-4 animate-spin" />}{confirmLabel}</button>
    </div></Modal>;
}
export function SearchInput({ value, onChange, placeholder = "Search…" }: { value: string; onChange: (v: string) => void; placeholder?: string }) {
  return <div className="relative min-w-[180px] flex-1">
    <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
    <input value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} className={`${input} pl-9`} />
  </div>;
}
export function Pagination({ page, totalPages, onPage }: { page: number; totalPages: number; onPage: (p: number) => void }) {
  if (totalPages <= 1) return null;
  return <div className="mt-5 flex items-center justify-center gap-2">
    <button className={btnGhost} disabled={page <= 1} onClick={() => onPage(page - 1)}><ChevronLeft className="h-4 w-4" /> Prev</button>
    <span className="text-sm text-gray-600">Page {page} of {totalPages}</span>
    <button className={btnGhost} disabled={page >= totalPages} onClick={() => onPage(page + 1)}>Next <ChevronRight className="h-4 w-4" /></button>
  </div>;
}
export function StatCard({ title, value, icon, sub }: { title: string; value: ReactNode; icon?: ReactNode; sub?: string }) {
  return <div className={card}><div className="flex items-start justify-between gap-3">
    <div><p className="text-sm font-medium text-gray-500">{title}</p><p className="mt-1 text-2xl font-extrabold text-gray-900">{value}</p>{sub && <p className="mt-1 text-xs text-gray-500">{sub}</p>}</div>
    {icon && <div className="rounded-xl bg-eco-50 p-2.5 text-eco-600">{icon}</div>}
  </div></div>;
}
export function FieldError({ msg }: { msg?: string }) { return msg ? <p className="mt-1 text-xs font-medium text-red-600">{msg}</p> : null; }

/** Client-side search/filter/sort/paginate helper for lists already fetched. */
export function useListControls<T>(rows: T[], opts: { searchText: (r: T) => string; pageSize?: number }) {
  const [search, setSearch] = useState(""); const [page, setPage] = useState(1); const [sort, setSort] = useState("newest");
  const pageSize = opts.pageSize ?? 10;
  const filtered = rows.filter((r) => !search || opts.searchText(r).toLowerCase().includes(search.toLowerCase()));
  const sorted = [...filtered].sort((a: any, b: any) => {
    const da = new Date(a.createdAt || 0).getTime(), db = new Date(b.createdAt || 0).getTime();
    return sort === "oldest" ? da - db : db - da;
  });
  const totalPages = Math.max(1, Math.ceil(sorted.length / pageSize));
  const safePage = Math.min(page, totalPages);
  return { search, setSearch: (v: string) => { setSearch(v); setPage(1); }, sort, setSort, page: safePage, setPage, totalPages, total: sorted.length, pageRows: sorted.slice((safePage - 1) * pageSize, safePage * pageSize) };
}
export function SortSelect({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return <select value={value} onChange={(e) => onChange(e.target.value)} className="rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm" aria-label="Sort by date">
    <option value="newest">Newest first</option><option value="oldest">Oldest first</option></select>;
}
export const emailOk = (e: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e.trim());
