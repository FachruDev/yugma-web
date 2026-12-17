import "server-only";
import { createHash, randomBytes, timingSafeEqual } from "node:crypto";
import { and, eq, gt, isNull, lt, or, sql } from "drizzle-orm";
import { after } from "next/server";
import { db } from "@/lib/db";
import { oauthClients, oauthCodes, oauthGrants, users } from "@/lib/db/schema";
import { safeFetch } from "@/lib/net";

export const MCP_SCOPE = "cms";
export const SCOPE_DESCRIPTION: Record<string, string> = {
  [MCP_SCOPE]: "Membaca dan mengelola konten situs (berita, lowongan, galeri, tim, mitra, negara tujuan, pengumuman)",
};

const ACCESS_TTL_S = 60 * 60; // 1 hour
const REFRESH_TTL_S = 30 * 24 * 60 * 60; // 30 days
const CODE_TTL_S = 10 * 60; // 10 minutes
const CIMD_CACHE_MS = 24 * 60 * 60 * 1000;

const sha256 = (v: string) => createHash("sha256").update(v).digest("hex");
const randomToken = (prefix: string) => `${prefix}_${randomBytes(32).toString("base64url")}`;

export class OAuthError extends Error {
  constructor(
    public code: string,
    description: string,
    public status = 400,
  ) {
    super(description);
  }
  toResponse(headers: HeadersInit = {}) {
    return Response.json({ error: this.code, error_description: this.message }, { status: this.status, headers: { ...headers, "cache-control": "no-store" } });
  }
}

/* ───────────── URLs ───────────── */

export function originFromHeaders(h: Headers) {
  const host = h.get("x-forwarded-host") ?? h.get("host") ?? "localhost:3000";
  const proto = h.get("x-forwarded-proto") ?? (host.startsWith("localhost") || host.startsWith("127.0.0.1") ? "http" : "https");
  return `${proto.split(",")[0].trim()}://${host.split(",")[0].trim()}`;
}

export const mcpResourceUrl = (origin: string) => `${origin}/api/mcp`;

export function authorizationServerMetadata(origin: string) {
  return {
    issuer: origin,
    authorization_endpoint: `${origin}/oauth/authorize`,
    token_endpoint: `${origin}/api/oauth/token`,
    registration_endpoint: `${origin}/api/oauth/register`,
    revocation_endpoint: `${origin}/api/oauth/revoke`,
    scopes_supported: [MCP_SCOPE],
    response_types_supported: ["code"],
    response_modes_supported: ["query"],
    grant_types_supported: ["authorization_code", "refresh_token"],
    token_endpoint_auth_methods_supported: ["none"],
    revocation_endpoint_auth_methods_supported: ["none"],
    code_challenge_methods_supported: ["S256"],
    client_id_metadata_document_supported: true,
    service_documentation: `${origin}/admin/integrasi`,
  };
}

export const CORS_HEADERS = {
  "access-control-allow-origin": "*",
  "access-control-allow-methods": "GET, POST, OPTIONS",
  "access-control-allow-headers": "authorization, content-type, mcp-protocol-version",
  "access-control-max-age": "86400",
};

/* ───────────── Clients (DCR + CIMD) ───────────── */

export function isAllowedRedirectUri(raw: string) {
  try {
    const u = new URL(raw);
    if (u.hash) return false;
    if (u.protocol === "https:") return true;
    if (u.protocol === "http:") return ["localhost", "127.0.0.1", "[::1]"].includes(u.hostname);
    // Native app schemes (e.g. cursor://, vscode://) are allowed; script-capable schemes are not.
    return !["javascript:", "data:", "file:", "vbscript:", "blob:"].includes(u.protocol);
  } catch {
    return false;
  }
}

