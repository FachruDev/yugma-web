import type { Metadata } from "next";
import { Flag } from "@/components/site/flag";
import { PageHero } from "@/components/site/page-hero";
import { ProgramBento } from "@/components/site/program-bento";
import { ProcessSteps } from "@/components/site/process-steps";
import { ButtonLink, Container, Eyebrow, SectionHeading, revealDelay } from "@/components/site/ui";
import { getDestinations, getSiteSettings } from "@/lib/data/public";
import { whatsappLink } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Program",
  description:
    "Global Career Program, kelas bahasa, pola pendidikan B2B & B2C, serta skema kemitraan P3MI Yugma Foundation.",
  alternates: { canonical: "/program" },
};

const MODELS = [
  {
    tag: "Model I",
    title: "End-to-end operation",
    text: "Yugma Foundation mengelola seluruh rangkaian operasional atas nama P3MI, sesuai perizinan dan kewenangan P3MI yang berlaku.",
    steps: ["User sourcing", "Demand letter", "Proses SIP", "Rekrutmen", "Pelatihan", "Dokumentasi", "Penempatan"],
  },
  {
    tag: "Model II",
    title: "Recruitment supply",
    text: "Yugma Foundation berperan sebagai penyedia data dan CV CPMI potensial. Proses keberangkatan dan penempatan dikelola sepenuhnya oleh P3MI.",
    steps: ["User sourcing", "Screening", "Candidate supply", "Handover ke P3MI"],
  },
];

const SCHOOL_FLOW = ["Asesmen", "Pelatihan bahasa", "Pelatihan skill", "Penempatan"];

