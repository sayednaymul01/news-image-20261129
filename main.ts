// The Sunday Courier — Sunday 29 November 2026 edition.
//
// This program hands in the poster this repository ships: entry.png, "The
// Sunday Globe", a one-page broadsheet of Sunday 29 November 2026. The
// picture was drawn in code (render.py, in the work directory) and bundled
// here as a file; this program only checks it and delivers it, byte for
// byte, to the output directory the grader names.
//
// Edition manifest:
//   - Day: Sunday, 29 November 2026
//   - Lead: Los Angeles shaken by its biggest quake in 12 years — a 5.0
//     tremor off Manhattan Beach, 40 aftershocks, no major damage.
//   - Also: Taiwan local elections, Netanyahu–Eisenkot unity talks, the
//     Starlink report from the Gulf, fear in Gopalganj, air strikes in
//     Myanmar, a school blast in Kabul, and the Bondi hero's honour.

import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, readdirSync, renameSync,
         rmSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const POSTER_NAME = "entry.png";
const MAX_BYTES = 1_048_576;
const PNG_MAGIC = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

function sha256(data: Buffer): string {
  return createHash("sha256").update(data).digest("hex");
}

function checkPoster(bytes: Buffer): void {
  if (bytes.length === 0) throw new Error("poster is empty");
  if (bytes.length > MAX_BYTES) {
    throw new Error(`poster is ${bytes.length} bytes, over the 1 MiB cap`);
  }
  if (!bytes.subarray(0, 8).equals(PNG_MAGIC)) {
    throw new Error("poster does not start with a PNG signature");
  }
}

function clearContents(dir: string): void {
  // The grader's output directory is a mount we must never remove itself:
  // only its contents go, then the directory is made (again) if needed.
  if (!existsSync(dir)) return;
  for (const name of readdirSync(dir)) {
    rmSync(join(dir, name), { recursive: true, force: true });
  }
}

function deliver(poster: Buffer, outDir: string): string {
  mkdirSync(outDir, { recursive: true });
  clearContents(outDir);
  const staging = join(outDir, `.${POSTER_NAME}.staging`);
  const target = join(outDir, POSTER_NAME);
  writeFileSync(staging, poster);
  renameSync(staging, target);
  const back = readFileSync(target);
  if (!back.equals(poster)) {
    throw new Error("delivered file differs from the bundled poster");
  }
  return target;
}

function main(): void {
  const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
  const here = new URL(".", import.meta.url).pathname;
  const posterPath = join(here, POSTER_NAME);
  if (!existsSync(posterPath)) {
    throw new Error(`bundled poster missing: ${posterPath}`);
  }
  const poster = readFileSync(posterPath);
  checkPoster(poster);
  const target = deliver(poster, outDir);
  const size = statSync(target).size;
  console.log("The Sunday Globe — Sunday 29 November 2026");
  console.log(`Lead: Biggest quake in 12 years hits LA`);
  console.log(`Delivered ${target} (${size} bytes, sha256 ${sha256(poster)})`);
}

main();
