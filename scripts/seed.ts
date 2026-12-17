/**
 * Seeds the database with content taken from the Yugma Foundation company profile.
 *
 *   bun run db:seed            # fills empty tables only
 *   bun run db:seed --reset    # wipes content tables first (users are kept)
 *
 * Images were uploaded beforehand to the public bucket under `seed/`.
 */
import "dotenv/config";
import { appendFileSync } from "node:fs";
import { randomBytes, scryptSync } from "node:crypto";
import { neon } from "@neondatabase/serverless";
import { count, sql } from "drizzle-orm";
import type { PgTable } from "drizzle-orm/pg-core";
import { drizzle } from "drizzle-orm/neon-http";
import * as s from "../lib/db/schema";

const db = drizzle(neon(process.env.DATABASE_URL!), { schema: s, casing: "snake_case" });
const BUCKET = process.env.S3_BUCKET ?? "store-pub";
const img = (name: string) => `${process.env.AWS_ENDPOINT_URL_S3}/${BUCKET}/seed/${name}.webp`;
const reset = process.argv.includes("--reset");

function hashPassword(password: string) {
  const salt = randomBytes(16);
  const hash = scryptSync(password, salt, 64, { N: 16384, r: 8, p: 1, maxmem: 64 * 1024 * 1024 });
  return `scrypt$${salt.toString("base64")}$${hash.toString("base64")}`;
}

const day = (iso: string) => new Date(`${iso}T09:00:00+07:00`);
const p = (...paras: string[]) => paras.map((t) => (t.startsWith("<") ? t : `<p>${t}</p>`)).join("");
const ul = (items: string[]) => `<ul>${items.map((i) => `<li>${i}</li>`).join("")}</ul>`;

async function isEmpty(table: PgTable) {
  const [{ n }] = await db.select({ n: count() }).from(table);
  return n === 0;
}

async function seedAdmin() {
  if (!(await isEmpty(s.users))) return console.log("• users: sudah ada, dilewati");
  const email = (process.env.ADMIN_EMAIL ?? "admin@yugmafoundation.id").toLowerCase();
  let password = process.env.ADMIN_PASSWORD;
  if (!password) {
    password = randomBytes(9).toString("base64url");
    appendFileSync(
      ".env",
      `\n# Akun admin awal (dibuat oleh db:seed). Segera ganti kata sandi lewat panel admin, lalu hapus baris ini.\nADMIN_EMAIL="${email}"\nADMIN_INITIAL_PASSWORD="${password}"\n`,
    );
  }
  await db.insert(s.users).values({ name: "Administrator", email, passwordHash: hashPassword(password), role: "admin" });
  console.log(`• users: admin ${email} dibuat (kata sandi ada di .env)`);
}

async function seedSettings() {
  const values: { key: string; value: unknown }[] = [
    {
      key: "hero",
      value: { imagePrimary: img("wa-uniform"), imageSecondary: img("wa-blk-1") },
    },
    {
      key: "announcement",
      value: {
        enabled: true,
        text: "Pendaftaran Kelas Bahasa Jepang & Program SSW batch akhir tahun telah dibuka. Kuota terbatas!",
        linkLabel: "Lihat detail",
        href: "/lowongan/kelas-bahasa-jepang-program-ssw",
      },
    },
  ];
  for (const v of values) {
    await db.insert(s.settings).values(v).onConflictDoNothing();
  }
  console.log("• settings: hero & pengumuman");
}

