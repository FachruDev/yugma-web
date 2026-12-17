import {
  boolean,
  date,
  index,
  integer,
  jsonb,
  pgTable,
  serial,
  text,
  timestamp,
  uniqueIndex,
} from "drizzle-orm/pg-core";

const timestamps = {
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .defaultNow()
    .notNull()
    .$onUpdate(() => new Date()),
};

/* ───────────────────────── Auth ───────────────────────── */

export const users = pgTable(
  "users",
  {
    id: serial("id").primaryKey(),
    name: text("name").notNull(),
    email: text("email").notNull(),
    passwordHash: text("password_hash").notNull(),
    role: text("role", { enum: ["admin", "editor"] }).notNull().default("editor"),
    ...timestamps,
  },
  (t) => [uniqueIndex("users_email_idx").on(t.email)],
);

export const sessions = pgTable(
  "sessions",
  {
    /** SHA-256 hash of the session token. The raw token only lives in the cookie. */
    id: text("id").primaryKey(),
    userId: integer("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [index("sessions_user_idx").on(t.userId)],
);

export const SECURITY_EVENT_TYPES = [
  "login_success",
  "login_failed",
  "login_blocked",
  "logout",
  "honeypot",
  "rate_limited",
  "upload_rejected",
  "password_changed",
  "session_revoked",
] as const;

/** Security log: login activity, bot traps, and rejected requests. Kept for 90 days. */
export const securityEvents = pgTable(
  "security_events",
  {
    id: serial("id").primaryKey(),
    type: text("type", { enum: SECURITY_EVENT_TYPES }).notNull(),
    email: text("email").notNull().default(""),
    ip: text("ip").notNull().default(""),
    userAgent: text("user_agent").notNull().default(""),
    path: text("path").notNull().default(""),
    detail: text("detail").notNull().default(""),
    userId: integer("user_id").references(() => users.id, { onDelete: "set null" }),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [
    index("security_events_type_created_idx").on(t.type, t.createdAt),
    index("security_events_ip_created_idx").on(t.ip, t.createdAt),
    index("security_events_email_created_idx").on(t.email, t.createdAt),
  ],
);

/* ───────────────────────── Analytics ───────────────────────── */

/** One row per page view. Visitors are a salted daily hash, never a raw IP. */
export const pageViews = pgTable(
  "page_views",
  {
    id: serial("id").primaryKey(),
    path: text("path").notNull(),
    referrer: text("referrer").notNull().default(""),
    visitor: text("visitor").notNull(),
    device: text("device", { enum: ["mobile", "tablet", "desktop"] }).notNull().default("desktop"),
    country: text("country").notNull().default(""),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [index("page_views_created_idx").on(t.createdAt), index("page_views_path_created_idx").on(t.path, t.createdAt)],
);

/* ───────────────────────── Content ───────────────────────── */

export const POST_CATEGORIES = ["berita", "kegiatan", "pengumuman"] as const;
export const PUBLISH_STATUS = ["draft", "published"] as const;

export const posts = pgTable(
  "posts",
  {
    id: serial("id").primaryKey(),
    slug: text("slug").notNull(),
    title: text("title").notNull(),
    excerpt: text("excerpt").notNull().default(""),
    content: text("content").notNull().default(""),
    coverUrl: text("cover_url"),
    category: text("category", { enum: POST_CATEGORIES }).notNull().default("berita"),
    status: text("status", { enum: PUBLISH_STATUS }).notNull().default("draft"),
    featured: boolean("featured").notNull().default(false),
    publishedAt: timestamp("published_at", { withTimezone: true }),
    authorId: integer("author_id").references(() => users.id, { onDelete: "set null" }),
    ...timestamps,
  },
  (t) => [
    uniqueIndex("posts_slug_idx").on(t.slug),
    index("posts_status_published_idx").on(t.status, t.publishedAt),
  ],
);

export const JOB_STATUS = ["draft", "open", "closed"] as const;
export const JOB_TYPES = ["kerja", "pelatihan"] as const;

export const jobs = pgTable(
  "jobs",
  {
    id: serial("id").primaryKey(),
    slug: text("slug").notNull(),
    title: text("title").notNull(),
    type: text("type", { enum: JOB_TYPES }).notNull().default("kerja"),
    country: text("country").notNull(),
    countryCode: text("country_code").notNull().default(""),
    location: text("location").notNull().default(""),
    sector: text("sector").notNull().default(""),
    summary: text("summary").notNull().default(""),
    positions: text("positions").array().notNull().default([]),
    requirements: text("requirements").array().notNull().default([]),
    benefits: text("benefits").array().notNull().default([]),
    salary: text("salary").notNull().default(""),
    quota: text("quota").notNull().default(""),
    content: text("content").notNull().default(""),
    posterUrl: text("poster_url"),
    status: text("status", { enum: JOB_STATUS }).notNull().default("draft"),
    featured: boolean("featured").notNull().default(false),
    deadline: date("deadline"),
    publishedAt: timestamp("published_at", { withTimezone: true }),
    ...timestamps,
  },
  (t) => [
    uniqueIndex("jobs_slug_idx").on(t.slug),
    index("jobs_status_published_idx").on(t.status, t.publishedAt),
  ],
);

export const destinations = pgTable("destinations", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  countryCode: text("country_code").notNull(),
  region: text("region").notNull().default(""),
  sectors: text("sectors").array().notNull().default([]),
  sortOrder: integer("sort_order").notNull().default(0),
  ...timestamps,
});

export const GALLERY_CATEGORIES = ["kegiatan", "pelatihan", "pelepasan", "kemitraan"] as const;

export const galleryItems = pgTable("gallery_items", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  caption: text("caption").notNull().default(""),
  imageUrl: text("image_url").notNull(),
  width: integer("width"),
  height: integer("height"),
  category: text("category", { enum: GALLERY_CATEGORIES }).notNull().default("kegiatan"),
  takenAt: date("taken_at"),
  sortOrder: integer("sort_order").notNull().default(0),
  ...timestamps,
});

export const TEAM_GROUPS = ["pendiri", "tim", "fasilitator"] as const;

export const teamMembers = pgTable("team_members", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  role: text("role").notNull(),
  group: text("group", { enum: TEAM_GROUPS }).notNull().default("tim"),
  bio: text("bio").notNull().default(""),
  experience: text("experience").array().notNull().default([]),
  photoUrl: text("photo_url"),
  sortOrder: integer("sort_order").notNull().default(0),
  ...timestamps,
});

export const PARTNER_TYPES = ["pemerintah", "p3mi", "pendidikan", "lainnya"] as const;

export const partners = pgTable("partners", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  type: text("type", { enum: PARTNER_TYPES }).notNull().default("lainnya"),
  logoUrl: text("logo_url"),
  website: text("website").notNull().default(""),
  sortOrder: integer("sort_order").notNull().default(0),
  ...timestamps,
});

