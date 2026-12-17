import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ArrowLeft } from "@phosphor-icons/react/dist/ssr/ArrowLeft";
import { ArrowsOut } from "@phosphor-icons/react/dist/ssr/ArrowsOut";
import { CalendarBlank } from "@phosphor-icons/react/dist/ssr/CalendarBlank";
import { CheckCircle } from "@phosphor-icons/react/dist/ssr/CheckCircle";
import { Coins } from "@phosphor-icons/react/dist/ssr/Coins";
import { Gift } from "@phosphor-icons/react/dist/ssr/Gift";
import { MapPin } from "@phosphor-icons/react/dist/ssr/MapPin";
import { Users } from "@phosphor-icons/react/dist/ssr/Users";
import { WhatsappLogo } from "@phosphor-icons/react/dist/ssr/WhatsappLogo";
import { JobCard } from "@/components/site/cards";
import { Flag } from "@/components/site/flag";
import { ArticleSkeleton } from "@/components/site/skeletons";
import { ButtonLink, Container } from "@/components/site/ui";
import { getJobBySlug, getOtherJobs, getSiteSettings, getSitemapEntries } from "@/lib/data/public";
import { JOB_TYPE_LABEL, SITE } from "@/lib/site";
import { formatDate, whatsappLink } from "@/lib/utils";

export async function generateStaticParams() {
  const { jobs } = await getSitemapEntries();
  return jobs.length ? jobs.map((j) => ({ slug: j.slug })) : [{ slug: "contoh" }];
}

export async function generateMetadata({ params }: PageProps<"/lowongan/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const job = await getJobBySlug(slug);
  if (!job) return { title: "Lowongan tidak ditemukan" };
  return {
    title: job.title,
    description: job.summary,
    alternates: { canonical: `/lowongan/${job.slug}` },
    openGraph: { title: job.title, description: job.summary, images: job.posterUrl ? [job.posterUrl] : undefined },
  };
}

export default function JobDetailPage(props: PageProps<"/lowongan/[slug]">) {
  return (
    <Suspense fallback={<ArticleSkeleton />}>
      <JobDetail params={props.params} />
    </Suspense>
  );
}