async function seedDestinations() {
  if (!(await isEmpty(s.destinations))) return console.log("• destinations: sudah ada, dilewati");
  const rows: (typeof s.destinations.$inferInsert)[] = [
    { name: "Jepang", countryCode: "JP", region: "Asia Timur", sectors: ["Pertanian", "Pengelasan", "Perpipaan", "Kaigo (Caregiver)", "Pengolahan Makanan", "Konstruksi", "Manufaktur"] },
    { name: "Turki", countryCode: "TR", region: "Eropa & Asia Barat", sectors: ["Housekeeping", "Waiter / Waitress", "Room Attendant", "Front Office", "Kitchen Staff", "Cook", "Steward"] },
    { name: "Kuwait", countryCode: "KW", region: "Timur Tengah", sectors: ["Cook", "Assistant Cook", "Barista", "Spa Therapist", "Waiter / Waitress", "Pastry", "Steward", "Housekeeping"] },
    { name: "New Zealand", countryCode: "NZ", region: "Oseania", sectors: ["Agricultural Worker", "Farm Worker", "Fruit Picker", "Plantation Worker", "Livestock Worker"] },
    { name: "Montenegro", countryCode: "ME", region: "Eropa", sectors: ["Kasir", "Perhotelan", "Waiter / Waitress", "Housekeeping", "Cook", "Driver", "Kitchen Staff"] },
    { name: "Arab Saudi", countryCode: "SA", region: "Timur Tengah", sectors: ["Barista", "Hospitality"] },
    { name: "Albania", countryCode: "AL", region: "Eropa", sectors: ["Cook", "Tukang Besi", "Pekerja Cargo"] },
    { name: "Austria", countryCode: "AT", region: "Eropa", sectors: ["Caregiver"] },
    { name: "Jerman", countryCode: "DE", region: "Eropa", sectors: [] },
  ];
  await db.insert(s.destinations).values(rows.map((r, i) => ({ ...r, sortOrder: i })));
  console.log(`• destinations: ${rows.length}`);
}

async function seedTeam() {
  if (!(await isEmpty(s.teamMembers))) return console.log("• team: sudah ada, dilewati");
  const rows: (typeof s.teamMembers.$inferInsert)[] = [
    { name: "Suherlan", role: "Pendiri / Ketua Yayasan", group: "pendiri", photoUrl: img("founder-suherlan"), bio: "Pendiri Yugma Foundation yang menggagas ekosistem pendidikan, pelatihan, dan mobilitas kerja global yang aman dan transparan bagi SDM Indonesia." },
    { name: "Jajang Koswara", role: "Direktur & Kepala LPK", group: "pendiri", photoUrl: img("founder-jajang"), bio: "Memimpin operasional yayasan dan LPK Yugma Training Center dalam menyiapkan kandidat yang kompeten dan siap kerja." },
    { name: "Agus Widiyono", role: "Marketing", group: "tim", photoUrl: img("team-agus") },
    { name: "Phia Selfiarti", role: "Divisi Bahasa", group: "tim", photoUrl: img("team-phia") },
    { name: "Dedy Iskandar", role: "Divisi Spa Therapist", group: "tim", photoUrl: img("team-dedy") },
    { name: "Dewangga MD", role: "Admin", group: "tim", photoUrl: img("team-dewangga-v2") },
    {
      name: "Zulfinar Sati (Upiek)",
      role: "Trainer & Konsultan Perhotelan",
      group: "fasilitator",
      photoUrl: img("fac-upiek"),
      bio: "Profesional perhotelan dengan pengalaman luas di operasional restoran Jepang, pelayanan tamu VIP, dan pengembangan SDM hospitality yang berorientasi pada kepuasan tamu.",
      experience: [
        "Sumire Japanese Restaurant – Grand Hyatt Hotel Jakarta",
        "Asuka Japanese Restaurant – JW Marriott Hotel Jakarta",
        "Saendro Restaurant – JW Marriott Hotel Jakarta",
        "Room Division, Front Desk & Executive Lounge – JW Marriott Hotel Jakarta",
        "Konsultan Hakujin Japanese Restaurant – Fairmont Hotel Jakarta",
        "Balai Latihan Kerja Kota Bogor – Perhotelan & F&B Service",
        "SMK Wikrama Bogor – Perhotelan & F&B Service",
      ],
    },
    {
      name: "Octavia (Aap)",
      role: "Trainer & Konsultan Perhotelan",
      group: "fasilitator",
      photoUrl: img("fac-aap"),
      bio: "Lebih dari 20 tahun berpengalaman di bidang SDM serta Pelatihan & Pengembangan di berbagai hotel dan grup perhotelan terkemuka, dengan keahlian membangun budaya pelayanan dan keunggulan organisasi.",
      experience: ["Asst. HR Manager – GHJ", "HR Manager – Sparks Hotel", "HR Manager – Shangri-La Residence", "HR Manager – R Hotel Rancamaya"],
    },
  ];
  await db.insert(s.teamMembers).values(rows.map((r, i) => ({ ...r, sortOrder: i })));
  console.log(`• team: ${rows.length}`);
}

