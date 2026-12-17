"use server";

import { eq } from "drizzle-orm";
import { refresh } from "next/cache";
import { requireUser } from "@/lib/auth/session";
import { db } from "@/lib/db";
import { messages } from "@/lib/db/schema";
import { num } from "@/lib/data/admin";

export async function toggleRead(formData: FormData) {
  await requireUser();
  const id = num(formData, "id");
  const read = formData.get("read") === "1";
  if (id) await db.update(messages).set({ isRead: read }).where(eq(messages.id, id));
  refresh();
}

export async function markAllRead() {
  await requireUser();
  await db.update(messages).set({ isRead: true }).where(eq(messages.isRead, false));
  refresh();
}

export async function deleteMessage(formData: FormData) {
  await requireUser();
  const id = num(formData, "id");
  if (id) await db.delete(messages).where(eq(messages.id, id));
  refresh();
}
