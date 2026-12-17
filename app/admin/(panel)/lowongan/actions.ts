"use server";

import { eq } from "drizzle-orm";
import { updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth/session";
import { db } from "@/lib/db";
import { JOB_STATUS, JOB_TYPES, jobs } from "@/lib/db/schema";
import { TAGS } from "@/lib/data/public";
import { bool, num, optionalUrl, str, uniqueSlug, type ActionState } from "@/lib/data/admin";
import { COUNTRIES } from "@/lib/countries";
import { sanitizeRichText } from "@/lib/sanitize";
import { fromDateTimeInput, linesToList } from "@/lib/utils";

export async function saveJob(_prev: ActionState, formData: FormData): Promise<ActionState> {
  await requireUser();
  const id = num(formData, "id") || undefined;
  const title = str(formData, "title");
  if (title.length < 5) return { error: "Judul minimal 5 karakter." };
  const type = str(formData, "type") as (typeof JOB_TYPES)[number];
  const status = str(formData, "status") as (typeof JOB_STATUS)[number];
  if (!JOB_TYPES.includes(type) || !JOB_STATUS.includes(status)) return { error: "Jenis atau status tidak valid." };
  const countryCode = str(formData, "countryCode").toUpperCase();
  const country = str(formData, "country") || COUNTRIES[countryCode] || "";
  if (!country) return { error: "Pilih negara tujuan." };

  const slug = await uniqueSlug(jobs, str(formData, "slug") || title, id);
  const deadline = str(formData, "deadline");
  const values = {
    title,
    slug,
    type,
    status,
    country,
    countryCode,
    location: str(formData, "location"),
    sector: str(formData, "sector"),
    summary: str(formData, "summary").slice(0, 400),
    positions: linesToList(formData.get("positions")),
    requirements: linesToList(formData.get("requirements")),
    benefits: linesToList(formData.get("benefits")),
    salary: str(formData, "salary"),
    quota: str(formData, "quota"),
    content: sanitizeRichText(str(formData, "content")),
    posterUrl: optionalUrl(formData, "posterUrl"),
    featured: bool(formData, "featured"),
    deadline: /^\d{4}-\d{2}-\d{2}$/.test(deadline) ? deadline : null,
    publishedAt: fromDateTimeInput(str(formData, "publishedAt")) ?? (status !== "draft" ? new Date() : null),
  };

  let savedId = id;
  if (id) {
    await db.update(jobs).set(values).where(eq(jobs.id, id));
  } else {
    const [row] = await db.insert(jobs).values(values).returning({ id: jobs.id });
    savedId = row.id;
  }
  updateTag(TAGS.jobs);
  redirect(`/admin/lowongan/${savedId}?tersimpan=1`);
}

export async function setJobStatus(formData: FormData) {
  await requireUser();
  const id = num(formData, "id");
  const status = str(formData, "status") as (typeof JOB_STATUS)[number];
  if (id && JOB_STATUS.includes(status)) await db.update(jobs).set({ status }).where(eq(jobs.id, id));
  updateTag(TAGS.jobs);
}

export async function deleteJob(formData: FormData) {
  await requireUser();
  const id = num(formData, "id");
  if (id) await db.delete(jobs).where(eq(jobs.id, id));
  updateTag(TAGS.jobs);
  redirect("/admin/lowongan");
}
