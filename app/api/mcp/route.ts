import type { AuthInfo } from "@modelcontextprotocol/server";
import { createMcpHandler, withMcpAuth } from "mcp-handler";
import { registerCmsTools } from "@/lib/mcp/tools";
import { MCP_SCOPE, verifyAccessToken } from "@/lib/oauth";
import { logSecurityEvent } from "@/lib/security";

const handler = createMcpHandler(registerCmsTools, {
  serverInfo: { name: "yugma-foundation-cms", version: "1.0.0" },
  instructions:
    "Server ini mengelola konten situs Yugma Foundation (yayasan pelatihan & penempatan kerja luar negeri di Kota Bogor). " +
    "Tulis konten dalam Bahasa Indonesia yang natural. Panggil get_overview dulu untuk melihat nilai yang valid. " +
    "Konten baru sebaiknya disimpan sebagai draf kecuali pengguna meminta langsung terbit. " +
    "Untuk gambar, unggah dulu dengan upload_image lalu pakai URL hasilnya. Hapus data hanya setelah pengguna mengonfirmasi.",
});

async function verifyToken(_req: Request, bearerToken?: string): Promise<AuthInfo | undefined> {
  if (!bearerToken) return undefined;
  const result = await verifyAccessToken(bearerToken);
  if (!result) {
    await logSecurityEvent("mcp_token_rejected", { path: "/api/mcp", detail: "token tidak valid atau kedaluwarsa" });
    return undefined;
  }
  return {
    token: bearerToken,
    clientId: result.user.clientId,
    scopes: result.scopes,
    expiresAt: result.expiresAt,
    resource: new URL(result.resource),
    extra: { user: result.user },
  };
}

const authed = withMcpAuth(handler, verifyToken, { required: true, requiredScopes: [MCP_SCOPE] });

export { authed as GET, authed as POST, authed as DELETE };
