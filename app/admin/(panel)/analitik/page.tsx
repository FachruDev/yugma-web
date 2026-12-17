import { DailyBarChart, RangeTabs, RankedList, StatTile } from "@/components/admin/charts";
import { Card, PageHeader } from "@/components/admin/ui";
import { Flag } from "@/components/site/flag";
import { COUNTRIES } from "@/lib/countries";
import { RANGES, getContentTitles, getTrafficReport } from "@/lib/data/analytics";

export const metadata = { title: "Analitik" };

const DEVICE = { mobile: "Ponsel", tablet: "Tablet", desktop: "Desktop" } as Record<string, string>;
const PAGE_NAMES: Record<string, string> = {
  "/": "Beranda",
  "/tentang": "Tentang",
  "/program": "Program",
  "/lowongan": "Daftar lowongan",
  "/berita": "Daftar berita",
  "/galeri": "Galeri",
  "/kontak": "Kontak",
};

export default async function AnalyticsPage({ searchParams }: PageProps<"/admin/analitik">) {
  const { rentang } = await searchParams;
  const key = typeof rentang === "string" && rentang in RANGES ? rentang : "30";
  const days = RANGES[key as keyof typeof RANGES];
  const [report, titles] = await Promise.all([getTrafficReport(days), getContentTitles()]);
  const { totals, today } = report;
  const perVisitor = totals.visitors ? (totals.views / totals.visitors).toFixed(1).replace(".", ",") : "0";

  const name = (path: string) => PAGE_NAMES[path] ?? titles.get(path) ?? path;
  const popularContent = report.pages.filter((p) => p.path.startsWith("/lowongan/") || p.path.startsWith("/berita/"));

  return (
    <>
      <PageHeader
        title="Analitik kunjungan"
        description="Statistik anonim tanpa cookie. Kunjungan bot dan halaman admin tidak dihitung."
        action={<RangeTabs base="/admin/analitik" current={key} options={[{ value: "7", label: "7 hari" }, { value: "30", label: "30 hari" }, { value: "90", label: "90 hari" }]} />}
      />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatTile label="Kunjungan halaman" value={totals.views} hint={`${days} hari terakhir`} />
        <StatTile label="Pengunjung unik" value={totals.visitors} hint="Dihitung per hari" />
        <StatTile label="Halaman per pengunjung" value={perVisitor} />
        <StatTile label="Kunjungan hari ini" value={today.views} hint={`${today.visitors} pengunjung`} />
      </div>

      <Card title="Kunjungan halaman per hari" className="mt-6">
        <DailyBarChart data={report.daily} label="Kunjungan halaman per hari" />
      </Card>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Card title="Halaman terpopuler">
          <RankedList
            items={report.pages.map((p) => ({ key: p.path, label: name(p.path), value: p.views, sub: `${p.path} · ${p.visitors} pengunjung` }))}
          />
        </Card>
        <Card title="Lowongan & berita paling banyak dilihat">
          <RankedList
            items={popularContent.map((p) => ({ key: p.path, label: name(p.path), value: p.views, sub: p.path.startsWith("/lowongan/") ? "Lowongan" : "Berita" }))}
            empty="Belum ada lowongan atau berita yang dilihat pada rentang ini."
          />
        </Card>
        <Card title="Sumber kunjungan" description="Situs asal pengunjung sebelum masuk ke situs ini.">
          <RankedList items={report.referrers.map((r) => ({ key: r.source, label: r.source, value: r.views }))} empty="Belum ada kunjungan dari situs lain." />
        </Card>
        <div className="grid gap-6">
          <Card title="Perangkat">
            <RankedList items={report.devices.map((d) => ({ key: d.device, label: DEVICE[d.device] ?? d.device, value: d.views }))} />
          </Card>
          <Card title="Negara" description="Tersedia setelah situs berjalan di Vercel.">
            <RankedList
              items={report.countries.map((c) => ({
                key: c.country,
                label: (
                  <span className="inline-flex items-center gap-2">
                    <Flag code={c.country} className="size-4" />
                    {COUNTRIES[c.country] ?? c.country}
                  </span>
                ),
                value: c.views,
              }))}
            />
          </Card>
        </div>
      </div>
    </>
  );
}