export default async function ProgramPage() {
  const [destinations, settings] = await Promise.all([getDestinations(), getSiteSettings()]);

  return (
    <>
      <PageHero
        eyebrow="Program"
        crumbs={[{ href: "/program", label: "Program" }]}
        title={
          <>
            Jalur karier yang <span className="italic text-leaf-600">terstruktur</span>, dari kelas hingga dunia kerja
          </>
        }
        description="Setiap program dirancang bersama sekolah, lembaga pelatihan, pemerintah, dan P3MI resmi agar kandidat siap secara bahasa, keterampilan, dan mental."
      />

      <section className="pb-24 md:pb-32">
        <Container>
          <ProgramBento />
        </Container>
      </section>

      {/* Education patterns */}
      <section className="bg-white/50 py-24 md:py-32">
        <Container>
          <SectionHeading
            eyebrow="Pendidikan & pengkayaan skill"
            title={
              <>
                Dua pola belajar, <span className="italic text-brand-600">satu tujuan</span>
              </>
            }
          />
          <div className="mt-14 grid gap-6 lg:grid-cols-2">
            <article className="rounded-[2rem] bg-white p-8 ring-1 ring-ink/[0.06] md:p-10" data-reveal>
              <Eyebrow>01 · Pola sekolah (B2B)</Eyebrow>
              <h3 className="mt-5 font-display text-[1.9rem] leading-tight tracking-[-0.02em] text-ink">
                Bekerja sama dengan SMA/SMK se-Bogor Raya
              </h3>
              <ul className="mt-6 space-y-3 text-[15px] text-ink/80">
                <li className="flex gap-3">
                  <span className="font-semibold text-brand-700">Kelas 11</span> Kurikulum bahasa asing intensif
                </li>
                <li className="flex gap-3">
                  <span className="font-semibold text-brand-700">Pasca lulus</span> Praktik skill selama 2–3 bulan
                </li>
                <li className="flex gap-3">
                  <span className="font-semibold text-brand-700">Bahasa</span> English · Japanese · Turkish
                </li>
              </ul>
              <ol className="mt-8 flex flex-wrap items-center gap-2">
                {SCHOOL_FLOW.map((s, i) => (
                  <li key={s} className="flex items-center gap-2">
                    <span className="rounded-full bg-brand-50 px-3 py-1.5 text-[13px] font-semibold text-brand-700">{s}</span>
                    {i < SCHOOL_FLOW.length - 1 ? <span aria-hidden className="text-ink/30">→</span> : null}
                  </li>
                ))}
              </ol>
              <p className="mt-8 text-[14.5px] leading-relaxed text-muted">
                Target: mempersiapkan siswa memasuki dunia kerja melalui penguasaan bahasa, wawasan dunia kerja, dan
                keterampilan yang relevan dengan kebutuhan industri.
              </p>
            </article>
            <article className="rounded-[2rem] bg-leaf-700 p-8 text-white md:p-10" data-reveal style={revealDelay(120)}>
              <Eyebrow tone="light">02 · Pola instan (B2C)</Eyebrow>
              <h3 className="mt-5 font-display text-[1.9rem] leading-tight tracking-[-0.02em]">
                Pelatihan intensif kilat (bootcamp)
              </h3>
              <p className="mt-5 text-[15px] leading-relaxed text-white/75">
                Program cepat untuk Anda yang ingin segera siap bekerja di luar negeri, dengan materi bahasa dan keterampilan
                yang difokuskan pada posisi yang dituju.
              </p>
              <p className="mt-8 text-[11px] font-semibold uppercase tracking-[0.2em] text-white/50">Program untuk</p>
              <ul className="mt-3 flex flex-wrap gap-2">
                {["Alumni baru (fresh graduate)", "Pencari kerja (job seeker)"].map((t) => (
                  <li key={t} className="rounded-full bg-white/12 px-4 py-2 text-[14px] ring-1 ring-white/15">
                    {t}
                  </li>
                ))}
              </ul>
            </article>
          </div>
        </Container>
      </section>

      {/* Partnership models */}
      <section className="py-24 md:py-32">
        <Container>
          <SectionHeading
            eyebrow="Skema kolaborasi P3MI"
            title={
              <>
                Strategi operasional &amp; <span className="italic text-leaf-600">pola kemitraan</span>
              </>
            }
            description="Untuk mempercepat pengembangan yayasan, Yugma Foundation menerapkan strategi operasional yang terstruktur melalui model kemitraan strategis."
          />
          <div className="mt-14 grid gap-6 lg:grid-cols-2">
            {MODELS.map((m, i) => (
              <article key={m.tag} className="rounded-[2rem] bg-white p-8 ring-1 ring-ink/[0.06] md:p-10" data-reveal style={revealDelay(i * 120)}>
                <p className="font-display text-[2.5rem] italic leading-none text-flame-400">{m.tag}</p>
                <h3 className="mt-4 text-xl font-bold uppercase tracking-[0.04em] text-ink">{m.title}</h3>
                <p className="mt-3 text-[15px] leading-relaxed text-muted">{m.text}</p>
                <ol className="mt-8 grid gap-2 sm:grid-cols-2">
                  {m.steps.map((s, idx) => (
                    <li key={s} className="flex items-center gap-3 rounded-2xl bg-paper px-4 py-3 text-[14px] font-semibold text-ink/80">
                      <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-brand-700 text-[12px] text-white">
                        {idx + 1}
                      </span>
                      {s}
                    </li>
                  ))}
                </ol>
              </article>
            ))}
          </div>
        </Container>
      </section>

      {/* Destinations table */}
      <section className="bg-white/50 py-24 md:py-32">
        <Container>
          <SectionHeading
            eyebrow="Negara tujuan & bidang pekerjaan"
            title="Di mana Anda bisa berkarier"
            description="Peluang kerja luar negeri masih terbuka untuk berbagai sektor dan posisi lainnya, disesuaikan dengan kompetensi, pengalaman, dan kualifikasi kandidat."
          />
          <div className="mt-14 overflow-hidden rounded-[2rem] bg-white ring-1 ring-ink/[0.06]" data-reveal>
            <ul className="divide-y divide-ink/[0.06]">
              {destinations.map((d) => (
                <li key={d.id} className="grid gap-4 p-6 md:grid-cols-[16rem_1fr] md:items-center md:px-8">
                  <div className="flex items-center gap-4">
                    <Flag code={d.countryCode} className="size-11 ring-1 ring-ink/10" />
                    <div>
                      <p className="text-lg font-bold text-ink">{d.name}</p>
                      <p className="text-[13px] text-muted">{d.region}</p>
                    </div>
                  </div>
                  <ul className="flex flex-wrap gap-1.5">
                    {(d.sectors.length ? d.sectors : ["Berbagai sektor — hubungi kami"]).map((s) => (
                      <li key={s} className="rounded-full bg-paper px-3 py-1.5 text-[13px] text-ink/75">
                        {s}
                      </li>
                    ))}
                  </ul>
                </li>
              ))}
            </ul>
          </div>
        </Container>
      </section>

      <section className="py-24 md:py-32">
        <Container>
          <SectionHeading eyebrow="Alur pendaftaran" title="Bagaimana memulainya?" />
          <ProcessSteps className="mt-14" />
          <div className="mt-12 flex flex-wrap gap-3" data-reveal>
            <ButtonLink href="/lowongan">Lihat lowongan terbuka</ButtonLink>
            <ButtonLink href={whatsappLink(settings.contact.whatsapp, "Halo, saya ingin konsultasi program.")} external variant="light">
              Konsultasi program
            </ButtonLink>
          </div>
        </Container>
      </section>
    </>
  );
}
