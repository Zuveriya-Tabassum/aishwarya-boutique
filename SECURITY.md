# Security notes — Aishwarya Boutique owner edit mode

This document describes how the hidden owner area is protected, how to rotate the
owner code, and what was verified.

## Where things run

| Layer | What it does |
| --- | --- |
| Static site | React/Vite build, served by the Cloudflare Worker from its assets binding |
| Worker (`src/worker`) | The only backend: authentication, sessions, content API, uploads, `/media/*` |
| D1 (`env.DB`) | Designs, settings, sessions, login limits, upload log, audit log |
| R2 (`env.FILES`) | Uploaded images, served read-only at `/media/uploads/<uuid>.jpg` |

The browser never receives a database key, storage key, the owner code, or its
hash. There is no `isAdmin` flag anywhere and no client-only authorization: every
write is checked against the session on the server.

## Owner code

- 20 characters, letters and numbers. It is displayed to the owner once during
  setup and is **not** stored in the repository, the client bundle, or any browser
  storage.
- Only a **bcrypt hash, cost 12**, is stored — in the `OWNER_CODE_HASH` secret of
  the deployment (Sites → Secrets, or `.dev.vars` locally). It is never sent to the
  browser.
- Verification runs in the Worker with `bcrypt.compare`. Every failure returns the
  same generic message (`Invalid code.`). A randomized 350–600 ms delay is added to
  failures so probing is slow.

### Rate limiting and lockout

- Maximum **5 failed attempts per IP per 15 minutes**.
- The 5th failure locks the IP for **30 minutes**. Every further block doubles the
  duration (30 min → 1 h → 2 h → 4 h cap) with the level stored per IP hash.
- While locked, the API returns HTTP 429 and a `Retry-After` header, and the lock is
  re-checked before any code comparison.
- IP addresses are never stored in plain text: `audit` and `login_limits` use a
  salted SHA-256 hash of the IP.

### Audit log

Every attempt writes a row to `audit`: timestamp, IP hash, success/failure and a
reason (`ok`, `invalid`, `locked`, `malformed`). The code itself is never logged.

## Sessions

- On success the Worker creates a random session id and a token
  `id.HMAC-SHA256(id | hash-of-owner-code-hash, SESSION_SECRET)`. Only a hash-bound
  signature can be accepted; tampering with either part invalidates it.
- The token is stored in an **HttpOnly, Secure, SameSite=Strict** cookie scoped to
  `Path=/api`. It is never put in localStorage or sessionStorage and cannot be read
  by JavaScript.
- Sessions live in D1. Lifetime is **30 minutes**, sliding on activity, with a hard
  maximum of **2 hours** from login. Expired or revoked rows are deleted on use.
- **Logout** deletes the session row server-side and clears the cookie.
- The UI tracks the session expiry returned by the server, removes edit controls
  when it ends, and shows “Your edit session ended…”. Any 401 during editing also
  ends edit mode immediately.
- A session is bound to the current owner-code hash, so changing the code
  invalidates every existing session without touching the database.

## Authorization

- `GET /api/content` is the only public database read. It exposes published
  designs and public shop settings, nothing else.
- All mutations (`POST/PATCH/DELETE`, uploads) require a valid session; otherwise
  the API answers 401.
- State-changing requests also require the `x-owner-request: 1` header and an
  `Origin`/`Host` match (CSRF defense on top of SameSite=Strict). No CORS headers
  are emitted, so cross-origin browsers cannot send these requests.
- Public visitors cannot reach D1 or R2 directly — there are no credentials in the
  page and no write route without a session. Storage writes happen only inside the
  Worker after session checks.
- Queries use bound parameters (D1 prepared statements), never string
  interpolation.

## Uploads

- Maximum **5 MB** per file, enforced by `Content-Length` and by the decoded file
  size.
- File type is decided from **magic bytes**, not the extension or the browser MIME
  type. SVG, HTML, PDF, GIF, executables and anything else are rejected with 415.
- Accepted inputs: JPEG and PNG (and WebP, which the browser converts to JPEG
  before upload). The server refuses raw WebP because no safe server-side decoder
  is bundled.
- Every stored image is **decoded, resized to a 1600 px longest edge and re-encoded
  as a fresh JPEG at quality 82**, which strips EXIF/GPS and all other metadata.
  Images above 20 megapixels are rejected.
- Files are stored as `uploads/<random UUID>.jpg`. The original filename and path
  are ignored.
- **30 uploads per session per hour**; further uploads get HTTP 429.
- `/media/*` is GET/HEAD only, immutable-cached, and only serves the exact
  `uploads/<uuid>.jpg` pattern. There is no public write or delete path.
- Deleting a design also deletes its uploaded image from R2.

## Input validation and web security

