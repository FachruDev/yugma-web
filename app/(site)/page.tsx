import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "@phosphor-icons/react/dist/ssr/ArrowRight";
import { ArrowUpRight } from "@phosphor-icons/react/dist/ssr/ArrowUpRight";
import { Briefcase } from "@phosphor-icons/react/dist/ssr/Briefcase";
import { ChatCircleText } from "@phosphor-icons/react/dist/ssr/ChatCircleText";
import { Certificate } from "@phosphor-icons/react/dist/ssr/Certificate";
import { Newspaper } from "@phosphor-icons/react/dist/ssr/Newspaper";
import { ShieldCheck } from "@phosphor-icons/react/dist/ssr/ShieldCheck";
import { WhatsappLogo } from "@phosphor-icons/react/dist/ssr/WhatsappLogo";
import { JobCard, PostCard } from "@/components/site/cards";
import { Flag } from "@/components/site/flag";
import { PartnerMarquee } from "@/components/site/partner-marquee";
import { ProgramBento } from "@/components/site/program-bento";
import { ProcessSteps } from "@/components/site/process-steps";
import { Bezel, ButtonLink, Container, Eyebrow, NewBadge, SectionHeading, revealDelay } from "@/components/site/ui";
import {
  getActiveJobs,
  getDestinations,
  getLatestPosts,
  getPartners,
  getSiteSettings,
  getTeam,
  type JobCard as JobCardData,
  type PostCard as PostCardData,
} from "@/lib/data/public";
import { POST_CATEGORY_LABEL } from "@/lib/site";
import { formatDate, isoDate, whatsappLink } from "@/lib/utils";

type FeedItem =
  | { kind: "post"; date: Date | null; isNew: boolean; post: PostCardData }
  | { kind: "job"; date: Date | null; isNew: boolean; job: JobCardData };

