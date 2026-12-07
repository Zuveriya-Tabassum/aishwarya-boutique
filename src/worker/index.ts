import { z } from "zod";
import type { Env } from "./lib";
import {
  COOKIE_NAME,
  SECURITY_HEADERS,
  SECTIONS,
  addressLines,
  applySecurityHeaders,
  buildMapEmbed,
  buildMapsUrl,
  fail,
  hasCsrfHeader,
  json,
  requestOriginAllowed,
} from "./lib";
import {
  ensureDb,
  nextDesignNumber,
  readDesigns,
  readSettings,
  writeSetting,
} from "./db";
import { destroySession, getSession, handleLogin } from "./auth";
import { MAX_UPLOAD_BYTES, detectImageType, looksLikeBlockedFile, processImage } from "./images";

const MAX_UPLOADS_PER_HOUR = 30;

const controlChars = /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/;

const titleField = z
  .string()
  .trim()
  .max(80, "Title is too long.")
  .refine((value) => !controlChars.test(value));
const priceField = z
  .string()
  .trim()
  .max(40, "Price is too long.")
  .refine((value) => !controlChars.test(value));
const notesField = z
  .string()
  .trim()
  .max(300, "Notes are too long.")
  .refine((value) => !controlChars.test(value));
const sectionField = z
  .string()
  .trim()
  .refine((value) => (SECTIONS as readonly string[]).includes(value), "Unknown section.");
const imageField = z
  .string()
  .trim()
  .max(120)
  .regex(
    /^(\/media\/uploads\/[0-9a-f-]{36}\.jpg|\/designs\/design-\d{2}\.jpg)$/,
    "Unsupported image.",
  );

const createDesignSchema = z.object({
  section: sectionField,
  image: imageField,
  title: titleField.default(""),
  price: priceField.default(""),
  notes: notesField.default(""),
});

const patchDesignSchema = z.object({
  section: sectionField.optional(),
  title: titleField.optional(),
  price: priceField.optional(),
  notes: notesField.optional(),
});

const moveSchema = z.object({ direction: z.enum(["up", "down"]) });

const whatsappField = z
  .string()
  .trim()
  .regex(/^[1-9]\d{7,14}$/, "Enter the WhatsApp number with country code, digits only.");

const instagramField = z
  .string()
  .trim()
  .max(200)
  .refine((value) => {
    try {
      const url = new URL(value);
      return (
        url.protocol === "https:" &&
        ["instagram.com", "www.instagram.com"].includes(url.hostname.toLowerCase()) &&
        /^\/[A-Za-z0-9._]{1,60}\/?$/.test(url.pathname) &&
        !url.search &&
        !url.hash
      );
    } catch {
      return false;
    }
  }, "Enter a full Instagram profile link.");

const addressField = z
  .string()
  .trim()
  .min(5, "Address is too short.")
  .max(200, "Address is too long.")
  .refine((value) => !controlChars.test(value));

const settingsSchema = z.object({
  whatsapp: whatsappField,
  instagram: instagramField,
  address: addressField,
});

function normalizeInstagram(value: string): string {
  const url = new URL(value);
  const handle = url.pathname.replace(/^\/+|\/+$/g, "");
  return `https://www.instagram.com/${handle}`;
}

function settingsPayload(settings: Awaited<ReturnType<typeof readSettings>>) {
  return {
    whatsapp: settings.whatsapp,
    instagram: settings.instagram,
    address: settings.address,
    addressLines: addressLines(settings.address),
    mapEmbed: buildMapEmbed(settings.address, settings.mapCid),
    mapsUrl: buildMapsUrl(settings.address),
    founderImage: settings.founderImage,
  };
}

async function contentResponse(env: Env): Promise<Response> {
  const [settings, designs] = await Promise.all([readSettings(env), readDesigns(env)]);
  return json({
    settings: settingsPayload(settings),
    sections: SECTIONS,
    designs: designs.map((design) => ({
      id: design.id,
      number: design.number,
      section: design.section,
      category: design.section,
      title: design.title,
      price: design.price,
      notes: design.notes,
      image: design.image,
    })),
  });
}

