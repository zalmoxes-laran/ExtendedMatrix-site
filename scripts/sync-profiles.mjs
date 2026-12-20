#!/usr/bin/env node
// =============================================================
// sync-profiles.mjs — what the profiles of em-profiles say of themselves
// =============================================================
// MICRO-PT89 (E.D., 20 Dec 2026) · every profile.json of em-profiles declares
// `scope`: `community` (the dialect of a scientific community) or `project`
// (the package of one project or partner). The home's row «Other communities»
// shows the communities only, the projects get a row of their own: the site
// READS the key, it does not derive it from the content any more.
//
// This script writes src/data/em-profiles.json (committed): per profile its
// id, version and scope, and whether the scope was declared. A profile that
// does not declare it is read by the compatibility rule of s3Dgraphy
// (profiles.COMMUNITY_KEYS: a community when it declares qualia,
// qualia_vocabularies, extractor_types or document_types) and marked
// `scope_declared: false`.
//
// Source, first hit wins (MICRO-PT90, E.D. 20 Dec 2026, the same order as
// sync-addons):
//   1. $EM_PROFILES_DIR (explicit override, the profiles/ folder);
//   2. ../em-profiles/profiles (sibling checkout — live local edits);
//   3. vendor/em-profiles/profiles (git submodule — what the CI reads: the
//      workflow checks out the submodules, so the build reads the key from
//      its source, not only from the snapshot).
// The snapshot src/data/em-profiles.json stays as a generated cache: with no
// source at all it is left as it is and the script exits 0. Runs in
// `prebuild` / `predev`. A change of a profile reaches the CI when the
// submodule pointer is moved (`git -C vendor/em-profiles pull` + commit);
// check:profiles fails while the submodule and the snapshot disagree.
// =============================================================

import { readdirSync, readFileSync, writeFileSync, existsSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const DEST = join(ROOT, 'src', 'data', 'em-profiles.json');
const COMMUNITY_KEYS = ['qualia', 'qualia_vocabularies', 'extractor_types', 'document_types'];
const SCOPES = ['community', 'project'];

export function scopeOf(m) {
  if (m && SCOPES.includes(m.scope)) return { scope: m.scope, scope_declared: true };
  const has = (k) => Array.isArray(m?.[k]) ? m[k].length > 0 : Boolean(m?.[k]);
  return { scope: COMMUNITY_KEYS.some(has) ? 'community' : 'project', scope_declared: false };
}

export const SUBMODULE = join(ROOT, 'vendor', 'em-profiles', 'profiles');
export const SIBLING = resolve(ROOT, '..', 'em-profiles', 'profiles');

/** The profiles/ folder the snapshot is written from: the first that exists. */
export function profilesSource(env = process.env) {
  const candidates = [env.EM_PROFILES_DIR, SIBLING, SUBMODULE].filter(Boolean);
  return { src: candidates.find((p) => existsSync(p)) || null, candidates };
}

export function readProfiles(dir) {
  const out = [];
  for (const id of readdirSync(dir).sort()) {
    const f = [join(dir, id, 'data', 'profile.json'), join(dir, id, 'profile.json')].find((p) => existsSync(p));
    if (!f) continue;
    const m = JSON.parse(readFileSync(f, 'utf8'));
    out.push({ id, version: m.version, ...scopeOf(m) });
  }
  return out;
}

const isMain = process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  const { src: SRC, candidates } = profilesSource();
  if (!SRC) {
    console.warn(`⚠️  sync-profiles: em-profiles not found (looked in: ${candidates.join(', ')}). Leaving ${DEST} as it is.`);
    process.exit(0);
  }
  const profiles = readProfiles(SRC);
  const doc = {
    _note: 'written by scripts/sync-profiles.mjs from em-profiles (profiles/*/data/profile.json); never edit by hand',
    profiles,
  };
  const text = JSON.stringify(doc, null, 2) + '\n';
  const before = existsSync(DEST) ? readFileSync(DEST, 'utf8') : '';
  if (text !== before) writeFileSync(DEST, text);
  const undeclared = profiles.filter((p) => !p.scope_declared).map((p) => p.id);
  console.log(`✓ sync-profiles: ${profiles.length} profile(s) from ${SRC}` +
    (undeclared.length ? ` — scope computed, not declared: ${undeclared.join(', ')}` : ' — every scope declared'));
}
