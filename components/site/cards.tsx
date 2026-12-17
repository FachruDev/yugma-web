import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "@phosphor-icons/react/dist/ssr/ArrowUpRight";
import { CalendarBlank } from "@phosphor-icons/react/dist/ssr/CalendarBlank";
import { Coins } from "@phosphor-icons/react/dist/ssr/Coins";
import { Flag } from "@/components/site/flag";
import { NewBadge } from "@/components/site/ui";
import type { JobCard as JobCardData, PostCard as PostCardData } from "@/lib/data/public";
import { JOB_TYPE_LABEL, POST_CATEGORY_LABEL } from "@/lib/site";
import { cn, formatDate, isoDate } from "@/lib/utils";

export function PostCard({ post, priority, className }: { post: PostCardData; priority?: boolean; className?: string }) {
  return (
    <article className={cn("group relative flex flex-col", className)}>
      <div className="relative aspect-[16/11] overflow-hidden rounded-[1.75rem] bg-paper-2 ring-1 ring-ink/[0.06]">
        {post.coverUrl ? (
          <Image
            src={post.coverUrl}
            alt=""
            fill
            priority={priority}
            sizes="(min-width: 1024px) 400px, (min-width: 768px) 50vw, 100vw"
            className="object-cover transition-transform duration-[1.2s] ease-spring group-hover:scale-[1.04]"
          />
        ) : null}
        <div className="absolute left-4 top-4 flex items-center gap-2">
          <span className="rounded-full bg-white/90 px-3 py-1 text-[11px] font-semibold text-brand-700 backdrop-blur-sm">
            {POST_CATEGORY_LABEL[post.category]}
          </span>
          {post.isNew ? <NewBadge /> : null}
        </div>
      </div>
      <div className="flex flex-1 flex-col px-1 pt-5">
        <time dateTime={isoDate(post.publishedAt)} className="text-[13px] font-medium text-muted">
          {formatDate(post.publishedAt)}
        </time>
        <h3 className="mt-2 text-[1.2rem] font-bold leading-snug tracking-tight text-ink">
          <Link href={`/berita/${post.slug}`} className="after:absolute after:inset-0">
            <span className="bg-[linear-gradient(currentColor,currentColor)] bg-[length:0%_1px] bg-left-bottom bg-no-repeat transition-[background-size] duration-700 ease-spring group-hover:bg-[length:100%_1px]">
              {post.title}
            </span>
          </Link>
        </h3>
        {post.excerpt ? <p className="mt-2 line-clamp-2 text-[15px] leading-relaxed text-muted">{post.excerpt}</p> : null}
      </div>
    </article>
  );
}

export function JobCard({ job, className }: { job: JobCardData; className?: string }) {
  const closed = job.status === "closed";
  return (
    <article
      className={cn(
        "group relative flex h-full flex-col rounded-[2rem] bg-ink/[0.035] p-1.5 ring-1 ring-ink/[0.06] transition-transform duration-700 ease-spring hover:-translate-y-1",
        className,
      )}
    >
      <div className="relative aspect-[5/4] overflow-hidden rounded-[calc(2rem-0.375rem)] bg-brand-50">
        {job.posterUrl ? (
          <Image
            src={job.posterUrl}
            alt=""
            fill
            sizes="(min-width: 1024px) 380px, (min-width: 640px) 50vw, 90vw"
            className={cn(
              "object-cover object-top transition-transform duration-[1.2s] ease-spring group-hover:scale-[1.04]",
              closed && "grayscale",
            )}
          />
        ) : null}
        <div aria-hidden className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-ink/60 to-transparent" />
        <div className="absolute left-3 top-3 flex flex-wrap items-center gap-2">
          {closed ? (
            <span className="rounded-full bg-ink/80 px-3 py-1 text-[11px] font-semibold text-white">Ditutup</span>
          ) : job.isNew ? (
            <NewBadge />
          ) : null}
          <span className="rounded-full bg-white/90 px-3 py-1 text-[11px] font-semibold text-brand-700 backdrop-blur-sm">
            {JOB_TYPE_LABEL[job.type]}
          </span>
        </div>
        <div className="absolute bottom-3 left-3 flex items-center gap-2 rounded-full bg-white/95 py-1 pl-1 pr-3 text-[12.5px] font-semibold text-ink">
          <Flag code={job.countryCode} className="size-6 rounded-full ring-1 ring-ink/10" />
          {job.country}
        </div>
      </div>
      <div className="flex flex-1 flex-col rounded-b-[calc(2rem-0.375rem)] px-4 pb-4 pt-5">
        {job.sector ? <p className="text-[12px] font-semibold uppercase tracking-[0.14em] text-leaf-600">{job.sector}</p> : null}
        <h3 className="mt-1.5 text-lg font-bold leading-snug tracking-tight text-ink">
          <Link href={`/lowongan/${job.slug}`} className="after:absolute after:inset-0 after:rounded-[2rem]">
            {job.title}
          </Link>
        </h3>
        {job.positions.length ? (
          <ul className="mt-3 flex flex-wrap gap-1.5">
            {job.positions.slice(0, 3).map((p) => (
              <li key={p} className="rounded-full bg-white px-2.5 py-1 text-[12px] text-ink/75 ring-1 ring-ink/[0.07]">
                {p}
              </li>
            ))}
            {job.positions.length > 3 ? (
              <li className="rounded-full px-2 py-1 text-[12px] text-muted">+{job.positions.length - 3} lainnya</li>
            ) : null}
          </ul>
        ) : null}
        <div className="mt-auto flex items-end justify-between gap-3 pt-5">
          <div className="space-y-1 text-[13px] text-muted">
            {job.salary ? (
              <p className="flex items-center gap-1.5 font-semibold text-ink">
                <Coins size={16} weight="light" aria-hidden className="text-flame-500" />
                {job.salary}
              </p>
            ) : null}
            {job.deadline ? (
              <p className="flex items-center gap-1.5">
                <CalendarBlank size={16} weight="light" aria-hidden />
                Tutup {formatDate(job.deadline, "short")}
              </p>
            ) : null}
          </div>
          <span
            aria-hidden
            className="flex size-10 shrink-0 items-center justify-center rounded-full bg-brand-700 text-white transition-transform duration-500 ease-spring group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
          >
            <ArrowUpRight size={16} weight="bold" />
          </span>
        </div>
      </div>
    </article>
  );
}
