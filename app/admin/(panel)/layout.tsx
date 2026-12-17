import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { count, eq } from "drizzle-orm";
import { AdminNav } from "@/components/admin/admin-nav";
import { requireUser } from "@/lib/auth/session";
import { db } from "@/lib/db";
import { messages } from "@/lib/db/schema";
import { logout } from "../login/actions";

export const metadata: Metadata = {
  title: { default: "Admin", template: "%s · Admin Yugma" },
  robots: { index: false, follow: false },
};
export const instant = false;

export default async function AdminLayout({ children }: LayoutProps<"/admin">) {
  const user = await requireUser();
  const [{ unread }] = await db.select({ unread: count() }).from(messages).where(eq(messages.isRead, false));

  return (
    <div className="min-h-dvh bg-paper lg:grid lg:grid-cols-[17rem_1fr]">
      <aside className="bg-brand-900 px-4 py-4 text-white lg:sticky lg:top-0 lg:flex lg:h-dvh lg:flex-col lg:py-6">
        <div className="flex flex-wrap items-center justify-between gap-3 lg:flex lg:min-h-0 lg:flex-1 lg:flex-col lg:flex-nowrap lg:items-stretch lg:justify-start">
          <Link href="/admin" className="flex shrink-0 items-center gap-3 px-2">
            <span className="flex size-10 items-center justify-center rounded-xl bg-white p-1">
              <Image src="/brand/mark.png" alt="" width={32} height={34} />
            </span>
            <span className="leading-tight">
              <span className="block text-[14px] font-extrabold">Yugma Admin</span>
              <span className="block text-[12px] text-white/50">Pengelola konten</span>
            </span>
          </Link>
          <div className="lg:-mr-2 lg:mt-6 lg:min-h-0 lg:flex-1 lg:overflow-y-auto lg:overscroll-contain lg:pr-2 lg:[scrollbar-width:thin]">
            <AdminNav unread={unread} isAdmin={user.role === "admin"} />
          </div>
        </div>
        <div className="hidden shrink-0 border-t border-white/10 pt-4 lg:mt-4 lg:block">
          <Link href="/admin/akun" className="block rounded-xl px-3.5 py-2 hover:bg-white/10">
            <span className="block text-[14px] font-semibold">{user.name}</span>
            <span className="block truncate text-[12px] text-white/50">{user.email}</span>
          </Link>
          <div className="mt-2 flex gap-2 px-2">
            <a href="/" target="_blank" rel="noopener noreferrer" className="rounded-full px-3 py-1.5 text-[13px] font-semibold text-white/70 hover:bg-white/10 hover:text-white">
              Lihat situs ↗
            </a>
            <form action={logout}>
              <button type="submit" className="rounded-full px-3 py-1.5 text-[13px] font-semibold text-white/70 hover:bg-white/10 hover:text-white">
                Keluar
              </button>
            </form>
          </div>
        </div>
      </aside>
      <div className="min-w-0">
        <div className="flex items-center justify-end gap-2 border-b border-ink/[0.06] bg-white/60 px-5 py-3 lg:hidden">
          <Link href="/admin/akun" className="text-[13px] font-semibold text-ink/70">
            {user.name}
          </Link>
          <form action={logout}>
            <button type="submit" className="rounded-full px-3 py-1.5 text-[13px] font-semibold text-ink/70 hover:bg-ink/5">
              Keluar
            </button>
          </form>
        </div>
        <main className="mx-auto max-w-6xl px-5 py-8 md:px-8 md:py-10">{children}</main>
      </div>
    </div>
  );
}
