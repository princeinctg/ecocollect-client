"use client";
import { useState } from "react";
import { toast } from "sonner";
import { Plus, Pencil, Trash2, Eye, Loader2, Recycle } from "lucide-react";
import { Skeleton, Empty, ErrorBox, SearchInput, Pagination, SortSelect, Badge, Modal, Confirm, btn, btnGhost, input, label, FieldError, useListControls } from "@/components/ui";
import { useFetch } from "@/lib/hooks";
import { api, apiTry, listFrom } from "@/lib/api";
import { Category, idOf, imageOf, priceOf, isActive, money } from "@/lib/types";
import { examplesOf } from "@/components/CategoryCard";
import { ImageUpload } from "@/components/ImageUpload";

const blank = { name: "", description: "", image: "", pricePerKg: "", examples: "", isActive: true };
export default function AdminCategories() {
  const { data, loading, error, reload } = useFetch(async () =>
    listFrom(await apiTry(["/api/admin/categories", "/api/categories"]), ["categories"]) as Category[]);
  const [form, setForm] = useState(blank); const [editId, setEditId] = useState<string | null>(null);
  const [open, setOpen] = useState(false); const [view, setView] = useState<Category | null>(null);
  const [del, setDel] = useState<Category | null>(null); const [busy, setBusy] = useState(false); const [errors, setErrors] = useState<any>({});
  const c = useListControls(data || [], { searchText: (x) => x.name });
  const openCreate = () => { setForm(blank); setEditId(null); setErrors({}); setOpen(true); };
  const openEdit = (x: Category) => { setForm({ name: x.name, description: x.description || "", image: imageOf(x), pricePerKg: String(priceOf(x) || ""), examples: examplesOf(x).join(", "), isActive: isActive(x) }); setEditId(idOf(x)); setErrors({}); setOpen(true); };
  const save = async (e: React.FormEvent) => {
    e.preventDefault(); const er: any = {};
    if (form.name.trim().length < 2) er.name = "Category name is required.";
    if (!form.image.trim()) er.image = "Category image is required (upload or paste URL).";
    const price = parseFloat(form.pricePerKg);
    if (isNaN(price) || price < 0) er.pricePerKg = "Enter a valid price per kg (0 or more).";
    setErrors(er); if (Object.keys(er).length) return;
    setBusy(true);
    const body = { name: form.name.trim(), description: form.description.trim(), image: form.image.trim(), imageUrl: form.image.trim(),
      pricePerKg: price, examples: form.examples.split(",").map((s) => s.trim()).filter(Boolean), isActive: form.isActive, active: form.isActive };
    try {
      if (editId) await apiTry([`/api/admin/categories/${editId}`, `/api/categories/${editId}`], { method: "PATCH", body: JSON.stringify(body) });
      else await apiTry(["/api/admin/categories", "/api/categories"], { method: "POST", body: JSON.stringify(body) });
      toast.success(editId ? "Category updated." : "Category created."); setOpen(false); reload();
    } catch (err: any) { toast.error(err.message || "Could not save category."); } finally { setBusy(false); }
  };
  const remove = async () => {
    if (!del) return; setBusy(true);
    try { await apiTry([`/api/admin/categories/${idOf(del)}`, `/api/categories/${idOf(del)}`], { method: "DELETE" });
      toast.success("Category deleted."); setDel(null); reload();
    } catch (err: any) { toast.error(err.message || "Cannot delete — this category may be used in collection records. Deactivate it instead."); }
    finally { setBusy(false); }
  };
  return <div className="space-y-5">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div><h2 className="text-2xl font-extrabold">Waste Categories</h2><p className="text-sm text-gray-500">{c.total} categor{c.total === 1 ? "y" : "ies"} · inactive categories are hidden from customers</p></div>
      <button className={btn} onClick={openCreate}><Plus className="h-4 w-4" /> Add Category</button></div>
    <div className="flex flex-wrap gap-3"><SearchInput value={c.search} onChange={c.setSearch} placeholder="Search categories…" /><SortSelect value={c.sort} onChange={c.setSort} /></div>
    {loading ? <div className="space-y-3">{[1,2,3].map(i => <Skeleton key={i} className="h-20" />)}</div>
      : error ? <ErrorBox msg={error} retry={reload} />
      : c.pageRows.length === 0 ? <Empty msg="No categories yet" sub="Add your first waste category to start receiving requests." />
      : <><div className="overflow-x-auto rounded-3xl border border-eco-100 bg-white shadow-sm"><table className="w-full min-w-[720px] text-sm">
          <thead><tr className="border-b bg-eco-50/70 text-left text-xs uppercase tracking-wide text-gray-500">
            <th className="px-4 py-3">Category</th><th className="px-4 py-3">Price / kg</th><th className="px-4 py-3">Status</th><th className="px-4 py-3 text-right">Actions</th></tr></thead>
          <tbody>{c.pageRows.map((x) => <tr key={idOf(x)} className="border-b border-gray-50 last:border-0 hover:bg-eco-50/40">
            <td className="px-4 py-3"><div className="flex items-center gap-3">
              {imageOf(x) ? <img src={imageOf(x)} alt="" className="h-12 w-16 rounded-xl object-cover" /> : <span className="flex h-12 w-16 items-center justify-center rounded-xl bg-eco-100 text-eco-500"><Recycle /></span>}
              <div><p className="font-bold">{x.name}</p><p className="line-clamp-1 max-w-xs text-xs text-gray-500">{x.description}</p></div></div></td>
            <td className="px-4 py-3 font-semibold">{money(priceOf(x))}</td>
            <td className="px-4 py-3"><Badge value={isActive(x) ? "ACTIVE" : "INACTIVE"} /></td>
            <td className="px-4 py-3"><div className="flex justify-end gap-1">
              <button onClick={() => setView(x)} aria-label="View" className="rounded-lg p-2 text-eco-700 hover:bg-eco-50"><Eye className="h-4 w-4" /></button>
              <button onClick={() => openEdit(x)} aria-label="Edit" className="rounded-lg p-2 text-eco-700 hover:bg-eco-50"><Pencil className="h-4 w-4" /></button>
              <button onClick={() => setDel(x)} aria-label="Delete" className="rounded-lg p-2 text-red-600 hover:bg-red-50"><Trash2 className="h-4 w-4" /></button>
            </div></td></tr>)}</tbody></table></div>
        <Pagination page={c.page} totalPages={c.totalPages} onPage={c.setPage} /></>}
    <Modal open={open} onClose={() => setOpen(false)} title={editId ? "Edit Category" : "Add Category"}>
      <form onSubmit={save} noValidate className="space-y-4">
        <div><label className={label}>Category name *</label><input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className={input} placeholder="e.g. Plastic" /><FieldError msg={errors.name} /></div>
        <div><label className={label}>Description</label><textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className={input} rows={2} /></div>
        <div><ImageUpload labelText="Category image" required value={form.image} onChange={(url) => setForm({ ...form, image: url })} /><FieldError msg={errors.image} /></div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div><label className={label}>Price per kg (৳) *</label><input type="number" min="0" step="0.5" value={form.pricePerKg} onChange={(e) => setForm({ ...form, pricePerKg: e.target.value })} className={input} /><FieldError msg={errors.pricePerKg} /></div>
          <div><label className={label}>Status</label><select value={form.isActive ? "active" : "inactive"} onChange={(e) => setForm({ ...form, isActive: e.target.value === "active" })} className={input}>
            <option value="active">Active</option><option value="inactive">Inactive</option></select></div>
        </div>
        <div><label className={label}>Accepted examples (comma separated)</label><input value={form.examples} onChange={(e) => setForm({ ...form, examples: e.target.value })} className={input} placeholder="Bottles, bags, containers" /></div>
        <div className="flex justify-end gap-3"><button type="button" className={btnGhost} onClick={() => setOpen(false)}>Cancel</button>
          <button className={btn} disabled={busy}>{busy && <Loader2 className="h-4 w-4 animate-spin" />}{editId ? "Save Changes" : "Create Category"}</button></div>
      </form></Modal>
    <Modal open={!!view} onClose={() => setView(null)} title={view?.name || "Category"}>
      {view && <div>{imageOf(view) && <img src={imageOf(view)} alt="" className="mb-4 h-48 w-full rounded-2xl object-cover" />}
        <p className="text-gray-700">{view.description}</p>
        <p className="mt-3 font-extrabold text-eco-700">{money(priceOf(view))} / kg</p>
        <p className="mt-2"><Badge value={isActive(view) ? "ACTIVE" : "INACTIVE"} /></p>
        {examplesOf(view).length > 0 && <p className="mt-3 text-sm text-gray-600"><b>Examples:</b> {examplesOf(view).join(", ")}</p>}</div>}
    </Modal>
    <Confirm open={!!del} danger busy={busy} title="Delete category?" confirmLabel="Delete"
      msg={`"${del?.name}" will be permanently deleted. Categories already used in collection records should be deactivated instead — the server will block deletion in that case.`}
      onCancel={() => setDel(null)} onConfirm={remove} />
  </div>;
}
