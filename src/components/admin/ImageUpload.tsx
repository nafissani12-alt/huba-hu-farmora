"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { createClient } from "@/lib/supabase/client";

const MAX_MB = 5;

export default function ImageUpload({ defaultValue }: { defaultValue?: string }) {
  const [url, setUrl] = useState(defaultValue ?? "");
  const [uploading, setUploading] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  async function uploadFile(file: File) {
    setError(null);
    if (!file.type.startsWith("image/")) { setError("Please choose an image file (JPG/PNG/WebP)."); return; }
    if (file.size > MAX_MB * 1024 * 1024) { setError(`Image is too large — maximum ${MAX_MB} MB.`); return; }
    setUploading(true);
    try {
      const supabase = createClient();
      const safeName = file.name.toLowerCase().replace(/[^a-z0-9.]+/g, "-").replace(/(^-|-$)/g, "");
      const path = `${Date.now()}-${safeName || "product.jpg"}`;
      const { error: upError } = await supabase.storage.from("products").upload(path, file, { upsert: false });
      if (upError) throw upError;
      const { data } = supabase.storage.from("products").getPublicUrl(path);
      setUrl(data.publicUrl);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Upload failed";
      setError(msg.includes("Bucket not found")
        ? "Storage is not set up yet. Run the one-time Supabase Storage setup (ask the developer for the SQL), then try again."
        : `Upload failed: ${msg}`);
    } finally {
      setUploading(false);
    }
  }

  return (
    <div>
      <input type="hidden" name="image" value={url} />
      <div
        role="button"
        tabIndex={0}
        aria-label="Upload product photo"
        onClick={() => fileRef.current?.click()}
        onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); fileRef.current?.click(); } }}
        onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => {
          e.preventDefault(); setDragOver(false);
          const f = e.dataTransfer.files?.[0];
          if (f) void uploadFile(f);
        }}
        className={`flex cursor-pointer items-center gap-4 rounded-xl border-2 border-dashed px-4 py-3 transition ${dragOver ? "border-[#185632] bg-[#f0f7f2]" : "border-[#e8dcc6] bg-white hover:border-[#185632]"}`}
      >
        {url ? (
          <span className="relative h-16 w-16 shrink-0 overflow-hidden rounded-lg">
            <Image src={url} alt="Product photo preview" fill className="object-cover" sizes="64px" />
          </span>
        ) : (
          <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-lg bg-[#fdf8ee] text-2xl">🖼️</span>
        )}
        <span className="text-sm">
          <span className="font-bold text-[#185632]">{uploading ? "Uploading..." : url ? "Change photo" : "Add photo"}</span>
          <span className="block text-xs text-neutral-500">Drag & drop an image here, or click to browse (max {MAX_MB} MB)</span>
        </span>
      </div>
      <input
        ref={fileRef} type="file" accept="image/*" className="hidden"
        onChange={(e) => { const f = e.target.files?.[0]; if (f) void uploadFile(f); e.target.value = ""; }}
      />
      {error && <p role="alert" className="mt-1.5 text-xs font-medium text-red-600">{error}</p>}
      {url && <p className="mt-1.5 break-all text-[11px] text-neutral-400">{url}</p>}
    </div>
  );
}
