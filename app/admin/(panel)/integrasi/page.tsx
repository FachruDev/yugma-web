import { and, desc, eq, gt, isNull, sql } from "drizzle-orm";
import { headers } from "next/headers";
import { CopyField } from "@/components/admin/copy-field";
import { Card, PageHeader, Table } from "@/components/admin/ui";
import { requireUser } from "@/lib/auth/session";
import { db } from "@/lib/db";
import { oauthClients, oauthGrants, users } from "@/lib/db/schema";
import { mcpResourceUrl, originFromHeaders } from "@/lib/oauth";
import { formatDateTime } from "@/lib/utils";
import { revokeGrant } from "./actions";

export const metadata = { title: "Integrasi AI (MCP)" };

const TOOLS = [
  ["get_overview", "Ringkasan isi CMS dan nilai yang valid"],
  ["upload_image", "Unggah gambar dari URL atau base64"],
  ["list_posts · get_post · create_post · update_post · delete_post", "Kelola berita, pengumuman, kegiatan"],
  ["list_jobs · get_job · create_job · update_job · delete_job", "Kelola lowongan & program pelatihan"],
  ["list_gallery · add_gallery_photo · delete_gallery_photo", "Kelola galeri"],
  ["list_team · save_team_member", "Kelola tim & fasilitator"],
  ["list_partners · save_partner", "Kelola mitra"],
  ["list_destinations · save_destination", "Kelola negara tujuan"],
  ["update_announcement", "Ubah bar pengumuman"],
  ["list_messages", "Baca pesan dari formulir kontak"],
];

