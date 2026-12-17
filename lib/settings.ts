export type ContactSettings = {
  phone: string;
  whatsapp: string;
  email: string;
  instagram: string;
  facebook: string;
  tiktok: string;
  address: string;
  mapsUrl: string;
  officeHours: string;
};

export type AnnouncementSettings = {
  enabled: boolean;
  text: string;
  linkLabel: string;
  href: string;
};

export type HeroSettings = {
  eyebrow: string;
  title: string;
  highlight: string;
  description: string;
  imagePrimary: string;
  imageSecondary: string;
};

export type Stat = { value: string; label: string };

export type SiteSettings = {
  contact: ContactSettings;
  announcement: AnnouncementSettings;
  hero: HeroSettings;
  stats: Stat[];
};

export const DEFAULT_SETTINGS: SiteSettings = {
  contact: {
    phone: "0815-7000-942",
    whatsapp: "08157000942",
    email: "yugmafoundation76@gmail.com",
    instagram: "yugma.foundation.id",
    facebook: "Yugma Foundation",
    tiktok: "",
    address:
      "Lantai 2 Gedung BLK Disnaker Kota Bogor, Jl. Pahlawan No. 144, RT.01/RW.08, Empang, Kec. Bogor Selatan, Kota Bogor, Jawa Barat 16132",
    mapsUrl: "https://maps.google.com/?q=UPTD+Balai+Latihan+Kerja+Kota+Bogor+Jl.+Pahlawan+No.+144",
    officeHours: "Senin – Jumat, 08.00 – 16.00 WIB",
  },
  announcement: {
    enabled: true,
    text: "Pendaftaran Kelas Bahasa Jepang & Program SSW batch akhir tahun telah dibuka.",
    linkLabel: "Lihat detail",
    href: "/lowongan",
  },
  hero: {
    eyebrow: "Education · Training · Global Opportunity",
    title: "Membuka jalan aman menuju",
    highlight: "karier global",
    description:
      "Kami menyiapkan sumber daya manusia Indonesia lewat pendidikan bahasa, pelatihan kompetensi, dan penempatan kerja internasional yang resmi, transparan, dan tanpa perantara.",
    imagePrimary: "",
    imageSecondary: "",
  },
  stats: [
    { value: "8+", label: "Negara tujuan penempatan" },
    { value: "5", label: "Mitra P3MI resmi" },
    { value: "3", label: "Bahasa asing diajarkan" },
    { value: "2", label: "Lembaga pelatihan kompetensi" },
  ],
};

export const SETTING_KEYS = ["contact", "announcement", "hero", "stats"] as const;
export type SettingKey = (typeof SETTING_KEYS)[number];
