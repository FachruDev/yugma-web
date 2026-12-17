"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { ArrowUpRight } from "@phosphor-icons/react/dist/csr/ArrowUpRight";
import { WhatsappLogo } from "@phosphor-icons/react/dist/csr/WhatsappLogo";
import { NAV_LINKS } from "@/lib/site";
import { cn } from "@/lib/utils";

export function SiteHeader({ whatsappHref }: { whatsappHref: string }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [lastPath, setLastPath] = useState(pathname);

  // Close the menu when the route changes (derived during render, no effect needed).
  if (lastPath !== pathname) {
    setLastPath(pathname);
    setOpen(false);
  }

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const isActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`);

  return (
    <>
      <div className="pointer-events-none sticky top-3 z-40 px-3 md:top-5">
        <header className="pointer-events-auto mx-auto flex w-full max-w-6xl items-center justify-between gap-3 rounded-full bg-white/80 py-1.5 pl-2 pr-1.5 shadow-[0_18px_40px_-24px_rgba(12,26,43,0.35)] ring-1 ring-ink/[0.06] backdrop-blur-xl md:w-max md:gap-8">
          <Link href="/" className="flex items-center gap-2.5 rounded-full py-0.5 pl-1 pr-3" aria-label="Yugma Foundation, ke beranda">
            <Image src="/brand/mark.png" alt="" width={36} height={38} className="h-9 w-auto" priority />
            <span className="leading-none" translate="no">
              <span className="block text-[15px] font-extrabold tracking-tight text-brand-700">YUGMA</span>
              <span className="mt-0.5 block text-[9.5px] font-semibold uppercase tracking-[0.28em] text-leaf-600">Foundation</span>
            </span>
          </Link>

          <nav aria-label="Navigasi utama" className="hidden items-center gap-1 lg:flex">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                aria-current={isActive(link.href) ? "page" : undefined}
                className={cn(
                  "rounded-full px-3.5 py-2 text-[13.5px] font-medium transition-colors duration-300 ease-spring",
                  isActive(link.href) ? "bg-brand-600/[0.08] text-brand-700" : "text-ink/70 hover:bg-ink/[0.04] hover:text-ink",
                )}
              >
                {link.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-1.5">
            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="group hidden items-center gap-2.5 rounded-full bg-brand-700 py-1.5 pl-4 pr-1.5 text-[13px] font-semibold text-white transition-[transform,background-color,color,opacity,box-shadow] duration-500 ease-spring hover:bg-brand-800 active:scale-[0.98] sm:inline-flex"
            >
              Konsultasi Gratis
              <span className="flex size-7 items-center justify-center rounded-full bg-white/15 transition-transform duration-500 ease-spring group-hover:translate-x-0.5 group-hover:-translate-y-px group-hover:scale-105">
                <WhatsappLogo size={15} weight="fill" aria-hidden />
              </span>
            </a>
            <button
              type="button"
              onClick={() => setOpen((v) => !v)}
              aria-expanded={open}
              aria-controls="mobile-menu"
              aria-label={open ? "Tutup menu" : "Buka menu"}
              className="relative flex size-10 items-center justify-center rounded-full bg-ink/[0.05] transition-colors hover:bg-ink/[0.08] lg:hidden"
            >
              <span
                aria-hidden
                className={cn(
                  "absolute h-[1.5px] w-4 rounded-full bg-ink transition-transform duration-500 ease-spring",
                  open ? "rotate-45" : "-translate-y-[4px]",
                )}
              />
              <span
                aria-hidden
                className={cn(
                  "absolute h-[1.5px] w-4 rounded-full bg-ink transition-transform duration-500 ease-spring",
                  open ? "-rotate-45" : "translate-y-[4px]",
                )}
              />
            </button>
          </div>
        </header>
      </div>

      <div
        id="mobile-menu"
        className={cn(
          "fixed inset-0 z-30 flex flex-col overscroll-contain overflow-y-auto bg-paper/90 px-6 pb-10 pt-28 backdrop-blur-3xl transition-opacity duration-500 ease-spring lg:hidden",
          open ? "opacity-100" : "pointer-events-none opacity-0",
        )}
        aria-hidden={!open}
        inert={!open}
      >
        <nav aria-label="Navigasi seluler" className="flex flex-col">
          {[{ href: "/", label: "Beranda" }, ...NAV_LINKS].map((link, i) => (
            <div key={link.href} className="overflow-hidden border-b border-ink/[0.07]">
              <Link
                href={link.href}
                aria-current={pathname === link.href ? "page" : undefined}
                className={cn(
                  "flex items-center justify-between py-4 font-display text-[2rem] leading-none tracking-tight text-ink transition-[transform,background-color,color,opacity,box-shadow] duration-700 ease-spring",
                  open ? "translate-y-0 opacity-100" : "translate-y-12 opacity-0",
                )}
                style={{ transitionDelay: open ? `${80 + i * 50}ms` : "0ms" }}
              >
                {link.label}
                <ArrowUpRight size={22} weight="light" className="text-ink/40" aria-hidden />
              </Link>
            </div>
          ))}
        </nav>
        <a
          href={whatsappHref}
          target="_blank"
          rel="noopener noreferrer"
          className={cn(
            "mt-auto inline-flex items-center justify-between rounded-full bg-brand-700 py-2 pl-6 pr-2 text-base font-semibold text-white transition-[transform,background-color,color,opacity,box-shadow] duration-700 ease-spring",
            open ? "translate-y-0 opacity-100" : "translate-y-8 opacity-0",
          )}
          style={{ transitionDelay: open ? "450ms" : "0ms" }}
        >
          Konsultasi via WhatsApp
          <span className="flex size-11 items-center justify-center rounded-full bg-white/15">
            <WhatsappLogo size={20} weight="fill" aria-hidden />
          </span>
        </a>
      </div>
    </>
  );
}
