import { getCurrentUser } from "@/lib/auth/session";
import { logSecurityEvent } from "@/lib/security";
import { storeImage } from "@/lib/images";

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
    return Response.json(await storeImage(new Uint8Array(await file.arrayBuffer()), file.name, user.id));
  } catch (error) {
    console.error("upload failed", error);
    return Response.json({ error: "Gagal mengunggah gambar. Coba lagi." }, { status: 500 });
  }
}
