"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth/session";
import { issueAuthorizationCode, originFromHeaders, validateAuthorizeRequest } from "@/lib/oauth";
import { logSecurityEvent } from "@/lib/security";

const PARAMS = ["response_type", "client_id", "redirect_uri", "state", "code_challenge", "code_challenge_method", "scope", "resource"];

export async function decideAuthorization(formData: FormData) {
  const user = await requireUser();
  const origin = originFromHeaders(await headers());
  const params = Object.fromEntries(PARAMS.map((k) => [k, String(formData.get(k) ?? "")]).filter(([, v]) => v));
  const { client, request, error } = await validateAuthorizeRequest(params, origin);
  if (error || !request) redirect(error!);

  if (formData.get("decision") !== "allow") {
    await logSecurityEvent("mcp_denied", { email: user.email, userId: user.id, detail: client.clientName });
    const u = new URL(request.redirectUri);
    u.searchParams.set("error", "access_denied");
    u.searchParams.set("error_description", "Pengguna menolak akses.");
    if (request.state) u.searchParams.set("state", request.state);
    u.searchParams.set("iss", origin);
    redirect(u.toString());
  }

  const target = await issueAuthorizationCode(request, user.id, origin);
  await logSecurityEvent("mcp_authorized", { email: user.email, userId: user.id, detail: `${client.clientName} (${client.clientId})` });
  redirect(target);
}
