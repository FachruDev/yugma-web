"use server";

import { z } from "zod";
import { db } from "@/lib/db";
import { messages } from "@/lib/db/schema";

export type ContactState = { ok: boolean; message: string; errors?: Record<string, string> } | null;

const schema = z.object({
  name: z.string().trim().min(2, "Nama minimal 2 karakter.").max(120),
  email: z.union([z.literal(""), z.email("Format email tidak valid.")]),
  phone: z.string().trim().max(30),
  topic: z.enum(["umum", "lowongan", "pelatihan", "kemitraan"]),
  body: z.string().trim().min(10, "Pesan minimal 10 karakter.").max(4000),
});

export async function submitContact(_prev: ContactState, formData: FormData): Promise<ContactState> {
  // Honeypot: bots tend to fill every field.
  if (String(formData.get("website") ?? "")) return { ok: true, message: "Terima kasih, pesan Anda sudah kami terima." };

  const parsed = schema.safeParse({
    name: formData.get("name"),
    email: String(formData.get("email") ?? "").trim(),
    phone: formData.get("phone") ?? "",
    topic: formData.get("topic") ?? "umum",
    body: formData.get("body"),
  });
  if (!parsed.success) {
    const errors: Record<string, string> = {};
    for (const issue of parsed.error.issues) errors[String(issue.path[0])] ??= issue.message;
    return { ok: false, message: "Periksa kembali isian Anda.", errors };
  }
  if (!parsed.data.email && !parsed.data.phone) {
    return { ok: false, message: "Isi email atau nomor WhatsApp agar kami bisa membalas.", errors: { phone: "Email atau nomor WhatsApp wajib diisi." } };
  }
  await db.insert(messages).values(parsed.data);
  return { ok: true, message: "Terima kasih! Pesan Anda sudah kami terima. Tim kami akan segera menghubungi Anda." };
}