export async function registerClient(body: Record<string, unknown>) {
  const redirectUris = Array.isArray(body.redirect_uris) ? body.redirect_uris.filter((u): u is string => typeof u === "string") : [];
  if (!redirectUris.length) throw new OAuthError("invalid_redirect_uri", "redirect_uris wajib diisi.");
  if (redirectUris.length > 10 || !redirectUris.every(isAllowedRedirectUri)) {
    throw new OAuthError("invalid_redirect_uri", "Satu atau lebih redirect_uri tidak diizinkan.");
  }
  const authMethod = body.token_endpoint_auth_method ?? "none";
  if (authMethod !== "none") throw new OAuthError("invalid_client_metadata", "Hanya klien publik (token_endpoint_auth_method=none) yang didukung.");

  const clientId = `yc_${randomBytes(16).toString("hex")}`;
  const clientName = typeof body.client_name === "string" ? body.client_name.slice(0, 120) : "Aplikasi AI";
  const clientUri = typeof body.client_uri === "string" ? body.client_uri.slice(0, 300) : "";
  await db.insert(oauthClients).values({ clientId, clientName, clientUri, redirectUris, registrationType: "dcr" });
  return {
    client_id: clientId,
    client_id_issued_at: Math.floor(Date.now() / 1000),
    client_name: clientName,
    redirect_uris: redirectUris,
    grant_types: ["authorization_code", "refresh_token"],
    response_types: ["code"],
    token_endpoint_auth_method: "none",
    scope: MCP_SCOPE,
  };
}

export type ResolvedClient = { clientId: string; clientName: string; clientUri: string; redirectUris: string[] };

/** Looks up a client by id. HTTPS client ids are Client ID Metadata Documents, fetched and cached. */
export async function resolveClient(clientId: string): Promise<ResolvedClient> {
  if (!clientId) throw new OAuthError("invalid_request", "client_id wajib diisi.");
  const [cached] = await db.select().from(oauthClients).where(eq(oauthClients.clientId, clientId)).limit(1);

  if (!clientId.startsWith("https://")) {
    if (!cached) throw new OAuthError("invalid_client", "Klien tidak dikenal. Hubungkan ulang aplikasi AI Anda.", 401);
    return cached;
  }
  if (cached && Date.now() - cached.updatedAt.getTime() < CIMD_CACHE_MS) return cached;

  let doc: Record<string, unknown>;
  try {
    const { body } = await safeFetch(clientId, { maxBytes: 64 * 1024, accept: "application/json" });
    doc = JSON.parse(new TextDecoder().decode(body));
  } catch (e) {
    throw new OAuthError("invalid_client", `Dokumen metadata klien tidak dapat dibaca: ${e instanceof Error ? e.message : "galat"}`, 401);
  }
  if (doc.client_id !== clientId) throw new OAuthError("invalid_client", "client_id pada dokumen metadata tidak cocok.", 401);
  const redirectUris = Array.isArray(doc.redirect_uris) ? doc.redirect_uris.filter((u): u is string => typeof u === "string" && isAllowedRedirectUri(u)) : [];
  if (!redirectUris.length) throw new OAuthError("invalid_client", "Dokumen metadata klien tidak memiliki redirect_uris yang valid.", 401);

  const values = {
    clientName: typeof doc.client_name === "string" ? doc.client_name.slice(0, 120) : new URL(clientId).hostname,
    clientUri: typeof doc.client_uri === "string" ? doc.client_uri.slice(0, 300) : "",
    redirectUris,
    updatedAt: new Date(),
  };
  await db
    .insert(oauthClients)
    .values({ clientId, registrationType: "cimd", ...values })
    .onConflictDoUpdate({ target: oauthClients.clientId, set: values });
  return { clientId, ...values };
}

/* ───────────── Authorization codes ───────────── */

export type AuthorizeRequest = {
  clientId: string;
  redirectUri: string;
  state: string;
  codeChallenge: string;
  scope: string;
  resource: string;
};

