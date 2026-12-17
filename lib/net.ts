import "server-only";
import { lookup } from "node:dns/promises";
import { isIP } from "node:net";

function isPrivateAddress(ip: string): boolean {
  if (isIP(ip) === 6) {
    const v = ip.toLowerCase();
    if (v === "::1" || v === "::" || v.startsWith("fc") || v.startsWith("fd") || v.startsWith("fe80")) return true;
    const mapped = v.match(/::ffff:(\d+\.\d+\.\d+\.\d+)$/);
    return mapped ? isPrivateAddress(mapped[1]) : false;
  }
  const [a, b] = ip.split(".").map(Number);
  return (
    a === 10 ||
    a === 127 ||
    a === 0 ||
    (a === 169 && b === 254) ||
    (a === 172 && b >= 16 && b <= 31) ||
    (a === 192 && b === 168) ||
    (a === 100 && b >= 64 && b <= 127) ||
    a >= 224
  );
}

/**
 * Fetches a public HTTPS URL on behalf of a client while refusing to reach private networks
 * (SSRF guard), with a timeout and a hard size cap.
 */
export async function safeFetch(rawUrl: string, { maxBytes, timeoutMs = 8000, accept }: { maxBytes: number; timeoutMs?: number; accept?: string }) {
  let url: URL;
  try {
    url = new URL(rawUrl);
  } catch {
    throw new Error("URL tidak valid.");
  }
  if (url.protocol !== "https:") throw new Error("Hanya URL https yang diizinkan.");
  if (url.username || url.password) throw new Error("URL tidak boleh berisi kredensial.");
  const host = url.hostname.replace(/^\[|\]$/g, "");
  const addresses = isIP(host) ? [{ address: host }] : await lookup(host, { all: true });
  if (!addresses.length || addresses.some((a) => isPrivateAddress(a.address))) {
    throw new Error("Alamat tujuan tidak diizinkan.");
  }

  const res = await fetch(url, {
    redirect: "error",
    signal: AbortSignal.timeout(timeoutMs),
    headers: { accept: accept ?? "*/*", "user-agent": "YugmaFoundationBot/1.0" },
  });
  if (!res.ok || !res.body) throw new Error(`Gagal mengambil URL (status ${res.status}).`);
  const declared = Number(res.headers.get("content-length") ?? 0);
  if (declared > maxBytes) throw new Error("Berkas terlalu besar.");

  const reader = res.body.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    total += value.byteLength;
    if (total > maxBytes) {
      await reader.cancel();
      throw new Error("Berkas terlalu besar.");
    }
    chunks.push(value);
  }
  const body = new Uint8Array(total);
  let offset = 0;
  for (const c of chunks) {
    body.set(c, offset);
    offset += c.byteLength;
  }
  return { body, contentType: res.headers.get("content-type") ?? "" };
}