export const messages = pgTable(
  "messages",
  {
    id: serial("id").primaryKey(),
    name: text("name").notNull(),
    email: text("email").notNull().default(""),
    phone: text("phone").notNull().default(""),
    topic: text("topic").notNull().default("umum"),
    body: text("body").notNull(),
    ip: text("ip").notNull().default(""),
    isRead: boolean("is_read").notNull().default(false),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [index("messages_created_idx").on(t.createdAt)],
);

export const media = pgTable("media", {
  id: serial("id").primaryKey(),
  key: text("key").notNull(),
  url: text("url").notNull(),
  filename: text("filename").notNull(),
  contentType: text("content_type").notNull(),
  size: integer("size").notNull(),
  uploadedBy: integer("uploaded_by").references(() => users.id, { onDelete: "set null" }),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

/** Key/value store for site-wide settings (contact, announcement bar, stats, hero copy). */
export const settings = pgTable("settings", {
  key: text("key").primaryKey(),
  value: jsonb("value").notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .defaultNow()
    .notNull()
    .$onUpdate(() => new Date()),
});

export type User = typeof users.$inferSelect;
export type Post = typeof posts.$inferSelect;
export type Job = typeof jobs.$inferSelect;
export type Destination = typeof destinations.$inferSelect;
export type GalleryItem = typeof galleryItems.$inferSelect;
export type TeamMember = typeof teamMembers.$inferSelect;
export type Partner = typeof partners.$inferSelect;
export type Message = typeof messages.$inferSelect;
export type SecurityEvent = typeof securityEvents.$inferSelect;
