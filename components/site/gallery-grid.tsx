"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { CaretLeft } from "@phosphor-icons/react/dist/csr/CaretLeft";
import { CaretRight } from "@phosphor-icons/react/dist/csr/CaretRight";
import { X } from "@phosphor-icons/react/dist/csr/X";
import { cn } from "@/lib/utils";

export type GalleryPhoto = {
  id: number;
  title: string;
  caption: string;
  imageUrl: string;
  width: number | null;
  height: number | null;
  category: string;
};

export function GalleryGrid({ items, categories }: { items: GalleryPhoto[]; categories: Record<string, string> }) {
  const [filter, setFilter] = useState<string>("");
  const [index, setIndex] = useState(0);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const visible = filter ? items.filter((i) => i.category === filter) : items;
  const current = visible[index];

  function open(i: number) {
    setIndex(i);
    dialogRef.current?.showModal();
  }
  const close = () => dialogRef.current?.close();
  const step = (d: number) => setIndex((i) => (i + d + visible.length) % visible.length);

  const used = Object.entries(categories).filter(([k]) => items.some((i) => i.category === k));

  return (
    <>
      <div className="flex flex-wrap gap-2" role="group" aria-label="Filter galeri">
        {[["", "Semua"], ...used].map(([k, l]) => (
          <button
            key={k || "all"}
            type="button"
            onClick={() => setFilter(k)}
            aria-pressed={filter === k}
            className={cn(
              "rounded-full px-4 py-2 text-[13.5px] font-semibold transition-colors duration-300",
              filter === k ? "bg-ink text-white" : "bg-white text-ink/75 ring-1 ring-ink/[0.07] hover:bg-paper-2",
            )}
          >
            {l}
          </button>
        ))}
      </div>

      <ul className="mt-10 columns-1 gap-5 sm:columns-2 lg:columns-3">
        {visible.map((item, i) => (
          <li key={item.id} className="mb-5 break-inside-avoid">
            <button
              type="button"
              onClick={() => open(i)}
              className="group block w-full overflow-hidden rounded-[1.75rem] bg-ink/[0.035] p-1.5 text-left ring-1 ring-ink/[0.06]"
            >
              <span
                className="relative block overflow-hidden rounded-[calc(1.75rem-0.375rem)] bg-paper-2"
                style={{ aspectRatio: item.width && item.height ? `${item.width} / ${item.height}` : "4 / 3" }}
              >
                <Image
                  src={item.imageUrl}
                  alt={item.title}
                  fill
                  sizes="(min-width: 1024px) 400px, (min-width: 640px) 50vw, 100vw"
                  className="object-cover transition-transform duration-[1.2s] ease-spring group-hover:scale-[1.04]"
                />
              </span>
              <span className="block px-3 pb-2 pt-3 text-[14px] font-semibold text-ink">{item.title}</span>
            </button>
          </li>
        ))}
      </ul>

      <dialog
        ref={dialogRef}
        aria-label={current?.title ?? "Foto"}
        onClick={(e) => e.target === dialogRef.current && dialogRef.current?.close()}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") step(1);
          if (e.key === "ArrowLeft") step(-1);
        }}
        className="m-auto max-h-[92dvh] w-[min(92vw,72rem)] overflow-visible bg-transparent p-0 backdrop:bg-ink/85 backdrop:backdrop-blur-sm"
      >
        {current ? (
          <figure className="relative">
            <div
              className="relative max-h-[80dvh] w-full overflow-hidden rounded-[1.5rem] bg-ink"
              style={{ aspectRatio: current.width && current.height ? `${current.width} / ${current.height}` : "4 / 3" }}
            >
              <Image src={current.imageUrl} alt={current.title} fill sizes="92vw" className="object-contain" />
            </div>
            <figcaption className="mt-4 flex items-center justify-between gap-4 text-white">
              <span>
                <span className="block font-semibold">{current.title}</span>
                {current.caption ? <span className="text-sm text-white/70">{current.caption}</span> : null}
              </span>
              <span className="text-sm tabular-nums text-white/60">
                {index + 1} / {visible.length}
              </span>
            </figcaption>
            <div className="absolute -top-14 right-0 flex gap-2">
                <button
                  type="button"
                  onClick={() => step(-1)}
                  aria-label="Foto sebelumnya"
                  className="flex size-11 items-center justify-center rounded-full bg-white/10 text-white ring-1 ring-white/20 transition-colors hover:bg-white/20"
                >
                  <CaretLeft size={18} aria-hidden />
                </button>
                <button
                  type="button"
                  onClick={() => step(1)}
                  aria-label="Foto berikutnya"
                  className="flex size-11 items-center justify-center rounded-full bg-white/10 text-white ring-1 ring-white/20 transition-colors hover:bg-white/20"
                >
                  <CaretRight size={18} aria-hidden />
                </button>
                <button
                  type="button"
                  onClick={close}
                  aria-label="Tutup"
                  className="flex size-11 items-center justify-center rounded-full bg-white/10 text-white ring-1 ring-white/20 transition-colors hover:bg-white/20"
                >
                  <X size={18} aria-hidden />
                </button>
            </div>
          </figure>
        ) : null}
      </dialog>
    </>
  );
}
