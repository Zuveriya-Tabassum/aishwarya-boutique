import bcrypt from "bcryptjs";
import type { Env } from "./lib";
import {
  COOKIE_NAME,
  clientIpHash,
  hmac,
  json,
  parseCookies,
  sha256Hex,
  sleep,
  timingSafeEqual,
} from "./lib";

const SESSION_TTL_MS = 30 * 60 * 1000;
const SESSION_MAX_MS = 2 * 60 * 60 * 1000;
const FAIL_WINDOW_MS = 15 * 60 * 1000;
const BASE_LOCK_MS = 30 * 60 * 1000;
const MAX_LOCK_MS = 4 * 60 * 60 * 1000;
const MAX_FAILS = 5;

interface LimitRow {
  fails: number;
  window_start: number;
  locked_until: number;
  lock_level: number;
}

export interface ActiveSession {
  id: string;
  expiresAt: number;
}

async function ownerMarker(env: Env): Promise<string> {
  return (await sha256Hex(env.OWNER_CODE_HASH)).slice(0, 16);
}

async function signSession(env: Env, id: string): Promise<string> {
  const marker = await ownerMarker(env);
  const signature = await hmac(env.SESSION_SECRET, `${id}|${marker}`);
  return `${id}.${signature}`;
}

async function audit(env: Env, ipHash: string, success: boolean, reason: string): Promise<void> {
  await env.DB.prepare("INSERT INTO audit (at, ip_hash, success, reason) VALUES (?, ?, ?, ?)")
    .bind(Date.now(), ipHash, success ? 1 : 0, reason)
    .run();
}

function cookie(token: string, maxAgeSeconds: number): string {
  return `${COOKIE_NAME}=${token}; Path=/api; HttpOnly; Secure; SameSite=Strict; Max-Age=${maxAgeSeconds}`;
}

function lockResponse(retryAfterSeconds: number): Response {
  return json(
    { error: "Too many attempts. Please try again later." },
    429,
    { "Retry-After": String(Math.max(1, retryAfterSeconds)) },
  );
}

/**
 * Reads and slides a session. Returns null for missing, expired, forged or
 * revoked tokens. The token is only ever accepted from the HttpOnly cookie.
 */
export async function getSession(
  request: Request,
  env: Env,
  options: { touch?: boolean } = {},
): Promise<ActiveSession | null> {
  const raw = parseCookies(request)[COOKIE_NAME];
  if (!raw) return null;

  const split = raw.indexOf(".");
  if (split === -1) return null;
  const id = raw.slice(0, split);
  const signature = raw.slice(split + 1);
  if (!/^[0-9a-f-]{36}$/i.test(id) || signature.length < 20) return null;

  const expected = await signSession(env, id);
  if (!timingSafeEqual(raw, expected)) return null;

  const row = await env.DB.prepare(
    "SELECT id, created_at, last_seen, expires_at FROM sessions WHERE id = ?",
  )
    .bind(id)
    .first<{ id: string; created_at: number; last_seen: number; expires_at: number }>();

  if (!row) return null;
  const now = Date.now();
  if (row.expires_at <= now) {
    await env.DB.prepare("DELETE FROM sessions WHERE id = ?").bind(id).run();
    return null;
  }

  if (options.touch !== false && now - row.last_seen > 30_000) {
    const expiresAt = Math.min(row.created_at + SESSION_MAX_MS, now + SESSION_TTL_MS);
    await env.DB.prepare("UPDATE sessions SET last_seen = ?, expires_at = ? WHERE id = ?")
      .bind(now, expiresAt, id)
      .run();
    return { id, expiresAt };
  }

  return { id, expiresAt: row.expires_at };
}

export async function destroySession(request: Request, env: Env): Promise<void> {
  const raw = parseCookies(request)[COOKIE_NAME];
  if (!raw) return;
  const id = raw.slice(0, raw.indexOf("."));
  if (/^[0-9a-f-]{36}$/i.test(id)) {
    await env.DB.prepare("DELETE FROM sessions WHERE id = ?").bind(id).run();
  }
}

async function readLimit(env: Env, ipHash: string): Promise<LimitRow | null> {
  return env.DB.prepare(
    "SELECT fails, window_start, locked_until, lock_level FROM login_limits WHERE ip_hash = ?",
  )
    .bind(ipHash)
    .first<LimitRow>();
}

async function recordFailure(env: Env, ipHash: string, current: LimitRow | null): Promise<number> {
  const now = Date.now();
  let fails = 1;
  let windowStart = now;
  let lockLevel = current?.lock_level ?? 0;
  let lockedUntil = 0;

  if (current) {
    windowStart = now - current.window_start > FAIL_WINDOW_MS ? now : current.window_start;
    fails = windowStart === now ? 1 : current.fails + 1;
    if (fails >= MAX_FAILS) {
      lockLevel = Math.min(lockLevel + 1, 8);
      lockedUntil = now + Math.min(BASE_LOCK_MS * 2 ** (lockLevel - 1), MAX_LOCK_MS);
      fails = 0;
      windowStart = now;
    }
  }

  await env.DB.prepare(
    `INSERT INTO login_limits (ip_hash, fails, window_start, locked_until, lock_level)
     VALUES (?, ?, ?, ?, ?)
     ON CONFLICT(ip_hash) DO UPDATE SET
       fails = excluded.fails,
       window_start = excluded.window_start,
       locked_until = excluded.locked_until,
       lock_level = excluded.lock_level`,
  )
    .bind(ipHash, fails, windowStart, lockedUntil, lockLevel)
    .run();

  return lockedUntil;
}

export async function handleLogin(request: Request, env: Env): Promise<Response> {
  const ipHash = await clientIpHash(request, env);
  const now = Date.now();

  const limit = await readLimit(env, ipHash);
  if (limit && limit.locked_until > now) {
    await audit(env, ipHash, false, "locked");
    return lockResponse(Math.ceil((limit.locked_until - now) / 1000));
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return json({ error: "Invalid code." }, 400);
  }

  const code =
    typeof body === "object" && body !== null && typeof (body as { code?: unknown }).code === "string"
      ? (body as { code: string }).code.trim()
      : "";

  if (!code || code.length > 200) {
    await sleep(350);
    await audit(env, ipHash, false, "malformed");
    return json({ error: "Invalid code." }, 401);
  }

  const hash = env.OWNER_CODE_HASH;
  let matches = false;
  try {
    matches = await bcrypt.compare(code, hash);
  } catch {
    matches = false;
  }

  if (!matches) {
    // Small randomized delay blunts rapid guessing attempts.
    await sleep(350 + Math.random() * 250);
    const lockedUntil = await recordFailure(env, ipHash, limit);
    await audit(env, ipHash, false, "invalid");
    if (lockedUntil > Date.now()) {
      return lockResponse(Math.ceil((lockedUntil - Date.now()) / 1000));
    }
    return json({ error: "Invalid code." }, 401);
  }

  await env.DB.prepare("DELETE FROM login_limits WHERE ip_hash = ?").bind(ipHash).run();

  const id = crypto.randomUUID();
  const token = await signSession(env, id);
  const expiresAt = now + SESSION_TTL_MS;
  await env.DB.prepare(
    "INSERT INTO sessions (id, ip_hash, created_at, last_seen, expires_at) VALUES (?, ?, ?, ?, ?)",
  )
    .bind(id, ipHash, now, now, expiresAt)
    .run();

  await audit(env, ipHash, true, "ok");

  return json(
    { authenticated: true, expiresAt },
    200,
    { "Set-Cookie": cookie(token, Math.floor(SESSION_TTL_MS / 1000)) },
  );
}
