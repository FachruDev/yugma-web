import { CORS_HEADERS, readParams, revokeToken } from "@/lib/oauth";
import { corsPreflight } from "@/lib/oauth-routes";

/** RFC 7009: always answers 200, even for unknown tokens. */
export async function POST(request: Request) {
  const p = await readParams(request);
  if (p.token) await revokeToken(p.token);
  return new Response(null, { status: 200, headers: CORS_HEADERS });
}

export const OPTIONS = corsPreflight;
