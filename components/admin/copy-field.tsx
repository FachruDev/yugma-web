"use client";

import { useState } from "react";

export function CopyField({ value, label }: { value: string; label: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <div className="flex items-center gap-2 rounded-xl bg-paper p-1.5 pl-4 ring-1 ring-ink/10">
      <code className="min-w-0 flex-1 truncate font-mono text-[13.5px] text-ink" aria-label={label}>
        {value}
      </code>
      <button
        type="button"
        onClick={async () => {
          await navigator.clipboard.writeText(value);
          setCopied(true);
          setTimeout(() => setCopied(false), 2000);
        }}
        className="shrink-0 rounded-lg bg-brand-700 px-3.5 py-2 text-[13px] font-semibold text-white hover:bg-brand-800"
      >
        <span aria-live="polite">{copied ? "Tersalin" : "Salin"}</span>
      </button>
    </div>
  );
}
