"use server";

import { and, eq, ne } from "drizzle-orm";
import { refresh } from "next/cache";
import { hashPassword, verifyPassword } from "@/lib/auth/password";
import { createSession, requireAdmin, requireUser } from "@/lib/auth/session";
import { db } from "@/lib/db";
import { sessions, users } from "@/lib/db/schema";
import { num, str, type ActionState } from "@/lib/data/admin";
import { logSecurityEvent } from "@/lib/security";

const MIN_PASSWORD = 10;

export async function createUser(_prev: ActionState, formData: FormData): Promise<ActionState> {
  await requireAdmin();
  const name = str(formData, "name");
  const email = str(formData, "email").toLowerCase();
  const password = String(formData.get("password") ?? "");
  const role = str(formData, "role") === "admin" ? "admin" : "editor";
  if (!name || !/^\S+@\S+\.\S+$/.test(email)) return { error: "Nama dan email yang valid wajib diisi." };
  if (password.length < MIN_PASSWORD) return { error: `Kata sandi minimal ${MIN_PASSWORD} karakter.` };
  const [exists] = await db.select({ id: users.id }).from(users).where(eq(users.email, email)).limit(1);
  if (exists) return { error: "Email tersebut sudah terdaftar." };
  await db.insert(users).values({ name, email, role, passwordHash: await hashPassword(password) });
  refresh();
  return { ok: true, message: `Akun ${email} dibuat. Bagikan kata sandinya secara pribadi.` };
}

export async function deleteUser(formData: FormData) {
  const me = await requireAdmin();
  const id = num(formData, "id");
  if (id && id !== me.id) await db.delete(users).where(and(eq(users.id, id), ne(users.id, me.id)));
  refresh();
}

export async function updateAccount(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const me = await requireUser();
  const name = str(formData, "name");
  const current = String(formData.get("current") ?? "");
  const next = String(formData.get("password") ?? "");
  if (!name) return { error: "Nama wajib diisi." };

  if (next) {
    if (next.length < MIN_PASSWORD) return { error: `Kata sandi baru minimal ${MIN_PASSWORD} karakter.` };
    const [row] = await db.select({ hash: users.passwordHash }).from(users).where(eq(users.id, me.id)).limit(1);
    if (!row || !(await verifyPassword(current, row.hash))) return { error: "Kata sandi saat ini salah." };
    await db.update(users).set({ name, passwordHash: await hashPassword(next) }).where(eq(users.id, me.id));
    // Sign out other devices after a password change.
    await db.delete(sessions).where(eq(sessions.userId, me.id));
    await createSession(me.id, true);
    await logSecurityEvent("password_changed", { email: me.email, userId: me.id });
  } else {
    await db.update(users).set({ name }).where(eq(users.id, me.id));
  }
  refresh();
  return { ok: true, message: next ? "Profil dan kata sandi diperbarui." : "Profil diperbarui." };
}

/** Signs out one session (any user for admins, own sessions for editors). */
export async function revokeSession(formData: FormData) {
  const me = await requireUser();
  const id = str(formData, "session");
  if (!id) return;
  const [row] = await db.select({ userId: sessions.userId }).from(sessions).where(eq(sessions.id, id)).limit(1);
  if (!row || (me.role !== "admin" && row.userId !== me.id)) return;
  await db.delete(sessions).where(eq(sessions.id, id));
  await logSecurityEvent("session_revoked", { email: me.email, userId: me.id, detail: `sesi milik pengguna #${row.userId}` });
  refresh();
}
