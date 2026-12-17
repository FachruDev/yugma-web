import "server-only";
import { randomUUID } from "node:crypto";
import sharp from "sharp";
import { db } from "@/lib/db";
import { media } from "@/lib/db/schema";
import { putPublicObject } from "@/lib/storage";

/** Normalizes an image (EXIF rotation, max 2000px, WebP) and stores it in the public bucket + media library. */
export async function storeImage(input: Uint8Array, filename: string, uploadedBy: number | null) {
  const { data, info } = await sharp(input)
    .rotate()
    .resize({ width: 2000, height: 2000, fit: "inside", withoutEnlargement: true })
    .webp({ quality: 82 })
    .toBuffer({ resolveWithObject: true });
  const now = new Date();
  const key = `uploads/${now.getUTCFullYear()}/${String(now.getUTCMonth() + 1).padStart(2, "0")}/${randomUUID()}.webp`;
  const url = await putPublicObject(key, data, "image/webp");
  const name = (filename.replace(/\.[^.]+$/, "") || "gambar").slice(0, 100) + ".webp";
  await db.insert(media).values({ key, url, filename: name, contentType: "image/webp", size: data.length, uploadedBy });
  return { url, width: info.width, height: info.height };
}