async function seedPartners() {
  if (!(await isEmpty(s.partners))) return console.log("• partners: sudah ada, dilewati");
  const rows: (typeof s.partners.$inferInsert)[] = [
    { name: "Dinas Tenaga Kerja Kota Bogor – UPTD Balai Latihan Kerja", type: "pemerintah", logoUrl: img("logo-disnaker") },
    { name: "Pemerintah Kota Bogor", type: "pemerintah", logoUrl: img("logo-kotabogor") },
    { name: "PT Yanbu Al Bahar Recruitment", type: "p3mi", logoUrl: img("logo-yanbu") },
    { name: "PT Mutiara Putra Utama", type: "p3mi", logoUrl: img("logo-mutiara") },
    { name: "PT Bidar Putra Sukses", type: "p3mi", logoUrl: img("logo-bidar") },
    { name: "PT Wahana Karya Suplaindo", type: "p3mi", logoUrl: img("logo-wahana") },
    { name: "PT Dwi Tunggal Jaya Abadi", type: "p3mi", logoUrl: img("logo-dwitunggal") },
    { name: "CV Yugma Global Mandiri", type: "lainnya" },
    { name: "PT Odilia Bintang Raya", type: "lainnya" },
  ];
  await db.insert(s.partners).values(rows.map((r, i) => ({ ...r, sortOrder: i })));
  console.log(`• partners: ${rows.length}`);
}

