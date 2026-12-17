export const SITE = {
  name: "Yugma Foundation",
  legalName: "Yayasan Yugma Jaya Nitya",
  tagline: "Education · Training · Global Opportunity",
  description:
    "Yugma Foundation (Yayasan Yugma Jaya Nitya) adalah organisasi nirlaba di Kota Bogor yang membangun ekosistem pendidikan global, pelatihan kompetensi, rekrutmen, dan peluang kerja internasional yang aman, profesional, dan transparan.",
  url: (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/$/, ""),
} as const;

export const NAV_LINKS = [
  { href: "/tentang", label: "Tentang" },
  { href: "/program", label: "Program" },
  { href: "/lowongan", label: "Lowongan" },
  { href: "/berita", label: "Berita" },
  { href: "/galeri", label: "Galeri" },
  { href: "/kontak", label: "Kontak" },
] as const;

export const POST_CATEGORY_LABEL = {
  berita: "Berita",
  kegiatan: "Kegiatan",
  pengumuman: "Pengumuman",
} as const;

export const JOB_TYPE_LABEL = { kerja: "Lowongan Kerja", pelatihan: "Program Pelatihan" } as const;

export const JOB_STATUS_LABEL = { draft: "Draf", open: "Dibuka", closed: "Ditutup" } as const;

export const TEAM_GROUP_LABEL = { pendiri: "Pendiri & Pimpinan", tim: "Tim", fasilitator: "Fasilitator" } as const;

export const PARTNER_TYPE_LABEL = {
  pemerintah: "Pemerintah",
  p3mi: "Mitra P3MI",
  pendidikan: "Pendidikan",
  lainnya: "Lainnya",
} as const;

export const GALLERY_CATEGORY_LABEL = {
  kegiatan: "Kegiatan",
  pelatihan: "Pelatihan",
  pelepasan: "Pelepasan CPMI",
  kemitraan: "Kemitraan",
} as const;