/** Validates /oauth/authorize parameters. Errors that make the redirect URI untrusted are thrown, never redirected. */
export async function validateAuthorizeRequest(params: Record<string, string>, origin: string) {
  const client = await resolveClient(params.client_id ?? "");
  const redirectUri = params.redirect_uri ?? (client.redirectUris.length === 1 ? client.redirectUris[0] : "");
  if (!redirectUri || !client.redirectUris.includes(redirectUri)) {
    throw new OAuthError("invalid_request", "redirect_uri tidak terdaftar untuk klien ini.");
  }
  const redirectError = (code: string, description: string) => {
    const u = new URL(redirectUri);
    u.searchParams.set("error", code);
    u.searchParams.set("error_description", description);
    if (params.state) u.searchParams.set("state", params.state);
    u.searchParams.set("iss", origin);
    return u.toString();
  };
  if (params.response_type !== "code") return { client, error: redirectError("unsupported_response_type", "Hanya response_type=code yang didukung.") };
  if (!params.code_challenge || params.code_challenge_method !== "S256") {
    return { client, error: redirectError("invalid_request", "PKCE dengan code_challenge_method=S256 wajib digunakan.") };
  }
  const requested = (params.scope ?? "").split(" ").filter(Boolean);
  if (requested.some((s) => s !== MCP_SCOPE)) return { client, error: redirectError("invalid_scope", `Scope yang tersedia hanya "${MCP_SCOPE}".`) };
  const resource = params.resource ?? "";
  if (resource && resource.replace(/\/$/, "") !== mcpResourceUrl(origin)) {
    return { client, error: redirectError("invalid_target", "Parameter resource tidak dikenal.") };
  }
  const request: AuthorizeRequest = {
    clientId: client.clientId,
    redirectUri,
    state: params.state ?? "",
    codeChallenge: params.code_challenge,
    scope: MCP_SCOPE,
    resource: resource || mcpResourceUrl(origin),
  };
  return { client, request, error: null as string | null };
}

export async function issueAuthorizationCode(req: AuthorizeRequest, userId: number, origin: string) {
  const code = randomToken("yac");
  await db.insert(oauthCodes).values({
    codeHash: sha256(code),
    clientId: req.clientId,
    userId,
    redirectUri: req.redirectUri,
    codeChallenge: req.codeChallenge,
    scope: req.scope,
    resource: req.resource,
    expiresAt: new Date(Date.now() + CODE_TTL_S * 1000),
  });
  after(() => db.delete(oauthCodes).where(lt(oauthCodes.expiresAt, sql`now()`)));
  const u = new URL(req.redirectUri);
  u.searchParams.set("code", code);
  if (req.state) u.searchParams.set("state", req.state);
  u.searchParams.set("iss", origin);
  return u.toString();
}

/* ───────────── Tokens ───────────── */

function tokenResponse(access: string, refresh: string, scope: string) {
  return { access_token: access, token_type: "Bearer", expires_in: ACCESS_TTL_S, refresh_token: refresh, scope };
}

function pkceMatches(verifier: string, challenge: string) {
  if (!/^[A-Za-z0-9\-._~]{43,128}$/.test(verifier)) return false;
  const computed = Buffer.from(createHash("sha256").update(verifier).digest("base64url"));
  const expected = Buffer.from(challenge);
  return computed.length === expected.length && timingSafeEqual(computed, expected);
}

export async function exchangeAuthorizationCode(p: { code: string; clientId: string; redirectUri: string; codeVerifier: string; resource?: string }) {
  if (!p.code || !p.clientId || !p.codeVerifier) throw new OAuthError("invalid_request", "code, client_id, dan code_verifier wajib diisi.");
  // Delete-on-read makes the code single use even under concurrent requests.
  const [row] = await db.delete(oauthCodes).where(eq(oauthCodes.codeHash, sha256(p.code))).returning();
  if (!row || row.expiresAt.getTime() < Date.now()) throw new OAuthError("invalid_grant", "Kode otorisasi tidak valid atau kedaluwarsa.");
  if (row.clientId !== p.clientId) throw new OAuthError("invalid_grant", "Kode ini bukan milik klien tersebut.");
  if (p.redirectUri && row.redirectUri !== p.redirectUri) throw new OAuthError("invalid_grant", "redirect_uri tidak cocok.");
  if (!pkceMatches(p.codeVerifier, row.codeChallenge)) throw new OAuthError("invalid_grant", "Verifikasi PKCE gagal.");
  if (p.resource && p.resource.replace(/\/$/, "") !== row.resource) throw new OAuthError("invalid_target", "Parameter resource tidak cocok.");

  const access = randomToken("yat");
  const refresh = randomToken("yrt");
  await db.insert(oauthGrants).values({
    clientId: row.clientId,
    userId: row.userId,
    scope: row.scope,
    resource: row.resource,
    accessTokenHash: sha256(access),
    accessExpiresAt: new Date(Date.now() + ACCESS_TTL_S * 1000),
    refreshTokenHash: sha256(refresh),
    refreshExpiresAt: new Date(Date.now() + REFRESH_TTL_S * 1000),
  });
  return tokenResponse(access, refresh, row.scope);
}

