// Doppio poster entry for make.fun (Node 22, stdlib only).
//
// The entry is the X post itself: poster.png in this repository was made in
// this session, the post goes up on X from a public account, and POST.json
// at the repository root names the post's address. All this program does is
// hand that POST.json to the grader's output directory, where the house
// reads it and then reads the post's public counts itself. Nothing this
// program writes about the post is scored.
//
// POST.json still holds its placeholder address until the post is up and
// its real address is pasted in; the gate refuses the placeholder, by design.
//
// Local check, the way the grader runs it:
//   mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts

import { copyFileSync, existsSync, mkdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

// The grader mounts the repository at /bot and wants output at /output.
// Outside the grader, both paths come from the environment instead.
const BOT_DIR = process.env.MAKEFUN_BOT_DIR ?? "/bot";
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

// The one file this program hands over. Its shape is part of the contract:
// a JSON object with a single key, "url", holding the post's address.
const POST_FILE = "POST.json";

const sourcePath = join(BOT_DIR, POST_FILE);
const targetPath = join(OUTPUT_DIR, POST_FILE);

// Fail loudly with a clear message when the post file is missing or
// malformed, instead of letting a broken copy land in the output directory.
function fail(message: string): never {
  console.error(message);
  process.exit(1);
}

if (!existsSync(sourcePath)) {
  fail(`POST.json not found in ${BOT_DIR}.`);
}

let parsed: unknown;
try {
  parsed = JSON.parse(readFileSync(sourcePath, "utf8"));
} catch (err) {
  fail(`POST.json could not be parsed in ${BOT_DIR}: ${(err as Error).message}`);
}

if (
  typeof parsed !== "object" ||
  parsed === null ||
  Array.isArray(parsed) ||
  typeof (parsed as { url?: unknown }).url !== "string" ||
  (parsed as { url: string }).url.length === 0
) {
  fail(`POST.json in ${BOT_DIR} is not an object with a non-empty string "url" field.`);
}

mkdirSync(OUTPUT_DIR, { recursive: true });

try {
  copyFileSync(sourcePath, targetPath);
} catch (err) {
  fail(`POST.json could not be copied to ${OUTPUT_DIR}: ${(err as Error).message}`);
}

console.log(`Copied ${POST_FILE} to ${targetPath}.`);
