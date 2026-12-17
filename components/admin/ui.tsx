import Link from "next/link";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export const inputCls =
  "w-full rounded-xl bg-white px-3.5 py-2.5 text-[14.5px] text-ink ring-1 ring-ink/10 transition-shadow placeholder:text-ink/35 focus:outline-none focus:ring-2 focus:ring-brand-500 disabled:bg-paper";

export function PageHeader({ title, description, action, back }: { title: string; description?: string; action?: ReactNode; back?: { href: string; label: string } }) {
  return (
    <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        {back ? (
          <Link href={back.href} className="mb-3 inline-block text-[13px] font-semibold text-muted hover:text-ink">
            ← {back.label}
          </Link>
        ) : null}
        <h1 className="font-display text-[2rem] leading-tight tracking-[-0.02em] text-ink">{title}</h1>
        {description ? <p className="mt-1.5 text-[14.5px] text-muted">{description}</p> : null}
      </div>
      {action ? <div className="flex shrink-0 gap-2">{action}</div> : null}
    </div>
  );
}

export function Card({ children, className, title, description }: { children: ReactNode; className?: string; title?: string; description?: string }) {
  return (
    <section className={cn("rounded-2xl bg-white p-6 ring-1 ring-ink/[0.07]", className)}>
      {title ? (
        <header className="mb-5">
          <h2 className="text-[15px] font-bold text-ink">{title}</h2>
          {description ? <p className="mt-1 text-[13px] text-muted">{description}</p> : null}
        </header>
      ) : null}
      {children}
    </section>
  );
}

export function Field({ label, htmlFor, hint, children, className }: { label: string; htmlFor?: string; hint?: string; children: ReactNode; className?: string }) {
  return (
    <div className={className}>
      <label htmlFor={htmlFor} className="mb-1.5 block text-[13px] font-semibold text-ink/80">
        {label}
      </label>
      {children}
      {hint ? <p className="mt-1.5 text-[12.5px] text-muted">{hint}</p> : null}
    </div>
  );
}

export function PrimaryLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link href={href} className="inline-flex items-center gap-2 rounded-full bg-brand-700 px-5 py-2.5 text-[13.5px] font-semibold text-white transition-colors hover:bg-brand-800">
      {children}
    </Link>
  );
}

export function SecondaryLink({ href, children, external }: { href: string; children: ReactNode; external?: boolean }) {
  const cls = "inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-[13.5px] font-semibold text-ink ring-1 ring-ink/10 transition-colors hover:bg-paper";
  return external ? (
    <a href={href} target="_blank" rel="noopener noreferrer" className={cls}>
      {children}
    </a>
  ) : (
    <Link href={href} className={cls}>
      {children}
    </Link>
  );
}

export function StatusBadge({ tone, children }: { tone: "green" | "gray" | "amber" | "blue" | "red"; children: ReactNode }) {
  const tones = {
    green: "bg-leaf-50 text-leaf-700 ring-leaf-600/15",
    gray: "bg-ink/[0.05] text-ink/60 ring-ink/10",
    amber: "bg-flame-50 text-flame-600 ring-flame-400/25",
    blue: "bg-brand-50 text-brand-700 ring-brand-600/15",
    red: "bg-red-50 text-red-700 ring-red-600/15",
  };
  return <span className={cn("inline-flex items-center rounded-full px-2.5 py-0.5 text-[11.5px] font-semibold ring-1", tones[tone])}>{children}</span>;
}

export function EmptyState({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="rounded-2xl border border-dashed border-ink/15 bg-white/60 p-12 text-center">
      <p className="font-semibold text-ink">{title}</p>
      {children ? <div className="mt-2 text-sm text-muted">{children}</div> : null}
    </div>
  );
}

export function Table({ head, children }: { head: string[]; children: ReactNode }) {
  return (
    <div className="overflow-x-auto rounded-2xl bg-white ring-1 ring-ink/[0.07]">
      <table className="w-full min-w-[40rem] text-left text-[14px]">
        <thead className="border-b border-ink/[0.07] text-[12px] uppercase tracking-[0.08em] text-muted">
          <tr>
            {head.map((h, i) => (
              <th key={i} scope="col" className="px-5 py-3 font-semibold">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-ink/[0.06]">{children}</tbody>
      </table>
    </div>
  );
}