async function requireSession(request: Request, env: Env) {
  const session = await getSession(request, env);
  if (!session) return fail(401, "Please sign in to continue.");
  return session;
}

async function uploadsThisHour(env: Env, sessionId: string): Promise<number> {
  const row = await env.DB.prepare(
    "SELECT COUNT(*) AS total FROM uploads WHERE session_id = ? AND at > ?",
  )
    .bind(sessionId, Date.now() - 60 * 60 * 1000)
    .first<{ total: number }>();
  return row?.total ?? 0;
}

async function readUpload(request: Request): Promise<
  { ok: true; bytes: Uint8Array } | { ok: false; response: Response }
> {
  const contentType = request.headers.get("Content-Type") ?? "";
  if (!contentType.toLowerCase().startsWith("multipart/form-data")) {
    return { ok: false, response: fail(415, "Please upload an image file.") };
  }

  const declared = Number(request.headers.get("Content-Length") ?? "0");
  if (declared > MAX_UPLOAD_BYTES + 512 * 1024) {
    return { ok: false, response: fail(413, "Please use an image under 5 MB.") };
  }

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return { ok: false, response: fail(400, "Please upload an image file.") };
  }

  const file = form.get("file");
  if (!(file instanceof File)) {
    return { ok: false, response: fail(400, "Please choose an image file.") };
  }
  if (file.size === 0) {
    return { ok: false, response: fail(400, "That file is empty.") };
  }
  if (file.size > MAX_UPLOAD_BYTES) {
    return { ok: false, response: fail(413, "Please use an image under 5 MB.") };
  }

  const bytes = new Uint8Array(await file.arrayBuffer());
  return { ok: true, bytes };
}

async function storeImage(
  env: Env,
  sessionId: string,
  bytes: Uint8Array,
): Promise<{ ok: true; image: string; width: number; height: number } | { ok: false; response: Response }> {
  if (looksLikeBlockedFile(bytes)) {
    return { ok: false, response: fail(415, "Only JPEG, PNG or WebP images are allowed.") };
  }

  const type = detectImageType(bytes);
  if (!type) {
    return { ok: false, response: fail(415, "Only JPEG, PNG or WebP images are allowed.") };
  }

  const alreadyUploaded = await uploadsThisHour(env, sessionId);
  if (alreadyUploaded >= MAX_UPLOADS_PER_HOUR) {
    return {
      ok: false,
      response: fail(429, "Too many uploads. Please wait a while and try again."),
    };
  }

  let processed: Awaited<ReturnType<typeof processImage>>;
  try {
    processed = await processImage(bytes, type);
  } catch {
    return { ok: false, response: fail(400, "That image could not be processed. Please try another.") };
  }

  const key = `uploads/${crypto.randomUUID()}.jpg`;
  await env.FILES.put(key, processed.data, {
    httpMetadata: {
      contentType: "image/jpeg",
      cacheControl: "public, max-age=31536000, immutable",
    },
  });
  await env.DB.prepare("INSERT INTO uploads (id, session_id, at, bytes) VALUES (?, ?, ?, ?)")
    .bind(crypto.randomUUID(), sessionId, Date.now(), processed.data.byteLength)
    .run();

  return { ok: true, image: `/media/${key}`, width: processed.width, height: processed.height };
}