export async function refreshAccessToken(p: { refreshToken: string; clientId: string }) {
  if (!p.refreshToken || !p.clientId) throw new OAuthError("invalid_request", "refresh_token dan client_id wajib diisi.");
  const [grant] = await db
    .select()
    .from(oauthGrants)
    .where(and(eq(oauthGrants.refreshTokenHash, sha256(p.refreshToken)), isNull(oauthGrants.revokedAt), gt(oauthGrants.refreshExpiresAt, sql`now()`)))
    .limit(1);
  if (!grant || grant.clientId !== p.clientId) throw new OAuthError("invalid_grant", "Refresh token tidak valid atau sudah dicabut.");

  // Rotate both tokens; the old refresh token stops working immediately.
  const access = randomToken("yat");
  const refresh = randomToken("yrt");
  const updated = await db
    .update(oauthGrants)
    .set({
      accessTokenHash: sha256(access),
      accessExpiresAt: new Date(Date.now() + ACCESS_TTL_S * 1000),
      refreshTokenHash: sha256(refresh),
      refreshExpiresAt: new Date(Date.now() + REFRESH_TTL_S * 1000),
    })
    .where(and(eq(oauthGrants.id, grant.id), eq(oauthGrants.refreshTokenHash, sha256(p.refreshToken))))
    .returning({ id: oauthGrants.id });
  if (!updated.length) throw new OAuthError("invalid_grant", "Refresh token sudah dipakai.");
  return tokenResponse(access, refresh, grant.scope);
}

export async function revokeToken(token: string) {
  const h = sha256(token);
  await db
    .update(oauthGrants)
    .set({ revokedAt: new Date() })
    .where(and(isNull(oauthGrants.revokedAt), or(eq(oauthGrants.accessTokenHash, h), eq(oauthGrants.refreshTokenHash, h))));
}

export type McpUser = { id: number; name: string; email: string; role: "admin" | "editor"; grantId: number; clientId: string };

/** Resolves a bearer access token to the user who granted it. */
export async function verifyAccessToken(token: string): Promise<{ user: McpUser; scopes: string[]; expiresAt: number; resource: string } | null> {
  if (!token.startsWith("yat_")) return null;
  const [row] = await db
    .select({
      grantId: oauthGrants.id,
      clientId: oauthGrants.clientId,
      scope: oauthGrants.scope,
      resource: oauthGrants.resource,
      expiresAt: oauthGrants.accessExpiresAt,
      lastUsedAt: oauthGrants.lastUsedAt,
      id: users.id,
      name: users.name,
      email: users.email,
      role: users.role,
    })
    .from(oauthGrants)
    .innerJoin(users, eq(users.id, oauthGrants.userId))
    .where(and(eq(oauthGrants.accessTokenHash, sha256(token)), isNull(oauthGrants.revokedAt), gt(oauthGrants.accessExpiresAt, sql`now()`)))
    .limit(1);
  if (!row) return null;
  if (!row.lastUsedAt || Date.now() - row.lastUsedAt.getTime() > 5 * 60 * 1000) {
    after(() => db.update(oauthGrants).set({ lastUsedAt: new Date() }).where(eq(oauthGrants.id, row.grantId)));
  }
  return {
    user: { id: row.id, name: row.name, email: row.email, role: row.role, grantId: row.grantId, clientId: row.clientId },
    scopes: row.scope.split(" "),
    expiresAt: Math.floor(row.expiresAt.getTime() / 1000),
    resource: row.resource,
  };
}

/** Reads token request parameters from form-encoded or JSON bodies. */
export async function readParams(request: Request): Promise<Record<string, string>> {
  const type = request.headers.get("content-type") ?? "";
  if (type.includes("application/json")) {
    const json = (await request.json().catch(() => ({}))) as Record<string, unknown>;
    return Object.fromEntries(Object.entries(json).map(([k, v]) => [k, typeof v === "string" ? v : String(v ?? "")]));
  }
  const form = await request.formData().catch(() => null);
  return form ? Object.fromEntries([...form.entries()].map(([k, v]) => [k, typeof v === "string" ? v : ""])) : {};
}
