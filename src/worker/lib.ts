/**
 * Shared Worker utilities: types, security headers, encoding and request helpers.
 * This module never touches the owner code or the session secret contents.
 */

export interface Env {
  DB: D1Database;
  FILES: R2Bucket;
  ASSETS: Fetcher;
  OWNER_CODE_HASH: string;
  SESSION_SECRET: string;
  /** Local development only: set to "1" in .dev.vars, never in production. */
  DEV_ORIGIN_BYPASS?: string;
}

export const SECTIONS = [
  "Gold Zari Work",
  "Floral Colour Work",
  "Peacock & Pastel",
  "Sequin Work",
] as const;

export const COOKIE_NAME = "ab_owner";

const CSP = [
  "default-src 'self'",
  "base-uri 'none'",
  "object-src 'none'",
  "script-src 'self'",
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  "font-src 'self' https://fonts.gstatic.com",
  "img-src 'self' data: blob:",
  "connect-src 'self'",
  "frame-src https://maps.google.com https://www.google.com",
  "form-action 'self'",
  "frame-ancestors 'self'",
  "upgrade-insecure-requests",
].join("; ");

export const SECURITY_HEADERS: Record<string, string> = {
  "Content-Security-Policy": CSP,
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "strict-origin-when-cross-origin",
  "X-Frame-Options": "DENY",
  "Strict-Transport-Security": "max-age=31536000; includeSubDomains",
  "Permissions-Policy": "camera=(), microphone=(), geolocation=()",
};

export function applySecurityHeaders(response: Response): Response {
  const secured = new Response(response.body, response);
  for (const [key, value] of Object.entries(SECURITY_HEADERS)) {
    secured.headers.set(key, value);
  }
  secured.headers.delete("X-Powered-By");
  return secured;
}

export function json(data: unknown, status = 200, headers: Record<string, string> = {}): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
      ...headers,
    },
  });
}

export function fail(status: number, message = "Something went wrong."): Response {
  return json({ error: message }, status);
}

export async function sha256Hex(value: string): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value));
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

export function toBase64Url(bytes: ArrayBuffer | Uint8Array): string {
  const view = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
  let binary = "";
  for (const byte of view) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

export async function hmac(secret: string, message: string): Promise<string> {
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const signature = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(message));
  return toBase64Url(signature);
}

/** Length-independent comparison so token checks do not leak timing information. */
export function timingSafeEqual(a: string, b: string): boolean {
  const left = new TextEncoder().encode(a);
  const right = new TextEncoder().encode(b);
  let diff = left.length ^ right.length;
  const max = Math.max(left.length, right.length);
  for (let i = 0; i < max; i += 1) {
    diff |= (left[i] ?? 0) ^ (right[i] ?? 0);
  }
  return diff === 0;
}

export async function clientIpHash(request: Request, env: Env): Promise<string> {
  const ip =
    request.headers.get("CF-Connecting-IP") ??
    request.headers.get("X-Forwarded-For")?.split(",")[0]?.trim() ??
    "unknown";
  return (await sha256Hex(`${ip}|${env.SESSION_SECRET}`)).slice(0, 32);
}

export function requestOriginAllowed(request: Request): boolean {
  const origin = request.headers.get("Origin");
  if (!origin) return true;
  try {
    const originUrl = new URL(origin);
    const requestUrl = new URL(request.url);
    if (originUrl.hostname === requestUrl.hostname) return true;
    // Local dev and trusted proxies terminate the request on another host but
    // preserve the public Host header.
    const forwardedHost = (
      request.headers.get("X-Forwarded-Host") ??
      request.headers.get("Host") ??
      ""
    )
      .split(",")[0]
      .trim()
      .split(":")[0];
    return Boolean(forwardedHost) && originUrl.hostname === forwardedHost;
  } catch {
    return false;
  }
}

export function hasCsrfHeader(request: Request): boolean {
  return request.headers.get("x-owner-request") === "1";
}

export function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export function parseCookies(request: Request): Record<string, string> {
  const header = request.headers.get("Cookie") ?? "";
  const out: Record<string, string> = {};
  for (const part of header.split(";")) {
    const index = part.indexOf("=");
    if (index === -1) continue;
    out[part.slice(0, index).trim()] = part.slice(index + 1).trim();
  }
  return out;
}

/** Splits a street address into three display lines, mirroring the shop card layout. */
export function addressLines(address: string): string[] {
  const parts = address
    .split(",")
    .map((part) => part.trim())
    .filter(Boolean);
  if (parts.length <= 3) return parts;
  const per = Math.ceil(parts.length / 3);
  const lines = [parts.slice(0, per), parts.slice(per, per * 2), parts.slice(per * 2)]
    .filter((group) => group.length > 0)
    .map((group) => group.join(", "));
  return lines.map((line, index) => (index < lines.length - 1 ? `${line},` : line));
}

/** Map URLs are built here, never from client-supplied iframe HTML. */
export function buildMapEmbed(address: string, cid: string | null): string {
  if (cid && /^\d{6,25}$/.test(cid)) {
    return `https://maps.google.com/maps?cid=${cid}&z=17&output=embed`;
  }
  return `https://maps.google.com/maps?q=${encodeURIComponent(address)}&z=17&output=embed`;
}

export function buildMapsUrl(address: string): string {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`;
}
