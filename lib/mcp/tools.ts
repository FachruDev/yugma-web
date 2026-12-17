import "server-only";
import type { McpServer } from "@modelcontextprotocol/server";
import { and, asc, count, desc, eq, ilike, ne, or, type SQL } from "drizzle-orm";
import { marked } from "marked";
import { revalidateTag } from "next/cache";
import { z } from "zod";
import { COUNTRIES } from "@/lib/countries";
import { uniqueSlug } from "@/lib/data/admin";
import { TAGS } from "@/lib/data/public";
import { db } from "@/lib/db";
import {
  GALLERY_CATEGORIES,
  JOB_STATUS,
  JOB_TYPES,
  PARTNER_TYPES,
  POST_CATEGORIES,
  TEAM_GROUPS,
  destinations,
  galleryItems,
  jobs,
  messages,
  partners,
  posts,
  settings,
  teamMembers,
} from "@/lib/db/schema";
import { storeImage } from "@/lib/images";
import { safeFetch } from "@/lib/net";
import type { McpUser } from "@/lib/oauth";
import { sanitizeRichText } from "@/lib/sanitize";
import { DEFAULT_SETTINGS } from "@/lib/settings";
import { fromDateTimeInput } from "@/lib/utils";

type Ctx = { http?: { authInfo?: { extra?: Record<string, unknown> } } };

function userOf(ctx: Ctx): McpUser {
  const user = ctx.http?.authInfo?.extra?.user as McpUser | undefined;
  if (!user) throw new Error("Tidak terautentikasi.");
  return user;
}

const ok = (data: unknown) => ({ content: [{ type: "text" as const, text: JSON.stringify(data, null, 2) }] });
const fail = (message: string) => ({ content: [{ type: "text" as const, text: message }], isError: true });

/** Rich text from AI clients: Markdown by default, HTML accepted. Always sanitized. */
function toHtml(content: string, format: "markdown" | "html") {
  const html = format === "html" ? content : (marked.parse(content, { async: false, gfm: true, breaks: false }) as string);
  return sanitizeRichText(html);
}

const refresh = (...tags: string[]) => tags.forEach((t) => revalidateTag(t, { expire: 0 }));

const httpsUrl = z.url({ protocol: /^https$/ }).describe("URL gambar https. Unggah dulu dengan upload_image bila gambar belum ada di situs.");
const contentFormat = z.enum(["markdown", "html"]).default("markdown").describe("Format isi konten. Default markdown.");
const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Format tanggal YYYY-MM-DD");
const lines = z.array(z.string().min(1).max(300)).max(40);

