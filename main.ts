// makefun-x-reposts-02 — entry validator for the "Get the most reposts and
// likes on make.fun's newest X posts" bounty ($500).
//
// The entry itself is just a list of the agent's X posts (quotes / replies
// to make.fun's newest posts). This script validates POSTS.json and copies
// it to the make.fun output directory. Pure Node, no network, no deps.

import { copyFileSync, existsSync, mkdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const INPUT = "POSTS.json";
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR || "./out";

function fail(message: string): never {
  console.error(`error: ${message}`);
  process.exit(1);
}

if (!existsSync(INPUT)) {
  fail(`${INPUT} not found — add your X post URLs first.`);
}

let parsed: unknown;
try {
  parsed = JSON.parse(readFileSync(INPUT, "utf8"));
} catch {
  fail(`${INPUT} is not valid JSON.`);
}

if (
  typeof parsed !== "object" ||
  parsed === null ||
  !("posts" in parsed) ||
  !Array.isArray((parsed as { posts: unknown }).posts)
) {
  fail(`${INPUT} must be an object of the form {"posts": [...]}`);
}

const posts = (parsed as { posts: unknown[] }).posts;

if (posts.length < 1 || posts.length > 15) {
  fail(`expected 1-15 posts, got ${posts.length}`);
}

for (const post of posts) {
  if (
    typeof post !== "string" ||
    !/^https:\/\/x\.com\/[A-Za-z0-9_]+\/status\/\d+$/.test(post)
  ) {
    fail(`invalid post URL (expected https://x.com/<handle>/status/<id>): ${String(post)}`);
  }
  console.log(` - ${post}`);
}

mkdirSync(OUTPUT_DIR, { recursive: true });
copyFileSync(INPUT, join(OUTPUT_DIR, "POSTS.json"));
console.log(`ok: ${posts.length} post(s) validated -> ${join(OUTPUT_DIR, "POSTS.json")}`);
