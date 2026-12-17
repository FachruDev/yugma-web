import { eq } from "drizzle-orm";
import { notFound } from "next/navigation";
import { PostForm } from "@/components/admin/post-form";
import { PageHeader, SecondaryLink } from "@/components/admin/ui";
import { db } from "@/lib/db";
import { posts } from "@/lib/db/schema";

export const metadata = { title: "Ubah berita" };

export default async function EditPostPage({ params, searchParams }: PageProps<"/admin/berita/[id]">) {
  const [{ id }, sp] = await Promise.all([params, searchParams]);
  const [post] = await db.select().from(posts).where(eq(posts.id, Number(id))).limit(1);
  if (!post) notFound();
  return (
    <>
      {sp.tersimpan ? (
        <p role="status" className="mb-6 rounded-xl bg-leaf-50 px-4 py-3 text-[14px] font-medium text-leaf-700 ring-1 ring-leaf-600/15">
          Perubahan tersimpan{post.status === "published" ? " dan sudah tampil di situs." : " sebagai draf."}
        </p>
      ) : null}
      <PageHeader
        title="Ubah berita"
        back={{ href: "/admin/berita", label: "Semua berita" }}
        action={post.status === "published" ? <SecondaryLink href={`/berita/${post.slug}`} external>Lihat di situs ↗</SecondaryLink> : null}
      />
      <PostForm key={post.updatedAt.toISOString()} post={post} />
    </>
  );
}
