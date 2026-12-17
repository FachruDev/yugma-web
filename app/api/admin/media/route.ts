import { desc } from "drizzle-orm";
import { db } from "@/lib/db";
import { media } from "@/lib/db/schema";
import { getCurrentUser } from "@/lib/auth/session";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });
  const rows = await db
    .select({ id: media.id, url: media.url, filename: media.filename })
    .from(media)
    .orderBy(desc(media.createdAt), desc(media.id))
    .limit(120);
  return Response.json(rows);
}
