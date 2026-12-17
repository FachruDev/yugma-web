"use server";

import { eq } from "drizzle-orm";
import { updateTag } from "next/cache";
import { requireUser } from "@/lib/auth/session";
import { db } from "@/lib/db";
import { GALLERY_CATEGORIES, galleryItems } from "@/lib/db/schema";
import { TAGS } from "@/lib/data/public";
import { num, optionalUrl, str, type ActionState } from "@/lib/data/admin";

export async function saveGalleryItem(_prev: ActionState, formData: FormData): Promise<ActionState> {
  await requireUser();
  const id = num(formData, "id") || undefined;
  const imageUrl = optionalUrl(formData, "imageUrl");
  const title = str(formData, "title");
  if (!imageUrl) return { error: "Unggah atau pilih foto terlebih dahulu." };
  if (!title) return { error: "Judul foto wajib diisi." };
  const category = str(formData, "category") as (typeof GALLERY_CATEGORIES)[number];
  const takenAt = str(formData, "takenAt");
  const values = {
    title,
    imageUrl,
    caption: str(formData, "caption"),
    category: GALLERY_CATEGORIES.includes(category) ? category : "kegiatan",
    width: num(formData, "width") || null,
    height: num(formData, "height") || null,
    takenAt: /^\d{4}-\d{2}-\d{2}$/.test(takenAt) ? takenAt : null,
    sortOrder: num(formData, "sortOrder"),
  };
  if (id) await db.update(galleryItems).set(values).where(eq(galleryItems.id, id));
  else await db.insert(galleryItems).values(values);
  updateTag(TAGS.gallery);
  return { ok: true, message: id ? "Foto diperbarui." : "Foto ditambahkan ke galeri." };
}

export async function deleteGalleryItem(formData: FormData) {
  await requireUser();
  const id = num(formData, "id");
  if (id) await db.delete(galleryItems).where(eq(galleryItems.id, id));
  updateTag(TAGS.gallery);
}
