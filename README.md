# Yugma Foundation — Web Profil & CMS

Situs profil **Yayasan Yugma Jaya Nitya (Yugma Foundation)** dengan panel admin untuk mengelola berita, lowongan, galeri, tim, mitra, negara tujuan, pesan masuk, dan pengaturan situs.

**Stack:** Next.js 16 (App Router, Cache Components, Partial Prefetching) · React 19 · Tailwind CSS 4 · Drizzle ORM · Neon Postgres · Neon Object Storage · Vercel.

## Menjalankan di lokal

```bash
bun install
cp .env.example .env      # isi kredensial Neon
bun run db:migrate        # membuat tabel
bun run db:seed           # isi konten awal + akun admin pertama
bun run dev
```

Buka http://localhost:3000 untuk situs dan http://localhost:3000/admin untuk panel admin.

## Struktur

| Lokasi | Isi |
| --- | --- |
| `app/(site)` | Halaman publik: beranda, tentang, program, lowongan, berita, galeri, kontak |
| `app/admin` | Panel admin (login, dasbor, CRUD konten, pengaturan, pengguna) |
| `app/api/admin` | Upload gambar ke Neon Object Storage dan pustaka media |
| `lib/db/schema.ts` | Skema database (Drizzle) |
| `lib/data/public.ts` | Query publik yang di-cache (`"use cache"` + `cacheTag`) |
| `lib/auth` | Login berbasis sesi (scrypt + cookie httpOnly, sesi di database) |
| `scripts/seed.ts` | Konten awal dari company profile |

Konten publik di-cache dan otomatis diperbarui saat admin menyimpan perubahan (`updateTag`), jadi situs tetap cepat tanpa perlu deploy ulang.

## Deploy ke Vercel

1. Import repo ini di Vercel (framework: Next.js, package manager: Bun terdeteksi dari `bun.lock`).
2. Tambahkan environment variables: `DATABASE_URL`, `AWS_ENDPOINT_URL_S3`, `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, `AWS_REGION`, `S3_BUCKET`, dan `NEXT_PUBLIC_SITE_URL` (domain produksi).
3. Deploy. Migrasi database cukup dijalankan dari lokal dengan `bun run db:migrate` setiap ada perubahan skema.

## Panel admin

- **Admin** dapat mengelola semua hal termasuk pengguna; **editor** dapat mengelola konten.
- Gambar yang diunggah otomatis dikompres ke WebP (maks. 2000 px) dan disimpan di bucket publik.
- Login dibatasi 5 percobaan gagal per 15 menit per email.

## Integrasi AI (MCP)

Server MCP tersedia di `https://<domain>/api/mcp` (Streamable HTTP) dengan OAuth 2.1:

- Metadata: `/.well-known/oauth-protected-resource` dan `/.well-known/oauth-authorization-server`
- Pendaftaran klien lewat Client ID Metadata Document (CIMD) atau Dynamic Client Registration (`/api/oauth/register`)
- PKCE S256 wajib, token akses 1 jam, refresh token 30 hari (berotasi), bisa dicabut di **Admin → Integrasi AI**
- Persetujuan dilakukan oleh pengguna admin/editor di `/oauth/authorize`; AI bertindak atas nama pengguna tersebut

Panduan menghubungkan Claude, ChatGPT, Gemini CLI, dan klien lain ada di halaman **Admin → Integrasi AI**.
