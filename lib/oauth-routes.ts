import "server-only";
import { connection } from "next/server";
import { CORS_HEADERS, MCP_SCOPE, authorizationServerMetadata, mcpResourceUrl, originFromHeaders } from "@/lib/oauth";

export async function authServerMetadataResponse(request: Request) {
  await connection();
  return Response.json(authorizationServerMetadata(originFromHeaders(request.headers)), {
    headers: { ...CORS_HEADERS, "cache-control": "public, max-age=3600" },
  });
}

export async function protectedResourceResponse(request: Request) {
  await connection();
  const origin = originFromHeaders(request.headers);
  return Response.json(
    {
      resource: mcpResourceUrl(origin),
      authorization_servers: [origin],
      scopes_supported: [MCP_SCOPE],
      bearer_methods_supported: ["header"],
      resource_name: "Yugma Foundation CMS",
      resource_documentation: `${origin}/admin/integrasi`,
    },
    { headers: { ...CORS_HEADERS, "cache-control": "public, max-age=3600" } },
  );
}

export const corsPreflight = () => new Response(null, { status: 204, headers: CORS_HEADERS });
