import { randomUUID } from "node:crypto";
import sharp from "sharp";
import { db } from "@/lib/db";
import { media } from "@/lib/db/schema";
import { getCurrentUser } from "@/lib/auth/session";
import { logSecurityEvent } from "@/lib/security";
import { putPublicObject } from "@/lib/storage";

const ALLOWED = new Set(["image/jpeg", "image/png", "image/webp", "image/avif", "image/gif"]);
const MAX_BYTES = 4.5 * 1024 * 1024;

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) {
    await logSecurityEvent("upload_rejected", { path: "/api/admin/upload", detail: "tanpa sesi login" });
    return Response.json({ error: "Sesi berakhir, silakan masuk lagi." }, { status: 401 });
  }

  const form = await request.formData().catch(() => null);
  const file = form?.get("file");
  if (!(file instanceof File)) return Response.json({ error: "Berkas tidak ditemukan." }, { status: 400 });
  if (!ALLOWED.has(file.type)) {
    await logSecurityEvent("upload_rejected", { email: user.email, userId: user.id, path: "/api/admin/upload", detail: `tipe ${file.type || "tidak dikenal"}` });
    return Response.json({ error: "Format harus JPG, PNG, WebP, AVIF, atau GIF." }, { status: 415 });
  }
  if (file.size > MAX_BYTES) return Response.json({ error: "Ukuran gambar maksimal 4,5 MB." }, { status: 413 });

  try {
    // Normalize: respect EXIF rotation, cap the size, and store as WebP.
    const { data, info } = await sharp(Buffer.from(await file.arrayBuffer()))
      .rotate()
      .resize({ width: 2000, height: 2000, fit: "inside", withoutEnlargement: true })
      .webp({ quality: 82 })
      .toBuffer({ resolveWithObject: true });

    const now = new Date();
    const key = `uploads/${now.getUTCFullYear()}/${String(now.getUTCMonth() + 1).padStart(2, "0")}/${randomUUID()}.webp`;
    const url = await putPublicObject(key, data, "image/webp");
    const filename = file.name.replace(/\.[^.]+$/, "") + ".webp";
    await db.insert(media).values({ key, url, filename, contentType: "image/webp", size: data.length, uploadedBy: user.id });
    return Response.json({ url, width: info.width, height: info.height });
  } catch (error) {
    console.error("upload failed", error);
    return Response.json({ error: "Gagal mengunggah gambar. Coba lagi." }, { status: 500 });
  }
}
