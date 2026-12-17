"use server";

import { eq } from "drizzle-orm";
import { updateTag } from "next/cache";
import { requireUser } from "@/lib/auth/session";
import { db } from "@/lib/db";
import { TEAM_GROUPS, teamMembers } from "@/lib/db/schema";
import { TAGS } from "@/lib/data/public";
import { num, optionalUrl, str, type ActionState } from "@/lib/data/admin";
import { linesToList } from "@/lib/utils";

export async function saveMember(_prev: ActionState, formData: FormData): Promise<ActionState> {
  await requireUser();
  const id = num(formData, "id") || undefined;
  const name = str(formData, "name");
  const role = str(formData, "role");
  if (!name || !role) return { error: "Nama dan jabatan wajib diisi." };
  const group = str(formData, "group") as (typeof TEAM_GROUPS)[number];
  const values = {
    name,
    role,
    group: TEAM_GROUPS.includes(group) ? group : "tim",
    bio: str(formData, "bio"),
    experience: linesToList(formData.get("experience")),
    photoUrl: optionalUrl(formData, "photoUrl"),
    sortOrder: num(formData, "sortOrder"),
  };
  if (id) await db.update(teamMembers).set(values).where(eq(teamMembers.id, id));
  else await db.insert(teamMembers).values(values);
  updateTag(TAGS.team);
  return { ok: true, message: id ? "Data diperbarui." : "Anggota ditambahkan." };
}

export async function deleteMember(formData: FormData) {
  await requireUser();
  const id = num(formData, "id");
  if (id) await db.delete(teamMembers).where(eq(teamMembers.id, id));
  updateTag(TAGS.team);
}
