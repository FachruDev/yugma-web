import type { Metadata } from "next";
import Image from "next/image";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth/session";
import { OAuthError, SCOPE_DESCRIPTION, originFromHeaders, validateAuthorizeRequest } from "@/lib/oauth";
import { decideAuthorization } from "./actions";

export const metadata: Metadata = { title: "Izinkan akses aplikasi AI", robots: { index: false, follow: false } };
export const instant = false;

function Shell({ children }: { children: React.ReactNode }) {
  return (
    <main className="flex min-h-dvh items-center justify-center bg-paper px-5 py-16">
      <div className="w-full max-w-md rounded-[2rem] bg-ink/[0.035] p-1.5 ring-1 ring-ink/[0.06]">
        <div className="rounded-[calc(2rem-0.375rem)] bg-white p-8 shadow-[0_24px_48px_-28px_rgba(12,26,43,0.25)]">
          <div className="flex items-center gap-3">
            <Image src="/brand/mark.png" alt="" width={36} height={38} />
            <span className="font-extrabold tracking-tight text-brand-700">Yugma Foundation</span>
          </div>
          {children}
        </div>
      </div>
    </main>
  );
}

export default async function AuthorizePage({ searchParams }: PageProps<"/oauth/authorize">) {
  const raw = await searchParams;
  const params = Object.fromEntries(Object.entries(raw).filter((e): e is [string, string] => typeof e[1] === "string"));
  const origin = originFromHeaders(await headers());

  let result;
  try {
    result = await validateAuthorizeRequest(params, origin);
  } catch (e) {
    return (
      <Shell>
        <h1 className="mt-8 font-display text-[1.8rem] leading-tight text-ink">Permintaan tidak valid</h1>
        <p className="mt-3 text-[15px] text-muted">{e instanceof OAuthError ? e.message : "Terjadi kesalahan."}</p>
        <p className="mt-3 text-[14px] text-muted">Coba hubungkan ulang dari aplikasi AI Anda.</p>
      </Shell>
    );
  }
  if (result.error) redirect(result.error);

  const user = await getCurrentUser();
  if (!user) {
    const qs = new URLSearchParams(params).toString();
    redirect(`/admin/login?next=${encodeURIComponent(`/oauth/authorize?${qs}`)}`);
  }

  const { client } = result;
  const redirectHost = (() => {
    try {
      const u = new URL(params.redirect_uri ?? client.redirectUris[0]);
      return u.host || u.protocol;
    } catch {
      return "";
    }
  })();

  return (
    <Shell>
      <h1 className="mt-8 font-display text-[1.8rem] leading-tight tracking-[-0.01em] text-ink">
        Izinkan <span className="italic text-brand-600">{client.clientName}</span> mengakses CMS?
      </h1>
      <p className="mt-3 text-[14.5px] text-muted">
        Anda masuk sebagai <span className="font-semibold text-ink">{user.email}</span>. Aplikasi ini akan bertindak atas nama Anda.
      </p>
      <div className="mt-6 rounded-2xl bg-paper p-4 text-[14px]">
        <p className="font-semibold text-ink">Akses yang diminta</p>
        <p className="mt-1 text-muted">{SCOPE_DESCRIPTION.cms}</p>
        <p className="mt-3 font-semibold text-ink">Diarahkan kembali ke</p>
        <p className="mt-1 break-all font-mono text-[12.5px] text-muted">{redirectHost}</p>
        {client.clientUri ? (
          <p className="mt-3 break-all text-[12.5px] text-muted">
            Situs aplikasi: <span className="font-mono">{client.clientUri}</span>
          </p>
        ) : null}
      </div>
      <p className="mt-4 text-[12.5px] text-muted">Akses ini bisa dicabut kapan saja dari menu Integrasi AI di panel admin.</p>
      <form action={decideAuthorization} className="mt-6 flex gap-3">
        {Object.entries(params).map(([k, v]) => (
          <input key={k} type="hidden" name={k} value={v} />
        ))}
        <button type="submit" name="decision" value="deny" className="flex-1 rounded-full bg-white px-5 py-3 text-[14px] font-semibold text-ink ring-1 ring-ink/10 hover:bg-paper">
          Tolak
        </button>
        <button type="submit" name="decision" value="allow" className="flex-1 rounded-full bg-brand-700 px-5 py-3 text-[14px] font-semibold text-white hover:bg-brand-800">
          Izinkan
        </button>
      </form>
    </Shell>
  );
}
