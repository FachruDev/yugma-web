"use server";

import { and, count, eq, gt, sql } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/lib/db";
import { messages } from "@/lib/db/schema";
import { getClientInfo, isBotSubmission, logSecurityEvent } from "@/lib/security";

export type ContactState = { ok: boolean; message: string; errors?: Record<string, string> } | null;

const schema = z.object({
  name: z.string().trim().min(2, "Nama minimal 2 karakter.").max(120),
  email: z.union([z.literal(""), z.email("Format email tidak valid.")]),
  phone: z.string().trim().max(30),
  topic: z.enum(["umum", "lowongan", "pelatihan", "kemitraan"]),
  body: z.string().trim().min(10, "Pesan minimal 10 karakter.").max(4000),
});

export async function submitContact(_prev: ContactState, formData: FormData): Promise<ContactState> {
  // Bot trap: pretend success so bots learn nothing, but log it for the security report.
  const bot = isBotSubmission(formData);
  if (bot) {
    await logSecurityEvent("honeypot", { path: "/kontak", detail: bot });
    return { ok: true, message: "Terima kasih, pesan Anda sudah kami terima." };
  }
  const { ip } = await getClientInfo();
  if (ip && (await recentMessagesFrom(ip)) >= 5) {
    await logSecurityEvent("rate_limited", { path: "/kontak", detail: "lebih dari 5 pesan dalam 10 menit" });
    return { ok: false, message: "Terlalu banyak pesan dalam waktu singkat. Silakan coba lagi beberapa menit lagi." };
  }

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
  await db.insert(messages).values({ ...parsed.data, ip });
  return { ok: true, message: "Terima kasih! Pesan Anda sudah kami terima. Tim kami akan segera menghubungi Anda." };
}

async function recentMessagesFrom(ip: string) {
  const [{ n }] = await db
    .select({ n: count() })
    .from(messages)
    .where(and(eq(messages.ip, ip), gt(messages.createdAt, sql`now() - interval '10 minutes'`)));
  return n;
}
