"use server";

import { and, count, eq, gt } from "drizzle-orm";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { loginAttempts, users } from "@/lib/db/schema";
import { verifyPassword } from "@/lib/auth/password";
import { createSession, destroySession } from "@/lib/auth/session";
import type { ActionState } from "@/lib/data/admin";

const MAX_FAILED = 5;
const WINDOW_MS = 15 * 60 * 1000;

export async function login(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");
  const next = String(formData.get("next") ?? "");
  if (!email || !password) return { error: "Email dan kata sandi wajib diisi." };

  const [{ failed }] = await db
    .select({ failed: count() })
    .from(loginAttempts)
    .where(and(eq(loginAttempts.email, email), eq(loginAttempts.success, false), gt(loginAttempts.createdAt, new Date(Date.now() - WINDOW_MS))));
  if (failed >= MAX_FAILED) return { error: "Terlalu banyak percobaan gagal. Coba lagi dalam 15 menit." };

  const [user] = await db.select().from(users).where(eq(users.email, email)).limit(1);
  const ok = user ? await verifyPassword(password, user.passwordHash) : false;
  await db.insert(loginAttempts).values({ email, success: ok });
  if (!user || !ok) return { error: "Email atau kata sandi salah." };

  await createSession(user.id);
  redirect(next.startsWith("/admin") ? next : "/admin");
}

export async function logout() {
  await destroySession();
  redirect("/admin/login");
}