async function seedJobs() {
  if (!(await isEmpty(s.jobs))) return console.log("• jobs: sudah ada, dilewati");
  const rows: (typeof s.jobs.$inferInsert)[] = [
    {
      slug: "kelas-bahasa-jepang-program-ssw",
      title: "Kelas Bahasa Jepang & Program SSW — Batch Akhir Tahun",
      type: "pelatihan",
      country: "Jepang",
      countryCode: "JP",
      location: "Gedung BLK Kota Bogor",
      sector: "Bahasa & Persiapan Kerja",
      summary: "Kelas pemula dari nol: belajar bahasa Jepang, persiapan ujian JFT & SSW, hingga job matching menuju karier di Jepang.",
      positions: ["Kelas Pemula (N5 → N4)", "Persiapan JFT (A2)", "Persiapan SSW (Tokutei Ginou)"],
      requirements: ["Terbuka untuk pemula (belajar dari nol)", "Siap mengikuti pendidikan intensif selama 6 bulan", "Wajib mengisi kode referal Yugma Foundation saat mendaftar"],
      benefits: ["Asrama / tempat tinggal selama belajar", "Biaya ujian JFT & SSW sudah termasuk", "Try out & simulasi JFT berbasis aplikasi", "Akses LMS Yugma untuk belajar mandiri", "Pendampingan job matching ke perusahaan di Jepang"],
      salary: "Rp18.000.000 / 6 bulan",
      quota: "Kuota terbatas",
      content: p(
        "<h2>Program & kurikulum</h2>",
        ul(["Bahasa Jepang dari dasar (N5 → N4)", "Persiapan ujian JFT (A2) & SSW (Tokutei Ginou)", "Kosakata, tata bahasa, dan percakapan sehari-hari", "Budaya kerja, etika, disiplin, dan kesiapan kerja di Jepang", "Job matching dengan perusahaan di Jepang"]),
        "<h2>Jadwal</h2>",
        ul(["Mulai kelas: 14 Desember", "Durasi belajar: 6 bulan", "Target kelulusan: JFT-A2"]),
        "<h2>Biaya & skema pembayaran</h2>",
        "Biaya program pendidikan <strong>Rp18.000.000 selama 6 bulan</strong>, atau Rp3.000.000 per bulan.",
        ul(["Registrasi: Rp500.000", "Masuk kelas: Rp2.500.000", "Sisanya dapat dibayar bertahap setiap bulan selama masa belajar (± 5 bulan)"]),
      ),
      posterUrl: img("poster-jepang-ssw"),
      status: "open",
      featured: true,
      publishedAt: day("2026-12-10"),
    },
    {
      slug: "kerja-di-turki-industri-perhotelan",
      title: "Kerja di Turki — Industri Perhotelan",
      type: "kerja",
      country: "Turki",
      countryCode: "TR",
      sector: "Perhotelan",
      summary: "Karier internasional di industri perhotelan Turki dengan gaji minimal 36.000 Lira per bulan serta fasilitas transportasi, makan, dan tempat tinggal.",
      positions: ["Housekeeping / Room Attendant", "Waiter / Waitress", "Receptionist"],
      requirements: ["Usia 21–35 tahun", "Siap bekerja di industri perhotelan", "Siap bekerja di lingkungan internasional", "Disiplin, bertanggung jawab, dan profesional", "Memiliki semangat belajar dan berkembang"],
      benefits: ["Transportasi", "Makan", "Tempat tinggal"],
      salary: "Min. 36.000 Lira/bulan",
      quota: "Kuota terbatas",
      content: p("Gaji minimal <strong>36.000 Lira per bulan</strong>, setara ± Rp13 juta per bulan. Nilai setara rupiah mengikuti perubahan nilai tukar."),
      posterUrl: img("poster-turki"),
      status: "open",
      featured: true,
      publishedAt: day("2026-12-08"),
    },
    {
      slug: "farmer-new-zealand",
      title: "Farmer di New Zealand",
      type: "kerja",
      country: "New Zealand",
      countryCode: "NZ",
      sector: "Pertanian",
      summary: "Bekerja sebagai farmer di New Zealand dengan gaji NZD 26,99 per jam dalam lingkungan kerja yang aman dan sesuai standar internasional.",
      positions: ["Farmer / Pekerja Pertanian"],
      requirements: ["Pria / wanita, usia 21–45 tahun", "Sehat jasmani & rohani", "Tidak buta warna", "Pengalaman di bidang pertanian diutamakan (fresh graduate dipersilakan)", "Bersedia bekerja di luar negeri dengan kontrak kerja"],
      benefits: ["Lingkungan kerja aman & nyaman", "Gaji kompetitif & tepat waktu", "Perlindungan kerja sesuai standar internasional", "Kesempatan karier dan pengembangan diri"],
      salary: "NZD 26,99/jam",
      quota: "Kuota terbatas",
      content: p(
        "Gaji <strong>NZD 26,99 per jam</strong>, setara ± Rp260–300 ribu per jam (tergantung kurs dan kebijakan perusahaan).",
        "<h2>Lingkup pekerjaan</h2>",
        ul(["Menanam, merawat, dan memanen hasil pertanian", "Mengoperasikan peralatan pertanian", "Menjaga kebersihan & kerapihan area kerja", "Taat pada peraturan perusahaan"]),
      ),
      posterUrl: img("poster-nz-farmer"),
      status: "open",
      publishedAt: day("2026-12-03"),
    },
    {
      slug: "rekrutmen-sektor-manufaktur-jepang-eks-magang",
      title: "Rekrutmen Sektor Manufaktur Jepang (Khusus Eks Magang)",
      type: "kerja",
      country: "Jepang",
      countryCode: "JP",
      location: "Shiga-ken, Nagoya, Saitama",
      sector: "Manufaktur",
      summary: "Dibutuhkan segera 40 orang eks peserta magang Jepang (TITP) untuk sektor manufaktur, sesuai pengalaman magang sebelumnya.",
      positions: ["Pengecoran & pembentukan logam", "Machining center & CNC", "Pengelasan", "Perakitan elektronik & mesin", "Pembuatan plastik & industri kemasan"],
      requirements: ["Laki-laki, WNI, usia 18–35 tahun", "Eks peserta magang Jepang (TITP) dengan pengalaman di bidang manufaktur", "Memiliki bukti / sertifikat pengalaman magang (Jisshu)", "Sehat jasmani & rohani", "Disiplin, jujur, bertanggung jawab, dan siap bekerja di Jepang kembali"],
      benefits: ["Kontrak kerja resmi di Jepang", "Gaji kompetitif & berbagai tunjangan", "Lingkungan kerja aman & profesional", "Pendampingan proses dokumen & pemberangkatan"],
      salary: "Estimasi bersih ± ¥172.890/bulan",
      quota: "40 orang",
      content: p(
        "Estimasi gaji pokok <strong>¥195.000</strong> dengan total pendapatan bruto ± ¥259.800 dan estimasi pendapatan bersih ± ¥172.890 per bulan (contoh acuan).",
        "Jenis pekerjaan disesuaikan dengan pengalaman magang sebelumnya. Segera siapkan dokumen Anda dan daftarkan diri.",
      ),
      posterUrl: img("poster-jepang-manufaktur"),
      status: "open",
      publishedAt: day("2026-11-28"),
    },
    {
      slug: "pelatihan-ground-handling-haneda-airport",
      title: "Pelatihan Ground Handling di Haneda Airport Tokyo",
      type: "pelatihan",
      country: "Jepang",
      countryCode: "JP",
      location: "Haneda Airport, Tokyo",
      sector: "Aviasi",
      summary: "Pelatihan 3 bulan bidang operasional pelayanan pesawat di Haneda Airport, dengan uang saku ¥90.000 per bulan dan rekomendasi ke program SSW Ground Handling.",
      positions: ["Ground Handling – pembersihan & perapian kabin pesawat"],
      requirements: ["Pria / wanita, usia maksimal 30 tahun", "Bahasa Jepang JFT A2 / JLPT N4", "Sehat jasmani & rohani"],
      benefits: ["Uang saku ¥90.000/bulan", "Asrama dan antar jemput ke Bandara Haneda", "Tiket pulang-pergi Jakarta – Tokyo", "Pengurusan visa dengan sponsor perusahaan Jepang", "Sertifikat pelatihan", "Rekomendasi ke program TG SSW Ground Handling"],
      salary: "Uang saku ¥90.000/bulan",
      quota: "Kuota terbatas",
      content: p("Setelah pelatihan 3 bulan, peserta akan direkomendasikan untuk mengikuti program TG SSW Ground Handling."),
      posterUrl: img("poster-haneda"),
      status: "open",
      publishedAt: day("2026-11-24"),
    },
    {
      slug: "female-cook-hotel-restaurant-albania",
      title: "Female Cook — Hotel Restaurant di Vlore, Albania",
      type: "kerja",
      country: "Albania",
      countryCode: "AL",
      location: "Vlore",
      sector: "Food & Beverage",
      summary: "Dicari koki wanita asal Indonesia yang berpengalaman untuk restoran hotel di Vlore, Albania. Gaji €600 NET per bulan, hingga ± €1.000 saat high season.",
      positions: ["Female Cook"],
      requirements: ["Wanita WNI dengan pengalaman memasak", "Memiliki kemampuan dasar memasak dan pengetahuan pengolahan makanan", "Rapi, bersih, dan mampu mengikuti prosedur kebersihan dapur", "Bersedia belajar, mengikuti instruksi, dan bekerja sebagai tim dapur"],
      benefits: ["Makan disediakan", "Akomodasi disediakan", "Kontrak kerja 1 tahun", "Tiket pesawat pulang-pergi"],
      salary: "€600 NET/bulan",
      quota: "Kuota terbatas",
      content: p(
        "Perusahaan akan memberikan pelatihan untuk menyesuaikan dengan menu dan metode kerja di restoran. Gaji bulanan reguler <strong>€600 NET</strong> dan ± €1.000 NET selama 4 bulan high season.",
        "<h2>Tanggung jawab utama</h2>",
        "Menyiapkan bahan dan memasak hidangan sesuai menu dan instruksi dapur, menjaga kebersihan area kerja, menangani makanan dengan aman, serta mendukung operasional dapur restoran hotel sehari-hari.",
      ),
      posterUrl: img("poster-albania-cook"),
      status: "open",
      publishedAt: day("2026-11-18"),
    },
    {
      slug: "tukang-besi-dan-pekerja-cargo-albania",
      title: "Tukang Besi & Pekerja Cargo Umum di Albania",
      type: "kerja",
      country: "Albania",
      countryCode: "AL",
      sector: "Konstruksi & Pelabuhan",
      summary: "Kontrak kerja resmi di Albania untuk 5 tukang besi dan 15 pekerja cargo umum, gaji €500–€600 NET per bulan dengan akomodasi dan makan dari perusahaan.",
      positions: ["Tukang Besi / Pembesi Ulangan (5 orang)", "Pekerja Cargo Umum / Stevedore (15 orang)"],
      requirements: ["Warga Negara Indonesia", "Pengalaman nyata di konstruksi (tukang besi) atau pelabuhan/kargo (stevedore)", "Kondisi fisik baik dan mampu mengikuti prosedur keselamatan kerja", "Kemampuan komunikasi bahasa Inggris dasar"],
      benefits: ["Akomodasi disediakan perusahaan", "Makan disediakan perusahaan", "Jam kerja 8 jam/hari, 6 hari/minggu", "Kontrak kerja resmi (Albania)"],
      salary: "€500–€600 NET/bulan",
      quota: "20 orang",
      content: p(
        "<strong>Penting:</strong> posisi ini membutuhkan pengalaman nyata di bidangnya, bukan tenaga kerja umum.",
        "<h2>Tugas utama</h2>",
        ul(["Tukang besi: memasang dan memperbaiki besi beton (rebar) sesuai instruksi teknis", "Pekerja cargo: membongkar, memuat, dan memindahkan barang umum dengan aman di terminal", "Menjaga keselamatan kerja dan mematuhi peraturan K3"]),
      ),
      posterUrl: img("poster-albania-besi"),
      status: "open",
      publishedAt: day("2026-11-14"),
    },
    {
      slug: "barista-saudi-arabia-mekkah-jeddah",
      title: "Barista di Saudi Arabia (Mekkah & Jeddah)",
      type: "kerja",
      country: "Arab Saudi",
      countryCode: "SA",
      location: "Mekkah & Jeddah",
      sector: "Food & Beverage",
      summary: "Wujudkan mimpi kerja di luar negeri sebagai barista di Mekkah dan Jeddah. Gaji pokok 1.600 Riyal per bulan dengan kontrak 2 tahun.",
      positions: ["Barista"],
      requirements: ["Paspor", "Medikal", "SKCK", "Usia 21–30 tahun"],
      benefits: ["Tempat tinggal", "Makan", "Kontrak 2 tahun", "Biaya ujian kedutaan (1 kali) sudah termasuk"],
      salary: "1.600 Riyal/bulan",
      quota: "Kuota terbatas",
      content: p("Muda yang berkarya, dunia menanti! Hubungi kami untuk informasi proses seleksi dan jadwal ujian."),
      posterUrl: img("poster-barista-saudi"),
      status: "open",
      publishedAt: day("2026-11-06"),
    },
  ];
  await db.insert(s.jobs).values(rows);
  console.log(`• jobs: ${rows.length}`);
}

