// Downloads the 83 design sheets from the live site into public/designs/
// and rewrites src/data/designs.json so the project works outside Lovable hosting.
// Usage (needs internet):  node scripts/download-designs.mjs
import { readFile, writeFile, mkdir } from "node:fs/promises";
import path from "node:path";

const BASE = "https://aishwarya-boutique.lovable.app";
const JSON_PATH = "src/data/designs.json";
const OUT_DIR = "public/designs";

const designs = JSON.parse(await readFile(JSON_PATH, "utf8"));
await mkdir(OUT_DIR, { recursive: true });

let ok = 0;
for (const d of designs) {
  if (!d.url.startsWith("/__l5e/")) { ok++; continue; } // already local
  const file = path.basename(d.url);
  const res = await fetch(BASE + d.url);
  if (!res.ok) { console.error(`FAILED ${res.status} ${d.url}`); continue; }
  await writeFile(path.join(OUT_DIR, file), Buffer.from(await res.arrayBuffer()));
  d.url = `/designs/${file}`;
  ok++;
  process.stdout.write(`\r${ok}/${designs.length}`);
}
await writeFile(JSON_PATH, JSON.stringify(designs));
console.log(`\nDone: ${ok}/${designs.length} designs saved to ${OUT_DIR}`);
