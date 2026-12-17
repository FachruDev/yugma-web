"use client";

import dynamic from "next/dynamic";

/** Tiptap is only loaded on admin pages that actually show the editor. */
export const RichText = dynamic(() => import("./rich-text-editor"), {
  ssr: false,
  loading: () => <div className="h-80 animate-pulse rounded-xl bg-white ring-1 ring-ink/10" aria-label="Memuat editor" />,
});