async function seedPosts() {
  if (!(await isEmpty(s.posts))) return console.log("• posts: sudah ada, dilewati");
  const figure = (name: string, caption: string) => `<figure><img src="${img(name)}" alt="${caption}"><figcaption>${caption}</figcaption></figure>`;
  const rows: (typeof s.posts.$inferInsert)[] = [
    {
      slug: "pendaftaran-kelas-bahasa-jepang-program-ssw-dibuka",
      title: "Pendaftaran Kelas Bahasa Jepang & Program SSW Batch Akhir Tahun Dibuka",
      category: "pengumuman",
      featured: true,
      excerpt: "Yugma Foundation membuka kelas bahasa Jepang untuk pemula sekaligus persiapan ujian JFT dan SSW. Kelas dimulai 14 Desember dengan kuota terbatas.",
      coverUrl: img("wa-class-women"),
      content: p(
        "Yugma Foundation kembali membuka pendaftaran <strong>Kelas Bahasa Jepang & Program SSW</strong> untuk batch akhir tahun. Program ini dirancang bagi peserta yang ingin berkarier di Jepang, termasuk yang belum pernah belajar bahasa Jepang sama sekali.",
        "Selama 6 bulan, peserta akan belajar bahasa Jepang dari level dasar (N5 menuju N4), mempersiapkan ujian JFT (A2) dan SSW (Tokutei Ginou), serta mendapatkan pembekalan budaya kerja dan etika di Jepang. Peserta yang lulus akan didampingi dalam proses job matching dengan perusahaan di Jepang.",
        "<h2>Cara mendaftar</h2>",
        `Informasi lengkap mengenai biaya, fasilitas, dan skema pembayaran tersedia di halaman <a href="/lowongan/kelas-bahasa-jepang-program-ssw">detail program</a>. Pendaftaran dan konsultasi dapat dilakukan melalui WhatsApp 0815-7000-942.`,
      ),
      status: "published",
      publishedAt: day("2026-12-12"),
    },
    {
      slug: "foto-bersama-peserta-dan-mitra-di-uptd-blk-kota-bogor",
      title: "Kebersamaan Peserta dan Mitra di UPTD Balai Latihan Kerja Kota Bogor",
      category: "kegiatan",
      excerpt: "Peserta pelatihan, pengurus Yugma Foundation, dan jajaran mitra berkumpul di UPTD BLK Disnaker Kota Bogor, pusat kegiatan pelatihan yayasan.",
      coverUrl: img("wa-blk-1"),
      content: p(
        "Peserta pelatihan, pengurus Yugma Foundation, dan jajaran mitra berkumpul di depan gedung UPTD Balai Latihan Kerja Dinas Tenaga Kerja Kota Bogor. Gedung BLK menjadi pusat kegiatan pelatihan yayasan, mulai dari kelas bahasa hingga pelatihan keterampilan kerja.",
        figure("wa-blk-2", "Foto bersama di UPTD Balai Latihan Kerja Kota Bogor"),
        "Kegiatan ini sekaligus mempererat sinergi antara yayasan, pemerintah daerah, dan para peserta yang sedang mempersiapkan diri untuk bekerja di luar negeri.",
      ),
      status: "published",
      publishedAt: day("2026-11-12"),
    },
    {
      slug: "pelepasan-cpmi-kota-bogor",
      title: "Pelepasan CPMI Kota Bogor Menuju Lapangan Kerja di Luar Negeri",
      category: "kegiatan",
      excerpt: "Calon Pekerja Migran Indonesia (CPMI) asal Kota Bogor dilepas secara resmi untuk menempuh karier di luar negeri.",
      coverUrl: img("act-pelepasan-2"),
      content: p(
        "Calon Pekerja Migran Indonesia (CPMI) asal Kota Bogor mengikuti acara pelepasan resmi sebelum berangkat menuju lapangan kerja di luar negeri. Kegiatan ini menjadi penanda bahwa para peserta telah menuntaskan rangkaian pelatihan dan persiapan.",
        figure("act-pelepasan-1", "Peserta pelepasan CPMI Kota Bogor"),
        "Yugma Foundation berkomitmen memastikan setiap proses penempatan berjalan aman, profesional, dan sesuai ketentuan, melalui kemitraan dengan pemerintah dan P3MI resmi.",
      ),
      status: "published",
      publishedAt: day("2026-10-28"),
    },
    {
      slug: "pembinaan-kedisiplinan-peserta-pelatihan",
      title: "Peserta Pelatihan Ikuti Pembinaan Fisik dan Kedisiplinan",
      category: "kegiatan",
      excerpt: "Sebagai bagian dari kesiapan mental, peserta pelatihan mengikuti sesi pembinaan fisik dan kedisiplinan di lapangan.",
      coverUrl: img("wa-field-training"),
      content: p(
        "Kesiapan kerja tidak hanya soal keterampilan dan bahasa. Peserta pelatihan Yugma Foundation juga mengikuti sesi pembinaan fisik dan kedisiplinan di lapangan sebagai bagian dari pembentukan karakter dan kesiapan mental.",
        "Disiplin, kerja sama tim, dan tanggung jawab adalah nilai yang dibutuhkan di tempat kerja internasional, sejalan dengan misi yayasan menyiapkan migrasi yang aman dari hulu ke hilir.",
      ),
      status: "published",
      publishedAt: day("2026-10-15"),
    },
    {
      slug: "launching-pelatihan-cpmi-kota-bogor-2026",
      title: "Launching Pelatihan CPMI Kota Bogor Tahun Anggaran 2026",
      category: "berita",
      excerpt: "Dinas Tenaga Kerja Kota Bogor melalui UPTD Balai Latihan Kerja meluncurkan Pelatihan CPMI Tahun Anggaran 2026 bersama Yugma Foundation.",
      coverUrl: img("act-launching-3"),
      content: p(
        "Dinas Tenaga Kerja Kota Bogor melalui UPTD Balai Latihan Kerja meluncurkan program Pelatihan Calon Pekerja Migran Indonesia (CPMI) Tahun Anggaran 2026. Yugma Foundation turut ambil bagian sebagai mitra dalam penyelenggaraan pelatihan.",
        figure("act-launching-1", "Foto bersama pada acara launching pelatihan CPMI"),
        "Program ini menjadi wujud sinergi antara pemerintah daerah dan yayasan untuk meningkatkan kualitas sumber daya manusia Kota Bogor agar siap bersaing di pasar kerja global.",
      ),
      status: "published",
      publishedAt: day("2026-09-22"),
    },
    {
      slug: "seleksi-dan-wawancara-calon-peserta",
      title: "Seleksi dan Wawancara Calon Peserta Program Kerja Luar Negeri",
      category: "berita",
      excerpt: "Tahap seleksi berupa pemeriksaan dokumen dan wawancara digelar untuk memastikan kandidat sesuai dengan kebutuhan pengguna kerja.",
      coverUrl: img("act-interview-1"),
      content: p(
        "Sebelum mengikuti pelatihan, calon peserta menjalani tahap seleksi yang meliputi pemeriksaan dokumen dan wawancara. Tahap ini memastikan setiap kandidat memiliki minat, kompetensi awal, dan kesiapan yang sesuai dengan kebutuhan pengguna kerja di negara tujuan.",
        figure("act-interview-3", "Wawancara calon peserta"),
        "Proses seleksi dilakukan secara transparan dan tanpa perantara, sesuai prinsip zero middleman yang dipegang Yugma Foundation.",
      ),
      status: "published",
      publishedAt: day("2026-09-10"),
    },
  ];
  await db.insert(s.posts).values(rows);
  console.log(`• posts: ${rows.length}`);
}

