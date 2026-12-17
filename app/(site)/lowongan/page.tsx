import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { JobCard } from "@/components/site/cards";
import { Flag } from "@/components/site/flag";
import { PageHero } from "@/components/site/page-hero";
import { CardGridSkeleton } from "@/components/site/skeletons";
import { Container, revealDelay } from "@/components/site/ui";
import { getAllJobs } from "@/lib/data/public";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Lowongan Kerja & Program Pelatihan",
  description:
    "Daftar lowongan kerja luar negeri dan program pelatihan resmi Yugma Foundation: Jepang, Turki, New Zealand, Albania, Arab Saudi, dan lainnya.",
  alternates: { canonical: "/lowongan" },
};

export default function JobsPage(props: PageProps<"/lowongan">) {
  return (
    <>
      <PageHero
        eyebrow="Lowongan & pelatihan"
        crumbs={[{ href: "/lowongan", label: "Lowongan" }]}
        title={
          <>
            Peluang kerja luar negeri yang <span className="italic text-brand-600">resmi &amp; transparan</span>
          </>
        }
        description="Semua lowongan diproses melalui kemitraan dengan P3MI resmi dan UPTD BLK Kota Bogor. Pilih yang sesuai, lalu daftar langsung lewat WhatsApp."
      />
      <section className="pb-28">
        <Container>
          <Suspense fallback={<CardGridSkeleton />}>
            <JobList searchParams={props.searchParams} />
          </Suspense>
        </Container>
      </section>
    </>
  );
}

async function JobList({ searchParams }: Pick<PageProps<"/lowongan">, "searchParams">) {
  const sp = await searchParams;
  const tipe = typeof sp.tipe === "string" ? sp.tipe : "";
  const negara = typeof sp.negara === "string" ? sp.negara.toUpperCase() : "";
  const all = await getAllJobs();

  const countries = [...new Map(all.map((j) => [j.countryCode, j.country])).entries()];
  const filtered = all.filter((j) => (!tipe || j.type === tipe) && (!negara || j.countryCode === negara));
  const open = filtered.filter((j) => j.status === "open");
  const closed = filtered.filter((j) => j.status === "closed");

  const href = (next: { tipe?: string; negara?: string }) => {
    const q = new URLSearchParams();
    const t = next.tipe ?? tipe;
    const n = next.negara ?? negara;
    if (t) q.set("tipe", t);
    if (n) q.set("negara", n.toLowerCase());
    const s = q.toString();
    return s ? `/lowongan?${s}` : "/lowongan";
  };

  const chip = (active: boolean) =>
    cn(
      "inline-flex items-center gap-2 rounded-full px-4 py-2 text-[13.5px] font-semibold transition-colors duration-300",
      active ? "bg-ink text-white" : "bg-white text-ink/75 ring-1 ring-ink/[0.07] hover:bg-paper-2",
    );

  return (
    <>
      <div className="flex flex-col gap-4 rounded-[2rem] bg-white/60 p-4 ring-1 ring-ink/[0.06] md:p-5">
        <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filter jenis">
          {[
            { v: "", l: "Semua" },
            { v: "kerja", l: "Lowongan kerja" },
            { v: "pelatihan", l: "Program pelatihan" },
          ].map((o) => (
            <Link key={o.v || "all"} href={href({ tipe: o.v })} className={chip(tipe === o.v)} aria-current={tipe === o.v ? "true" : undefined} scroll={false}>
              {o.l}
            </Link>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filter negara">
          <Link href={href({ negara: "" })} className={chip(!negara)} aria-current={!negara ? "true" : undefined} scroll={false}>
            Semua negara
          </Link>
          {countries.map(([code, name]) => (
            <Link key={code} href={href({ negara: code })} className={chip(negara === code)} aria-current={negara === code ? "true" : undefined} scroll={false}>
              <Flag code={code} className="size-5" />
              {name}
            </Link>
          ))}
        </div>
      </div>

      <p className="mt-10 text-sm text-muted" aria-live="polite">
        Menampilkan <span className="font-semibold text-ink">{open.length}</span> lowongan aktif
        {closed.length ? ` dan ${closed.length} yang sudah ditutup` : ""}.
      </p>

      {open.length ? (
        <div className="mt-6 grid gap-7 md:grid-cols-2 lg:grid-cols-3">
          {open.map((job, i) => (
            <div key={job.id} data-reveal style={revealDelay((i % 3) * 90)}>
              <JobCard job={job} />
            </div>
          ))}
        </div>
      ) : (
        <div className="mt-6 rounded-[2rem] bg-white p-12 text-center ring-1 ring-ink/[0.06]">
          <p className="font-display text-2xl text-ink">Belum ada lowongan untuk filter ini.</p>
          <p className="mt-2 text-muted">Coba pilih negara atau jenis program lain.</p>
        </div>
      )}

      {closed.length ? (
        <div className="mt-20">
          <h2 className="font-display text-2xl text-ink">Sudah ditutup</h2>
          <div className="mt-6 grid gap-7 opacity-80 md:grid-cols-2 lg:grid-cols-3">
            {closed.map((job) => (
              <JobCard key={job.id} job={job} />
            ))}
          </div>
        </div>
      ) : null}
    </>
  );
}
