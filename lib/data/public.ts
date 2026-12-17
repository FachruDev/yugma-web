import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { and, asc, count, desc, eq, ne, sql } from "drizzle-orm";
import { db } from "@/lib/db";
import {
  destinations,
  galleryItems,
  jobs,
  partners,
  posts,
  settings,
  teamMembers,
  type Job,
  type Post,
} from "@/lib/db/schema";
import { DEFAULT_SETTINGS, type SiteSettings } from "@/lib/settings";

/** Items published within this window get a "Baru" badge. */
const NEW_WINDOW_MS = 14 * 24 * 60 * 60 * 1000;

export const TAGS = {
  posts: "posts",
  jobs: "jobs",
  gallery: "gallery",
  team: "team",
  partners: "partners",
  destinations: "destinations",
  settings: "settings",
} as const;

export type PostCard = Pick<Post, "id" | "slug" | "title" | "excerpt" | "coverUrl" | "category" | "publishedAt" | "featured"> & {
  isNew: boolean;
};

export type JobCard = Pick<
  Job,
  | "id"
  | "slug"
  | "title"
  | "type"
  | "country"
  | "countryCode"
  | "location"
  | "sector"
  | "summary"
  | "positions"
  | "salary"
  | "quota"
  | "posterUrl"
  | "status"
  | "deadline"
  | "publishedAt"
  | "featured"
> & { isNew: boolean };

const postCardColumns = {
  id: posts.id,
  slug: posts.slug,
  title: posts.title,
  excerpt: posts.excerpt,
  coverUrl: posts.coverUrl,
  category: posts.category,
  publishedAt: posts.publishedAt,
  featured: posts.featured,
};

const jobCardColumns = {
  id: jobs.id,
  slug: jobs.slug,
  title: jobs.title,
  type: jobs.type,
  country: jobs.country,
  countryCode: jobs.countryCode,
  location: jobs.location,
  sector: jobs.sector,
  summary: jobs.summary,
  positions: jobs.positions,
  salary: jobs.salary,
  quota: jobs.quota,
  posterUrl: jobs.posterUrl,
  status: jobs.status,
  deadline: jobs.deadline,
  publishedAt: jobs.publishedAt,
  featured: jobs.featured,
};

function withIsNew<T extends { publishedAt: Date | null }>(rows: T[]): Array<T & { isNew: boolean }> {
  const now = Date.now();
  return rows.map((r) => ({ ...r, isNew: !!r.publishedAt && now - r.publishedAt.getTime() < NEW_WINDOW_MS }));
}

const publishedPost = eq(posts.status, "published");
const visibleJob = ne(jobs.status, "draft");

/* ───────────── Settings ───────────── */

export async function getSiteSettings(): Promise<SiteSettings> {
  "use cache";
  cacheLife("days");
  cacheTag(TAGS.settings);
  const rows = await db.select().from(settings);
  const merged = structuredClone(DEFAULT_SETTINGS) as SiteSettings;
  for (const row of rows) {
    const key = row.key as keyof SiteSettings;
    if (!(key in merged)) continue;
    const fallback = merged[key];
    (merged as Record<string, unknown>)[key] = Array.isArray(fallback)
      ? row.value
      : { ...(fallback as object), ...(row.value as object) };
  }
  return merged;
}

/* ───────────── Posts ───────────── */

export async function getLatestPosts(limit = 6): Promise<PostCard[]> {
  "use cache";
  cacheLife("hours");
  cacheTag(TAGS.posts);
  const rows = await db
    .select(postCardColumns)
    .from(posts)
    .where(publishedPost)
    .orderBy(desc(posts.featured), desc(posts.publishedAt))
    .limit(limit);
  return withIsNew(rows);
}

export const POSTS_PER_PAGE = 9;

export async function getPostsPage(category: string | null, page: number) {
  "use cache";
  cacheLife("hours");
  cacheTag(TAGS.posts);
  const where =
    category && ["berita", "kegiatan", "pengumuman"].includes(category)
      ? and(publishedPost, eq(posts.category, category as Post["category"]))
      : publishedPost;
  const [rows, [{ total }]] = await Promise.all([
    db
      .select(postCardColumns)
      .from(posts)
      .where(where)
      .orderBy(desc(posts.publishedAt))
      .limit(POSTS_PER_PAGE)
      .offset((page - 1) * POSTS_PER_PAGE),
    db.select({ total: count() }).from(posts).where(where),
  ]);
  return { items: withIsNew(rows), total, pages: Math.max(1, Math.ceil(total / POSTS_PER_PAGE)) };
}

