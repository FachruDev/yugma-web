import "server-only";
import { and, eq, ne } from "drizzle-orm";
import type { PgColumn, PgTable } from "drizzle-orm/pg-core";
import { db } from "@/lib/db";
import { slugify } from "@/lib/utils";

/** Returns a slug that is unique in `table`, suffixing -2, -3… when needed. */
export async function uniqueSlug(
  table: PgTable & { slug: PgColumn; id: PgColumn },
  base: string,
  excludeId?: number,
) {
  const root = slugify(base) || "tanpa-judul";
  for (let i = 1; i < 100; i++) {
    const candidate = i === 1 ? root : `${root}-${i}`;
    const where = excludeId ? and(eq(table.slug, candidate), ne(table.id, excludeId)) : eq(table.slug, candidate);
    const rows = await db.select({ id: table.id }).from(table).where(where).limit(1);
    if (!rows.length) return candidate;
  }
  return `${root}-${Date.now()}`;
}

export function str(formData: FormData, key: string) {
  return String(formData.get(key) ?? "").trim();
}

export function num(formData: FormData, key: string, fallback = 0) {
  const n = Number(formData.get(key));
  return Number.isFinite(n) ? n : fallback;
}

export function bool(formData: FormData, key: string) {
  const v = formData.get(key);
  return v === "on" || v === "true" || v === "1";
}

export function optionalUrl(formData: FormData, key: string) {
  const v = str(formData, key);
  return /^https:\/\//.test(v) || v.startsWith("/") ? v : null;
}

export type ActionState = { ok?: boolean; error?: string; message?: string } | null;