- All API inputs are validated with **zod**: type, length, trimming and control
  characters. WhatsApp numbers must be 8–15 digits starting with a country code.
  Instagram links must be `https:` on `instagram.com` / `www.instagram.com` with a
  handle path only. Addresses are trimmed, length-limited and used only inside
  `encodeURIComponent` map URLs built by the server.
- The map embed URL is built server-side from the stored address (or the verified
  place CID). Raw iframe HTML from input is never rendered.
- React escapes all stored values; there is no `dangerouslySetInnerHTML` or
  `innerHTML` with stored data.
- Security headers on every response: Content-Security-Policy (self-only scripts,
  Google Fonts styles/fonts, Google Maps frames), `X-Content-Type-Options:
  nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `X-Frame-Options:
  DENY`, HSTS (1 year, includeSubDomains), Permissions-Policy.
- All external links use `rel="noopener noreferrer"`.
- Users get generic errors; details go to Worker logs only.

### Known trade-offs

- **Framing is blocked** (`X-Frame-Options: DENY`, CSP `frame-ancestors 'self'`), so
  the site cannot be embedded in a third-party iframe, including some in-app
  preview panels. Open the site in its own tab to view it.
- Sessions are opaque server-side tokens (not JWTs), which allows instant
  revocation on logout and on code rotation.
- bcrypt runs as pure JavaScript (bcryptjs) inside the Worker; cost 12 keeps the
  hash strong while staying within Worker CPU limits (measured ~0.3 s per login).

## Environment variables

See `.env.example`. Locally these live in `.dev.vars` (git-ignored); in production
they are deployment secrets and never appear in the repository or client bundle.

| Name | Purpose |
| --- | --- |
| `OWNER_CODE_HASH` | bcrypt (cost 12) hash of the owner code |
| `SESSION_SECRET` | 32 random bytes (hex) used to sign session cookies |
| `DEV_ORIGIN_BYPASS` | **local development only** (`1`); never set in production |

### Rotating the owner code

1. Generate a new code (10+ letters and numbers) and its hash:
   ```bash
   node -e "const b=require('bcryptjs');b.hash(process.argv[1],12).then(console.log)" "NEW-CODE-HERE"
   ```
2. Open the Sites project → **Secrets** (production environment), replace
   `OWNER_CODE_HASH` with the new hash, and redeploy (Sites → Publish or
   `sites_deploy`). Never paste the plain code or hash into the repository.
3. Share the new code with the owner once. Existing sessions stop working
   immediately because their signatures are bound to the old hash.

Rotating `SESSION_SECRET` also invalidates every session.

### Rotating the session secret

Generate `openssl rand -hex 32`, replace `SESSION_SECRET` in Secrets, redeploy.
All owners are signed out.

## Test checklist (verified locally against `wrangler dev` + local D1/R2)

| Check | Result |
| --- | --- |
| Wrong code 6× from one IP | 4 × 401 then **429** (lock on the 5th failure); 6th also 429 |
| Public write without session (`POST /api/designs`, `POST /api/upload`) | **401** |
| Write without `x-owner-request` header | **403** |
| Write with a foreign `Origin` | **403** |
| Tampered session cookie | `authenticated: false`; writes **401** |
| Session expired in DB | `/api/session` false, writes **401**, edit controls disappear + message shown |
| Upload `.svg` / `.html` / `.exe` / HTML renamed to `.jpg` | **415** for all four |
| Upload a 6 MB “JPEG” | **413** |
| Upload a valid JPEG | **200**, served as `image/jpeg`, no EXIF, resized |
| Stored XSS payload in a design title | Rendered as plain text; 0 injected `<img>` nodes |
| Invalid WhatsApp number / non-Instagram URL / short address | **400** each |
| Valid settings save | 200; address, WhatsApp, Instagram and map embed update immediately |
| Logout | Session row deleted; cookie cleared; next write **401** |
| Direct storage write (`PUT /media/...`) | **405** |
| Security headers on HTML and API | CSP, XFO DENY, nosniff, Referrer-Policy, HSTS present |

Notes: authorization is enforced by the Worker; the direct database and bucket are
not reachable from the browser at all, which is why “public key” write attempts
have no route to test — the only public surface is `/api/content` and read-only
`/media/*`.

### Production verification (https://aishwarya-boutique.freebuff.site)

- Deployment published; `DB` (D1) and `FILES` (R2) bound; secrets set; no secrets
  in the built client bundle.
- First content read seeded the 83 existing designs with the original addresses,
  WhatsApp number, Instagram link and Google place map.
- Wrong code → 401; correct code → 200 with `HttpOnly; Secure; SameSite=Strict`
  cookie; logout → session false on the next request.
- Unauthenticated create → 401; upload + create with a session → 200; uploaded
  image served as `image/jpeg` with no EXIF; delete removed both the design and
  its stored image (404 afterwards).
- CSP, XFO, nosniff, Referrer-Policy and HSTS present on the live HTML and API.
- Live page rendered with no console errors and the same public design as before
  the change.
