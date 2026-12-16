"use client";
import { useState } from "react";
import { toast } from "sonner";
import { Plus, Pencil, Trash2, Loader2, Power, MapPin } from "lucide-react";
import { Skeleton, Empty, ErrorBox, SearchInput, Pagination, SortSelect, Badge, Modal, Confirm, btn, btnGhost, input, label, FieldError, useListControls } from "@/components/ui";
import { useFetch } from "@/lib/hooks";
import { apiTry, listFrom } from "@/lib/api";
import { Area, idOf, isActive } from "@/lib/types";

const blank = { name: "", city: "", description: "", isActive: true };
export default function AdminAreas() {
  const { data, loading, error, reload } = useFetch(async () =>
    listFrom(await apiTry(["/api/admin/areas", "/api/areas", "/api/service-areas"]), ["areas"]) as Area[]);
  const [form, setForm] = useState(blank); const [editId, setEditId] = useState<string | null>(null);
  const [open, setOpen] = useState(false); const [del, setDel] = useState<Area | null>(null); const [toggle, setToggle] = useState<Area | null>(null);
  const [busy, setBusy] = useState(false); const [errors, setErrors] = useState<any>({});
  const c = useListControls(data || [], { searchText: (x) => `${x.name} ${x.city || ""}` });
  const openCreate = () => { setForm(blank); setEditId(null); setErrors({}); setOpen(true); };
  const openEdit = (x: Area) => { setForm({ name: x.name, city: x.city || x.district || "", description: x.description || "", isActive: isActive(x) }); setEditId(idOf(x)); setErrors({}); setOpen(true); };
  const save = async (e: React.FormEvent) => {
    e.preventDefault(); const er: any = {};
    if (form.name.trim().length < 2) er.name = "Area name is required.";
    if (form.city.trim().length < 2) er.city = "City / district is required.";
    setErrors(er); if (Object.keys(er).length) return;
    setBusy(true);
    const body = { name: form.name.trim(), city: form.city.trim(), district: form.city.trim(), description: form.description.trim(), isActive: form.isActive, active: form.isActive };
    try {
      if (editId) await apiTry([`/api/admin/areas/${editId}`, `/api/areas/${editId}`], { method: "PATCH", body: JSON.stringify(body) });
      else await apiTry(["/api/admin/areas", "/api/areas"], { method: "POST", body: JSON.stringify(body) });
      toast.success(editId ? "Area updated." : "Service area created."); setOpen(false); reload();
    } catch (err: any) { toast.error(err.message || "Could not save area."); } finally { setBusy(false); }
  };
  const doToggle = async () => {
    if (!toggle) return; setBusy(true); const next = !isActive(toggle);
    try { await apiTry([`/api/admin/areas/${idOf(toggle)}/status`, `/api/admin/areas/${idOf(toggle)}`, `/api/areas/${idOf(toggle)}`],
        { method: "PATCH", body: JSON.stringify({ isActive: next, active: next }) });
      toast.success(next ? "Area activated." : "Area deactivated."); setToggle(null); reload();
    } catch (err: any) { toast.error(err.message || "Could not update area."); } finally { setBusy(false); }
  };
  const remove = async () => {
    if (!del) return; setBusy(true);
    try { await apiTry([`/api/admin/areas/${idOf(del)}`, `/api/areas/${idOf(del)}`], { method: "DELETE" });
      toast.success("Area deleted."); setDel(null); reload();
    } catch (err: any) { toast.error(err.message || "Cannot delete — area may be used in requests. Deactivate instead."); }
    finally { setBusy(false); }
  };
  return <div className="space-y-5">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div><h2 className="text-2xl font-extrabold">Service Areas</h2><p className="text-sm text-gray-500">{c.total} area(s) · customers can only request from active areas</p></div>
      <button className={btn} onClick={openCreate}><Plus className="h-4 w-4" /> Add Area</button></div>
    <div className="flex flex-wrap gap-3"><SearchInput value={c.search} onChange={c.setSearch} placeholder="Search areas…" /><SortSelect value={c.sort} onChange={c.setSort} /></div>
    {loading ? <div className="space-y-3">{[1,2,3].map(i => <Skeleton key={i} className="h-20" />)}</div>
      : error ? <ErrorBox msg={error} retry={reload} />
      : c.pageRows.length === 0 ? <Empty msg="No service areas yet" sub="Add an area so customers can request pickups there." />
      : <><div className="overflow-x-auto rounded-3xl border border-eco-100 bg-white shadow-sm"><table className="w-full min-w-[680px] text-sm">
          <thead><tr className="border-b bg-eco-50/70 text-left text-xs uppercase tracking-wide text-gray-500">
            <th className="px-4 py-3">Area</th><th className="px-4 py-3">City / District</th><th className="px-4 py-3">Description</th><th className="px-4 py-3">Status</th><th className="px-4 py-3 text-right">Actions</th></tr></thead>
          <tbody>{c.pageRows.map((x) => <tr key={idOf(x)} className="border-b border-gray-50 last:border-0 hover:bg-eco-50/40">
            <td className="px-4 py-3"><span className="inline-flex items-center gap-2 font-bold"><MapPin className="h-4 w-4 text-eco-600" />{x.name}</span></td>
            <td className="px-4 py-3">{x.city || x.district || "—"}</td>
            <td className="max-w-xs truncate px-4 py-3 text-gray-600">{x.description || "—"}</td>
            <td className="px-4 py-3"><Badge value={isActive(x) ? "ACTIVE" : "INACTIVE"} /></td>
            <td className="px-4 py-3"><div className="flex justify-end gap-1">
              <button onClick={() => openEdit(x)} aria-label="Edit" className="rounded-lg p-2 text-eco-700 hover:bg-eco-50"><Pencil className="h-4 w-4" /></button>
              <button onClick={() => setToggle(x)} aria-label={isActive(x) ? "Deactivate" : "Activate"} className="rounded-lg p-2 text-amber-600 hover:bg-amber-50"><Power className="h-4 w-4" /></button>
              <button onClick={() => setDel(x)} aria-label="Delete" className="rounded-lg p-2 text-red-600 hover:bg-red-50"><Trash2 className="h-4 w-4" /></button>
            </div></td></tr>)}</tbody></table></div>
        <Pagination page={c.page} totalPages={c.totalPages} onPage={c.setPage} /></>}
    <Modal open={open} onClose={() => setOpen(false)} title={editId ? "Edit Service Area" : "Add Service Area"}>
      <form onSubmit={save} noValidate className="space-y-4">
        <div><label className={label}>Area name *</label><input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className={input} placeholder="e.g. Mirpur" /><FieldError msg={errors.name} /></div>
        <div><label className={label}>City / district *</label><input value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} className={input} placeholder="e.g. Dhaka" /><FieldError msg={errors.city} /></div>
        <div><label className={label}>Short description</label><textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className={input} rows={2} /></div>
        <div><label className={label}>Status</label><select value={form.isActive ? "active" : "inactive"} onChange={(e) => setForm({ ...form, isActive: e.target.value === "active" })} className={input}>
          <option value="active">Active</option><option value="inactive">Inactive</option></select></div>
        <div className="flex justify-end gap-3"><button type="button" className={btnGhost} onClick={() => setOpen(false)}>Cancel</button>
          <button className={btn} disabled={busy}>{busy && <Loader2 className="h-4 w-4 animate-spin" />}{editId ? "Save Changes" : "Create Area"}</button></div>
      </form></Modal>
    <Confirm open={!!toggle} busy={busy} title={toggle && isActive(toggle) ? "Deactivate area?" : "Activate area?"}
      confirmLabel={toggle && isActive(toggle) ? "Deactivate" : "Activate"}
      msg={toggle && isActive(toggle) ? `Customers will no longer be able to request pickups in ${toggle.name}.` : `Customers will be able to request pickups in ${toggle?.name} again.`}
      onCancel={() => setToggle(null)} onConfirm={doToggle} />
    <Confirm open={!!del} danger busy={busy} title="Delete area?" confirmLabel="Delete"
      msg={`"${del?.name}" will be permanently deleted. Areas used in existing requests should be deactivated instead.`}
      onCancel={() => setDel(null)} onConfirm={remove} />
  </div>;
}