async function seedGallery() {
  if (!(await isEmpty(s.galleryItems))) return console.log("• gallery: sudah ada, dilewati");
  const rows: [string, string, (typeof s.GALLERY_CATEGORIES)[number], number, number][] = [
    ["wa-blk-1", "Foto bersama di UPTD BLK Kota Bogor", "kemitraan", 1600, 1200],
    ["wa-uniform", "Peserta pelatihan angkatan terbaru", "pelatihan", 960, 1280],
    ["wa-class-women", "Suasana kelas pelatihan", "pelatihan", 1600, 901],
    ["wa-class-men", "Peserta kelas pelatihan", "pelatihan", 1600, 901],
    ["wa-field-training", "Pembinaan fisik dan kedisiplinan", "pelatihan", 1600, 720],
    ["wa-group-hall", "Pertemuan peserta dan pengurus", "kegiatan", 1280, 960],
    ["act-pelepasan-2", "Pelepasan CPMI Kota Bogor", "pelepasan", 1440, 810],
    ["act-pelepasan-1", "Peserta pelepasan CPMI", "pelepasan", 960, 540],
    ["act-launching-3", "Launching Pelatihan CPMI Kota Bogor TA 2026", "kegiatan", 700, 394],
    ["act-launching-1", "Foto bersama launching pelatihan", "kemitraan", 760, 428],
    ["act-launching-2", "Peserta launching pelatihan", "kegiatan", 753, 424],
    ["act-launching-4", "Sambutan pada acara launching", "kegiatan", 704, 396],
    ["act-interview-1", "Seleksi dokumen calon peserta", "kegiatan", 596, 448],
    ["act-interview-3", "Wawancara calon peserta", "kegiatan", 578, 433],
    ["act-interview-4", "Antrean pendaftaran peserta", "kegiatan", 583, 437],
    ["act-class-1", "Kelas pembekalan peserta", "pelatihan", 725, 407],
    ["founder-suherlan-stage", "Pendiri Yugma Foundation saat memberikan materi", "kegiatan", 960, 1440],
  ];
  await db.insert(s.galleryItems).values(
    rows.map(([name, title, category, width, height], i) => ({ title, category, imageUrl: img(name), width, height, sortOrder: i })),
  );
  console.log(`• gallery: ${rows.length}`);
}

