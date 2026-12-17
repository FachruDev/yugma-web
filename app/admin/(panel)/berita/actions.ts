"use server";

import { eq, ne } from "drizzle-orm";
import { updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth/session";
import { db } from "@/lib/db";
import { POST_CATEGORIES, posts } from "@/lib/db/schema";
import { TAGS } from "@/lib/data/public";
import { bool, num, optionalUrl, str, uniqueSlug, type ActionState } from "@/lib/data/admin";
import { sanitizeRichText } from "@/lib/sanitize";
import { fromDateTimeInput } from "@/lib/utils";

export async function savePost(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const user = await requireUser();
  const id = num(formData, "id") || undefined;
  const title = str(formData, "title");
  if (title.length < 5) return { error: "Judul minimal 5 karakter." };
  const category = str(formData, "category") as (typeof POST_CATEGORIES)[number];
  if (!POST_CATEGORIES.includes(category)) return { error: "Kategori tidak valid." };
  const status = str(formData, "status") === "published" ? "published" : "draft";
  const content = sanitizeRichText(str(formData, "content"));
  if (status === "published" && !content) return { error: "Konten tidak boleh kosong saat diterbitkan." };

  const slug = await uniqueSlug(posts, str(formData, "slug") || title, id);
  const featured = bool(formData, "featured");
  const values = {
    title,
    slug,
    category,
    status,
    featured,
    excerpt: str(formData, "excerpt").slice(0, 400),
    content,
    coverUrl: optionalUrl(formData, "coverUrl"),
    publishedAt: fromDateTimeInput(str(formData, "publishedAt")) ?? (status === "published" ? new Date() : null),
  } as const;

  let savedId = id;
  if (id) {
    await db.update(posts).set(values).where(eq(posts.id, id));
  } else {
    const [row] = await db.insert(posts).values({ ...values, authorId: user.id }).returning({ id: posts.id });
    savedId = row.id;
  }
  // Only one post can be pinned on the homepage.
  if (featured && savedId) await db.update(posts).set({ featured: false }).where(ne(posts.id, savedId));

  updateTag(TAGS.posts);
  redirect(`/admin/berita/${savedId}?tersimpan=1`);
}

export async function deletePost(formData: FormData) {
  await requireUser();
  const id = num(formData, "id");
  if (id) await db.delete(posts).where(eq(posts.id, id));
  updateTag(TAGS.posts);
  redirect("/admin/berita");
}
