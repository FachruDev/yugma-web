"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { cn } from "@/lib/utils";

export type UploadResult = { url: string; width: number; height: number };

/** Downscale very large photos in the browser so uploads stay under the serverless body limit. */
async function prepareFile(file: File): Promise<Blob> {
  if (file.size <= 3.5 * 1024 * 1024 || !file.type.startsWith("image/") || file.type === "image/gif") return file;
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, 2400 / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  return await new Promise<Blob>((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("Gagal memproses gambar"))), "image/webp", 0.85),
  );
}

export async function uploadImage(file: File): Promise<UploadResult> {
  const body = new FormData();
  body.append("file", await prepareFile(file), file.name);
  const res = await fetch("/api/admin/upload", { method: "POST", body });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error ?? "Upload gagal");
  return data as UploadResult;
}

type MediaItem = { id: number; url: string; filename: string };

export function ImageField({
  name,
  defaultValue,
  label = "Gambar",
  aspect = "aspect-[16/10]",
  onUploaded,
  dimensionNames,
}: {
  name: string;
  defaultValue?: string | null;
  label?: string;
  aspect?: string;
  onUploaded?: (r: UploadResult) => void;
  /** When set, hidden inputs with the image width/height are included in the form. */
  dimensionNames?: { width: string; height: string; defaultWidth?: number | null; defaultHeight?: number | null };
}) {
  const [url, setUrl] = useState(defaultValue ?? "");
  const [dims, setDims] = useState({ w: dimensionNames?.defaultWidth ?? 0, h: dimensionNames?.defaultHeight ?? 0 });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [library, setLibrary] = useState<MediaItem[] | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);

  async function onFile(file: File | undefined) {
    if (!file) return;
    setBusy(true);
    setError("");
    try {
      const r = await uploadImage(file);
      setUrl(r.url);
      setDims({ w: r.width, h: r.height });
      onUploaded?.(r);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Upload gagal");
    } finally {
      setBusy(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  async function openLibrary() {
    dialogRef.current?.showModal();
    if (!library) {
      const res = await fetch("/api/admin/media");
      setLibrary(res.ok ? await res.json() : []);
    }
  }

  return (
    <div>
      <p className="mb-1.5 text-[13px] font-semibold text-ink/80">{label}</p>
      <input type="hidden" name={name} value={url} />
      {dimensionNames ? (
        <>
          <input type="hidden" name={dimensionNames.width} value={dims.w || ""} />
          <input type="hidden" name={dimensionNames.height} value={dims.h || ""} />
        </>
      ) : null}
      <div
        className={cn(
          "relative overflow-hidden rounded-xl bg-paper ring-1 ring-ink/10",
          aspect,
          !url && "flex items-center justify-center border-2 border-dashed border-ink/10 ring-0",
        )}
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          onFile(e.dataTransfer.files?.[0]);
        }}
      >
        {url ? (
          <Image src={url} alt="" fill sizes="400px" className="object-cover" />
        ) : (
          <p className="px-4 text-center text-[13px] text-muted">Seret gambar ke sini atau pilih di bawah</p>
        )}
        {busy ? <div className="absolute inset-0 flex items-center justify-center bg-white/70 text-sm font-semibold">Mengunggah…</div> : null}
      </div>
      <div className="mt-2.5 flex flex-wrap gap-2">
        <button type="button" onClick={() => inputRef.current?.click()} className="rounded-full bg-ink/[0.06] px-3.5 py-1.5 text-[13px] font-semibold text-ink hover:bg-ink/10">
          Unggah
        </button>
        <button type="button" onClick={openLibrary} className="rounded-full bg-ink/[0.06] px-3.5 py-1.5 text-[13px] font-semibold text-ink hover:bg-ink/10">
          Pilih dari media
        </button>
        {url ? (
          <button type="button" onClick={() => setUrl("")} className="rounded-full px-3.5 py-1.5 text-[13px] font-semibold text-red-700 hover:bg-red-50">
            Hapus
          </button>
        ) : null}
      </div>
      {error ? <p className="mt-2 text-[13px] text-red-700">{error}</p> : null}
      <input ref={inputRef} type="file" accept="image/jpeg,image/png,image/webp,image/avif,image/gif" className="hidden" onChange={(e) => onFile(e.target.files?.[0])} />

      <dialog ref={dialogRef} className="m-auto w-[min(92vw,56rem)] rounded-2xl p-0 backdrop:bg-ink/60" aria-label="Pustaka media">
        <div className="flex items-center justify-between border-b border-ink/10 px-5 py-4">
          <p className="font-bold text-ink">Pustaka media</p>
          <button type="button" onClick={() => dialogRef.current?.close()} className="rounded-full px-3 py-1 text-sm font-semibold hover:bg-paper">
            Tutup
          </button>
        </div>
        <div className="max-h-[70dvh] overflow-y-auto p-5">
          {library === null ? (
            <p className="text-sm text-muted">Memuat…</p>
          ) : library.length === 0 ? (
            <p className="text-sm text-muted">Belum ada media.</p>
          ) : (
            <ul className="grid grid-cols-3 gap-3 sm:grid-cols-4 md:grid-cols-5">
              {library.map((m) => (
                <li key={m.id}>
                  <button
                    type="button"
                    onClick={() => {
                      setUrl(m.url);
                      setDims({ w: 0, h: 0 });
                      const probe = new window.Image();
                      probe.onload = () => setDims({ w: probe.naturalWidth, h: probe.naturalHeight });
                      probe.src = m.url;
                      dialogRef.current?.close();
                    }}
                    className="relative block aspect-square w-full overflow-hidden rounded-lg ring-1 ring-ink/10 hover:ring-2 hover:ring-brand-500"
                    title={m.filename}
                  >
                    <Image src={m.url} alt={m.filename} fill sizes="160px" className="object-cover" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </dialog>
    </div>
  );
}
