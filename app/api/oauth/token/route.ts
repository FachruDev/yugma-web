import { CORS_HEADERS, OAuthError, exchangeAuthorizationCode, readParams, refreshAccessToken } from "@/lib/oauth";
import { corsPreflight } from "@/lib/oauth-routes";

export async function POST(request: Request) {
  try {
    const p = await readParams(request);
    let body;
    if (p.grant_type === "authorization_code") {
      body = await exchangeAuthorizationCode({
        code: p.code,
        clientId: p.client_id,
        redirectUri: p.redirect_uri,
        codeVerifier: p.code_verifier,
        resource: p.resource,
      });
    } else if (p.grant_type === "refresh_token") {
      body = await refreshAccessToken({ refreshToken: p.refresh_token, clientId: p.client_id });
    } else {
      throw new OAuthError("unsupported_grant_type", "grant_type harus authorization_code atau refresh_token.");
    }
    return Response.json(body, { headers: { ...CORS_HEADERS, "cache-control": "no-store", pragma: "no-cache" } });
  } catch (e) {
    if (e instanceof OAuthError) return e.toResponse(CORS_HEADERS);
    throw e;
  }
}

export const OPTIONS = corsPreflight;
