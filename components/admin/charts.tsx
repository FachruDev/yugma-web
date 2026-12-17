import Link from "next/link";
import type { ReactNode } from "react";
import type { DailyPoint } from "@/lib/data/analytics";
import { cn } from "@/lib/utils";

const dayFmt = new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "short", timeZone: "UTC" });
const numFmt = new Intl.NumberFormat("id-ID");
const fmtDay = (iso: string) => dayFmt.format(new Date(`${iso}T00:00:00Z`));

function niceMax(v: number) {
  if (v <= 4) return 4;
  const pow = 10 ** Math.floor(Math.log10(v));
  const step = [1, 2, 2.5, 5, 10].find((s) => s * pow * 4 >= v)! * pow;
  return step * 4;
}

/**
 * Single-series daily column chart. One hue, so no legend; the title names the measure.
 * Every column is a hover/focus target with its own tooltip, and a table view sits underneath.
 */
export function DailyBarChart({ data, label, tone = "brand" }: { data: DailyPoint[]; label: string; tone?: "brand" | "flame" }) {
  const max = niceMax(Math.max(0, ...data.map((d) => d.value)));
  const ticks = [max, (max * 3) / 4, max / 2, max / 4, 0];
  const bar = tone === "brand" ? "bg-brand-600" : "bg-flame-500";
  const labelEvery = Math.ceil(data.length / 6);

  return (
    <figure>
      <div className="relative flex h-56 gap-3">
        <div aria-hidden className="flex w-8 flex-col justify-between text-right text-[11px] tabular-nums text-muted">
          {ticks.map((t) => (
            <span key={t} className="-translate-y-1/2 first:translate-y-0 last:translate-y-0">
              {numFmt.format(Math.round(t))}
            </span>
          ))}
        </div>
        <div className="relative flex-1">
          <div aria-hidden className="absolute inset-0 flex flex-col justify-between">
            {ticks.map((t) => (
              <span key={t} className={cn("block h-px w-full", t === 0 ? "bg-ink/20" : "bg-ink/[0.06]")} />
            ))}
          </div>
          <ol className="relative flex h-full items-end gap-[2px]" aria-label={label}>
            {data.map((d) => (
              <li
                key={d.day}
                tabIndex={0}
                aria-label={`${fmtDay(d.day)}: ${numFmt.format(d.value)}`}
                className="group relative flex h-full flex-1 items-end justify-center outline-none"
              >
                <span
                  className={cn("block w-full max-w-6 rounded-t-[4px] transition-opacity group-hover:opacity-80", bar, d.value === 0 && "opacity-0")}
                  style={{ height: `${(d.value / max) * 100}%` }}
                />
                <span
                  role="tooltip"
                  className="pointer-events-none absolute bottom-full left-1/2 z-10 mb-2 hidden -translate-x-1/2 whitespace-nowrap rounded-lg bg-ink px-2.5 py-1.5 text-[12px] text-white shadow-lg group-hover:block group-focus-visible:block"
                >
                  <span className="block text-white/60">{fmtDay(d.day)}</span>
                  <span className="font-semibold tabular-nums">{numFmt.format(d.value)}</span>
                </span>
              </li>
            ))}
          </ol>
        </div>
      </div>
      <div aria-hidden className="ml-11 mt-2 flex text-[11px] text-muted">
        {data.map((d, i) => (
          <span key={d.day} className="flex-1 text-center">
            {i % labelEvery === 0 ? fmtDay(d.day) : ""}
          </span>
        ))}
      </div>
      <details className="mt-4 text-[13px]">
        <summary className="cursor-pointer font-semibold text-brand-700">Lihat sebagai tabel</summary>
        <div className="mt-3 max-h-64 overflow-y-auto rounded-xl ring-1 ring-ink/[0.07]">
          <table className="w-full text-left">
            <caption className="sr-only">{label}</caption>
            <thead className="bg-paper text-[12px] text-muted">
              <tr>
                <th scope="col" className="px-3 py-2 font-semibold">Tanggal</th>
                <th scope="col" className="px-3 py-2 text-right font-semibold">Jumlah</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ink/[0.05]">
              {data.map((d) => (
                <tr key={d.day}>
                  <td className="px-3 py-1.5">{fmtDay(d.day)}</td>
                  <td className="px-3 py-1.5 text-right tabular-nums">{numFmt.format(d.value)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </figure>
  );
}

/** Ranked list with a thin magnitude bar (single hue, lengths comparable within the list). */
export function RankedList({ items, empty = "Belum ada data." }: { items: { key: string; label: ReactNode; value: number; sub?: ReactNode }[]; empty?: string }) {
  if (!items.length) return <p className="text-sm text-muted">{empty}</p>;
  const max = Math.max(...items.map((i) => i.value));
  return (
    <ol className="space-y-3">
      {items.map((i) => (
        <li key={i.key}>
          <div className="flex items-baseline justify-between gap-3 text-[13.5px]">
            <span className="min-w-0 truncate text-ink">{i.label}</span>
            <span className="shrink-0 font-semibold tabular-nums text-ink">{numFmt.format(i.value)}</span>
          </div>
          {i.sub ? <div className="truncate text-[12px] text-muted">{i.sub}</div> : null}
          <div className="mt-1.5 h-1.5 rounded-full bg-ink/[0.05]">
            <div className="h-full rounded-full bg-brand-500" style={{ width: `${Math.max(2, (i.value / max) * 100)}%` }} />
          </div>
        </li>
      ))}
    </ol>
  );
}

export function StatTile({ label, value, hint }: { label: string; value: number | string; hint?: string }) {
  return (
    <div className="rounded-2xl bg-white p-5 ring-1 ring-ink/[0.07]">
      <p className="text-[13px] font-medium text-muted">{label}</p>
      <p className="mt-2 font-display text-[2.2rem] leading-none text-ink tabular-nums">
        {typeof value === "number" ? numFmt.format(value) : value}
      </p>
      {hint ? <p className="mt-2 text-[12px] text-muted">{hint}</p> : null}
    </div>
  );
}

export function RangeTabs({ base, current, options }: { base: string; current: string; options: { value: string; label: string }[] }) {
  return (
    <nav aria-label="Rentang waktu" className="inline-flex rounded-full bg-white p-1 ring-1 ring-ink/10">
      {options.map((o) => (
        <Link
          key={o.value}
          href={`${base}?rentang=${o.value}`}
          aria-current={o.value === current ? "page" : undefined}
          className={cn(
            "rounded-full px-4 py-1.5 text-[13px] font-semibold transition-colors",
            o.value === current ? "bg-brand-700 text-white" : "text-ink/70 hover:bg-paper",
          )}
        >
          {o.label}
        </Link>
      ))}
    </nav>
  );
}
