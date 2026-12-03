import { createHash } from "node:crypto";
import { copyFileSync, mkdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
// The front page is pre-built and shipped as entry.png; just copy it out.
const ENTRY_FILE = "entry.png";
const EXPECTED_SIZE = 268479;
const JPEG_MAGIC = Buffer.from([0xff, 0xd8, 0xff]);

const srcPath = join(here, ENTRY_FILE);
const srcStat = statSync(srcPath);
if (srcStat.size === 0) {
  throw new Error(`${ENTRY_FILE} is empty, refusing to copy a blank image`);
}
if (srcStat.size !== EXPECTED_SIZE) {
  throw new Error(
    `${ENTRY_FILE} is ${srcStat.size} bytes, expected ${EXPECTED_SIZE}; the image may have been replaced`,
  );
}
const srcBytes = readFileSync(srcPath);
if (!srcBytes.subarray(0, 3).equals(JPEG_MAGIC)) {
  throw new Error(`${ENTRY_FILE} is not a JPEG (bad magic bytes), refusing to copy`);
}
const srcHash = createHash("sha256").update(srcBytes).digest("hex");

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
mkdirSync(outDir, { recursive: true });
const outPath = join(outDir, ENTRY_FILE);
copyFileSync(srcPath, outPath);

const outHash = createHash("sha256").update(readFileSync(outPath)).digest("hex");
if (outHash !== srcHash) {
  throw new Error(`copied ${ENTRY_FILE} does not match the source (hash mismatch)`);
}
