import Link from "next/link";
import type { ReactNode } from "react";
import { CaretRight } from "@phosphor-icons/react/dist/ssr/CaretRight";
import { Container, Eyebrow } from "@/components/site/ui";

export function PageHero({
  eyebrow,
  title,
  description,
  crumbs = [],
  children,
}: {
  eyebrow: string;
  title: ReactNode;
  description?: ReactNode;
  crumbs?: { href: string; label: string }[];
  children?: ReactNode;
}) {
  return (
    <section className="relative -mt-20 overflow-hidden pb-16 pt-36 md:pb-24 md:pt-44">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(50rem_30rem_at_90%_0%,rgba(10,78,130,0.10),transparent_60%),radial-gradient(36rem_24rem_at_0%_100%,rgba(66,137,58,0.10),transparent_60%)]"
      />
      <Container className="relative">
        <nav aria-label="Breadcrumb" className="animate-rise">
          <ol className="flex flex-wrap items-center gap-1.5 text-[13px] text-muted">
            <li>
              <Link href="/" className="hover:text-ink">
                Beranda
              </Link>
            </li>
            {crumbs.map((c) => (
              <li key={c.href} className="flex items-center gap-1.5">
                <CaretRight size={11} aria-hidden />
                <Link href={c.href} className="hover:text-ink">
                  {c.label}
                </Link>
              </li>
            ))}
          </ol>
        </nav>
        <div className="mt-8 animate-rise [animation-delay:60ms]">
          <Eyebrow>{eyebrow}</Eyebrow>
        </div>
        <h1 className="mt-6 max-w-4xl animate-rise font-display text-[2.75rem] leading-[1] tracking-[-0.03em] text-ink [animation-delay:120ms] md:text-[4.5rem]">
          {title}
        </h1>
        {description ? (
          <p className="mt-6 max-w-2xl animate-rise text-lg leading-relaxed text-muted [animation-delay:180ms]">{description}</p>
        ) : null}
        {children ? <div className="mt-10 animate-rise [animation-delay:240ms]">{children}</div> : null}
      </Container>
    </section>
  );
}
