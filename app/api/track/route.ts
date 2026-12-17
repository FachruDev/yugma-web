import { createHash } from "node:crypto";
import { after } from "next/server";
import { db } from "@/lib/db";
import { pageViews } from "@/lib/db/schema";

const BOT_UA = /bot|crawl|spider|slurp|facebookexternalhit|whatsapp|telegram|preview|headless|lighthouse|pingdom|monitor|curl|wget|python|axios|node-fetch/i;
const SALT = process.env.ANALYTICS_SALT ?? process.env.DATABASE_URL ?? "yugma";

function deviceOf(ua: string) {
  if (/ipad|tablet|(android(?!.*mobile))/i.test(ua)) return "tablet" as const;
  if (/mobi|iphone|android/i.test(ua)) return "mobile" as const;
  return "desktop" as const;
}

function refHost(referrer: string, ownHost: string | null) {
  try {
    const host = new URL(referrer).hostname.replace(/^www\./, "");
    return host && host !== ownHost?.replace(/^www\./, "") ? host : "";
  } catch {
    return "";
  }
}

export async function POST(request: Request) {
  const ua = request.headers.get("user-agent") ?? "";
  if (!ua || BOT_UA.test(ua)) return new Response(null, { status: 204 });

  const data = (await request.json().catch(() => null)) as { path?: unknown; referrer?: unknown } | null;
  const path = typeof data?.path === "string" ? data.path.split("?")[0].slice(0, 200) : "";
  if (!path.startsWith("/") || path.startsWith("/admin") || path.startsWith("/api")) return new Response(null, { status: 204 });

  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || request.headers.get("x-real-ip") || "";
  const day = new Date().toISOString().slice(0, 10);
  // Anonymous visitor id: rotates daily and cannot be reversed to an IP address.
  const visitor = createHash("sha256").update(`${SALT}|${day}|${ip}|${ua}`).digest("hex").slice(0, 32);
  const referrer = typeof data?.referrer === "string" ? refHost(data.referrer, request.headers.get("host")) : "";
  const country = (request.headers.get("x-vercel-ip-country") ?? "").slice(0, 2).toUpperCase();

  after(() => db.insert(pageViews).values({ path, referrer, visitor, device: deviceOf(ua), country }));
  return new Response(null, { status: 204 });
}
