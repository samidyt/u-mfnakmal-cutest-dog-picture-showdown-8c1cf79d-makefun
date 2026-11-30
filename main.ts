// main.ts — Cutest Dog Picture Showdown entry (make.fun, program/v1).
//
// Writes the entry image to /output/entry.png. The image is embedded in
// this repository as base64 in entry.png.b64 and decoded at runtime, so
// the program needs no network access and is fully deterministic: every
// run writes the exact same bytes.
//
// The image: a golden retriever puppy peeking out of the centre of a
// giant sunflower in warm morning light — one clear cute subject, an
// uncluttered garden backdrop, no text.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const OUTPUT_DIR = "/output";
const OUTPUT_PATH = join(OUTPUT_DIR, "entry.png");

// The data file sits next to this script, so the entry works no matter
// which directory the grader starts it from.
const DATA_FILE = join(dirname(fileURLToPath(import.meta.url)), "entry.png.b64");

const base64 = readFileSync(DATA_FILE, "utf8").trim();
const bytes = Buffer.from(base64, "base64");

// Gate guards, checked before anything is written: the entry must be a
// whole PNG (magic bytes 89 50 4E 47 0D 0A 1A 0A) and at most 1 MiB
// (1,048,576 bytes). A payload that fails either is a build error, not
// something to hand to the judge.
const PNG_SIGNATURE = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
if (!bytes.subarray(0, 8).equals(PNG_SIGNATURE)) {
  throw new Error("entry.png.b64 does not decode to a valid PNG image");
}
if (bytes.length > 1_048_576) {
  throw new Error(`entry image is ${bytes.length} bytes, over the 1 MiB gate cap`);
}

mkdirSync(OUTPUT_DIR, { recursive: true });
writeFileSync(OUTPUT_PATH, bytes);

// Deterministic self-check: re-read what was written and confirm it is
// byte-identical to the embedded image, so a partial or corrupted write
// fails the run instead of producing a bad entry.
const written = readFileSync(OUTPUT_PATH);
if (!written.equals(bytes)) {
  throw new Error(`${OUTPUT_PATH} differs from the embedded image after writing`);
}

console.log(`Wrote ${OUTPUT_PATH} (${bytes.length} bytes, verified)`);