async function JobDetail({ params }: Pick<PageProps<"/lowongan/[slug]">, "params">) {
  const { slug } = await params;
  const [job, settings, others] = await Promise.all([getJobBySlug(slug), getSiteSettings(), getOtherJobs(slug)]);
  if (!job) notFound();

  const closed = job.status === "closed";
  const apply = whatsappLink(
    settings.contact.whatsapp,
    `Halo Yugma Foundation, saya tertarik dengan "${job.title}". Mohon info pendaftarannya.`,
  );
  const facts = [
    job.type === "pelatihan"
      ? { Icon: MapPin, label: "Tempat", value: job.location || job.country }
      : { Icon: MapPin, label: "Lokasi", value: [job.location, job.country].filter(Boolean).join(", ") },
    { Icon: Coins, label: job.type === "pelatihan" ? "Biaya / uang saku" : "Gaji", value: job.salary },
    { Icon: Users, label: "Kuota", value: job.quota },
    { Icon: CalendarBlank, label: "Batas pendaftaran", value: job.deadline ? formatDate(job.deadline) : "Selama kuota tersedia" },
  ].filter((f) => f.value);

  const jsonLd =
    job.type === "kerja"
      ? {
          "@context": "https://schema.org",
          "@type": "JobPosting",
          title: job.title,
          description: job.summary,
          datePosted: job.publishedAt?.toISOString(),
          validThrough: job.deadline ?? undefined,
          employmentType: "FULL_TIME",
          hiringOrganization: { "@type": "Organization", name: SITE.name, sameAs: SITE.url },
          jobLocation: { "@type": "Place", address: { "@type": "PostalAddress", addressCountry: job.countryCode, addressLocality: job.location || job.country } },
        }
      : null;

  return (
    <>
      {jsonLd ? (
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      ) : null}
      <article className="relative -mt-20 pb-24 pt-36 md:pt-44">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 top-0 h-[40rem] bg-[radial-gradient(50rem_30rem_at_80%_0%,rgba(10,78,130,0.10),transparent_60%)]"
        />
        <Container className="relative">
          <Link href="/lowongan" className="inline-flex items-center gap-2 text-sm font-semibold text-muted hover:text-ink">
            <ArrowLeft size={15} weight="bold" aria-hidden />
            Semua lowongan
          </Link>

          <div className="mt-10 grid gap-12 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[14px] font-semibold text-brand-700">{JOB_TYPE_LABEL[job.type]}</span>
                {closed ? (
                  <span className="rounded-full bg-ink px-3 py-1 text-[11px] font-semibold text-white">Pendaftaran ditutup</span>
                ) : (
                  <span className="rounded-full bg-leaf-50 px-3 py-1 text-[11px] font-semibold text-leaf-700 ring-1 ring-leaf-600/15">
                    Pendaftaran dibuka
                  </span>
                )}
              </div>
              <h1 className="mt-6 font-display text-[2.4rem] leading-[1.05] tracking-[-0.02em] text-ink md:text-[3.5rem]">{job.title}</h1>
              <div className="mt-6 flex flex-wrap items-center gap-3 text-[14px] text-muted">
                <span className="inline-flex items-center gap-2 rounded-full bg-white py-1 pl-1 pr-3 font-semibold text-ink ring-1 ring-ink/[0.07]">
                  <Flag code={job.countryCode} className="size-6" />
                  {job.country}
                </span>
                {job.sector ? <span>{job.sector}</span> : null}
                {job.publishedAt ? <span>Diterbitkan {formatDate(job.publishedAt)}</span> : null}
              </div>
              {job.summary ? <p className="mt-8 text-lg leading-relaxed text-ink/80">{job.summary}</p> : null}

              <dl className="mt-10 grid grid-cols-2 gap-3">
                {facts.map(({ Icon, label, value }) => (
                  <div key={label} className="flex flex-col gap-3 rounded-[1.5rem] bg-white p-4 ring-1 ring-ink/[0.06] sm:flex-row sm:gap-4 sm:p-5">
                    <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-brand-50 text-brand-600">
                      <Icon size={19} weight="light" aria-hidden />
                    </span>
                    <div>
                      <dt className="text-[12px] font-semibold uppercase tracking-[0.14em] text-muted">{label}</dt>
                      <dd className="mt-1 font-semibold text-ink">{value}</dd>
                    </div>
                  </div>
                ))}
              </dl>

              {job.positions.length ? (
                <section className="mt-14">
                  <h2 className="font-display text-[1.75rem] tracking-[-0.01em] text-ink">Posisi tersedia</h2>
                  <ul className="mt-5 flex flex-wrap gap-2">
                    {job.positions.map((p) => (
                      <li key={p} className="rounded-full bg-brand-700 px-4 py-2 text-[14px] font-semibold text-white">
                        {p}
                      </li>
                    ))}
                  </ul>
                </section>
              ) : null}

              <div className="mt-14 grid gap-6 md:grid-cols-2">
                {job.requirements.length ? (
                  <section className="rounded-[2rem] bg-white p-7 ring-1 ring-ink/[0.06]">
                    <h2 className="text-lg font-bold text-ink">Persyaratan</h2>
                    <ul className="mt-4 space-y-3">
                      {job.requirements.map((r) => (
                        <li key={r} className="flex gap-3 text-[15px] leading-relaxed text-ink/80">
                          <CheckCircle size={20} weight="light" className="mt-0.5 shrink-0 text-leaf-500" aria-hidden />
                          {r}
                        </li>
                      ))}
                    </ul>
                  </section>
                ) : null}
                {job.benefits.length ? (
                  <section className="rounded-[2rem] bg-leaf-50 p-7 ring-1 ring-leaf-600/10">
                    <h2 className="text-lg font-bold text-ink">Fasilitas & benefit</h2>
                    <ul className="mt-4 space-y-3">
                      {job.benefits.map((b) => (
                        <li key={b} className="flex gap-3 text-[15px] leading-relaxed text-ink/80">
                          <Gift size={20} weight="light" className="mt-0.5 shrink-0 text-flame-500" aria-hidden />
                          {b}
                        </li>
                      ))}
                    </ul>
                  </section>
                ) : null}
              </div>

              {job.content ? <div className="prose-yugma mt-14" dangerouslySetInnerHTML={{ __html: job.content }} /> : null}
            </div>

            <aside className="lg:col-span-5">
              <div className="space-y-5 lg:sticky lg:top-28">
                {job.posterUrl ? (
                  <a
                    href={job.posterUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group relative block rounded-[2rem] bg-ink/[0.035] p-1.5 ring-1 ring-ink/[0.06]"
                  >
                    <span className="relative block aspect-[4/5] overflow-hidden rounded-[calc(2rem-0.375rem)] bg-white">
                      <Image
                        src={job.posterUrl}
                        alt={`Poster ${job.title}`}
                        fill
                        priority
                        sizes="(min-width: 1024px) 30rem, 100vw"
                        className="object-cover object-top"
                      />
                    </span>
                    <span className="absolute bottom-4 right-4 inline-flex items-center gap-2 rounded-full bg-white/95 px-3 py-1.5 text-[12.5px] font-semibold text-ink shadow-sm">
                      <ArrowsOut size={14} weight="bold" aria-hidden />
                      Lihat poster penuh
                    </span>
                  </a>
                ) : null}
                <div className="rounded-[2rem] bg-brand-800 p-7 text-white">
                  <p className="font-display text-2xl leading-tight">{closed ? "Pendaftaran sudah ditutup" : "Tertarik? Daftar sekarang"}</p>
                  <p className="mt-2 text-[14.5px] text-white/70">
                    {closed
                      ? "Hubungi kami untuk info gelombang berikutnya atau lowongan serupa."
                      : "Tim kami akan membalas dan memandu proses pendaftaran Anda. Konsultasi gratis."}
                  </p>
                  <div className="mt-6 flex flex-wrap gap-3">
                    <ButtonLink href={apply} external variant="flame" icon={<WhatsappLogo size={17} weight="fill" />}>
                      {closed ? "Tanya info" : "Daftar via WhatsApp"}
                    </ButtonLink>
                  </div>
                </div>
              </div>
            </aside>
          </div>
        </Container>
      </article>

      <div className="fixed inset-x-3 bottom-3 z-30 lg:hidden">
        <a
          href={apply}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center justify-between rounded-full bg-brand-800/95 py-2 pl-5 pr-2 text-[15px] font-semibold text-white shadow-[0_20px_40px_-20px_rgba(12,26,43,0.6)] backdrop-blur-md"
        >
          {closed ? "Tanya info lowongan" : "Daftar via WhatsApp"}
          <span className="flex size-10 items-center justify-center rounded-full bg-flame-400 text-ink">
            <WhatsappLogo size={18} weight="fill" aria-hidden />
          </span>
        </a>
      </div>

      {others.length ? (
        <section className="border-t border-ink/[0.06] py-24">
          <Container>
            <div className="flex items-end justify-between gap-6">
              <h2 className="font-display text-[2rem] tracking-[-0.02em] text-ink md:text-[2.6rem]">Lowongan lainnya</h2>
              <ButtonLink href="/lowongan" variant="light">Semua lowongan</ButtonLink>
            </div>
            <div className="mt-10 grid gap-7 md:grid-cols-2 lg:grid-cols-3">
              {others.map((o) => (
                <JobCard key={o.id} job={o} />
              ))}
            </div>
          </Container>
        </section>
      ) : null}
    </>
  );
}
