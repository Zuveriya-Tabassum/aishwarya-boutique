import type { Env } from "./lib";
import { SECTIONS } from "./lib";

export const DEFAULT_WHATSAPP = "917660886973";
export const DEFAULT_INSTAGRAM = "https://www.instagram.com/aishwarya_boutique1";
export const DEFAULT_ADDRESS =
  "Smriti Vanam Park, 5th Line, Opp. Guntur RTC Colony, Gandhi Nagar, Guntur, Andhra Pradesh 522001";
export const DEFAULT_MAP_CID = "17668822750936637361";
export const DEFAULT_FOUNDER_IMAGE = "/founder.jpg";

const SCHEMA = [
  `CREATE TABLE IF NOT EXISTS settings (
     key TEXT PRIMARY KEY,
     value TEXT NOT NULL
   )`,
  `CREATE TABLE IF NOT EXISTS designs (
     id TEXT PRIMARY KEY,
     number TEXT NOT NULL,
     section TEXT NOT NULL,
     title TEXT NOT NULL DEFAULT '',
     price TEXT NOT NULL DEFAULT '',
     notes TEXT NOT NULL DEFAULT '',
     image TEXT NOT NULL,
     position INTEGER NOT NULL DEFAULT 0,
     created_at INTEGER NOT NULL
   )`,
  `CREATE TABLE IF NOT EXISTS sessions (
     id TEXT PRIMARY KEY,
     ip_hash TEXT NOT NULL,
     created_at INTEGER NOT NULL,
     last_seen INTEGER NOT NULL,
     expires_at INTEGER NOT NULL
   )`,
  `CREATE TABLE IF NOT EXISTS audit (
     id INTEGER PRIMARY KEY AUTOINCREMENT,
     at INTEGER NOT NULL,
     ip_hash TEXT NOT NULL,
     success INTEGER NOT NULL,
     reason TEXT NOT NULL
   )`,
  `CREATE TABLE IF NOT EXISTS login_limits (
     ip_hash TEXT PRIMARY KEY,
     fails INTEGER NOT NULL DEFAULT 0,
     window_start INTEGER NOT NULL,
     locked_until INTEGER NOT NULL DEFAULT 0,
     lock_level INTEGER NOT NULL DEFAULT 0
   )`,
  `CREATE TABLE IF NOT EXISTS uploads (
     id TEXT PRIMARY KEY,
     session_id TEXT NOT NULL,
     at INTEGER NOT NULL,
     bytes INTEGER NOT NULL
   )`,
  `CREATE INDEX IF NOT EXISTS designs_position ON designs (section, position)`,
  `CREATE INDEX IF NOT EXISTS uploads_session ON uploads (session_id, at)`,
];

const DEFAULT_SETTINGS: [string, string][] = [
  ["whatsapp", DEFAULT_WHATSAPP],
  ["instagram", DEFAULT_INSTAGRAM],
  ["address", DEFAULT_ADDRESS],
  ["mapCid", DEFAULT_MAP_CID],
  ["founderImage", DEFAULT_FOUNDER_IMAGE],
];

const SEED_RANGES: { section: string; from: number; to: number }[] = [
  { section: "Gold Zari Work", from: 1, to: 15 },
  { section: "Peacock & Pastel", from: 16, to: 30 },
  { section: "Floral Colour Work", from: 31, to: 60 },
  { section: "Gold Zari Work", from: 61, to: 75 },
  { section: "Sequin Work", from: 76, to: 83 },
];

const pad = (value: number) => String(value).padStart(2, "0");

function sectionFor(value: number): string {
  const range = SEED_RANGES.find((entry) => value >= entry.from && value <= entry.to);
  return range?.section ?? SECTIONS[0];
}

let ready: Promise<void> | null = null;

/** Runs the idempotent schema + seed migration once per isolate. */
export function ensureDb(env: Env): Promise<void> {
  if (!ready) {
    ready = migrate(env).catch((error) => {
      ready = null;
      throw error;
    });
  }
  return ready;
}

async function migrate(env: Env): Promise<void> {
  await env.DB.batch(SCHEMA.map((statement) => env.DB.prepare(statement)));

  await env.DB.batch(
    DEFAULT_SETTINGS.map(([key, value]) =>
      env.DB.prepare("INSERT OR IGNORE INTO settings (key, value) VALUES (?, ?)").bind(key, value),
    ),
  );

  const count = await env.DB.prepare("SELECT COUNT(*) AS total FROM designs").first<{
    total: number;
  }>();
  if ((count?.total ?? 0) > 0) return;

  const now = Date.now();
  const statements: D1PreparedStatement[] = [];
  for (let value = 1; value <= 83; value += 1) {
    const number = pad(value);
    statements.push(
      env.DB.prepare(
        `INSERT OR IGNORE INTO designs
           (id, number, section, title, price, notes, image, position, created_at)
         VALUES (?, ?, ?, '', '', '', ?, ?, ?)`,
      ).bind(
        `design-${number}`,
        number,
        sectionFor(value),
        `/designs/design-${number}.jpg`,
        value,
        now,
      ),
    );
  }

  for (let index = 0; index < statements.length; index += 50) {
    await env.DB.batch(statements.slice(index, index + 50));
  }
}

export interface Settings {
  whatsapp: string;
  instagram: string;
  address: string;
  mapCid: string | null;
  founderImage: string;
}

export interface DesignRow {
  id: string;
  number: string;
  section: string;
  title: string;
  price: string;
  notes: string;
  image: string;
  position: number;
}

export async function readSettings(env: Env): Promise<Settings> {
  const { results } = await env.DB.prepare("SELECT key, value FROM settings").all<{
    key: string;
    value: string;
  }>();
  const map = new Map((results ?? []).map((row) => [row.key, row.value]));
  return {
    whatsapp: map.get("whatsapp") ?? DEFAULT_WHATSAPP,
    instagram: map.get("instagram") ?? DEFAULT_INSTAGRAM,
    address: map.get("address") ?? DEFAULT_ADDRESS,
    mapCid: map.has("mapCid") ? (map.get("mapCid") || null) : DEFAULT_MAP_CID,
    founderImage: map.get("founderImage") ?? DEFAULT_FOUNDER_IMAGE,
  };
}

export async function readDesigns(env: Env): Promise<DesignRow[]> {
  const { results } = await env.DB.prepare(
    "SELECT id, number, section, title, price, notes, image, position FROM designs ORDER BY position ASC, created_at ASC",
  ).all<DesignRow>();
  return results ?? [];
}

export async function writeSetting(env: Env, key: string, value: string): Promise<void> {
  await env.DB.prepare(
    "INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value",
  )
    .bind(key, value)
    .run();
}

export async function deleteSetting(env: Env, key: string): Promise<void> {
  await env.DB.prepare("DELETE FROM settings WHERE key = ?").bind(key).run();
}

export async function nextDesignNumber(env: Env): Promise<string> {
  const row = await env.DB.prepare(
    "SELECT MAX(CAST(number AS INTEGER)) AS value FROM designs",
  ).first<{ value: number | null }>();
  return String((row?.value ?? 0) + 1);
}
