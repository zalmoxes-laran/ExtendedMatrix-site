#!/usr/bin/env node
/**
 * check-profiles.mjs (MICRO-PT89, E.D. 20 Dec 2026) — the rows of the profiles
 * read the key `scope` the profiles of em-profiles declare.
 *
 *   1. src/data/em-profiles.json is what em-profiles says today (when the
 *      sibling checkout is here; the CI has only the snapshot);
 *   2. every profile the site lists has a DECLARED scope there;
 *   3. «Other communities» = the community profiles, «Projects and partners»
 *      = the project packages; paths.ts carries no scope literal per profile;
 *   4. the fallback of the script reads a profile without scope by the rule
 *      of s3Dgraphy (profiles.COMMUNITY_KEYS).
 */
import { readFileSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';
import * as esbuild from 'esbuild';
import { readProfiles, scopeOf } from './sync-profiles.mjs';

let n = 0;
const ok = (c, msg) => { if (!c) { console.error(`✗ ${msg}`); process.exit(1); } n++; console.log(`  ✓ ${msg}`); };
const eq = (a, b, msg) => ok(JSON.stringify(a) === JSON.stringify(b), `${msg}${JSON.stringify(a) === JSON.stringify(b) ? '' : ` — got ${JSON.stringify(a)}, want ${JSON.stringify(b)}`}`);

const snap = JSON.parse(readFileSync('src/data/em-profiles.json', 'utf8'));
const sibling = resolve('..', 'em-profiles', 'profiles');
if (existsSync(sibling)) eq(snap.profiles, readProfiles(sibling), 'the snapshot is what em-profiles says (npm run sync:profiles)');
else console.log('  · em-profiles is not beside the site: the snapshot is taken as it is');

const built = await esbuild.build({ entryPoints: ['src/data/paths.ts'], bundle: true, format: 'esm', write: false,
  define: { 'import.meta.env.BASE_URL': '"/"' } });
const P = await import('data:text/javascript;base64,' + Buffer.from(built.outputFiles[0].text).toString('base64'));

for (const p of P.PROFILES) {
  const s = snap.profiles.find((x) => x.id === p.id);
  ok(s && s.scope_declared, `${p.id}: its scope is declared by the profile (${s?.scope})`);
  eq(p.scope, s?.scope, `${p.id}: the site reads it`);
}
eq(P.COMMUNITY_PROFILES.map((p) => p.id), ['geofisica', 'quote'], '«Other communities»: the communities (geofisica, quote)');
eq(P.PROJECT_PROFILES.map((p) => p.id), ['starc'], '«Projects and partners»: the project packages (starc)');
const src = readFileSync('src/data/paths.ts', 'utf8');
ok(!/scope:\s*'(community|project)'/.test(src), 'paths.ts carries no scope literal: the key comes from the profiles');

eq([scopeOf({ qualia: [{ id: 'x' }] }), scopeOf({ mappings: [{}] }), scopeOf({ scope: 'project', qualia: [{}] })],
   [{ scope: 'community', scope_declared: false }, { scope: 'project', scope_declared: false }, { scope: 'project', scope_declared: true }],
   'without the key, the rule of s3Dgraphy (COMMUNITY_KEYS); with it, the key wins');

console.log(`\ncheck-profiles: ${n} checks passed`);
