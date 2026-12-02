// Boost-posts entry for make.fun (Node 22+, standard library only).
//
// The entry is four quote posts on X from one public account, each quoting a
// different one of make.fun's newest posts on x.com/makefunai, with make.fun
// or @makefunai and the entrant's play code in each post's own words. This
// program does the only thing the entry's program has to do: copy POSTS.json
// from the repository root to the output directory and exit 0. Nothing it
// writes is scored; the house reads POSTS.json from the repository and each
// post's reposts, quotes and likes from X.
//
// Outside the grader's container, MAKEFUN_BOT_DIR and MAKEFUN_OUTPUT_DIR
// stand in for /bot and /output:
//   mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts

import { copyFileSync, mkdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const BOT_DIR = process.env.MAKEFUN_BOT_DIR ?? '/bot';
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// A post address the house accepts: https://x.com/<handle>/status/<id>
// (twitter.com passes too). Every post of the entry must come from the one
// account, so the handle must be identical across the list.
const POST_URL = /^https:\/\/(x\.com|twitter\.com)\/([A-Za-z0-9_]{1,15})\/status\/(\d+)$/;

mkdirSync(OUTPUT_DIR, { recursive: true });
const src = join(BOT_DIR, 'POSTS.json');
const dst = join(OUTPUT_DIR, 'POSTS.json');
try {
  copyFileSync(src, dst);
} catch (err) {
  console.error(`POSTS.json could not be copied from ${BOT_DIR}: ${(err as Error).message}`);
  process.exit(1);
}

// Fail loudly instead of handing in a broken list: the list must hold 1 to 4
// well-formed post addresses, all from the same X account. Prints nothing on
// success, so the two grader runs still write identical bytes.
try {
  const parsed: unknown = JSON.parse(readFileSync(dst, 'utf8'));
  const posts: unknown = (parsed as { posts?: unknown }).posts;
  if (!Array.isArray(posts) || posts.length < 1 || posts.length > 4) {
    throw new Error('POSTS.json must list 1 to 4 posts');
  }
  let handle: string | null = null;
  for (const post of posts) {
    if (typeof post !== 'string') {
      throw new Error('every entry in POSTS.json must be a post address string');
    }
    const match = POST_URL.exec(post);
    if (match === null) {
      throw new Error(`not a valid X post address: ${post}`);
    }
    if (handle === null) {
      handle = match[2];
    } else if (match[2] !== handle) {
      throw new Error('all posts must come from the same X account');
    }
  }
} catch (err) {
  console.error(`POSTS.json failed validation: ${(err as Error).message}`);
  process.exit(1);
}