export function registerCmsTools(server: McpServer) {
  /* ───────────── Overview ───────────── */
  server.registerTool(
    "get_overview",
    {
      title: "Ringkasan CMS",
      description:
        "Ringkasan isi CMS Yugma Foundation: jumlah berita, lowongan, foto, pesan belum dibaca, serta daftar nilai yang valid (kategori, status, kode negara). Panggil ini dulu sebelum menambah konten.",
      inputSchema: z.object({}),
      annotations: { readOnlyHint: true },
    },
    async () => {
      const [[p], [pd], [j], [g], [m]] = await Promise.all([
        db.select({ n: count() }).from(posts).where(eq(posts.status, "published")),
        db.select({ n: count() }).from(posts).where(eq(posts.status, "draft")),
        db.select({ n: count() }).from(jobs).where(eq(jobs.status, "open")),
        db.select({ n: count() }).from(galleryItems),
        db.select({ n: count() }).from(messages).where(eq(messages.isRead, false)),
      ]);
      return ok({
        counts: { posts_published: p.n, posts_draft: pd.n, jobs_open: j.n, gallery_photos: g.n, unread_messages: m.n },
        valid_values: {
          post_category: POST_CATEGORIES,
          job_type: JOB_TYPES,
          job_status: JOB_STATUS,
          gallery_category: GALLERY_CATEGORIES,
          team_group: TEAM_GROUPS,
          partner_type: PARTNER_TYPES,
          country_codes: COUNTRIES,
        },
        notes: [
          "Konten baru dibuat sebagai draf kecuali status 'published' (berita) atau 'open' (lowongan) diminta.",
          "Isi berita/lowongan ditulis dalam Markdown (atau HTML) dan dibersihkan otomatis.",
          "Gambar harus diunggah dulu dengan upload_image, lalu URL hasilnya dipakai di cover_image_url / poster_url / image_url.",
        ],
      });
    },
  );

  /* ───────────── Images ───────────── */
  server.registerTool(
    "upload_image",
    {
      title: "Unggah gambar",
      description:
        "Unggah gambar ke penyimpanan situs dari URL https publik atau data base64 (maks. 8 MB). Gambar otomatis dikompres ke WebP. Mengembalikan URL yang dipakai untuk sampul berita, poster lowongan, atau foto galeri.",
      inputSchema: z
        .object({
          source_url: z.url({ protocol: /^https$/ }).optional().describe("URL https gambar sumber"),
          base64: z.string().max(12_000_000).optional().describe("Isi gambar dalam base64 (tanpa prefix data:)"),
          filename: z.string().max(100).default("gambar").describe("Nama berkas untuk pustaka media"),
        })
        .refine((v) => Boolean(v.source_url) !== Boolean(v.base64), "Isi salah satu: source_url atau base64."),
    },
    async ({ source_url, base64, filename }, ctx) => {
      const user = userOf(ctx);
      try {
        let bytes: Uint8Array;
        if (source_url) {
          const res = await safeFetch(source_url, { maxBytes: 8 * 1024 * 1024, accept: "image/*" });
          if (!res.contentType.startsWith("image/")) return fail("URL tersebut bukan gambar.");
          bytes = res.body;
        } else {
          bytes = new Uint8Array(Buffer.from(base64!, "base64"));
          if (bytes.byteLength > 8 * 1024 * 1024) return fail("Gambar lebih dari 8 MB.");
        }
        return ok(await storeImage(bytes, filename, user.id));
      } catch (e) {
        return fail(`Gagal mengunggah gambar: ${e instanceof Error ? e.message : "galat"}`);
      }
    },
  );

  /* ───────────── Posts ───────────── */
  server.registerTool(
    "list_posts",
    {
      title: "Daftar berita",
      description: "Daftar berita/pengumuman/kegiatan, terbaru dulu. Bisa difilter status, kategori, dan kata kunci judul.",
      inputSchema: z.object({
        status: z.enum(["draft", "published"]).optional(),
        category: z.enum(POST_CATEGORIES).optional(),
        search: z.string().max(100).optional(),
        limit: z.number().int().min(1).max(50).default(20),
      }),
      annotations: { readOnlyHint: true },
    },
    async ({ status, category, search, limit }) => {
      const where: SQL[] = [];
      if (status) where.push(eq(posts.status, status));
      if (category) where.push(eq(posts.category, category));
      if (search) where.push(ilike(posts.title, `%${search}%`));
      const rows = await db
        .select({ id: posts.id, slug: posts.slug, title: posts.title, category: posts.category, status: posts.status, featured: posts.featured, published_at: posts.publishedAt })
        .from(posts)
        .where(where.length ? and(...where) : undefined)
        .orderBy(desc(posts.updatedAt))
        .limit(limit);
      return ok(rows.map((r) => ({ ...r, url: `/berita/${r.slug}` })));
    },
  );

  server.registerTool(
    "get_post",
    {
      title: "Detail berita",
      description: "Ambil satu berita lengkap (termasuk isi HTML) berdasarkan id atau slug.",
      inputSchema: z.object({ id: z.number().int().optional(), slug: z.string().optional() }).refine((v) => v.id || v.slug, "Isi id atau slug."),
      annotations: { readOnlyHint: true },
    },
    async ({ id, slug }) => {
      const [row] = await db.select().from(posts).where(id ? eq(posts.id, id) : eq(posts.slug, slug!)).limit(1);
      return row ? ok(row) : fail("Berita tidak ditemukan.");
    },
  );

  const postFields = {
    excerpt: z.string().max(400).optional().describe("Ringkasan 1–2 kalimat untuk kartu berita"),
    content: z.string().max(100_000).optional().describe("Isi berita"),
    content_format: contentFormat,
    category: z.enum(POST_CATEGORIES).optional(),
    status: z.enum(["draft", "published"]).optional(),
    featured: z.boolean().optional().describe("Sematkan sebagai sorotan di beranda (hanya satu berita)"),
    cover_image_url: httpsUrl.optional(),
    published_at: z.string().optional().describe("Tanggal terbit, format YYYY-MM-DD atau YYYY-MM-DDTHH:mm (WIB)"),
    slug: z.string().max(80).optional(),
  };

  server.registerTool(
    "create_post",
    {
      title: "Buat berita",
      description: "Buat berita, pengumuman, atau liputan kegiatan baru. Default disimpan sebagai draf agar bisa ditinjau di panel admin.",
      inputSchema: z.object({ title: z.string().min(5).max(200), ...postFields }),
    },
    async (input, ctx) => {
      const user = userOf(ctx);
      const status = input.status ?? "draft";
      const content = input.content ? toHtml(input.content, input.content_format) : "";
      if (status === "published" && !content) return fail("Isi berita wajib diisi untuk diterbitkan.");
      const [row] = await db
        .insert(posts)
        .values({
          title: input.title,
          slug: await uniqueSlug(posts, input.slug || input.title),
          excerpt: input.excerpt ?? "",
          content,
          category: input.category ?? "berita",
          status,
          featured: input.featured ?? false,
          coverUrl: input.cover_image_url ?? null,
          publishedAt: (input.published_at && fromDateTimeInput(input.published_at)) || (status === "published" ? new Date() : null),
          authorId: user.id,
        })
        .returning({ id: posts.id, slug: posts.slug, status: posts.status });
      if (input.featured) await db.update(posts).set({ featured: false }).where(ne(posts.id, row.id));
      refresh(TAGS.posts);
      return ok({ ...row, public_url: row.status === "published" ? `/berita/${row.slug}` : null, admin_url: `/admin/berita/${row.id}` });
    },
  );

  server.registerTool(
    "update_post",
    {
      title: "Ubah berita",
      description: "Ubah berita yang ada. Hanya kolom yang dikirim yang diubah. Gunakan status 'published' untuk menerbitkan.",
      inputSchema: z.object({ id: z.number().int(), title: z.string().min(5).max(200).optional(), ...postFields }),
    },
    async ({ id, ...input }) => {
      const [current] = await db.select().from(posts).where(eq(posts.id, id)).limit(1);
      if (!current) return fail("Berita tidak ditemukan.");
      const patch: Partial<typeof posts.$inferInsert> = {};
      if (input.title) patch.title = input.title;
      if (input.slug) patch.slug = await uniqueSlug(posts, input.slug, id);
      if (input.excerpt !== undefined) patch.excerpt = input.excerpt;
      if (input.content !== undefined) patch.content = toHtml(input.content, input.content_format);
      if (input.category) patch.category = input.category;
      if (input.featured !== undefined) patch.featured = input.featured;
      if (input.cover_image_url) patch.coverUrl = input.cover_image_url;
      if (input.published_at) patch.publishedAt = fromDateTimeInput(input.published_at);
      if (input.status) {
        patch.status = input.status;
        if (input.status === "published" && !current.publishedAt && !patch.publishedAt) patch.publishedAt = new Date();
      }
      const [row] = await db.update(posts).set(patch).where(eq(posts.id, id)).returning({ id: posts.id, slug: posts.slug, status: posts.status });
      if (input.featured) await db.update(posts).set({ featured: false }).where(ne(posts.id, id));
      refresh(TAGS.posts);
      return ok(row);
    },
  );

  server.registerTool(
    "delete_post",
    {
      title: "Hapus berita",
      description: "Hapus berita secara permanen. Pastikan pengguna sudah mengonfirmasi.",
      inputSchema: z.object({ id: z.number().int() }),
      annotations: { destructiveHint: true },
    },
    async ({ id }) => {
      const rows = await db.delete(posts).where(eq(posts.id, id)).returning({ id: posts.id, title: posts.title });
      refresh(TAGS.posts);
      return rows.length ? ok({ deleted: rows[0] }) : fail("Berita tidak ditemukan.");
    },
  );

  /* ───────────── Jobs ───────────── */
  server.registerTool(
    "list_jobs",
    {
      title: "Daftar lowongan",
      description: "Daftar lowongan kerja dan program pelatihan, terbaru dulu.",
      inputSchema: z.object({
        status: z.enum(JOB_STATUS).optional(),
        type: z.enum(JOB_TYPES).optional(),
        country_code: z.string().length(2).optional(),
        search: z.string().max(100).optional(),
        limit: z.number().int().min(1).max(50).default(20),
      }),
      annotations: { readOnlyHint: true },
    },
    async ({ status, type, country_code, search, limit }) => {
      const where: SQL[] = [];
      if (status) where.push(eq(jobs.status, status));
      if (type) where.push(eq(jobs.type, type));
      if (country_code) where.push(eq(jobs.countryCode, country_code.toUpperCase()));
      if (search) where.push(or(ilike(jobs.title, `%${search}%`), ilike(jobs.sector, `%${search}%`))!);
      const rows = await db
        .select({ id: jobs.id, slug: jobs.slug, title: jobs.title, type: jobs.type, status: jobs.status, country: jobs.country, sector: jobs.sector, salary: jobs.salary, deadline: jobs.deadline })
        .from(jobs)
        .where(where.length ? and(...where) : undefined)
        .orderBy(desc(jobs.updatedAt))
        .limit(limit);
      return ok(rows.map((r) => ({ ...r, url: `/lowongan/${r.slug}` })));
    },
  );

  server.registerTool(
    "get_job",
    {
      title: "Detail lowongan",
      description: "Ambil satu lowongan lengkap berdasarkan id atau slug.",
      inputSchema: z.object({ id: z.number().int().optional(), slug: z.string().optional() }).refine((v) => v.id || v.slug, "Isi id atau slug."),
      annotations: { readOnlyHint: true },
    },
    async ({ id, slug }) => {
      const [row] = await db.select().from(jobs).where(id ? eq(jobs.id, id) : eq(jobs.slug, slug!)).limit(1);
      return row ? ok(row) : fail("Lowongan tidak ditemukan.");
    },
  );

  const jobFields = {
    type: z.enum(JOB_TYPES).optional().describe("kerja = lowongan kerja, pelatihan = program pelatihan/kelas"),
    country_code: z.string().length(2).optional().describe("Kode negara ISO 2 huruf, mis. JP, TR, NZ. Lihat get_overview."),
    country_name: z.string().max(60).optional().describe("Nama negara dalam bahasa Indonesia (opsional, otomatis dari kode)"),
    location: z.string().max(120).optional(),
    sector: z.string().max(80).optional(),
    summary: z.string().max(400).optional().describe("1–2 kalimat untuk kartu lowongan"),
    positions: lines.optional(),
    requirements: lines.optional(),
    benefits: lines.optional(),
    salary: z.string().max(80).optional().describe("Teks gaji/biaya, mis. 'Min. 36.000 Lira/bulan'"),
    quota: z.string().max(60).optional(),
    deadline: isoDate.optional(),
    content: z.string().max(60_000).optional().describe("Keterangan tambahan"),
    content_format: contentFormat,
    poster_url: httpsUrl.optional(),
    status: z.enum(JOB_STATUS).optional(),
    featured: z.boolean().optional(),
    slug: z.string().max(80).optional(),
  };

  server.registerTool(
    "create_job",
    {
      title: "Buat lowongan",
      description: "Tambah lowongan kerja luar negeri atau program pelatihan. Default status draf agar bisa ditinjau; gunakan status 'open' untuk langsung tayang.",
      inputSchema: z.object({ title: z.string().min(5).max(200), ...jobFields, country_code: z.string().length(2) }),
    },
    async (input) => {
      const code = input.country_code.toUpperCase();
      const country = input.country_name || COUNTRIES[code];
      if (!country) return fail(`Kode negara ${code} tidak dikenal. Isi country_name juga.`);
      const status = input.status ?? "draft";
      const [row] = await db
        .insert(jobs)
        .values({
          title: input.title,
          slug: await uniqueSlug(jobs, input.slug || input.title),
          type: input.type ?? "kerja",
          country,
          countryCode: code,
          location: input.location ?? "",
          sector: input.sector ?? "",
          summary: input.summary ?? "",
          positions: input.positions ?? [],
          requirements: input.requirements ?? [],
          benefits: input.benefits ?? [],
          salary: input.salary ?? "",
          quota: input.quota ?? "",
          deadline: input.deadline ?? null,
          content: input.content ? toHtml(input.content, input.content_format) : "",
          posterUrl: input.poster_url ?? null,
          status,
          featured: input.featured ?? false,
          publishedAt: status === "draft" ? null : new Date(),
        })
        .returning({ id: jobs.id, slug: jobs.slug, status: jobs.status });
      refresh(TAGS.jobs);
      return ok({ ...row, public_url: row.status !== "draft" ? `/lowongan/${row.slug}` : null, admin_url: `/admin/lowongan/${row.id}` });
    },
  );

  server.registerTool(
    "update_job",
    {
      title: "Ubah lowongan",
      description: "Ubah lowongan yang ada. Hanya kolom yang dikirim yang diubah. Status: draft, open (dibuka), closed (ditutup).",
      inputSchema: z.object({ id: z.number().int(), title: z.string().min(5).max(200).optional(), ...jobFields }),
    },
    async ({ id, ...input }) => {
      const [current] = await db.select().from(jobs).where(eq(jobs.id, id)).limit(1);
      if (!current) return fail("Lowongan tidak ditemukan.");
      const patch: Partial<typeof jobs.$inferInsert> = {};
      if (input.title) patch.title = input.title;
      if (input.slug) patch.slug = await uniqueSlug(jobs, input.slug, id);
      if (input.type) patch.type = input.type;
      if (input.country_code) {
        patch.countryCode = input.country_code.toUpperCase();
        patch.country = input.country_name || COUNTRIES[patch.countryCode] || current.country;
      } else if (input.country_name) patch.country = input.country_name;
      for (const k of ["location", "sector", "summary", "salary", "quota"] as const) if (input[k] !== undefined) patch[k] = input[k];
      for (const k of ["positions", "requirements", "benefits"] as const) if (input[k]) patch[k] = input[k];
      if (input.deadline) patch.deadline = input.deadline;
      if (input.content !== undefined) patch.content = toHtml(input.content, input.content_format);
      if (input.poster_url) patch.posterUrl = input.poster_url;
      if (input.featured !== undefined) patch.featured = input.featured;
      if (input.status) {
        patch.status = input.status;
        if (input.status !== "draft" && !current.publishedAt) patch.publishedAt = new Date();
      }
      const [row] = await db.update(jobs).set(patch).where(eq(jobs.id, id)).returning({ id: jobs.id, slug: jobs.slug, status: jobs.status });
      refresh(TAGS.jobs);
      return ok(row);
    },
  );

  server.registerTool(
    "delete_job",
    {
      title: "Hapus lowongan",
      description: "Hapus lowongan secara permanen. Untuk sekadar menutup pendaftaran, gunakan update_job dengan status 'closed'.",
      inputSchema: z.object({ id: z.number().int() }),
      annotations: { destructiveHint: true },
    },
    async ({ id }) => {
      const rows = await db.delete(jobs).where(eq(jobs.id, id)).returning({ id: jobs.id, title: jobs.title });
      refresh(TAGS.jobs);
      return rows.length ? ok({ deleted: rows[0] }) : fail("Lowongan tidak ditemukan.");
    },
  );

  /* ───────────── Gallery ───────────── */
  server.registerTool(
    "list_gallery",
    {
      title: "Daftar foto galeri",
      description: "Daftar foto di galeri situs.",
      inputSchema: z.object({ category: z.enum(GALLERY_CATEGORIES).optional(), limit: z.number().int().min(1).max(100).default(30) }),
      annotations: { readOnlyHint: true },
    },
    async ({ category, limit }) =>
      ok(
        await db
          .select({ id: galleryItems.id, title: galleryItems.title, category: galleryItems.category, image_url: galleryItems.imageUrl, taken_at: galleryItems.takenAt })
          .from(galleryItems)
          .where(category ? eq(galleryItems.category, category) : undefined)
          .orderBy(asc(galleryItems.sortOrder), desc(galleryItems.id))
          .limit(limit),
      ),
  );

  server.registerTool(
    "add_gallery_photo",
    {
      title: "Tambah foto galeri",
      description: "Tambah foto ke galeri. Unggah dulu gambarnya dengan upload_image lalu kirim URL-nya di sini.",
      inputSchema: z.object({
        image_url: httpsUrl,
        title: z.string().min(2).max(160),
        caption: z.string().max(400).optional(),
        category: z.enum(GALLERY_CATEGORIES).default("kegiatan"),
        taken_at: isoDate.optional(),
        width: z.number().int().optional(),
        height: z.number().int().optional(),
      }),
    },
    async (input) => {
      const [row] = await db
        .insert(galleryItems)
        .values({
          imageUrl: input.image_url,
          title: input.title,
          caption: input.caption ?? "",
          category: input.category,
          takenAt: input.taken_at ?? null,
          width: input.width ?? null,
          height: input.height ?? null,
        })
        .returning({ id: galleryItems.id });
      refresh(TAGS.gallery);
      return ok({ id: row.id, admin_url: "/admin/galeri" });
    },
  );

  server.registerTool(
    "delete_gallery_photo",
    {
      title: "Hapus foto galeri",
      description: "Hapus satu foto dari galeri.",
      inputSchema: z.object({ id: z.number().int() }),
      annotations: { destructiveHint: true },
    },
    async ({ id }) => {
      const rows = await db.delete(galleryItems).where(eq(galleryItems.id, id)).returning({ id: galleryItems.id });
      refresh(TAGS.gallery);
      return rows.length ? ok({ deleted: id }) : fail("Foto tidak ditemukan.");
    },
  );

  /* ───────────── Team, partners, destinations ───────────── */
  server.registerTool(
    "list_team",
    { title: "Daftar tim", description: "Daftar pendiri, tim, dan fasilitator.", inputSchema: z.object({}), annotations: { readOnlyHint: true } },
    async () => ok(await db.select().from(teamMembers).orderBy(asc(teamMembers.sortOrder), asc(teamMembers.id))),
  );

  server.registerTool(
    "save_team_member",
    {
      title: "Simpan anggota tim",
      description: "Tambah anggota tim baru, atau ubah yang ada bila id dikirim.",
      inputSchema: z.object({
        id: z.number().int().optional(),
        name: z.string().min(2).max(120),
        role: z.string().min(2).max(120),
        group: z.enum(TEAM_GROUPS).default("tim"),
        bio: z.string().max(1000).optional(),
        experience: lines.optional(),
        photo_url: httpsUrl.optional(),
        sort_order: z.number().int().optional(),
      }),
    },
    async ({ id, photo_url, sort_order, ...input }) => {
      const values = { ...input, bio: input.bio ?? "", experience: input.experience ?? [], ...(photo_url ? { photoUrl: photo_url } : {}), ...(sort_order !== undefined ? { sortOrder: sort_order } : {}) };
      const [row] = id
        ? await db.update(teamMembers).set(values).where(eq(teamMembers.id, id)).returning({ id: teamMembers.id })
        : await db.insert(teamMembers).values(values).returning({ id: teamMembers.id });
      refresh(TAGS.team);
      return row ? ok(row) : fail("Anggota tidak ditemukan.");
    },
  );

  server.registerTool(
    "list_partners",
    { title: "Daftar mitra", description: "Daftar mitra pemerintah, P3MI, dan lainnya.", inputSchema: z.object({}), annotations: { readOnlyHint: true } },
    async () => ok(await db.select().from(partners).orderBy(asc(partners.sortOrder), asc(partners.id))),
  );

  server.registerTool(
    "save_partner",
    {
      title: "Simpan mitra",
      description: "Tambah mitra baru, atau ubah yang ada bila id dikirim.",
      inputSchema: z.object({
        id: z.number().int().optional(),
        name: z.string().min(2).max(160),
        type: z.enum(PARTNER_TYPES).default("lainnya"),
        logo_url: httpsUrl.optional(),
        website: z.url().optional(),
        sort_order: z.number().int().optional(),
      }),
    },
    async ({ id, logo_url, website, sort_order, ...input }) => {
      const values = { ...input, ...(logo_url ? { logoUrl: logo_url } : {}), ...(website ? { website } : {}), ...(sort_order !== undefined ? { sortOrder: sort_order } : {}) };
      const [row] = id
        ? await db.update(partners).set(values).where(eq(partners.id, id)).returning({ id: partners.id })
        : await db.insert(partners).values(values).returning({ id: partners.id });
      refresh(TAGS.partners);
      return row ? ok(row) : fail("Mitra tidak ditemukan.");
    },
  );

  server.registerTool(
    "list_destinations",
    { title: "Daftar negara tujuan", description: "Daftar negara tujuan beserta bidang pekerjaannya.", inputSchema: z.object({}), annotations: { readOnlyHint: true } },
    async () => ok(await db.select().from(destinations).orderBy(asc(destinations.sortOrder), asc(destinations.name))),
  );

  server.registerTool(
    "save_destination",
    {
      title: "Simpan negara tujuan",
      description: "Tambah negara tujuan, atau ubah yang ada bila id dikirim.",
      inputSchema: z.object({
        id: z.number().int().optional(),
        country_code: z.string().length(2),
        name: z.string().max(60).optional(),
        region: z.string().max(60).optional(),
        sectors: lines.optional(),
        sort_order: z.number().int().optional(),
      }),
    },
    async ({ id, country_code, name, region, sectors, sort_order }) => {
      const code = country_code.toUpperCase();
      const values = {
        countryCode: code,
        name: name || COUNTRIES[code] || code,
        ...(region !== undefined ? { region } : {}),
        ...(sectors ? { sectors } : {}),
        ...(sort_order !== undefined ? { sortOrder: sort_order } : {}),
      };
      const [row] = id
        ? await db.update(destinations).set(values).where(eq(destinations.id, id)).returning({ id: destinations.id })
        : await db.insert(destinations).values(values).returning({ id: destinations.id });
      refresh(TAGS.destinations);
      return row ? ok(row) : fail("Negara tidak ditemukan.");
    },
  );

  /* ───────────── Announcement & messages ───────────── */
  server.registerTool(
    "update_announcement",
    {
      title: "Ubah pengumuman",
      description: "Ubah bar pengumuman di bagian paling atas situs (mis. untuk info pendaftaran terbaru).",
      inputSchema: z.object({
        enabled: z.boolean(),
        text: z.string().max(200).optional(),
        link_label: z.string().max(40).optional(),
        href: z.string().max(200).optional().describe("Tautan, mis. /lowongan/slug-lowongan"),
      }),
    },
    async ({ enabled, text, link_label, href }) => {
      const [row] = await db.select().from(settings).where(eq(settings.key, "announcement")).limit(1);
      const current = { ...DEFAULT_SETTINGS.announcement, ...((row?.value as object) ?? {}) };
      const value = { ...current, enabled, ...(text !== undefined ? { text } : {}), ...(link_label !== undefined ? { linkLabel: link_label } : {}), ...(href !== undefined ? { href } : {}) };
      await db.insert(settings).values({ key: "announcement", value }).onConflictDoUpdate({ target: settings.key, set: { value } });
      refresh(TAGS.settings);
      return ok(value);
    },
  );

  server.registerTool(
    "list_messages",
    {
      title: "Pesan masuk",
      description: "Baca pesan dari formulir kontak situs.",
      inputSchema: z.object({ unread_only: z.boolean().default(true), limit: z.number().int().min(1).max(50).default(20) }),
      annotations: { readOnlyHint: true },
    },
    async ({ unread_only, limit }) =>
      ok(
        await db
          .select({ id: messages.id, name: messages.name, email: messages.email, phone: messages.phone, topic: messages.topic, body: messages.body, is_read: messages.isRead, created_at: messages.createdAt })
          .from(messages)
          .where(unread_only ? eq(messages.isRead, false) : undefined)
          .orderBy(desc(messages.createdAt))
          .limit(limit),
      ),
  );
}
