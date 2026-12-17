import type { Metadata } from "next";
import Image from "next/image";
import { Bank } from "@phosphor-icons/react/dist/ssr/Bank";
import { BookOpenText } from "@phosphor-icons/react/dist/ssr/BookOpenText";
import { Handshake } from "@phosphor-icons/react/dist/ssr/Handshake";
import { GraduationCap } from "@phosphor-icons/react/dist/ssr/GraduationCap";
import { PageHero } from "@/components/site/page-hero";
import { Bezel, ButtonLink, Container, Eyebrow, SectionHeading, revealDelay } from "@/components/site/ui";
import { getPartners, getSiteSettings, getTeam } from "@/lib/data/public";
import type { TeamMember } from "@/lib/db/schema";
import { PARTNER_TYPE_LABEL, SITE } from "@/lib/site";
import { whatsappLink } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Tentang Kami",
  description:
    "Mengenal Yugma Foundation (Yayasan Yugma Jaya Nitya): visi, misi, ekosistem kemitraan, pendiri, tim, dan fasilitator kami.",
  alternates: { canonical: "/tentang" },
};

const FOCUS = ["Pendidikan", "Pelatihan", "Rekrutmen", "Pengembangan Karier", "Peluang Global"];

const ECOSYSTEM = [
  {
    Icon: GraduationCap,
    title: "Pendidikan formal",
    text: "Kemitraan strategis dengan SMA dan SMK di wilayah Bogor Raya.",
  },
  {
    Icon: BookOpenText,
    title: "Lembaga pelatihan",
    text: "LPK Yugma Training Center dan Spa & Wellness Academy, bermitra dengan Pemerintah Kota Bogor.",
  },
  {
    Icon: Bank,
    title: "Pemerintah",
    text: "Sinergi strategis dengan Pemerintah Kota Bogor dan UPTD BLK Kota Bogor.",
  },
  {
    Icon: Handshake,
    title: "Mitra P3MI",
    text: "Kolaborasi dengan CV Yugma Global Mandiri serta mitra P3MI resmi lainnya.",
  },
];

const MISSIONS = [
  "Menyediakan informasi real-time peluang studi dan kerja internasional lewat platform digital terintegrasi.",
  "Menyelenggarakan program pengkayaan bahasa serta pemantapan skill praktis berbasis kompetensi global.",
  "Menjamin migrasi aman dari hulu ke hilir melalui advokasi hukum, literasi keuangan, dan kesiapan mental.",
  "Mendorong program inkubasi bisnis (wirausaha) bagi pekerja migran purna agar mandiri secara ekonomi di tanah air.",
  "Mengakselerasi tata kelola penempatan yang bersih dengan skema zero middleman berbasis kemitraan institusi formal dan pemerintah.",
];

