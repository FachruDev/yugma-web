import { DailyBarChart, RangeTabs, StatTile } from "@/components/admin/charts";
import { Card, PageHeader, StatusBadge, Table } from "@/components/admin/ui";
import { currentSessionId, requireAdmin } from "@/lib/auth/session";
import { getSecurityReport } from "@/lib/data/analytics";
import { formatDateTime } from "@/lib/utils";
import { revokeSession } from "../pengguna/actions";

export const metadata = { title: "Keamanan" };

const RANGE = { "1": 1, "7": 7, "30": 30 } as const;

const EVENT: Record<string, { label: string; tone: "green" | "gray" | "amber" | "blue" | "red" }> = {
  login_success: { label: "Login berhasil", tone: "green" },
  login_failed: { label: "Login gagal", tone: "amber" },
  login_blocked: { label: "Login diblokir", tone: "red" },
  logout: { label: "Keluar", tone: "gray" },
  honeypot: { label: "Bot tertangkap", tone: "red" },
  rate_limited: { label: "Dibatasi", tone: "amber" },
  upload_rejected: { label: "Upload ditolak", tone: "amber" },
  password_changed: { label: "Ganti sandi", tone: "blue" },
  session_revoked: { label: "Sesi dicabut", tone: "blue" },
  mcp_authorized: { label: "AI diizinkan", tone: "blue" },
  mcp_denied: { label: "AI ditolak", tone: "gray" },
  mcp_revoked: { label: "Akses AI dicabut", tone: "blue" },
  mcp_token_rejected: { label: "Token AI ditolak", tone: "amber" },
};

function browserOf(ua: string) {
  if (!ua) return "—";
  const b = /edg\//i.test(ua) ? "Edge" : /chrome|crios/i.test(ua) ? "Chrome" : /firefox|fxios/i.test(ua) ? "Firefox" : /safari/i.test(ua) ? "Safari" : "Lainnya";
  const os = /windows/i.test(ua) ? "Windows" : /android/i.test(ua) ? "Android" : /iphone|ipad|ios/i.test(ua) ? "iOS" : /mac os/i.test(ua) ? "macOS" : /linux/i.test(ua) ? "Linux" : "";
  return os ? `${b} · ${os}` : b;
}

export default async function SecurityPage({ searchParams }: PageProps<"/admin/keamanan">) {
  await requireAdmin();
  const { rentang } = await searchParams;
  const key = typeof rentang === "string" && rentang in RANGE ? rentang : "7";
  const days = RANGE[key as keyof typeof RANGE];
  const [report, mySession] = await Promise.all([getSecurityReport(days), currentSessionId()]);
  const c = (t: string) => report.byType[t] ?? 0;
  const failed = c("login_failed") + c("login_blocked");
  const attempts = failed + c("login_success");

  return (
    <>
      <PageHeader
        title="Analitik keamanan"
        description="Aktivitas login, percobaan mencurigakan, bot yang tertangkap, dan sesi aktif. Log disimpan 90 hari."
        action={<RangeTabs base="/admin/keamanan" current={key} options={[{ value: "1", label: "24 jam" }, { value: "7", label: "7 hari" }, { value: "30", label: "30 hari" }]} />}
      />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatTile label="Login berhasil" value={c("login_success")} />
        <StatTile label="Login gagal" value={failed} hint={attempts ? `${Math.round((failed / attempts) * 100)}% dari semua percobaan` : undefined} />
        <StatTile label="Bot tertangkap" value={c("honeypot")} hint="Dari honeypot di login & formulir kontak" />
        <StatTile label="Diblokir / dibatasi" value={c("login_blocked") + c("rate_limited") + c("upload_rejected")} />
      </div>

      <Card title="Aktivitas mencurigakan per hari" description="Login gagal, login diblokir, bot, pembatasan, dan upload ditolak." className="mt-6">
        <DailyBarChart data={report.daily} label="Aktivitas mencurigakan per hari" tone="flame" />
      </Card>

      <div className="mt-6">
        <h2 className="mb-3 text-[15px] font-bold text-ink">Alamat IP paling mencurigakan</h2>
        {report.ips.length ? (
          <Table head={["Alamat IP", "Total", "Login gagal", "Bot", "Email dicoba", "Terakhir"]}>
            {report.ips.map((ip) => (
              <tr key={ip.ip}>
                <td className="px-5 py-3 font-mono text-[13px] text-ink">{ip.ip}</td>
                <td className="px-5 py-3 font-semibold tabular-nums">{ip.n}</td>
                <td className="px-5 py-3 tabular-nums">{ip.failed}</td>
                <td className="px-5 py-3 tabular-nums">{ip.bots}</td>
                <td className="max-w-[14rem] truncate px-5 py-3 text-muted">{ip.emails || "—"}</td>
                <td className="whitespace-nowrap px-5 py-3 text-muted">{formatDateTime(new Date(ip.last_seen))}</td>
              </tr>
            ))}
          </Table>
        ) : (
          <p className="rounded-2xl bg-white p-5 text-sm text-muted ring-1 ring-ink/[0.07]">Tidak ada aktivitas mencurigakan pada rentang ini.</p>
        )}
      </div>

      <div className="mt-8">
        <h2 className="mb-3 text-[15px] font-bold text-ink">Sesi login aktif</h2>
        <Table head={["Pengguna", "Masuk sejak", "Berakhir", ""]}>
          {report.sessions.map((s) => (
            <tr key={s.id}>
              <td className="px-5 py-3">
                <span className="font-semibold text-ink">{s.name}</span>
                <span className="block text-[12.5px] text-muted">{s.email}</span>
              </td>
              <td className="whitespace-nowrap px-5 py-3 text-muted">{formatDateTime(new Date(s.created_at))}</td>
              <td className="whitespace-nowrap px-5 py-3 text-muted">{formatDateTime(new Date(s.expires_at))}</td>
              <td className="px-5 py-3 text-right">
                {s.id === mySession ? (
                  <StatusBadge tone="green">Perangkat ini</StatusBadge>
                ) : (
                  <form action={revokeSession}>
                    <input type="hidden" name="session" value={s.id} />
                    <button type="submit" className="rounded-full px-3 py-1.5 text-[13px] font-semibold text-red-700 hover:bg-red-50">
                      Cabut sesi
                    </button>
                  </form>
                )}
              </td>
            </tr>
          ))}
        </Table>
      </div>

      <div className="mt-8">
        <h2 className="mb-3 text-[15px] font-bold text-ink">Log terbaru</h2>
        <Table head={["Waktu", "Peristiwa", "Email", "IP", "Perangkat", "Keterangan"]}>
          {report.recent.map((e) => (
            <tr key={e.id}>
              <td className="whitespace-nowrap px-5 py-3 text-muted">{formatDateTime(new Date(e.created_at))}</td>
              <td className="px-5 py-3">
                <StatusBadge tone={EVENT[e.type]?.tone ?? "gray"}>{EVENT[e.type]?.label ?? e.type}</StatusBadge>
              </td>
              <td className="max-w-[12rem] truncate px-5 py-3">{e.email || "—"}</td>
              <td className="px-5 py-3 font-mono text-[12.5px]">{e.ip || "—"}</td>
              <td className="whitespace-nowrap px-5 py-3 text-muted">{browserOf(e.user_agent)}</td>
              <td className="max-w-[16rem] truncate px-5 py-3 text-muted" title={e.detail}>
                {[e.path, e.detail].filter(Boolean).join(" · ") || "—"}
              </td>
            </tr>
          ))}
        </Table>
      </div>
    </>
  );
}
