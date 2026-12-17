"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { cn } from "@/lib/utils";

const NAV = [
  { href: "/admin", label: "Dasbor" },
  { href: "/admin/berita", label: "Berita" },
  { href: "/admin/lowongan", label: "Lowongan" },
  { href: "/admin/galeri", label: "Galeri" },
  { href: "/admin/tim", label: "Tim & Pengurus" },
  { href: "/admin/mitra", label: "Mitra" },
  { href: "/admin/negara", label: "Negara Tujuan" },
  { href: "/admin/pesan", label: "Pesan Masuk", badgeKey: "messages" as const },
  { href: "/admin/analitik", label: "Analitik" },
  { href: "/admin/pengaturan", label: "Pengaturan Situs" },
];

export function AdminNav({ unread, isAdmin }: { unread: number; isAdmin: boolean }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const items = isAdmin ? [...NAV, { href: "/admin/keamanan", label: "Keamanan" }, { href: "/admin/pengguna", label: "Pengguna" }] : NAV;
  const active = (href: string) => (href === "/admin" ? pathname === "/admin" : pathname.startsWith(href));

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-controls="admin-nav"
        className="rounded-full bg-white/10 px-4 py-2 text-sm font-semibold text-white lg:hidden"
      >
        {open ? "Tutup menu" : "Menu"}
      </button>
      <nav id="admin-nav" aria-label="Navigasi admin" className={cn("w-full lg:block", open ? "block" : "hidden")}>
        <ul className="mt-4 space-y-0.5 lg:mt-0">
          {items.map((item) => (
            <li key={item.href}>
              <Link
                href={item.href}
                onClick={() => setOpen(false)}
                aria-current={active(item.href) ? "page" : undefined}
                className={cn(
                  "flex items-center justify-between rounded-xl px-3.5 py-2.5 text-[14px] font-medium transition-colors",
                  active(item.href) ? "bg-white text-brand-800" : "text-white/75 hover:bg-white/10 hover:text-white",
                )}
              >
                {item.label}
                {"badgeKey" in item && unread > 0 ? (
                  <span className="rounded-full bg-flame-400 px-2 py-0.5 text-[11px] font-bold text-ink tabular-nums">{unread}</span>
                ) : null}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </>
  );
}