export default async function HomePage() {
  const [settings, posts, jobs, destinations, partners, team] = await Promise.all([
    getSiteSettings(),
    getLatestPosts(6),
    getActiveJobs(),
    getDestinations(),
    getPartners(),
    getTeam(),
  ]);

  const { hero, stats, contact } = settings;
  const feed: FeedItem[] = [
    ...posts.map((post) => ({ kind: "post" as const, date: post.publishedAt, isNew: post.isNew, post })),
    ...jobs.slice(0, 6).map((job) => ({ kind: "job" as const, date: job.publishedAt, isNew: job.isNew, job })),
  ].toSorted((a, b) => (b.date?.getTime() ?? 0) - (a.date?.getTime() ?? 0));
  const pinned = posts.find((p) => p.featured) ?? posts[0];
  const feedList = feed.filter((f) => !(f.kind === "post" && f.post.id === pinned?.id)).slice(0, 5);
  const founders = team.filter((m) => m.group === "pendiri");
  const jobCountries = [...new Map(jobs.map((j) => [j.countryCode, j])).values()].slice(0, 5);
  const wa = whatsappLink(contact.whatsapp, "Halo Yugma Foundation, saya ingin bertanya tentang program kerja luar negeri.");

  return (
    <>
      {/* ───────────── Hero ───────────── */}
      <section className="relative -mt-20 overflow-hidden pt-32 md:pt-40">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(60rem_40rem_at_85%_10%,rgba(10,78,130,0.12),transparent_60%),radial-gradient(40rem_30rem_at_5%_80%,rgba(66,137,58,0.12),transparent_60%)]"
        />
        <Container className="relative grid items-center gap-16 pb-24 lg:grid-cols-12 lg:gap-10 lg:pb-32">
          <div className="lg:col-span-6">
            <div className="animate-rise">
              <Eyebrow>{hero.eyebrow}</Eyebrow>
            </div>
            <h1 className="mt-7 animate-rise font-display text-[3rem] leading-[0.98] tracking-[-0.03em] text-ink [animation-delay:80ms] sm:text-[4rem] lg:text-[5.1rem]">
              {hero.title}{" "}
              <span className="relative whitespace-nowrap italic text-brand-600">
                {hero.highlight}
                <svg
                  aria-hidden
                  viewBox="0 0 300 16"
                  preserveAspectRatio="none"
                  className="absolute -bottom-2 left-0 h-3 w-full text-flame-400"
                >
                  <path d="M2 12C60 4 140 2 298 9" fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="round" />
                </svg>
              </span>
            </h1>
            <p className="mt-8 max-w-xl animate-rise text-lg leading-relaxed text-muted [animation-delay:160ms]">
              {hero.description}
            </p>
            <div className="mt-10 flex animate-rise flex-wrap items-center gap-3 [animation-delay:240ms]">
              <ButtonLink href="/lowongan">Lihat lowongan terbuka</ButtonLink>
              <ButtonLink href={wa} external variant="light" icon={<WhatsappLogo size={17} weight="fill" className="text-leaf-500" />}>
                Konsultasi gratis
              </ButtonLink>
            </div>
            <ul className="mt-12 grid max-w-xl animate-rise grid-cols-1 gap-3 text-[13.5px] text-ink/75 [animation-delay:320ms] sm:grid-cols-3">
              {[
                { Icon: ShieldCheck, text: "Proses resmi & legal" },
                { Icon: Certificate, text: "Pelatihan bersertifikat" },
                { Icon: Briefcase, text: "Tanpa perantara" },
              ].map(({ Icon, text }) => (
                <li key={text} className="flex items-center gap-2.5">
                  <span className="flex size-8 items-center justify-center rounded-full bg-white ring-1 ring-ink/[0.06]">
                    <Icon size={16} weight="light" className="text-leaf-600" aria-hidden />
                  </span>
                  {text}
                </li>
              ))}
            </ul>
          </div>

          <div className="relative lg:col-span-6">
            <div className="relative mx-auto aspect-[4/5] w-full max-w-md animate-rise [animation-delay:200ms] md:max-w-lg lg:ml-auto lg:mr-4">
              <div className="absolute inset-0 rounded-[2.5rem] bg-ink/[0.04] p-2 ring-1 ring-ink/[0.06] md:rotate-[2.5deg]">
                <div className="relative h-full overflow-hidden rounded-[calc(2.5rem-0.5rem)] bg-brand-100">
                  {hero.imagePrimary ? (
                    <Image
                      src={hero.imagePrimary}
                      alt="Peserta pelatihan Yugma Foundation berfoto bersama"
                      fill
                      priority
                      sizes="(min-width: 1024px) 34rem, 90vw"
                      className="object-cover"
                    />
                  ) : null}
                </div>
              </div>

              {hero.imageSecondary ? (
                <div className="absolute -bottom-10 -left-4 hidden w-[58%] rounded-[1.75rem] bg-white p-1.5 shadow-[0_30px_60px_-30px_rgba(12,26,43,0.5)] ring-1 ring-ink/[0.06] sm:block md:-left-16 md:-rotate-[4deg]">
                  <div className="relative aspect-[4/3] overflow-hidden rounded-[calc(1.75rem-0.375rem)]">
                    <Image
                      src={hero.imageSecondary}
                      alt="Kegiatan di UPTD Balai Latihan Kerja Kota Bogor"
                      fill
                      sizes="20rem"
                      className="object-cover"
                    />
                  </div>
                </div>
              ) : null}

              <Link
                href="/lowongan"
                className="group absolute -right-2 top-8 w-60 rounded-[1.5rem] bg-white/90 p-1.5 shadow-[0_30px_60px_-30px_rgba(12,26,43,0.45)] ring-1 ring-ink/[0.06] backdrop-blur-md transition-transform duration-700 ease-spring hover:-translate-y-1 md:-right-8"
              >
                <div className="rounded-[calc(1.5rem-0.375rem)] bg-white p-4">
                  <p className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-leaf-600">
                    <span className="relative flex size-2">
                      <span className="absolute inline-flex size-full animate-ping rounded-full bg-leaf-400 opacity-60 motion-reduce:animate-none" />
                      <span className="relative inline-flex size-2 rounded-full bg-leaf-500" />
                    </span>
                    Sedang dibuka
                  </p>
                  <p className="mt-2 font-display text-[2.5rem] leading-none tracking-tight text-ink">{jobs.length}</p>
                  <p className="mt-1 text-[13px] text-muted">lowongan & program pelatihan</p>
                  <div className="mt-4 flex items-center justify-between">
                    <div className="flex -space-x-2">
                      {jobCountries.map((j) => (
                        <Flag
                          key={j.countryCode}
                          code={j.countryCode}
                          label={j.country}
                          className="size-7 rounded-full ring-2 ring-white"
                        />
                      ))}
                    </div>
                    <ArrowUpRight
                      size={18}
                      weight="bold"
                      aria-hidden
                      className="text-brand-600 transition-transform duration-500 ease-spring group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                    />
                  </div>
                </div>
              </Link>
            </div>
          </div>
        </Container>
      </section>

      {/* ───────────── Latest updates ───────────── */}
      <section aria-labelledby="terbaru" className="py-24 md:py-32">
        <Container>
          <SectionHeading
            eyebrow="Informasi terbaru"
            title={
              <span id="terbaru">
                Kabar, pengumuman &amp; <span className="italic text-leaf-600">lowongan</span> terkini
              </span>
            }
            description="Semua pembaruan dari Yugma Foundation dalam satu tempat, diurutkan dari yang paling baru."
            action={<ButtonLink href="/berita" variant="light">Semua berita</ButtonLink>}
          />

          <div className="mt-14 grid gap-6 lg:grid-cols-12">
            {pinned ? (
              <Bezel className="lg:col-span-7" innerClassName="overflow-hidden" data-reveal>
                <article className="group relative flex h-full flex-col">
                  <div className="relative aspect-[16/10] overflow-hidden">
                    {pinned.coverUrl ? (
                      <Image
                        src={pinned.coverUrl}
                        alt=""
                        fill
                        sizes="(min-width: 1024px) 44rem, 100vw"
                        className="object-cover transition-transform duration-[1.4s] ease-spring group-hover:scale-[1.03]"
                      />
                    ) : null}
                    <div className="absolute left-5 top-5 flex gap-2">
                      <span className="rounded-full bg-white/90 px-3 py-1 text-[11px] font-semibold text-brand-700">
                        {POST_CATEGORY_LABEL[pinned.category]}
                      </span>
                      {pinned.isNew ? <NewBadge /> : null}
                    </div>
                  </div>
                  <div className="flex flex-1 flex-col p-7 md:p-9">
                    <time dateTime={isoDate(pinned.publishedAt)} className="text-[13px] font-medium text-muted">
                      {formatDate(pinned.publishedAt)}
                    </time>
                    <h3 className="mt-3 font-display text-[1.75rem] leading-[1.15] tracking-[-0.01em] text-ink md:text-[2.1rem]">
                      <Link href={`/berita/${pinned.slug}`} className="after:absolute after:inset-0">
                        {pinned.title}
                      </Link>
                    </h3>
                    <p className="mt-3 line-clamp-3 text-[15.5px] leading-relaxed text-muted">{pinned.excerpt}</p>
                    <span className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-brand-700">
                      Baca selengkapnya
                      <ArrowRight size={15} weight="bold" aria-hidden className="transition-transform duration-500 ease-spring group-hover:translate-x-1" />
                    </span>
                  </div>
                </article>
              </Bezel>
            ) : null}

            <div className="lg:col-span-5" data-reveal style={revealDelay(120)}>
              <ol className="flex h-full flex-col divide-y divide-ink/[0.07] rounded-[2rem] bg-white/60 px-6 ring-1 ring-ink/[0.06]">
                {feedList.map((item) => {
                  const isJob = item.kind === "job";
                  const href = isJob ? `/lowongan/${item.job.slug}` : `/berita/${item.post.slug}`;
                  const title = isJob ? item.job.title : item.post.title;
                  const label = isJob ? (item.job.type === "pelatihan" ? "Program" : "Lowongan") : POST_CATEGORY_LABEL[item.post.category];
                  const Icon = isJob ? Briefcase : item.post.category === "pengumuman" ? ChatCircleText : Newspaper;
                  return (
                    <li key={`${item.kind}-${isJob ? item.job.id : item.post.id}`} className="group relative flex gap-4 py-5">
                      <span
                        className={`mt-0.5 flex size-10 shrink-0 items-center justify-center rounded-full ${
                          isJob ? "bg-leaf-50 text-leaf-600" : "bg-brand-50 text-brand-600"
                        }`}
                      >
                        <Icon size={18} weight="light" aria-hidden />
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="flex flex-wrap items-center gap-2 text-[12px] text-muted">
                          <span className="font-semibold uppercase tracking-[0.12em] text-ink/60">{label}</span>
                          <span aria-hidden>·</span>
                          <time dateTime={isoDate(item.date)}>{formatDate(item.date, "short")}</time>
                          {item.isNew ? <NewBadge className="ml-1" /> : null}
                        </p>
                        <h3 className="mt-1.5 text-[15.5px] font-semibold leading-snug text-ink">
                          <Link href={href} className="after:absolute after:inset-0">
                            {title}
                          </Link>
                        </h3>
                      </div>
                      <ArrowUpRight
                        size={16}
                        weight="bold"
                        aria-hidden
                        className="mt-1 shrink-0 text-ink/25 transition-[transform,background-color,color,opacity,box-shadow] duration-500 ease-spring group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-brand-600"
                      />
                    </li>
                  );
                })}
                <li className="mt-auto flex flex-wrap gap-x-6 gap-y-2 py-5 text-sm font-semibold">
                  <Link href="/lowongan" className="inline-flex items-center gap-1.5 text-brand-700 hover:text-brand-800">
                    Semua lowongan <ArrowRight size={14} weight="bold" aria-hidden />
                  </Link>
                  <Link href="/berita?kategori=pengumuman" className="inline-flex items-center gap-1.5 text-ink/60 hover:text-ink">
                    Semua pengumuman <ArrowRight size={14} weight="bold" aria-hidden />
                  </Link>
                </li>
              </ol>
            </div>
          </div>
        </Container>
      </section>

      {/* ───────────── Stats ───────────── */}
      <section aria-label="Yugma Foundation dalam angka" className="px-3 md:px-5">
        <div className="relative mx-auto max-w-[90rem] overflow-hidden rounded-[2.5rem] bg-brand-800 px-6 py-16 text-white md:px-14 md:py-20">
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(50rem_30rem_at_100%_0%,rgba(242,167,27,0.18),transparent_60%),radial-gradient(40rem_30rem_at_0%_100%,rgba(66,137,58,0.25),transparent_60%)]"
          />
          <div className="relative mx-auto grid max-w-6xl gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
            {stats.map((s, i) => (
              <div key={s.label} className="sm:px-6 lg:border-l lg:border-white/10 lg:first:border-l-0" data-reveal style={revealDelay(i * 90)}>
                <p className="font-display text-[3.75rem] leading-none tracking-[-0.03em] md:text-[4.5rem]">{s.value}</p>
                <p className="mt-3 max-w-[14rem] text-[15px] text-white/65">{s.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ───────────── Open jobs ───────────── */}
      <section aria-labelledby="lowongan" className="py-24 md:py-36">
        <Container>
          <SectionHeading
            eyebrow="Peluang kerja & pelatihan"
            title={
              <span id="lowongan">
                Sedang dibuka <span className="italic text-brand-600">sekarang</span>
              </span>
            }
            description="Lowongan luar negeri dan program pelatihan resmi bersama mitra P3MI dan UPTD BLK Kota Bogor. Kuota terbatas, daftar lebih awal."
            action={<ButtonLink href="/lowongan">Lihat semua</ButtonLink>}
          />
          <div className="-mx-5 mt-14 flex snap-x snap-mandatory gap-5 overflow-x-auto px-5 pb-4 [scrollbar-width:none] md:mx-0 md:grid md:grid-cols-2 md:gap-7 md:overflow-visible md:px-0 lg:grid-cols-3">
            {jobs.slice(0, 6).map((job, i) => (
              <div key={job.id} className="w-[82%] shrink-0 snap-start sm:w-[60%] md:w-auto" data-reveal style={revealDelay((i % 3) * 100)}>
                <JobCard job={job} />
              </div>
            ))}
          </div>
        </Container>
      </section>

      {/* ───────────── Programs ───────────── */}
      <section aria-labelledby="program" className="bg-white/50 py-24 md:py-36">
        <Container>
          <SectionHeading
            eyebrow="Program unggulan"
            title={
              <span id="program">
                Dari ruang kelas <span className="italic text-leaf-600">hingga penempatan</span>
              </span>
            }
            description="Kurikulum bahasa, pelatihan kompetensi, dan jalur karier yang terhubung langsung dengan kebutuhan industri di dalam dan luar negeri."
            action={<ButtonLink href="/program" variant="light">Detail program</ButtonLink>}
          />
          <ProgramBento className="mt-14" />
        </Container>
      </section>

      {/* ───────────── Destinations ───────────── */}
      <section aria-labelledby="negara" className="py-24 md:py-36">
        <Container className="grid gap-14 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <div className="lg:sticky lg:top-32">
              <SectionHeading
                eyebrow="Negara tujuan"
                title={
                  <span id="negara">
                    Peluang di <span className="italic text-brand-600">{destinations.length} negara</span>
                  </span>
                }
                description="Bidang pekerjaan disesuaikan dengan kompetensi, pengalaman, dan kualifikasi kandidat."
              />
            </div>
          </div>
          <ul className="grid gap-3 sm:grid-cols-2 lg:col-span-8">
            {destinations.map((d, i) => (
              <li
                key={d.id}
                className="group rounded-[1.75rem] bg-white p-5 ring-1 ring-ink/[0.06] transition-shadow duration-500 ease-spring hover:shadow-[0_24px_48px_-28px_rgba(12,26,43,0.3)]"
                data-reveal
                style={revealDelay((i % 2) * 90)}
              >
                <div className="flex items-center gap-4">
                  <Flag
                    code={d.countryCode}
                    className="size-12 shrink-0 rounded-full ring-1 ring-ink/10"
                  />
                  <div>
                    <p className="text-lg font-bold tracking-tight text-ink">{d.name}</p>
                    {d.region ? <p className="text-[13px] text-muted">{d.region}</p> : null}
                  </div>
                </div>
                {d.sectors.length ? (
                  <ul className="mt-4 flex flex-wrap gap-1.5">
                    {d.sectors.map((s) => (
                      <li key={s} className="rounded-full bg-paper px-2.5 py-1 text-[12px] text-ink/70">
                        {s}
                      </li>
                    ))}
                  </ul>
                ) : null}
              </li>
            ))}
          </ul>
        </Container>
      </section>

      {/* ───────────── Founder ───────────── */}
      {founders[0] ? (
        <section aria-labelledby="pendiri" className="px-3 md:px-5">
          <div className="relative mx-auto max-w-[90rem] overflow-hidden rounded-[2.5rem] bg-paper-2 py-20 md:py-28">
            <Container className="grid items-center gap-12 lg:grid-cols-12">
              <div className="relative lg:col-span-5" data-reveal>
                <Bezel className="mx-auto max-w-sm rounded-[2.5rem] lg:mx-0" innerClassName="overflow-hidden rounded-[calc(2.5rem-0.375rem)]">
                  <div className="relative aspect-[4/5]">
                    {founders[0].photoUrl ? (
                      <Image src={founders[0].photoUrl} alt={founders[0].name} fill sizes="24rem" className="object-cover" />
                    ) : null}
                  </div>
                </Bezel>
              </div>
              <div className="lg:col-span-7" data-reveal style={revealDelay(120)}>
                <Eyebrow>Visi yayasan</Eyebrow>
                <blockquote id="pendiri" className="mt-6 font-display text-[1.75rem] leading-[1.25] tracking-[-0.01em] text-ink md:text-[2.35rem]">
                  “Menjadi pusat ekosistem migrasi dan pendidikan global yang terintegrasi, inovatif, dan terpercaya di Asia
                  Tenggara, serta memberdayakan SDM Indonesia agar{" "}
                  <span className="italic text-brand-600">kompeten, sejahtera, dan dihargai</span> di tingkat global.”
                </blockquote>
                <div className="mt-8 flex flex-wrap items-center gap-x-8 gap-y-5">
                  {founders.slice(0, 2).map((f) => (
                    <div key={f.id} className="flex items-center gap-3">
                      <span className="relative size-12 overflow-hidden rounded-full ring-2 ring-white">
                        {f.photoUrl ? <Image src={f.photoUrl} alt="" fill sizes="48px" className="object-cover" /> : null}
                      </span>
                      <div>
                        <p className="font-bold text-ink">{f.name}</p>
                        <p className="text-[13px] text-muted">{f.role}</p>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="mt-10">
                  <ButtonLink href="/tentang" variant="light">Kenali kami lebih dekat</ButtonLink>
                </div>
              </div>
            </Container>
          </div>
        </section>
      ) : null}

      {/* ───────────── Process ───────────── */}
      <section aria-labelledby="alur" className="py-24 md:py-36">
        <Container>
          <SectionHeading
            eyebrow="Alur pendaftaran"
            title={
              <span id="alur">
                Langkah jelas, <span className="italic text-leaf-600">tanpa perantara</span>
              </span>
            }
            description="Setiap kandidat didampingi dari konsultasi awal sampai keberangkatan, lewat kemitraan resmi dengan pemerintah dan P3MI."
          />
          <ProcessSteps className="mt-14" />
        </Container>
      </section>

      {/* ───────────── News ───────────── */}
      {posts.length ? (
        <section aria-labelledby="berita" className="pb-24 md:pb-36">
          <Container>
            <SectionHeading
              eyebrow="Berita & kegiatan"
              title={<span id="berita">Cerita dari lapangan</span>}
              action={<ButtonLink href="/berita" variant="light">Arsip berita</ButtonLink>}
            />
            <div className="mt-14 grid gap-x-8 gap-y-14 md:grid-cols-2 lg:grid-cols-3">
              {posts.slice(0, 3).map((post, i) => (
                <div key={post.id} data-reveal style={revealDelay(i * 100)}>
                  <PostCard post={post} />
                </div>
              ))}
            </div>
          </Container>
        </section>
      ) : null}

      {/* ───────────── Partners ───────────── */}
      {partners.length ? (
        <section aria-labelledby="mitra" className="border-y border-ink/[0.06] bg-white/60 py-16">
          <Container>
            <p id="mitra" className="text-center text-[11px] font-semibold uppercase tracking-[0.22em] text-muted">
              Bermitra resmi dengan pemerintah &amp; P3MI
            </p>
          </Container>
          <PartnerMarquee partners={partners} className="mt-10" />
        </section>
      ) : null}

      {/* ───────────── CTA ───────────── */}
      <section className="px-3 py-24 md:px-5 md:py-32">
        <div className="relative mx-auto max-w-6xl overflow-hidden rounded-[2.5rem] bg-leaf-700 px-6 py-16 text-center text-white md:px-16 md:py-24" data-reveal>
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(40rem_25rem_at_50%_-10%,rgba(242,167,27,0.3),transparent_60%)]"
          />
          <div className="relative">
            <Eyebrow tone="light">Mulai hari ini</Eyebrow>
            <h2 className="mx-auto mt-6 max-w-3xl font-display text-[2.4rem] leading-[1.05] tracking-[-0.02em] md:text-[3.75rem]">
              Siap melangkah ke <span className="italic text-flame-300">karier global?</span>
            </h2>
            <p className="mx-auto mt-6 max-w-xl text-white/75 md:text-lg">
              Konsultasikan pilihan negara, program bahasa, dan biaya secara gratis bersama tim kami.
            </p>
            <div className="mt-10 flex flex-wrap justify-center gap-3">
              <ButtonLink href={wa} external variant="flame" icon={<WhatsappLogo size={17} weight="fill" />}>
                Chat WhatsApp
              </ButtonLink>
              <ButtonLink href="/kontak" variant="ghost">
                Kirim pesan
              </ButtonLink>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
