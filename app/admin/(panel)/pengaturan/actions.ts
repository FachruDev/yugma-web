"use server";

import { updateTag } from "next/cache";
import { requireUser } from "@/lib/auth/session";
import { db } from "@/lib/db";
import { settings } from "@/lib/db/schema";
import { TAGS } from "@/lib/data/public";
import { bool, optionalUrl, str, type ActionState } from "@/lib/data/admin";
import type { SettingKey } from "@/lib/settings";

async function put(key: SettingKey, value: unknown) {
  await db.insert(settings).values({ key, value }).onConflictDoUpdate({ target: settings.key, set: { value } });
}

export async function saveSettings(_prev: ActionState, formData: FormData): Promise<ActionState> {
  await requireUser();
  const section = str(formData, "section") as SettingKey;

  if (section === "contact") {
    const email = str(formData, "email");
    if (email && !/^\S+@\S+\.\S+$/.test(email)) return { error: "Format email tidak valid." };
    await put("contact", {
      phone: str(formData, "phone"),
      whatsapp: str(formData, "whatsapp").replace(/[^\d+]/g, ""),
      email,
      instagram: str(formData, "instagram").replace(/^@/, ""),
      facebook: str(formData, "facebook"),
      tiktok: str(formData, "tiktok").replace(/^@/, ""),
      address: str(formData, "address"),
      mapsUrl: str(formData, "mapsUrl"),
      officeHours: str(formData, "officeHours"),
    });
  } else if (section === "announcement") {
    await put("announcement", {
      enabled: bool(formData, "enabled"),
      text: str(formData, "text"),
      linkLabel: str(formData, "linkLabel"),
      href: str(formData, "href"),
    });
  } else if (section === "hero") {
    await put("hero", {
      eyebrow: str(formData, "eyebrow"),
      title: str(formData, "title"),
      highlight: str(formData, "highlight"),
      description: str(formData, "description"),
      imagePrimary: optionalUrl(formData, "imagePrimary") ?? "",
      imageSecondary: optionalUrl(formData, "imageSecondary") ?? "",
    });
  } else if (section === "stats") {
    const values = formData.getAll("statValue").map(String);
    const labels = formData.getAll("statLabel").map(String);
    const stats = values
      .map((value, i) => ({ value: value.trim(), label: (labels[i] ?? "").trim() }))
      .filter((s) => s.value && s.label);
    await put("stats", stats);
  } else {
    return { error: "Bagian pengaturan tidak dikenal." };
  }

  updateTag(TAGS.settings);
  return { ok: true, message: "Pengaturan tersimpan dan sudah tampil di situs." };
}
