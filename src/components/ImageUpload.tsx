"use client";
import { useRef, useState } from "react";
import { ImagePlus, Loader2, X } from "lucide-react";
import { api, objFrom } from "@/lib/api";
import { input, label } from "./ui";

/**
 * Reusable image upload: file picker -> POST /api/upload/image (Express).
 * Backend uploads to Cloudinary when CLOUDINARY_CLOUD_NAME +
 * CLOUDINARY_UPLOAD_PRESET are set (ImgBB fallback, data-URL passthrough
 * for local dev). URL paste remains as a fallback.
 * Validates type (PNG/JPG/WEBP/GIF) and size (<= 2MB) before upload.
 */
export function ImageUpload({
  labelText, value, onChange, required, previewClass = "h-32 w-full",
}: {
  labelText: string;
  value: string;
  onChange: (url: string) => void;
  required?: boolean;
  previewClass?: string;
}) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");

  async function handleFile(file: File | undefined) {
    setErr("");
    if (!file) return;
    if (!["image/png", "image/jpeg", "image/webp", "image/gif"].includes(file.type)) {
      setErr("Only PNG, JPG, WEBP or GIF images are allowed."); return;
    }
    if (file.size > 2 * 1024 * 1024) { setErr("Image must be 2MB or smaller."); return; }
    setBusy(true);
    try {
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const r = new FileReader();
        r.onload = () => resolve(String(r.result));
        r.onerror = () => reject(new Error("Could not read the selected file."));
        r.readAsDataURL(file);
      });
      const res = await api("/api/upload/image", { method: "POST", body: JSON.stringify({ image: dataUrl }) });
      const url = objFrom(res)?.url || res?.url;
      if (!url) throw new Error("Upload did not return an image URL.");
      onChange(url);
    } catch (e: any) {
      setErr(e?.message || "Image upload failed. You can paste an image URL instead.");
    } finally {
      setBusy(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  }

  return (
    <div>
      <label className={label}>{labelText}{required ? " *" : ""}</label>
      <div className="flex flex-wrap items-center gap-2">
        <button type="button" disabled={busy} onClick={() => fileRef.current?.click()}
          className="inline-flex items-center gap-2 rounded-lg border border-eco-200 bg-eco-50 px-4 py-2.5 text-sm font-semibold text-eco-800 hover:bg-eco-100 disabled:opacity-50">
          {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <ImagePlus className="h-4 w-4" />}
          {busy ? "Uploading…" : "Upload image"}
        </button>
        <input ref={fileRef} type="file" accept="image/png,image/jpeg,image/webp,image/gif" className="hidden"
          onChange={(e) => handleFile(e.target.files?.[0])} />
        <span className="text-xs text-gray-500">PNG/JPG/WEBP/GIF, max 2MB — or paste a URL:</span>
      </div>
      <input value={value?.startsWith("data:") ? "" : value || ""} onChange={(e) => onChange(e.target.value)}
        className={`${input} mt-2`} placeholder="https://…" />
      {err && <p className="mt-1 text-sm text-red-600">{err}</p>}
      {value && (
        <div className="relative mt-2 inline-block">
          <img src={value} alt="" className={`${previewClass} rounded-xl object-cover`}
            onError={(e) => ((e.target as HTMLImageElement).style.display = "none")} />
          <button type="button" aria-label="Remove image" onClick={() => onChange("")}
            className="absolute right-2 top-2 rounded-full bg-black/60 p-1 text-white hover:bg-black/80">
            <X className="h-4 w-4" />
          </button>
        </div>
      )}
    </div>
  );
}