export async function getPostBySlug(slug: string) {
  "use cache";
  cacheLife("hours");
  cacheTag(TAGS.posts, `post:${slug}`);
  const [row] = await db
    .select()
    .from(posts)
    .where(and(publishedPost, eq(posts.slug, slug)))
    .limit(1);
  return row ?? null;
}

export async function getRelatedPosts(slug: string, category: Post["category"], limit = 3): Promise<PostCard[]> {
  "use cache";
  cacheLife("hours");
  cacheTag(TAGS.posts);
  const rows = await db
    .select(postCardColumns)
    .from(posts)
    .where(and(publishedPost, ne(posts.slug, slug)))
    .orderBy(sql`case when ${posts.category} = ${category} then 0 else 1 end`, desc(posts.publishedAt))
    .limit(limit);
  return withIsNew(rows);
}

/* ───────────── Jobs ───────────── */

export async function getActiveJobs(limit?: number): Promise<JobCard[]> {
  "use cache";
  cacheLife("hours");
  cacheTag(TAGS.jobs);
  const query = db
    .select(jobCardColumns)
    .from(jobs)
    .where(eq(jobs.status, "open"))
    .orderBy(desc(jobs.featured), desc(jobs.publishedAt));
  const rows = limit ? await query.limit(limit) : await query;
  return withIsNew(rows);
}

export async function getAllJobs(): Promise<JobCard[]> {
  "use cache";
  cacheLife("hours");
  cacheTag(TAGS.jobs);
  const rows = await db
    .select(jobCardColumns)
    .from(jobs)
    .where(visibleJob)
    .orderBy(sql`case when ${jobs.status} = 'open' then 0 else 1 end`, desc(jobs.featured), desc(jobs.publishedAt));
  return withIsNew(rows);
}

export async function getJobBySlug(slug: string) {
  "use cache";
  cacheLife("hours");
  cacheTag(TAGS.jobs, `job:${slug}`);
  const [row] = await db
    .select()
    .from(jobs)
    .where(and(visibleJob, eq(jobs.slug, slug)))
    .limit(1);
  return row ?? null;
}

export async function getOtherJobs(slug: string, limit = 3): Promise<JobCard[]> {
  "use cache";
  cacheLife("hours");
  cacheTag(TAGS.jobs);
  const rows = await db
    .select(jobCardColumns)
    .from(jobs)
    .where(and(eq(jobs.status, "open"), ne(jobs.slug, slug)))
    .orderBy(desc(jobs.publishedAt))
    .limit(limit);
  return withIsNew(rows);
}

/* ───────────── Other collections ───────────── */

export async function getDestinations() {
  "use cache";
  cacheLife("days");
  cacheTag(TAGS.destinations);
  return db.select().from(destinations).orderBy(asc(destinations.sortOrder), asc(destinations.name));
}

export async function getTeam() {
  "use cache";
  cacheLife("days");
  cacheTag(TAGS.team);
  return db.select().from(teamMembers).orderBy(asc(teamMembers.sortOrder), asc(teamMembers.id));
}

export async function getPartners() {
  "use cache";
  cacheLife("days");
  cacheTag(TAGS.partners);
  return db.select().from(partners).orderBy(asc(partners.sortOrder), asc(partners.id));
}

export async function getGallery(limit?: number) {
  "use cache";
  cacheLife("days");
  cacheTag(TAGS.gallery);
  const query = db
    .select()
    .from(galleryItems)
    .orderBy(asc(galleryItems.sortOrder), desc(galleryItems.takenAt), desc(galleryItems.id));
  return limit ? query.limit(limit) : query;
}

/* ───────────── Sitemap ───────────── */

export async function getSitemapEntries() {
  "use cache";
  cacheLife("hours");
  cacheTag(TAGS.posts, TAGS.jobs);
  const [p, j] = await Promise.all([
    db.select({ slug: posts.slug, updatedAt: posts.updatedAt }).from(posts).where(publishedPost),
    db.select({ slug: jobs.slug, updatedAt: jobs.updatedAt }).from(jobs).where(visibleJob),
  ]);
  return { posts: p, jobs: j };
}
