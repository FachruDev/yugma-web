import "server-only";
import { and, count, eq, gt, inArray, lt, sql } from "drizzle-orm";
import { headers } from "next/headers";
import { after } from "next/server";
import { db } from "@/lib/db";
import { SECURITY_EVENT_TYPES, securityEvents } from "@/lib/db/schema";

type EventType = (typeof SECURITY_EVENT_TYPES)[number];

export async function getClientInfo() {
  const h = await headers();
  const forwarded = h.get("x-forwarded-for")?.split(",")[0]?.trim();
  const ip = forwarded || h.get("x-real-ip") || "";
  return { ip: ip.slice(0, 64), userAgent: (h.get("user-agent") ?? "").slice(0, 300) };
}

/** Writes a security event after the response is sent, so logging never slows the user down. */
export async function logSecurityEvent(
  type: EventType,
  data: { email?: string; path?: string; detail?: string; userId?: number | null } = {},
) {
  const { ip, userAgent } = await getClientInfo();
  after(async () => {
    await db.insert(securityEvents).values({
      type,
      ip,
      userAgent,
      email: data.email ?? "",
      path: data.path ?? "",
      detail: (data.detail ?? "").slice(0, 500),
      userId: data.userId ?? null,
    });
    // Occasionally prune entries older than 90 days.
    if (Math.random() < 0.02) {
      await db.delete(securityEvents).where(lt(securityEvents.createdAt, sql`now() - interval '90 days'`));
    }
  });
}

/** Counts recent events of the given types for an IP or email within a window. */
export async function countRecent(types: EventType[], by: { ip?: string; email?: string }, minutes: number) {
  const conditions = [inArray(securityEvents.type, types), gt(securityEvents.createdAt, sql`now() - make_interval(mins => ${minutes})`)];
  if (by.ip) conditions.push(eq(securityEvents.ip, by.ip));
  if (by.email) conditions.push(eq(securityEvents.email, by.email));
  const [{ n }] = await db.select({ n: count() }).from(securityEvents).where(and(...conditions));
  return n;
}

/** Bot trap check: a filled hidden field, or a form submitted faster than a human could. */
export function isBotSubmission(formData: FormData, minMs = 1500) {
  if (String(formData.get("website") ?? "").trim()) return "honeypot field filled";
  const started = Number(formData.get("_t"));
  if (!started || !Number.isFinite(started)) return "missing form timer";
  const elapsed = Date.now() - started;
  if (elapsed < minMs) return `submitted in ${elapsed} ms`;
  return null;
}
