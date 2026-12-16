"use client";
import { useState } from "react";
import { toast } from "sonner";
import { Plus, Pencil, Trash2, Eye, Loader2, Power } from "lucide-react";
import { Skeleton, Empty, ErrorBox, SearchInput, Pagination, SortSelect, Badge, Modal, Confirm, btn, btnGhost, input, label, FieldError, emailOk, useListControls } from "@/components/ui";
import { useFetch } from "@/lib/hooks";
import { apiTry, listFrom } from "@/lib/api";
import { User, idOf, isActive, fmtDate } from "@/lib/types";
import { ImageUpload } from "@/components/ImageUpload";

const blank = { name: "", email: "", phone: "", password: "", image: "" };
export default function AdminOperators() {
  const { data, loading, error, reload } = useFetch(async () =>
    listFrom(await apiTry(["/api/admin/operators", "/api/operators"]), ["operators", "users"]) as (User & any)[]);
  const [form, setForm] = useState(blank); const [editId, setEditId] = useState<string | null>(null);
  const [open, setOpen] = useState(false); const [view, setView] = useState<any>(null);
  const [del, setDel] = useState<any>(null); const [toggle, setToggle] = useState<any>(null);
  const [busy, setBusy] = useState(false); const [errors, setErrors] = useState<any>({});
  const c = useListControls(data || [], { searchText: (x) => `${x.name} ${x.email} ${x.phone || ""}` });
  const openCreate = () => { setForm(blank); setEditId(null); setErrors({}); setOpen(true); };
  const openEdit = (x: any) => { setForm({ name: x.name, email: x.email, phone: x.phone || "", password: "", image: x.image || "" }); setEditId(idOf(x)); setErrors({}); setOpen(true); };
  const save = async (e: React.FormEvent) => {
    e.preventDefault(); const er: any = {};
    if (form.name.trim().length < 2) er.name = "Full name is required.";
    if (!emailOk(form.email)) er.email = "Enter a valid email address.";
    if (form.phone.replace(/\D/g, "").length < 10) er.phone = "Enter a valid phone number.";
    if (!editId && form.password.length < 6) er.password = "Temporary password must be at least 6 characters.";
    if (editId && form.password && form.password.length < 6) er.password = "Password must be at least 6 characters.";
    setErrors(er); if (Object.keys(er).length) return;
    setBusy(true);
    const body: any = { name: form.name.trim(), email: form.email.trim(), phone: form.phone.trim(), role: "operator", image: form.image.trim() || undefined };
    if (form.password) body.password = form.password;
    try {
      if (editId) await apiTry([`/api/admin/operators/${editId}`], { method: "PATCH", body: JSON.stringify(body) });
      else await apiTry(["/api/admin/operators"], { method: "POST", body: JSON.stringify(body) });
      toast.success(editId ? "Operator updated." : "Operator account created."); setOpen(false); reload();
    } catch (err: any) { toast.error(err.message || "Could not save operator."); } finally { setBusy(false); }
  };
  const doToggle = async () => {
    if (!toggle) return; setBusy(true); const next = !isActive(toggle);
    try { await apiTry([`/api/admin/operators/${idOf(toggle)}/status`, `/api/admin/operators/${idOf(toggle)}`],
        { method: "PATCH", body: JSON.stringify({ isActive: next, active: next }) });
      toast.success(next ? "Operator activated." : "Operator deactivated."); setToggle(null); reload();
    } catch (err: any) { toast.error(err.message || "Could not update operator status."); } finally { setBusy(false); }
  };
  const remove = async () => {
    if (!del) return; setBusy(true);
    try { await apiTry([`/api/admin/operators/${idOf(del)}`], { method: "DELETE" });
      toast.success("Operator deleted."); setDel(null); reload();
    } catch (err: any) { toast.error(err.message || "Cannot delete — operator may have collection records. Deactivate instead."); }
    finally { setBusy(false); }
  };
  const statsOf = (x: any) => x.stats || x.statistics || {};
  return <div className="space-y-5">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div><h2 className="text-2xl font-extrabold">Operators</h2><p className="text-sm text-gray-500">{c.total} operator account(s) · only admins can create operators</p></div>
      <button className={btn} onClick={openCreate}><Plus className="h-4 w-4" /> Add Operator</button></div>
    <div className="flex flex-wrap gap-3"><SearchInput value={c.search} onChange={c.setSearch} placeholder="Search name, email, phone…" /><SortSelect value={c.sort} onChange={c.setSort} /></div>
    {loading ? <div className="space-y-3">{[1,2,3].map(i => <Skeleton key={i} className="h-20" />)}</div>
      : error ? <ErrorBox msg={error} retry={reload} />
      : c.pageRows.length === 0 ? <Empty msg="No operators yet" sub="Create an operator account to assign collection requests." />
      : <><div className="overflow-x-auto rounded-3xl border border-eco-100 bg-white shadow-sm"><table className="w-full min-w-[760px] text-sm">
          <thead><tr className="border-b bg-eco-50/70 text-left text-xs uppercase tracking-wide text-gray-500">
            <th className="px-4 py-3">Operator</th><th className="px-4 py-3">Phone</th><th className="px-4 py-3">Assigned</th><th className="px-4 py-3">Completed</th><th className="px-4 py-3">Status</th><th className="px-4 py-3 text-right">Actions</th></tr></thead>
          <tbody>{c.pageRows.map((x: any) => <tr key={idOf(x)} className="border-b border-gray-50 last:border-0 hover:bg-eco-50/40">
            <td className="px-4 py-3"><div className="flex items-center gap-3">
              {x.image ? <img src={x.image} alt="" className="h-10 w-10 rounded-full object-cover" /> : <span className="flex h-10 w-10 items-center justify-center rounded-full bg-eco-600 font-bold text-white">{x.name?.[0]?.toUpperCase()}</span>}
              <div><p className="font-bold">{x.name}</p><p className="text-xs text-gray-500">{x.email}</p></div></div></td>
            <td className="px-4 py-3">{x.phone || "—"}</td>
            <td className="px-4 py-3">{statsOf(x).assigned ?? x.assignedRequests ?? x.totalAssigned ?? "—"}</td>
            <td className="px-4 py-3">{statsOf(x).completed ?? x.completedRequests ?? "—"}</td>
            <td className="px-4 py-3"><Badge value={isActive(x) ? "ACTIVE" : "INACTIVE"} /></td>
            <td className="px-4 py-3"><div className="flex justify-end gap-1">
              <button onClick={() => setView(x)} aria-label="View" className="rounded-lg p-2 text-eco-700 hover:bg-eco-50"><Eye className="h-4 w-4" /></button>
              <button onClick={() => openEdit(x)} aria-label="Edit" className="rounded-lg p-2 text-eco-700 hover:bg-eco-50"><Pencil className="h-4 w-4" /></button>
              <button onClick={() => setToggle(x)} aria-label={isActive(x) ? "Deactivate" : "Activate"} className="rounded-lg p-2 text-amber-600 hover:bg-amber-50"><Power className="h-4 w-4" /></button>
              <button onClick={() => setDel(x)} aria-label="Delete" className="rounded-lg p-2 text-red-600 hover:bg-red-50"><Trash2 className="h-4 w-4" /></button>
            </div></td></tr>)}</tbody></table></div>
        <Pagination page={c.page} totalPages={c.totalPages} onPage={c.setPage} /></>}
    <Modal open={open} onClose={() => setOpen(false)} title={editId ? "Edit Operator" : "Create Operator Account"}>
      <form onSubmit={save} noValidate className="space-y-4">
        {([["name", "Full name *", "text"], ["email", "Email address *", "email"], ["phone", "Phone number *", "tel"]] as const).map(([k, l, t]) => (
          <div key={k}><label className={label}>{l}</label><input type={t} value={(form as any)[k]} onChange={(e) => setForm({ ...form, [k]: e.target.value })} className={input} /><FieldError msg={errors[k]} /></div>))}
        <ImageUpload labelText="Operator profile image (optional)" value={form.image} onChange={(url) => setForm({ ...form, image: url })} previewClass="h-24 w-24" />
        <div><label className={label}>{editId ? "New password (leave blank to keep)" : "Temporary password *"}</label>
          <input type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} className={input} placeholder="At least 6 characters" /><FieldError msg={errors.password} /></div>
        <div className="flex justify-end gap-3"><button type="button" className={btnGhost} onClick={() => setOpen(false)}>Cancel</button>
          <button className={btn} disabled={busy}>{busy && <Loader2 className="h-4 w-4 animate-spin" />}{editId ? "Save Changes" : "Create Operator"}</button></div>
      </form></Modal>
    <Modal open={!!view} onClose={() => setView(null)} title="Operator Details">
      {view && <>{view.image && <img src={view.image} alt="" className="mb-4 h-24 w-24 rounded-full object-cover" />}<dl className="space-y-3 text-sm">
        {([["Name", view.name], ["Email", view.email], ["Phone", view.phone || "—"], ["Joined", fmtDate(view.createdAt)],
           ["Assigned requests", statsOf(view).assigned ?? view.assignedRequests ?? view.totalAssigned ?? "—"],
           ["Completed requests", statsOf(view).completed ?? view.completedRequests ?? "—"],
           ["Total collected", statsOf(view).totalCollectedKg ? `${statsOf(view).totalCollectedKg} kg` : "—"]] as const).map(([k, v]) => (
          <div key={k} className="flex justify-between gap-4 border-b border-gray-50 pb-2.5"><dt className="text-gray-500">{k}</dt><dd className="font-semibold">{v}</dd></div>))}
        <div className="flex justify-between"><dt className="text-gray-500">Status</dt><dd><Badge value={isActive(view) ? "ACTIVE" : "INACTIVE"} /></dd></div>
      </dl></>}
    </Modal>
    <Confirm open={!!toggle} busy={busy} title={toggle && isActive(toggle) ? "Deactivate operator?" : "Activate operator?"}
      confirmLabel={toggle && isActive(toggle) ? "Deactivate" : "Activate"}
      msg={toggle && isActive(toggle) ? `${toggle.name} will no longer be assignable to new requests.` : `${toggle?.name} will be able to receive new assignments again.`}
      onCancel={() => setToggle(null)} onConfirm={doToggle} />
    <Confirm open={!!del} danger busy={busy} title="Delete operator?" confirmLabel="Delete"
      msg={`"${del?.name}" will be permanently deleted. Operators with collection records should be deactivated instead — the server will block deletion in that case.`}
      onCancel={() => setDel(null)} onConfirm={remove} />
  </div>;
}
