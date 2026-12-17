"use server";

import { and, eq, isNull } from "drizzle-orm";
import { refresh } from "next/cache";
import { requireUser } from "@/lib/auth/session";
import { num } from "@/lib/data/admin";
import { db } from "@/lib/db";
import { oauthGrants } from "@/lib/db/schema";
import { logSecurityEvent } from "@/lib/security";

export async function revokeGrant(formData: FormData) {
  const me = await requireUser();
  const id = num(formData, "id");
  if (!id) return;
  const where = me.role === "admin" ? eq(oauthGrants.id, id) : and(eq(oauthGrants.id, id), eq(oauthGrants.userId, me.id));
  const rows = await db.update(oauthGrants).set({ revokedAt: new Date() }).where(and(where, isNull(oauthGrants.revokedAt))).returning({ clientId: oauthGrants.clientId });
  if (rows.length) await logSecurityEvent("mcp_revoked", { email: me.email, userId: me.id, detail: rows[0].clientId });
  refresh();
}
