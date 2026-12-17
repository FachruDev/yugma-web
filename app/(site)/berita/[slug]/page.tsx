import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ArrowLeft } from "@phosphor-icons/react/dist/ssr/ArrowLeft";
import { FacebookLogo } from "@phosphor-icons/react/dist/ssr/FacebookLogo";
import { WhatsappLogo } from "@phosphor-icons/react/dist/ssr/WhatsappLogo";
import { XLogo } from "@phosphor-icons/react/dist/ssr/XLogo";
import { PostCard } from "@/components/site/cards";
import { ArticleSkeleton } from "@/components/site/skeletons";
import { Container, Eyebrow } from "@/components/site/ui";
import { getPostBySlug, getRelatedPosts, getSitemapEntries } from "@/lib/data/public";
import { POST_CATEGORY_LABEL, SITE } from "@/lib/site";
import { formatDate, isoDate, readingMinutes } from "@/lib/utils";

export async function generateStaticParams() {
  const { posts } = await getSitemapEntries();
  return posts.length ? posts.map((p) => ({ slug: p.slug })) : [{ slug: "contoh" }];
}

export async function generateMetadata({ params }: PageProps<"/berita/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPostBySlug(slug);
  if (!post) return { title: "Artikel tidak ditemukan" };
  return {
    title: post.title,
    description: post.excerpt,
    alternates: { canonical: `/berita/${post.slug}` },
    openGraph: {
      type: "article",
      title: post.title,
      description: post.excerpt,
      publishedTime: post.publishedAt?.toISOString(),
      images: post.coverUrl ? [post.coverUrl] : undefined,
    },
  };
}

export default function ArticlePage(props: PageProps<"/berita/[slug]">) {
  return (
    <Suspense fallback={<ArticleSkeleton />}>
      <Article params={props.params} />
    </Suspense>
  );
}

async function Article({ params }: Pick<PageProps<"/berita/[slug]">, "params">) {
  const { slug } = await params;
  const post = await getPostBySlug(slug);
  if (!post) notFound();
  const related = await getRelatedPosts(post.slug, post.category);
  const url = `${SITE.url}/berita/${post.slug}`;
  const share = [
    { label: "Bagikan ke WhatsApp", href: `https://wa.me/?text=${encodeURIComponent(`${post.title} ${url}`)}`, Icon: WhatsappLogo },
    { label: "Bagikan ke Facebook", href: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`, Icon: FacebookLogo },
    { label: "Bagikan ke X", href: `https://x.com/intent/post?text=${encodeURIComponent(post.title)}&url=${encodeURIComponent(url)}`, Icon: XLogo },
  ];
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "NewsArticle",
    headline: post.title,
    image: post.coverUrl ? [post.coverUrl] : undefined,
    datePublished: post.publishedAt?.toISOString(),
    dateModified: post.updatedAt.toISOString(),
    publisher: { "@type": "Organization", name: SITE.name },
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <article className="relative -mt-20 pb-24 pt-36 md:pt-44">
        <Container className="max-w-4xl">
          <Link href="/berita" className="inline-flex items-center gap-2 text-sm font-semibold text-muted hover:text-ink">
            <ArrowLeft size={15} weight="bold" aria-hidden />
            Semua berita
          </Link>
          <div className="mt-10">
            <Eyebrow>{POST_CATEGORY_LABEL[post.category]}</Eyebrow>
          </div>
          <h1 className="mt-6 font-display text-[2.4rem] leading-[1.06] tracking-[-0.02em] text-ink md:text-[3.6rem]">{post.title}</h1>
          <p className="mt-6 flex flex-wrap items-center gap-x-3 gap-y-1 text-[14px] text-muted">
            <time dateTime={isoDate(post.publishedAt)}>{formatDate(post.publishedAt)}</time>
            <span aria-hidden>·</span>
            <span>{readingMinutes(post.content)} menit baca</span>
          </p>
        </Container>

        {post.coverUrl ? (
          <Container className="mt-12 max-w-6xl">
            <div className="rounded-[2.5rem] bg-ink/[0.035] p-2 ring-1 ring-ink/[0.06]">
              <div className="relative aspect-[16/9] overflow-hidden rounded-[calc(2.5rem-0.5rem)] bg-paper-2">
                <Image src={post.coverUrl} alt="" fill priority sizes="(min-width: 1152px) 72rem, 100vw" className="object-cover" />
              </div>
            </div>
          </Container>
        ) : null}

        <Container className="mt-14 grid max-w-6xl gap-10 lg:grid-cols-[1fr_minmax(0,44rem)_1fr]">
          <div className="hidden lg:block" />
          <div>
            {post.excerpt ? <p className="font-display text-[1.4rem] leading-[1.5] text-ink">{post.excerpt}</p> : null}
            <div className="prose-yugma mt-8" dangerouslySetInnerHTML={{ __html: post.content }} />
            <div className="mt-14 flex flex-wrap items-center gap-3 border-t border-ink/[0.07] pt-8">
              <p className="mr-2 text-sm font-semibold text-ink">Bagikan</p>
              {share.map(({ label, href, Icon }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={label}
                  className="flex size-11 items-center justify-center rounded-full bg-white ring-1 ring-ink/[0.07] transition-colors hover:bg-paper-2"
                >
                  <Icon size={19} weight="light" aria-hidden />
                </a>
              ))}
            </div>
          </div>
        </Container>
      </article>

      {related.length ? (
        <section className="border-t border-ink/[0.06] py-24">
          <Container>
            <h2 className="font-display text-[2rem] tracking-[-0.02em] text-ink md:text-[2.6rem]">Baca juga</h2>
            <div className="mt-10 grid gap-x-8 gap-y-12 md:grid-cols-2 lg:grid-cols-3">
              {related.map((p) => (
                <PostCard key={p.id} post={p} />
              ))}
            </div>
          </Container>
        </section>
      ) : null}
    </>
  );
}
