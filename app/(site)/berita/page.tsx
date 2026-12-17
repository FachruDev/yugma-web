import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ArrowLeft } from "@phosphor-icons/react/dist/ssr/ArrowLeft";
import { ArrowRight } from "@phosphor-icons/react/dist/ssr/ArrowRight";
import { PostCard } from "@/components/site/cards";
import { PageHero } from "@/components/site/page-hero";
import { CardGridSkeleton } from "@/components/site/skeletons";
import { Container, revealDelay } from "@/components/site/ui";
import { getPostsPage } from "@/lib/data/public";
import { POST_CATEGORY_LABEL } from "@/lib/site";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Berita & Kegiatan",
  description: "Berita, pengumuman, dan cerita kegiatan terbaru dari Yugma Foundation.",
  alternates: { canonical: "/berita" },
};

export default function NewsPage(props: PageProps<"/berita">) {
  return (
    <>
      <PageHero
        eyebrow="Berita & kegiatan"
        crumbs={[{ href: "/berita", label: "Berita" }]}
        title={
          <>
            Kabar terbaru dari <span className="italic text-leaf-600">Yugma Foundation</span>
          </>
        }
        description="Pengumuman program, liputan kegiatan pelatihan, dan perkembangan kemitraan kami."
      />
      <section className="pb-28">
        <Container>
          <Suspense fallback={<CardGridSkeleton />}>
            <NewsList searchParams={props.searchParams} />
          </Suspense>
        </Container>
      </section>
    </>
  );
}

async function NewsList({ searchParams }: Pick<PageProps<"/berita">, "searchParams">) {
  const sp = await searchParams;
  const kategori = typeof sp.kategori === "string" && sp.kategori in POST_CATEGORY_LABEL ? sp.kategori : null;
  const page = Math.max(1, Number(sp.halaman) || 1);
  const { items, pages, total } = await getPostsPage(kategori, page);

  const href = (k: string | null, p = 1) => {
    const q = new URLSearchParams();
    if (k) q.set("kategori", k);
    if (p > 1) q.set("halaman", String(p));
    const s = q.toString();
    return s ? `/berita?${s}` : "/berita";
  };

  const chip = (active: boolean) =>
    cn(
      "rounded-full px-4 py-2 text-[13.5px] font-semibold transition-colors duration-300",
      active ? "bg-ink text-white" : "bg-white text-ink/75 ring-1 ring-ink/[0.07] hover:bg-paper-2",
    );

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Filter kategori">
          <Link href={href(null)} className={chip(!kategori)} aria-current={!kategori ? "true" : undefined} scroll={false}>
            Semua
          </Link>
          {Object.entries(POST_CATEGORY_LABEL).map(([k, l]) => (
            <Link key={k} href={href(k)} className={chip(kategori === k)} aria-current={kategori === k ? "true" : undefined} scroll={false}>
              {l}
            </Link>
          ))}
        </div>
        <p className="text-sm text-muted">{total} artikel</p>
      </div>

      {items.length ? (
        <div className="mt-12 grid gap-x-8 gap-y-14 md:grid-cols-2 lg:grid-cols-3">
          {items.map((post, i) => (
            <div key={post.id} data-reveal style={revealDelay((i % 3) * 90)}>
              <PostCard post={post} priority={i < 3} />
            </div>
          ))}
        </div>
      ) : (
        <p className="mt-12 rounded-[2rem] bg-white p-12 text-center text-muted ring-1 ring-ink/[0.06]">Belum ada artikel.</p>
      )}

      {pages > 1 ? (
        <nav aria-label="Halaman" className="mt-16 flex items-center justify-center gap-2">
          {page > 1 ? (
            <Link href={href(kategori, page - 1)} className="flex size-11 items-center justify-center rounded-full bg-white ring-1 ring-ink/[0.07]" aria-label="Halaman sebelumnya">
              <ArrowLeft size={16} aria-hidden />
            </Link>
          ) : null}
          {Array.from({ length: pages }, (_, i) => i + 1).map((n) => (
            <Link
              key={n}
              href={href(kategori, n)}
              aria-current={n === page ? "page" : undefined}
              className={cn("flex size-11 items-center justify-center rounded-full text-sm font-semibold tabular-nums", n === page ? "bg-ink text-white" : "bg-white ring-1 ring-ink/[0.07]")}
            >
              {n}
            </Link>
          ))}
          {page < pages ? (
            <Link href={href(kategori, page + 1)} className="flex size-11 items-center justify-center rounded-full bg-white ring-1 ring-ink/[0.07]" aria-label="Halaman berikutnya">
              <ArrowRight size={16} aria-hidden />
            </Link>
          ) : null}
        </nav>
      ) : null}
    </>
  );
}
