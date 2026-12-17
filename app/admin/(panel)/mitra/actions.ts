"use server";

import { eq } from "drizzle-orm";
import { updateTag } from "next/cache";
import { requireUser } from "@/lib/auth/session";
import { db } from "@/lib/db";
import { PARTNER_TYPES, partners } from "@/lib/db/schema";
import { TAGS } from "@/lib/data/public";
import { num, optionalUrl, str, type ActionState } from "@/lib/data/admin";

export async function savePartner(_prev: ActionState, formData: FormData): Promise<ActionState> {
  await requireUser();
  const id = num(formData, "id") || undefined;
  const name = str(formData, "name");
  if (!name) return { error: "Nama mitra wajib diisi." };
  const type = str(formData, "type") as (typeof PARTNER_TYPES)[number];
  const website = str(formData, "website");
  const values = {
    name,
    type: PARTNER_TYPES.includes(type) ? type : "lainnya",
    logoUrl: optionalUrl(formData, "logoUrl"),
    website: /^https?:\/\//.test(website) ? website : "",
    sortOrder: num(formData, "sortOrder"),
  };
  if (id) await db.update(partners).set(values).where(eq(partners.id, id));
  else await db.insert(partners).values(values);
  updateTag(TAGS.partners);
  return { ok: true, message: id ? "Mitra diperbarui." : "Mitra ditambahkan." };
}

export async function deletePartner(formData: FormData) {
  await requireUser();
  const id = num(formData, "id");
  if (id) await db.delete(partners).where(eq(partners.id, id));
  updateTag(TAGS.partners);
}
