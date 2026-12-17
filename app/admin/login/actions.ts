"use server";

import { eq } from "drizzle-orm";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { users } from "@/lib/db/schema";
import { verifyPassword } from "@/lib/auth/password";
import { createSession, destroySession, getCurrentUser } from "@/lib/auth/session";
import type { ActionState } from "@/lib/data/admin";
import { countRecent, getClientInfo, isBotSubmission, logSecurityEvent } from "@/lib/security";

const WINDOW_MIN = 15;
const MAX_FAILED_PER_EMAIL = 5;
const MAX_FAILED_PER_IP = 20;
const GENERIC = "Email atau kata sandi salah.";

export async function login(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");
  const remember = formData.get("remember") === "on";
  const next = String(formData.get("next") ?? "");

  const bot = isBotSubmission(formData, 800);
  if (bot) {
    await logSecurityEvent("honeypot", { email, path: "/admin/login", detail: bot });
    return { error: GENERIC };
  }
  if (!email || !password) return { error: "Email dan kata sandi wajib diisi." };

  const { ip } = await getClientInfo();
  const [byEmail, byIp] = await Promise.all([
    countRecent(["login_failed"], { email }, WINDOW_MIN),
    ip ? countRecent(["login_failed"], { ip }, WINDOW_MIN) : Promise.resolve(0),
  ]);
  if (byEmail >= MAX_FAILED_PER_EMAIL || byIp >= MAX_FAILED_PER_IP) {
    await logSecurityEvent("login_blocked", { email, detail: byIp >= MAX_FAILED_PER_IP ? "batas per IP" : "batas per email" });
    return { error: "Terlalu banyak percobaan gagal. Coba lagi dalam 15 menit." };
  }

  const [user] = await db.select().from(users).where(eq(users.email, email)).limit(1);
  const ok = user ? await verifyPassword(password, user.passwordHash) : false;
  if (!user || !ok) {
    await logSecurityEvent("login_failed", { email, detail: user ? "kata sandi salah" : "email tidak terdaftar" });
    return { error: GENERIC };
  }

  await createSession(user.id, remember);
  await logSecurityEvent("login_success", { email, userId: user.id, detail: remember ? "ingat saya" : "" });
  redirect(next.startsWith("/admin") || next.startsWith("/oauth/authorize?") ? next : "/admin");
}

export async function logout() {
  const user = await getCurrentUser();
  await destroySession();
  if (user) await logSecurityEvent("logout", { email: user.email, userId: user.id });
  redirect("/admin/login");
}
