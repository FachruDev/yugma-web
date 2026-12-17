import Link from "next/link";
import { desc } from "drizzle-orm";
import { ConfirmButton } from "@/components/admin/action-form";
import { EmptyState, PageHeader, PrimaryLink, StatusBadge, Table } from "@/components/admin/ui";
import { db } from "@/lib/db";
import { posts } from "@/lib/db/schema";
import { POST_CATEGORY_LABEL } from "@/lib/site";
import { formatDate } from "@/lib/utils";
import { deletePost } from "./actions";

export const metadata = { title: "Berita" };

export default async function AdminPostsPage() {
  const rows = await db
    .select({ id: posts.id, title: posts.title, slug: posts.slug, category: posts.category, status: posts.status, featured: posts.featured, publishedAt: posts.publishedAt })
    .from(posts)
    .orderBy(desc(posts.publishedAt), desc(posts.id));

  return (
    <>
      <PageHeader title="Berita & pengumuman" description={`${rows.length} artikel`} action={<PrimaryLink href="/admin/berita/baru">+ Tulis berita</PrimaryLink>} />
      {rows.length ? (
        <Table head={["Judul", "Kategori", "Status", "Tanggal", ""]}>
          {rows.map((p) => (
            <tr key={p.id} className="align-middle">
              <td className="px-5 py-3.5">
                <Link href={`/admin/berita/${p.id}`} className="font-semibold text-ink hover:text-brand-700">
                  {p.title}
                </Link>
                {p.featured ? <span className="ml-2 text-[12px] font-semibold text-flame-600">★ Disematkan</span> : null}
              </td>
              <td className="px-5 py-3.5 text-muted">{POST_CATEGORY_LABEL[p.category]}</td>
              <td className="px-5 py-3.5">
                <StatusBadge tone={p.status === "published" ? "green" : "gray"}>{p.status === "published" ? "Terbit" : "Draf"}</StatusBadge>
              </td>
              <td className="whitespace-nowrap px-5 py-3.5 text-muted">{formatDate(p.publishedAt, "short") || "—"}</td>
              <td className="px-5 py-3.5">
                <div className="flex justify-end gap-1">
                  {p.status === "published" ? (
                    <a href={`/berita/${p.slug}`} target="_blank" rel="noopener noreferrer" className="rounded-full px-3 py-1.5 text-[13px] font-semibold text-ink/70 hover:bg-paper">
                      Lihat
                    </a>
                  ) : null}
                  <ConfirmButton action={deletePost} hidden={{ id: p.id }} confirmText={`Hapus "${p.title}"? Tindakan ini tidak bisa dibatalkan.`}>
                    Hapus
                  </ConfirmButton>
                </div>
              </td>
            </tr>
          ))}
        </Table>
      ) : (
        <EmptyState title="Belum ada berita" />
      )}
    </>
  );
}
