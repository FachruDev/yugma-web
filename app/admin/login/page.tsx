import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ActionForm, SubmitButton } from "@/components/admin/action-form";
import { BotTrap } from "@/components/bot-trap";
import { Field, inputCls } from "@/components/admin/ui";
import { getCurrentUser } from "@/lib/auth/session";
import { login } from "./actions";

export const metadata: Metadata = { title: "Masuk Admin", robots: { index: false, follow: false } };
export const instant = false;

export default async function LoginPage({ searchParams }: PageProps<"/admin/login">) {
  if (await getCurrentUser()) redirect("/admin");
  const { next } = await searchParams;

  return (
    <main className="grid min-h-dvh lg:grid-cols-2">
      <div className="relative hidden overflow-hidden bg-brand-900 p-12 text-white lg:flex lg:flex-col lg:justify-between">
        <div aria-hidden className="pointer-events-none absolute inset-0 bg-[radial-gradient(40rem_30rem_at_100%_0%,rgba(242,167,27,0.2),transparent_60%),radial-gradient(40rem_30rem_at_0%_100%,rgba(66,137,58,0.3),transparent_60%)]" />
        <Link href="/" className="relative flex items-center gap-3">
          <span className="flex size-12 items-center justify-center rounded-2xl bg-white p-1.5">
            <Image src="/brand/mark.png" alt="" width={40} height={42} />
          </span>
          <span className="font-extrabold tracking-tight">Yugma Foundation</span>
        </Link>
        <div className="relative">
          <p className="font-display text-[3rem] leading-[1.05] tracking-[-0.02em]">
            Panel pengelola <span className="italic text-flame-300">konten situs</span>
          </p>
          <p className="mt-4 max-w-md text-white/65">Kelola berita, lowongan, galeri, tim, dan informasi kontak yayasan dari satu tempat.</p>
        </div>
        <p className="relative text-sm text-white/40">Yayasan Yugma Jaya Nitya</p>
      </div>
      <div className="flex items-center justify-center bg-paper px-5 py-16">
        <div className="w-full max-w-sm">
          <h1 className="font-display text-[2.2rem] leading-tight tracking-[-0.02em] text-ink">Masuk</h1>
          <p className="mt-2 text-[14.5px] text-muted">Gunakan akun admin yang terdaftar.</p>
          <ActionForm action={login} className="relative mt-8 space-y-5">
            <BotTrap />
            <input type="hidden" name="next" value={typeof next === "string" ? next : ""} />
            <Field label="Email" htmlFor="email">
              <input id="email" name="email" type="email" autoComplete="username" spellCheck={false} required className={inputCls} />
            </Field>
            <Field label="Kata sandi" htmlFor="password">
              <input id="password" name="password" type="password" autoComplete="current-password" required className={inputCls} />
            </Field>
            <label className="flex cursor-pointer items-center gap-3 text-[14px] text-ink/80">
              <input type="checkbox" name="remember" className="size-4 accent-brand-700" />
              <span>
                Ingat saya <span className="text-muted">(tetap masuk selama 30 hari)</span>
              </span>
            </label>
            <SubmitButton pendingText="Memeriksa…" className="w-full py-3">
              Masuk
            </SubmitButton>
          </ActionForm>
          <Link href="/" className="mt-8 inline-block text-[13px] font-semibold text-muted hover:text-ink">
            ← Kembali ke situs
          </Link>
        </div>
      </div>
    </main>
  );
}