async function handleDesigns(
  request: Request,
  env: Env,
  action: "create" | "patch" | "delete" | "move",
  id: string | null,
): Promise<Response> {
  const session = await requireSession(request, env);
  if (session instanceof Response) return session;

  if (action === "create") {
    const parsed = createDesignSchema.safeParse(await request.json().catch(() => null));
    if (!parsed.success) return fail(400, "Please check the design details and try again.");
    const input = parsed.data;

    if (input.image.startsWith("/media/")) {
      const object = await env.FILES.head(input.image.slice("/media/".length));
      if (!object) return fail(400, "Please upload the image again.");
    }

    const existing = await env.DB.prepare("SELECT MAX(position) AS value FROM designs").first<{
      value: number | null;
    }>();

    const created = {
      id: crypto.randomUUID(),
      number: await nextDesignNumber(env),
      section: input.section,
      title: input.title,
      price: input.price,
      notes: input.notes,
      image: input.image,
      position: (existing?.value ?? 0) + 1,
    };

    await env.DB.prepare(
      `INSERT INTO designs (id, number, section, title, price, notes, image, position, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    )
      .bind(
        created.id,
        created.number,
        created.section,
        created.title,
        created.price,
        created.notes,
        created.image,
        created.position,
        Date.now(),
      )
      .run();

    return json({ design: created });
  }

  if (!id) return fail(404, "Design not found.");

  const existing = await env.DB.prepare(
    "SELECT id, number, section, title, price, notes, image, position FROM designs WHERE id = ?",
  )
    .bind(id)
    .first<{
      id: string;
      number: string;
      section: string;
      title: string;
      price: string;
      notes: string;
      image: string;
      position: number;
    }>();

  if (!existing) return fail(404, "Design not found.");

  if (action === "patch") {
    const parsed = patchDesignSchema.safeParse(await request.json().catch(() => null));
    if (!parsed.success) return fail(400, "Please check the design details and try again.");
    const next = {
      section: parsed.data.section ?? existing.section,
      title: parsed.data.title ?? existing.title,
      price: parsed.data.price ?? existing.price,
      notes: parsed.data.notes ?? existing.notes,
    };

    await env.DB.prepare(
      "UPDATE designs SET section = ?, title = ?, price = ?, notes = ? WHERE id = ?",
    )
      .bind(next.section, next.title, next.price, next.notes, id)
      .run();

    return json({ design: { ...existing, ...next } });
  }

  if (action === "delete") {
    await env.DB.prepare("DELETE FROM designs WHERE id = ?").bind(id).run();
    if (existing.image.startsWith("/media/uploads/")) {
      await env.FILES.delete(existing.image.slice("/media/".length));
    }
    return json({ ok: true });
  }

  const parsed = moveSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return fail(400, "Invalid move.");

  const { results } = await env.DB.prepare(
    "SELECT id, position FROM designs WHERE section = ? ORDER BY position ASC, created_at ASC",
  )
    .bind(existing.section)
    .all<{ id: string; position: number }>();

  const rows = results ?? [];
  const index = rows.findIndex((row) => row.id === id);
  const target = parsed.data.direction === "up" ? index - 1 : index + 1;
  if (index === -1 || target < 0 || target >= rows.length) return json({ ok: true });

  const current = rows[index];
  const neighbour = rows[target];
  await env.DB.batch([
    env.DB.prepare("UPDATE designs SET position = ? WHERE id = ?").bind(
      neighbour.position,
      current.id,
    ),
    env.DB.prepare("UPDATE designs SET position = ? WHERE id = ?").bind(
      current.position,
      neighbour.id,
    ),
  ]);

  return json({ ok: true });
}

async function handleApi(request: Request, env: Env, url: URL): Promise<Response> {
  const method = request.method.toUpperCase();
  const path = url.pathname;

  if (method !== "GET" && method !== "HEAD") {
    const originAllowed = env.DEV_ORIGIN_BYPASS === "1" || requestOriginAllowed(request);
    if (!originAllowed || !hasCsrfHeader(request)) {
      return fail(403, "Request blocked.");
    }
  }

  if (!env.OWNER_CODE_HASH || !env.SESSION_SECRET) {
    console.error("Owner access is not configured (OWNER_CODE_HASH / SESSION_SECRET missing).");
    return fail(503, "Owner access is unavailable right now.");
  }

  await ensureDb(env);

  if (path === "/api/content" && method === "GET") {
    return contentResponse(env);
  }

  if (path === "/api/session" && method === "GET") {
    const session = await getSession(request, env);
    if (!session) return json({ authenticated: false });
    return json({ authenticated: true, expiresAt: session.expiresAt });
  }

  if (path === "/api/login" && method === "POST") {
    return handleLogin(request, env);
  }

  if (path === "/api/logout" && method === "POST") {
    await destroySession(request, env);
    return json(
      { ok: true },
      200,
      { "Set-Cookie": `${COOKIE_NAME}=; Path=/api; HttpOnly; Secure; SameSite=Strict; Max-Age=0` },
    );
  }

  if (path === "/api/designs" && method === "POST") {
    return handleDesigns(request, env, "create", null);
  }

  const moveMatch = path.match(/^\/api\/designs\/([0-9a-z-]{1,64})\/move$/);
  if (moveMatch && method === "POST") {
    return handleDesigns(request, env, "move", moveMatch[1]);
  }

  const designMatch = path.match(/^\/api\/designs\/([0-9a-z-]{1,64})$/);
  if (designMatch && method === "PATCH") {
    return handleDesigns(request, env, "patch", designMatch[1]);
  }
  if (designMatch && method === "DELETE") {
    return handleDesigns(request, env, "delete", designMatch[1]);
  }

  if (path === "/api/upload" && method === "POST") {
    const session = await requireSession(request, env);
    if (session instanceof Response) return session;

    const upload = await readUpload(request);
    if (!upload.ok) return upload.response;

    const stored = await storeImage(env, session.id, upload.bytes);
    if (!stored.ok) return stored.response;
    return json({ image: stored.image, width: stored.width, height: stored.height });
  }

  if (path === "/api/profile" && method === "POST") {
    const session = await requireSession(request, env);
    if (session instanceof Response) return session;

    const upload = await readUpload(request);
    if (!upload.ok) return upload.response;

    const stored = await storeImage(env, session.id, upload.bytes);
    if (!stored.ok) return stored.response;

    await writeSetting(env, "founderImage", stored.image);
    return json({ founderImage: stored.image });
  }

  if (path === "/api/settings" && method === "POST") {
    const session = await requireSession(request, env);
    if (session instanceof Response) return session;

    const parsed = settingsSchema.safeParse(await request.json().catch(() => null));
    if (!parsed.success) {
      return fail(400, "Please check the address, WhatsApp number and Instagram link.");
    }

    const before = await readSettings(env);

    await writeSetting(env, "whatsapp", parsed.data.whatsapp);
    await writeSetting(env, "instagram", normalizeInstagram(parsed.data.instagram));
    await writeSetting(env, "address", parsed.data.address);

    // The stored place CID only matches the original shop address. Once the
    // address changes the map falls back to a safe, encoded text query.
    if (parsed.data.address !== before.address) {
      await writeSetting(env, "mapCid", "");
    }

    const after = await readSettings(env);
    return json({ settings: settingsPayload(after) });
  }

  return fail(404, "Not found.");
}

async function handleMedia(request: Request, env: Env, url: URL): Promise<Response> {
  if (request.method !== "GET" && request.method !== "HEAD") {
    return new Response("Method not allowed", { status: 405, headers: { Allow: "GET, HEAD" } });
  }

  const key = decodeURIComponent(url.pathname.slice("/media/".length));
  if (!/^uploads\/[0-9a-f-]{36}\.jpg$/.test(key)) {
    return new Response("Not found", { status: 404 });
  }

  const object = await env.FILES.get(key);
  if (!object) return new Response("Not found", { status: 404 });

  const headers: Record<string, string> = {
    "Content-Type": "image/jpeg",
    "Content-Length": String(object.size),
    "Cache-Control": "public, max-age=31536000, immutable",
    ETag: object.httpEtag,
    "X-Content-Type-Options": "nosniff",
  };

  if (request.method === "HEAD") return new Response(null, { headers });
  return new Response(object.body, { headers });
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);

    try {
      if (url.pathname.startsWith("/api/")) {
        return applySecurityHeaders(await handleApi(request, env, url));
      }
      if (url.pathname.startsWith("/media/")) {
        return applySecurityHeaders(await handleMedia(request, env, url));
      }

      if (request.method !== "GET" && request.method !== "HEAD") {
        return applySecurityHeaders(new Response("Method not allowed", { status: 405 }));
      }

      const asset = await env.ASSETS.fetch(request);
      const secured = applySecurityHeaders(asset);
      for (const [key, value] of Object.entries(SECURITY_HEADERS)) secured.headers.set(key, value);
      return secured;
    } catch (error) {
      console.error("Unhandled worker error", error);
      return applySecurityHeaders(fail(500, "Something went wrong. Please try again."));
    }
  },
};
