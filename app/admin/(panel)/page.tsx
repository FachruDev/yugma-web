import Link from "next/link";
import { count, desc, eq } from "drizzle-orm";
import { Card, PageHeader, PrimaryLink, SecondaryLink, StatusBadge } from "@/components/admin/ui";
import { requireUser } from "@/lib/auth/session";
import { db } from "@/lib/db";
import { galleryItems, jobs, messages, posts } from "@/lib/db/schema";
import { formatDateTime } from "@/lib/utils";

export default async function Dashboard({ searchParams }: PageProps<"/admin">) {
  const user = await requireUser();
  const sp = await searchParams;
  const [[postCount], [jobCount], [unread], [photos], latestMessages, latestPosts] = await Promise.all([
    db.select({ n: count() }).from(posts).where(eq(posts.status, "published")),
    db.select({ n: count() }).from(jobs).where(eq(jobs.status, "open")),
    db.select({ n: count() }).from(messages).where(eq(messages.isRead, false)),
    db.select({ n: count() }).from(galleryItems),
    db.select().from(messages).orderBy(desc(messages.createdAt)).limit(5),
    db.select({ id: posts.id, title: posts.title, status: posts.status, updatedAt: posts.updatedAt }).from(posts).orderBy(desc(posts.updatedAt)).limit(5),
  ]);

  const stats = [
    { label: "Berita terbit", value: postCount.n, href: "/admin/berita" },
    { label: "Lowongan dibuka", value: jobCount.n, href: "/admin/lowongan" },
    { label: "Pesan belum dibaca", value: unread.n, href: "/admin/pesan" },
    { label: "Foto galeri", value: photos.n, href: "/admin/galeri" },
  ];

  return (
    <>
      {sp.error === "forbidden" ? (
        <p role="alert" className="mb-6 rounded-xl bg-flame-50 px-4 py-3 text-[14px] font-medium text-flame-600 ring-1 ring-flame-400/25">
          Halaman tersebut hanya untuk peran admin.
        </p>
      ) : null}
      <PageHeader
        title={`Halo, ${user.name.split(" ")[0]}`}
        description="Ringkasan konten situs Yugma Foundation."
        action={
          <>
            <SecondaryLink href="/admin/lowongan/baru">+ Lowongan</SecondaryLink>
            <PrimaryLink href="/admin/berita/baru">+ Tulis berita</PrimaryLink>
          </>
        }
      />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((s) => (
          <Link key={s.label} href={s.href} className="rounded-2xl bg-white p-5 ring-1 ring-ink/[0.07] transition-shadow hover:shadow-[0_20px_40px_-28px_rgba(12,26,43,0.35)]">
            <p className="text-[13px] font-medium text-muted">{s.label}</p>
            <p className="mt-2 font-display text-[2.4rem] leading-none text-ink tabular-nums">{s.value}</p>
          </Link>
        ))}
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <Card title="Pesan terbaru">
          {latestMessages.length ? (
            <ul className="divide-y divide-ink/[0.06]">
              {latestMessages.map((m) => (
                <li key={m.id} className="py-3">
                  <Link href="/admin/pesan" className="block">
                    <p className="flex items-center gap-2 text-[14px] font-semibold text-ink">
                      {m.name}
                      {!m.isRead ? <StatusBadge tone="amber">Baru</StatusBadge> : null}
                    </p>
                    <p className="mt-0.5 line-clamp-1 text-[13.5px] text-muted">{m.body}</p>
                    <p className="mt-1 text-[12px] text-ink/40">{formatDateTime(m.createdAt)}</p>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-muted">Belum ada pesan dari formulir kontak.</p>
          )}
        </Card>
        <Card title="Berita terakhir diubah">
          <ul className="divide-y divide-ink/[0.06]">
            {latestPosts.map((p) => (
              <li key={p.id} className="flex items-center justify-between gap-3 py-3">
                <Link href={`/admin/berita/${p.id}`} className="line-clamp-1 text-[14px] font-semibold text-ink hover:text-brand-700">
                  {p.title}
                </Link>
                <StatusBadge tone={p.status === "published" ? "green" : "gray"}>{p.status === "published" ? "Terbit" : "Draf"}</StatusBadge>
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </>
  );
}