async function seedMedia() {
  if (!(await isEmpty(s.media))) return;
  const names = [
    "poster-malaysia", "poster-turki", "poster-bahasa-jepang", "poster-austria", "poster-barista-saudi", "poster-luxembourg",
    "poster-nz-farmer", "poster-brunei", "poster-albania-cook", "poster-albania-mekanik", "poster-albania-besi", "poster-jepang-ssw",
    "poster-jepang-manufaktur", "poster-haneda", "wa-blk-1", "wa-blk-2", "wa-uniform", "wa-class-women", "wa-class-men",
    "wa-field-training", "wa-group-hall", "act-pelepasan-1", "act-pelepasan-2", "act-launching-1", "act-launching-2",
    "act-launching-3", "act-launching-4", "act-interview-1", "act-interview-2", "act-interview-3", "act-interview-4", "act-class-1",
    "program-agri", "program-spa",
  ];
  await db.insert(s.media).values(
    names.map((n) => ({ key: `seed/${n}.webp`, url: img(n), filename: `${n}.webp`, contentType: "image/webp", size: 0 })),
  );
  console.log(`• media: ${names.length}`);
}

async function main() {
  if (reset) {
    await db.execute(
      sql`truncate table posts, jobs, destinations, gallery_items, team_members, partners, media, settings restart identity`,
    );
    console.log("• tabel konten dikosongkan");
  }
  await seedAdmin();
  await seedSettings();
  await seedDestinations();
  await seedTeam();
  await seedPartners();
  await seedJobs();
  await seedPosts();
  await seedGallery();
  await seedMedia();
  console.log("Selesai.");
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