export default async function IntegrationPage() {
  const me = await requireUser();
  const origin = originFromHeaders(await headers());
  const url = mcpResourceUrl(origin);
  const isLocal = /localhost|127\.0\.0\.1/.test(origin);

  const active = and(isNull(oauthGrants.revokedAt), gt(oauthGrants.refreshExpiresAt, sql`now()`));
  const grants = await db
    .select({
      id: oauthGrants.id,
      clientId: oauthGrants.clientId,
      clientName: oauthClients.clientName,
      userName: users.name,
      userEmail: users.email,
      createdAt: oauthGrants.createdAt,
      lastUsedAt: oauthGrants.lastUsedAt,
    })
    .from(oauthGrants)
    .innerJoin(users, eq(users.id, oauthGrants.userId))
    .leftJoin(oauthClients, eq(oauthClients.clientId, oauthGrants.clientId))
    .where(me.role === "admin" ? active : and(active, eq(oauthGrants.userId, me.id)))
    .orderBy(desc(oauthGrants.createdAt));

  return (
    <>
      <PageHeader
        title="Integrasi AI (MCP)"
        description="Hubungkan Claude, ChatGPT, Gemini, atau AI lain agar bisa membantu menulis berita, lowongan, dan konten lain langsung ke CMS. Login memakai OAuth, jadi tidak ada kata sandi atau kunci API yang dibagikan."
      />

      <Card title="Alamat server MCP">
        <CopyField value={url} label="URL server MCP" />
        {isLocal ? (
          <p className="mt-3 rounded-xl bg-flame-50 px-4 py-3 text-[13.5px] text-flame-600 ring-1 ring-flame-400/25">
            Anda sedang membuka admin dari localhost. Claude dan ChatGPT versi web hanya bisa terhubung ke alamat publik (https), jadi gunakan URL dari domain
            produksi setelah situs di-deploy.
          </p>
        ) : null}
      </Card>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Card title="Claude (claude.ai, Desktop, mobile)">
          <ol className="list-decimal space-y-2 pl-5 text-[14px] text-ink/85">
            <li>Buka Settings → Connectors, lalu pilih Add custom connector.</li>
            <li>Isi nama (mis. “Yugma CMS”) dan tempel URL server MCP di atas.</li>
            <li>Klik Connect. Anda akan diarahkan ke halaman login situs ini, lalu klik Izinkan.</li>
          </ol>
        </Card>
        <Card title="ChatGPT">
          <ol className="list-decimal space-y-2 pl-5 text-[14px] text-ink/85">
            <li>Buka Settings → Apps &amp; Connectors → Advanced, aktifkan Developer mode.</li>
            <li>Pilih Create, isi nama, tempel URL server MCP, dan pilih autentikasi OAuth.</li>
            <li>Simpan, lalu login dan klik Izinkan pada halaman persetujuan.</li>
          </ol>
        </Card>
        <Card title="Gemini CLI">
          <p className="text-[14px] text-ink/85">
            Tambahkan ke <code className="font-mono text-[13px]">~/.gemini/settings.json</code>, lalu jalankan <code className="font-mono text-[13px]">/mcp auth yugma</code>:
          </p>
          <pre className="mt-3 overflow-x-auto rounded-xl bg-ink p-4 text-[12.5px] leading-relaxed text-white">{`{
  "mcpServers": {
    "yugma": { "httpUrl": "${url}" }
  }
}`}</pre>
        </Card>
        <Card title="Klien lain (Cursor, VS Code, Claude Code, dll.)">
          <p className="text-[14px] text-ink/85">Gunakan transport Streamable HTTP dengan URL di atas. Contoh konfigurasi:</p>
          <pre className="mt-3 overflow-x-auto rounded-xl bg-ink p-4 text-[12.5px] leading-relaxed text-white">{`{
  "mcpServers": {
    "yugma": { "url": "${url}" }
  }
}`}</pre>
          <p className="mt-2 text-[12.5px] text-muted">Klien akan membuka browser untuk login dan persetujuan secara otomatis.</p>
        </Card>
      </div>

      <div className="mt-8">
        <h2 className="mb-3 text-[15px] font-bold text-ink">Aplikasi yang terhubung</h2>
        {grants.length ? (
          <Table head={["Aplikasi", "Pengguna", "Terhubung sejak", "Terakhir dipakai", ""]}>
            {grants.map((g) => (
              <tr key={g.id}>
                <td className="px-5 py-3">
                  <span className="font-semibold text-ink">{g.clientName || "Aplikasi AI"}</span>
                  <span className="block max-w-[16rem] truncate text-[12px] text-muted">{g.clientId}</span>
                </td>
                <td className="px-5 py-3">
                  {g.userName}
                  <span className="block text-[12px] text-muted">{g.userEmail}</span>
                </td>
                <td className="whitespace-nowrap px-5 py-3 text-muted">{formatDateTime(g.createdAt)}</td>
                <td className="whitespace-nowrap px-5 py-3 text-muted">{g.lastUsedAt ? formatDateTime(g.lastUsedAt) : "Belum pernah"}</td>
                <td className="px-5 py-3 text-right">
                  <form action={revokeGrant}>
                    <input type="hidden" name="id" value={g.id} />
                    <button type="submit" className="rounded-full px-3 py-1.5 text-[13px] font-semibold text-red-700 hover:bg-red-50">
                      Cabut akses
                    </button>
                  </form>
                </td>
              </tr>
            ))}
          </Table>
        ) : (
          <p className="rounded-2xl bg-white p-5 text-sm text-muted ring-1 ring-ink/[0.07]">Belum ada aplikasi AI yang terhubung.</p>
        )}
      </div>

      <Card title="Kemampuan yang tersedia" className="mt-8">
        <ul className="divide-y divide-ink/[0.06]">
          {TOOLS.map(([name, desc]) => (
            <li key={name} className="flex flex-col gap-1 py-3 sm:flex-row sm:items-center sm:justify-between">
              <code className="font-mono text-[12.5px] text-brand-700">{name}</code>
              <span className="text-[13.5px] text-muted">{desc}</span>
            </li>
          ))}
        </ul>
        <p className="mt-4 text-[12.5px] text-muted">
          AI bertindak atas nama pengguna yang menyetujui. Konten baru disimpan sebagai draf kecuali diminta langsung terbit, dan semua isi dibersihkan otomatis
          sebelum disimpan. Token akses berlaku 1 jam dan diperbarui otomatis hingga 30 hari.
        </p>
      </Card>
    </>
  );
}
