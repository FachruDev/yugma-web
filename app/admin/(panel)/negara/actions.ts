"use server";

import { eq } from "drizzle-orm";
import { updateTag } from "next/cache";
import { requireUser } from "@/lib/auth/session";
import { db } from "@/lib/db";
import { destinations } from "@/lib/db/schema";
import { TAGS } from "@/lib/data/public";
import { num, str, type ActionState } from "@/lib/data/admin";
import { COUNTRIES } from "@/lib/countries";
import { linesToList } from "@/lib/utils";

export async function saveDestination(_prev: ActionState, formData: FormData): Promise<ActionState> {
  await requireUser();
  const id = num(formData, "id") || undefined;
  const countryCode = str(formData, "countryCode").toUpperCase();
  const name = str(formData, "name") || COUNTRIES[countryCode];
  if (!countryCode || !name) return { error: "Pilih negara." };
  const values = {
    name,
    countryCode,
    region: str(formData, "region"),
    sectors: linesToList(String(formData.get("sectors") ?? "").replace(/,/g, "\n")),
    sortOrder: num(formData, "sortOrder"),
  };
  if (id) await db.update(destinations).set(values).where(eq(destinations.id, id));
  else await db.insert(destinations).values(values);
  updateTag(TAGS.destinations);
  return { ok: true, message: id ? "Negara diperbarui." : "Negara ditambahkan." };
}

export async function deleteDestination(formData: FormData) {
  await requireUser();
  const id = num(formData, "id");
  if (id) await db.delete(destinations).where(eq(destinations.id, id));
  updateTag(TAGS.destinations);
}