export default async function AboutPage() {
  const [team, partners, settings] = await Promise.all([getTeam(), getPartners(), getSiteSettings()]);
  const founders = team.filter((m) => m.group === "pendiri");
  const staff = team.filter((m) => m.group === "tim");
  const facilitators = team.filter((m) => m.group === "fasilitator");
  const partnerGroups = (Object.keys(PARTNER_TYPE_LABEL) as (keyof typeof PARTNER_TYPE_LABEL)[])
    .map((type) => ({ type, items: partners.filter((p) => p.type === type) }))
    .filter((g) => g.items.length);

  return (
    <>
      <PageHero
        eyebrow="Tentang kami"
        crumbs={[{ href: "/tentang", label: "Tentang" }]}
        title={
          <>
            Ekosistem terpadu untuk <span className="italic text-brand-600">SDM Indonesia</span> yang mendunia
          </>
        }
        description={`${SITE.name} (${SITE.legalName}) adalah organisasi nirlaba visioner yang berdedikasi membangun ekosistem terpadu di bidang pendidikan global, rekrutmen, pelatihan kompetensi, dan peluang kerja internasional.`}
      >
        <ul className="flex flex-wrap gap-2">
          {FOCUS.map((f) => (
            <li key={f} className="rounded-full bg-white px-4 py-2 text-[13.5px] font-semibold text-ink/80 ring-1 ring-ink/[0.07]">
              {f}
            </li>
          ))}
        </ul>
      </PageHero>

      {/* Commitment */}
      <section className="pb-24 md:pb-32">
        <Container className="grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-5" data-reveal>
            <Bezel innerClassName="overflow-hidden">
              <div className="relative aspect-[4/3]">
                {settings.hero.imageSecondary ? (
                  <Image
                    src={settings.hero.imageSecondary}
                    alt="Pengurus, mitra, dan peserta di UPTD BLK Kota Bogor"
                    fill
                    sizes="(min-width: 1024px) 30rem, 100vw"
                    className="object-cover"
                  />
                ) : null}
              </div>
            </Bezel>
          </div>
          <div className="flex flex-col justify-center lg:col-span-7" data-reveal style={revealDelay(100)}>
            <p className="font-display text-[1.6rem] leading-[1.35] tracking-[-0.01em] text-ink md:text-[2rem]">
              Kami berkomitmen meningkatkan kualitas sumber daya manusia Indonesia melalui program mobilitas tenaga kerja
              global yang <span className="italic text-leaf-600">aman, profesional, transparan</span>, dan sesuai dengan
              ketentuan yang berlaku.
            </p>
            <p className="mt-6 max-w-2xl text-[15.5px] leading-relaxed text-muted">
              Berkantor di Gedung BLK Disnaker Kota Bogor, kami menghubungkan sekolah, lembaga pelatihan, pemerintah, dan
              perusahaan penempatan resmi agar setiap kandidat mendapat jalur karier yang jelas, dari ruang kelas sampai
              tempat kerja.
            </p>
          </div>
        </Container>
      </section>

      {/* Ecosystem */}
      <section className="bg-white/50 py-24 md:py-32">
        <Container>
          <SectionHeading
            eyebrow="Ekosistem kemitraan"
            title={
              <>
                Empat pilar yang <span className="italic text-brand-600">saling terhubung</span>
              </>
            }
          />
          <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {ECOSYSTEM.map(({ Icon, title, text }, i) => (
              <div key={title} className="rounded-[2rem] bg-white p-7 ring-1 ring-ink/[0.06]" data-reveal style={revealDelay(i * 90)}>
                <span className="flex size-12 items-center justify-center rounded-full bg-brand-50 text-brand-600">
                  <Icon size={22} weight="light" aria-hidden />
                </span>
                <h3 className="mt-6 text-lg font-bold text-ink">{title}</h3>
                <p className="mt-2 text-[14.5px] leading-relaxed text-muted">{text}</p>
              </div>
            ))}
          </div>
        </Container>
      </section>

      {/* Vision & mission */}
      <section className="px-3 py-24 md:px-5 md:py-32">
        <div className="relative mx-auto max-w-[90rem] overflow-hidden rounded-[2.5rem] bg-brand-800 py-20 text-white md:py-28">
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(40rem_30rem_at_100%_0%,rgba(242,167,27,0.16),transparent_60%)]"
          />
          <Container className="relative grid gap-16 lg:grid-cols-12">
            <div className="lg:col-span-5" data-reveal>
              <Eyebrow tone="light">Visi</Eyebrow>
              <p className="mt-6 font-display text-[1.7rem] leading-[1.3] tracking-[-0.01em] md:text-[2.15rem]">
                Menjadi pusat ekosistem migrasi dan pendidikan global yang terintegrasi, inovatif, dan terpercaya di Asia
                Tenggara, serta memberdayakan SDM Indonesia agar menjadi tenaga kerja yang{" "}
                <span className="italic text-flame-300">kompeten, sejahtera, dan dihargai</span> di tingkat global.
              </p>
            </div>
            <div className="lg:col-span-7" data-reveal style={revealDelay(120)}>
              <Eyebrow tone="light">Misi</Eyebrow>
              <ol className="mt-6 divide-y divide-white/10">
                {MISSIONS.map((m, i) => (
                  <li key={m} className="flex gap-5 py-5">
                    <span className="font-display text-2xl italic leading-none text-flame-300">{String(i + 1).padStart(2, "0")}</span>
                    <p className="text-[15.5px] leading-relaxed text-white/80">{m}</p>
                  </li>
                ))}
              </ol>
            </div>
          </Container>
        </div>
      </section>

      {/* Founders */}
      {founders.length ? (
        <section className="pb-24 md:pb-32">
          <Container>
            <SectionHeading eyebrow="Meet our founder" title="Pendiri & pimpinan" />
            <div className="mt-14 grid gap-8 md:grid-cols-2">
              {founders.map((m, i) => (
                <article key={m.id} className="group" data-reveal style={revealDelay(i * 120)}>
                  <Bezel className="rounded-[2.5rem]" innerClassName="overflow-hidden rounded-[calc(2.5rem-0.375rem)]">
                    <div className="relative aspect-[5/4] bg-paper-2">
                      {m.photoUrl ? (
                        <Image
                          src={m.photoUrl}
                          alt={m.name}
                          fill
                          sizes="(min-width: 768px) 40rem, 100vw"
                          className="object-cover object-top transition-transform duration-[1.4s] ease-spring group-hover:scale-[1.03]"
                        />
                      ) : null}
                    </div>
                    <div className="p-7 md:p-9">
                      <p className="text-[12px] font-semibold uppercase tracking-[0.18em] text-leaf-600">{m.role}</p>
                      <h3 className="mt-2 font-display text-[2rem] leading-tight tracking-[-0.02em] text-ink">{m.name}</h3>
                      {m.bio ? <p className="mt-3 text-[15px] leading-relaxed text-muted">{m.bio}</p> : null}
                    </div>
                  </Bezel>
                </article>
              ))}
            </div>
          </Container>
        </section>
      ) : null}

      {/* Team */}
      {staff.length ? (
        <section className="pb-24 md:pb-32">
          <Container>
            <SectionHeading eyebrow="Our team" title="Tim yang mendampingi Anda" />
            <ul className="mt-14 grid grid-cols-2 gap-5 lg:grid-cols-4">
              {staff.map((m, i) => (
                <TeamCard key={m.id} member={m} delay={i * 80} />
              ))}
            </ul>
          </Container>
        </section>
      ) : null}

      {/* Facilitators */}
      {facilitators.length ? (
        <section className="bg-white/50 py-24 md:py-32">
          <Container>
            <SectionHeading
              eyebrow="Our facilitator"
              title={
                <>
                  Dibimbing praktisi <span className="italic text-brand-600">berpengalaman</span>
                </>
              }
              description="Fasilitator kami berasal dari industri perhotelan dan pengembangan SDM berstandar internasional."
            />
            <div className="mt-14 grid gap-6 lg:grid-cols-2">
              {facilitators.map((m, i) => (
                <article
                  key={m.id}
                  className="grid gap-6 rounded-[2rem] bg-white p-6 ring-1 ring-ink/[0.06] sm:grid-cols-[10rem_1fr]"
                  data-reveal
                  style={revealDelay(i * 120)}
                >
                  <div className="relative aspect-[3/4] overflow-hidden rounded-[1.5rem] bg-paper-2 sm:aspect-auto">
                    {m.photoUrl ? <Image src={m.photoUrl} alt={m.name} fill sizes="10rem" className="object-cover object-top" /> : null}
                  </div>
                  <div>
                    <p className="text-[12px] font-semibold uppercase tracking-[0.16em] text-leaf-600">{m.role}</p>
                    <h3 className="mt-1.5 text-xl font-bold text-ink">{m.name}</h3>
                    {m.bio ? <p className="mt-3 text-[14.5px] leading-relaxed text-muted">{m.bio}</p> : null}
                    {m.experience.length ? (
                      <>
                        <p className="mt-5 text-[11px] font-semibold uppercase tracking-[0.18em] text-ink/50">Pengalaman kerja</p>
                        <ul className="mt-2 space-y-1.5 text-[14px] text-ink/80">
                          {m.experience.map((e) => (
                            <li key={e} className="flex gap-2">
                              <span aria-hidden className="mt-2 size-1.5 shrink-0 rounded-full bg-flame-400" />
                              {e}
                            </li>
                          ))}
                        </ul>
                      </>
                    ) : null}
                  </div>
                </article>
              ))}
            </div>
          </Container>
        </section>
      ) : null}

      {/* Partners */}
      {partnerGroups.length ? (
        <section className="py-24 md:py-32">
          <Container>
            <SectionHeading
              eyebrow="Official partner"
              title={
                <>
                  Kemitraan kuat untuk tenaga kerja global <span className="italic text-leaf-600">yang lebih baik</span>
                </>
              }
            />
            <div className="mt-14 space-y-12">
              {partnerGroups.map((g) => (
                <div key={g.type} data-reveal>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-muted">{PARTNER_TYPE_LABEL[g.type]}</p>
                  <ul className="mt-5 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-5">
                    {g.items.map((p) => (
                      <li key={p.id} className="flex flex-col items-center gap-4 rounded-[1.5rem] bg-white p-6 text-center ring-1 ring-ink/[0.06]">
                        <span className="relative block h-16 w-24">
                          {p.logoUrl ? (
                            <Image src={p.logoUrl} alt="" fill sizes="96px" className="object-contain" />
                          ) : (
                            <span className="flex h-full items-center justify-center rounded-xl bg-paper font-display text-2xl italic text-brand-600">
                              {p.name.replace(/^(PT|CV)\s+/i, "").charAt(0)}
                            </span>
                          )}
                        </span>
                        <span className="text-[13.5px] font-semibold leading-snug text-ink">{p.name}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </Container>
        </section>
      ) : null}

      <section className="pb-28">
        <Container className="flex flex-col items-start justify-between gap-8 rounded-[2.5rem] bg-paper-2 p-10 md:flex-row md:items-center md:p-14">
          <h2 className="max-w-xl font-display text-[2rem] leading-[1.1] tracking-[-0.02em] text-ink md:text-[2.6rem]">
            Ingin bermitra atau mendaftarkan sekolah Anda?
          </h2>
          <ButtonLink href={whatsappLink(settings.contact.whatsapp, "Halo Yugma Foundation, saya tertarik bermitra.")} external>
            Hubungi tim kemitraan
          </ButtonLink>
        </Container>
      </section>
    </>
  );
}

function TeamCard({ member, delay }: { member: TeamMember; delay: number }) {
  return (
    <li className="group" data-reveal style={revealDelay(delay)}>
      <div className="relative aspect-[4/5] overflow-hidden rounded-[1.75rem] bg-paper-2 ring-1 ring-ink/[0.06]">
        {member.photoUrl ? (
          <Image
            src={member.photoUrl}
            alt={member.name}
            fill
            sizes="(min-width: 1024px) 18rem, 50vw"
            className="object-cover object-top grayscale transition-[filter,transform,opacity] duration-700 ease-spring group-hover:scale-[1.03] group-hover:grayscale-0"
          />
        ) : null}
      </div>
      <p className="mt-4 font-bold text-ink">{member.name}</p>
      <p className="text-[13.5px] text-muted">{member.role}</p>
    </li>
  );
}
