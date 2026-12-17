"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { cn } from "@/lib/utils";

type Item = { href: string; label: string; badge?: "messages"; adminOnly?: boolean };
type Group = { label?: string; items: Item[] };

const GROUPS: Group[] = [
  { items: [{ href: "/admin", label: "Dasbor" }] },
  {
    label: "Konten",
    items: [
      { href: "/admin/berita", label: "Berita" },
      { href: "/admin/lowongan", label: "Lowongan" },
      { href: "/admin/galeri", label: "Galeri" },
    ],
  },
  {
    label: "Organisasi",
    items: [
      { href: "/admin/tim", label: "Tim & Pengurus" },
      { href: "/admin/mitra", label: "Mitra" },
      { href: "/admin/negara", label: "Negara Tujuan" },
    ],
  },
  {
    label: "Interaksi & laporan",
    items: [
      { href: "/admin/pesan", label: "Pesan Masuk", badge: "messages" },
      { href: "/admin/analitik", label: "Analitik" },
    ],
  },
  {
    label: "Sistem",
    items: [
      { href: "/admin/pengaturan", label: "Pengaturan Situs" },
      { href: "/admin/integrasi", label: "Integrasi AI (MCP)" },
      { href: "/admin/keamanan", label: "Keamanan", adminOnly: true },
      { href: "/admin/pengguna", label: "Pengguna", adminOnly: true },
    ],
  },
];

export function AdminNav({ unread, isAdmin }: { unread: number; isAdmin: boolean }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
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
        <div className="mt-4 space-y-5 lg:mt-0">
          {GROUPS.map((group, gi) => {
            const items = group.items.filter((i) => isAdmin || !i.adminOnly);
            if (!items.length) return null;
            return (
              <div key={group.label ?? gi} role={group.label ? "group" : undefined} aria-labelledby={group.label ? `nav-group-${gi}` : undefined}>
                {group.label ? (
                  <p id={`nav-group-${gi}`} className="mb-1.5 px-3.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-white/40">
                    {group.label}
                  </p>
                ) : null}
                <ul className="space-y-0.5">
                  {items.map((item) => (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        onClick={() => setOpen(false)}
                        aria-current={active(item.href) ? "page" : undefined}
                        className={cn(
                          "flex items-center justify-between rounded-xl px-3.5 py-2 text-[14px] font-medium transition-colors",
                          active(item.href) ? "bg-white text-brand-800" : "text-white/75 hover:bg-white/10 hover:text-white",
                        )}
                      >
                        {item.label}
                        {item.badge === "messages" && unread > 0 ? (
                          <span className="rounded-full bg-flame-400 px-2 py-0.5 text-[11px] font-bold text-ink tabular-nums">{unread}</span>
                        ) : null}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>
      </nav>
    </>
  );
}
