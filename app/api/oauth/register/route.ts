import { CORS_HEADERS, OAuthError, registerClient } from "@/lib/oauth";
import { corsPreflight } from "@/lib/oauth-routes";

/** RFC 7591 Dynamic Client Registration (kept for clients that do not support CIMD yet). */
export async function POST(request: Request) {
  try {
    const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
    if (!body) throw new OAuthError("invalid_client_metadata", "Body JSON tidak valid.");
    return Response.json(await registerClient(body), { status: 201, headers: { ...CORS_HEADERS, "cache-control": "no-store" } });
  } catch (e) {
    if (e instanceof OAuthError) return e.toResponse(CORS_HEADERS);
    throw e;
  }
}

export const OPTIONS = corsPreflight;
