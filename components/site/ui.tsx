import Link from "next/link";
import type { ComponentProps, CSSProperties, ReactNode } from "react";
import { ArrowUpRight } from "@phosphor-icons/react/dist/ssr/ArrowUpRight";
import { cn } from "@/lib/utils";

export function Container({ className, children }: { className?: string; children: ReactNode }) {
  return <div className={cn("mx-auto w-full max-w-7xl px-5 md:px-8", className)}>{children}</div>;
}

export function Eyebrow({ children, tone = "brand", className }: { children: ReactNode; tone?: "brand" | "light" | "flame"; className?: string }) {
  const tones = {
    brand: "bg-brand-600/[0.07] text-brand-700 ring-brand-600/10",
    light: "bg-white/10 text-white/85 ring-white/15",
    flame: "bg-flame-400/15 text-flame-600 ring-flame-400/25",
  };
  return (
    <span
      className={cn(
        "inline-flex items-center gap-2 rounded-full px-3 py-1 text-[10.5px] font-semibold uppercase tracking-[0.2em] ring-1",
        tones[tone],
        className,
      )}
    >
      <span aria-hidden className="size-1.5 rounded-full bg-current opacity-70" />
      {children}
    </span>
  );
}

type ButtonProps = {
  href: string;
  children: ReactNode;
  variant?: "primary" | "light" | "ghost" | "flame";
  icon?: ReactNode;
  className?: string;
  external?: boolean;
};

/** Pill CTA with the trailing icon nested in its own circle (button-in-button). */
export function ButtonLink({ href, children, variant = "primary", icon, className, external }: ButtonProps) {
  const styles = {
    primary: "bg-brand-700 text-white hover:bg-brand-800",
    flame: "bg-flame-400 text-ink hover:bg-flame-300",
    light: "bg-white text-ink ring-1 ring-ink/5 hover:bg-paper-2",
    ghost: "bg-white/10 text-white ring-1 ring-white/20 hover:bg-white/15",
  };
  const dot = {
    primary: "bg-white/12",
    flame: "bg-ink/10",
    light: "bg-ink/[0.06]",
    ghost: "bg-white/15",
  };
  const content = (
    <>
      <span className="pl-1">{children}</span>
      <span
        aria-hidden
        className={cn(
          "flex size-9 items-center justify-center rounded-full transition-transform duration-500 ease-spring group-hover:translate-x-0.5 group-hover:-translate-y-px group-hover:scale-105",
          dot[variant],
        )}
      >
        {icon ?? <ArrowUpRight size={16} weight="bold" />}
      </span>
    </>
  );
  const cls = cn(
    "group inline-flex items-center gap-3 rounded-full py-1.5 pl-5 pr-1.5 text-sm font-semibold transition-[transform,background-color,color,opacity,box-shadow] duration-500 ease-spring active:scale-[0.98]",
    styles[variant],
    className,
  );
  if (external) {
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" className={cls}>
        {content}
      </a>
    );
  }
  return (
    <Link href={href} className={cls}>
      {content}
    </Link>
  );
}

/** Double-bezel card: an outer tray holding an inner core with concentric radii. */
export function Bezel({
  children,
  className,
  innerClassName,
  tone = "light",
  ...rest
}: { children: ReactNode; className?: string; innerClassName?: string; tone?: "light" | "dark" } & Omit<ComponentProps<"div">, "children">) {
  return (
    <div
      className={cn(
        "rounded-[2rem] p-1.5",
        tone === "light" ? "bg-ink/[0.035] ring-1 ring-ink/[0.06]" : "bg-white/[0.06] ring-1 ring-white/10",
        className,
      )}
      {...rest}
    >
      <div
        className={cn(
          "h-full rounded-[calc(2rem-0.375rem)]",
          tone === "light"
            ? "bg-white shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_24px_48px_-28px_rgba(12,26,43,0.22)]"
            : "bg-brand-900/60 shadow-[inset_0_1px_1px_rgba(255,255,255,0.08)]",
          innerClassName,
        )}
      >
        {children}
      </div>
    </div>
  );
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  action,
  tone = "dark",
  className,
}: {
  eyebrow?: string;
  title: ReactNode;
  description?: ReactNode;
  action?: ReactNode;
  tone?: "dark" | "light";
  className?: string;
}) {
  return (
    <div className={cn("flex flex-col gap-6 md:flex-row md:items-end md:justify-between", className)} data-reveal>
      <div className="max-w-2xl">
        {eyebrow ? <Eyebrow tone={tone === "light" ? "light" : "brand"}>{eyebrow}</Eyebrow> : null}
        <h2
          className={cn(
            "mt-5 font-display text-[2.25rem] leading-[1.05] tracking-[-0.02em] md:text-[3.25rem]",
            tone === "light" ? "text-white" : "text-ink",
          )}
        >
          {title}
        </h2>
        {description ? (
          <p className={cn("mt-5 text-base leading-relaxed md:text-lg", tone === "light" ? "text-white/70" : "text-muted")}>
            {description}
          </p>
        ) : null}
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </div>
  );
}

export function NewBadge({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full bg-flame-400 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-[0.14em] text-ink",
        className,
      )}
    >
      <span aria-hidden className="relative flex size-1.5">
        <span className="absolute inline-flex size-full animate-ping rounded-full bg-ink/40 motion-reduce:animate-none" />
        <span className="relative inline-flex size-1.5 rounded-full bg-ink" />
      </span>
      Baru
    </span>
  );
}

export function revealDelay(ms: number): CSSProperties {
  return { "--reveal-shift": `${Math.round(ms / 15)}%` } as CSSProperties;
}
