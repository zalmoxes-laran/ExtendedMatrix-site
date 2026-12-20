#!/usr/bin/env node
/**
 * IL FILE DI PERCORSO CONTRO IL SUO SCHEMA (MICRO-PT88, E.D. 20 Dec 2026).
 *
 * Lo schema di `.empath.json` ha la sua fonte in s3Dgraphy
 * (spec/em-json/em-path.v1.schema.json) ed è pubblicato qui, in
 * public/schemas/, da `spec/em-json/tools/publish_site.py`, che rigenera anche
 * l'indice degli schemi: non si scrive a mano. Questo controllo verifica che
 *   1. la copia nel sito sia quella pubblicata (il suo $comment lo dice) e che
 *      l'indice degli schemi la nomini;
 *   2. le porte e i materiali di src/data/paths.ts siano quelli dello schema
 *      (le porte di EMStudio: «I build tools» non è una porta del file);
 *   3. il file che «Find your path» scrive (find-your-path/index.astro,
 *      empathJson: kind, version, door, have nell'ordine del vocabolario, from)
 *      si validi, per ogni porta e con tutti i materiali; e che lo schema
 *      rifiuti una porta ignota, una versione più nuova, una chiave in più.
 *
 * Si lancia con `npm run check:em-path`. Esce con 1 al primo errore.
 */
import { readFileSync } from 'node:fs';
import * as esbuild from 'esbuild';

const SCHEMA_PATH = 'public/schemas/em-path.v1.schema.json';
const schema = JSON.parse(readFileSync(SCHEMA_PATH, 'utf8'));
const index = readFileSync('public/schemas/index.html', 'utf8');
const built = await esbuild.build({ entryPoints: ['src/data/paths.ts'], bundle: true, format: 'esm', write: false,
  define: { 'import.meta.env.BASE_URL': '"/"' } });
const P = await import('data:text/javascript;base64,' + Buffer.from(built.outputFiles[0].text).toString('base64'));

let n = 0;
const fail = (m) => { console.error(`✗ ${m}`); process.exit(1); };
const ok = (c, m) => { if (!c) fail(m); n++; console.log(`  ✓ ${m}`); };
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

// the small subset of JSON Schema this schema uses
function errors(v) {
  const out = [];
  if (!v || typeof v !== 'object' || Array.isArray(v)) return ['not an object'];
  for (const r of schema.required) if (!(r in v)) out.push(`missing ${r}`);
  if (schema.additionalProperties === false) for (const k of Object.keys(v)) if (!schema.properties[k]) out.push(`extra ${k}`);
  const pr = schema.properties;
  if ('kind' in v && v.kind !== pr.kind.const) out.push('kind');
  if ('version' in v && (!Number.isInteger(v.version) || v.version !== pr.version.const)) out.push('version');
  if ('door' in v && !pr.door.enum.includes(v.door)) out.push('door');
  if ('have' in v) {
    if (!Array.isArray(v.have)) out.push('have');
    else {
      if (pr.have.uniqueItems && new Set(v.have).size !== v.have.length) out.push('have: twice');
      for (const m of v.have) if (!pr.have.items.enum.includes(m)) out.push(`have: ${m}`);
    }
  }
  if ('from' in v && typeof v.from !== 'string') out.push('from');
  return out;
}

console.log('\n1 · the published copy');
ok(String(schema.$comment ?? '').startsWith('PUBLISHED COPY. Source of truth: https://github.com/ExtendedMatrix/s3Dgraphy, spec/em-json/em-path.v1.schema.json'),
   `${SCHEMA_PATH} is s3Dgraphy's, published (not written by hand)`);
ok(schema.$id === 'https://w3id.org/extendedmatrix/schemas/em-path.v1.schema.json', 'its $id is the w3id of the schemas');
ok(index.includes('href="em-path.v1.schema.json"'), 'the index of the schemas names it');
ok(P.EM_PATH.schema === '/schemas/em-path.v1.schema.json' && P.EM_PATH.version === schema.properties.version.const && P.EM_PATH.kind === schema.properties.kind.const,
   'paths.ts points at it, with its kind and version');

console.log('\n2 · the vocabulary of the site is the schema\'s');
const doors = P.DOORS.map((d) => d.id).filter((id) => id !== 'developers');
ok(same([...doors].sort(), [...schema.properties.door.enum].sort()), `the seven doors (${doors.length}) are the schema's`);
ok(same(P.MATERIALS.map((m) => m.id), schema.properties.have.items.enum), `the materials (${P.MATERIALS.length}) are the schema's, in its order`);

console.log('\n3 · what «Find your path» writes validates');
const write = (door, have) => JSON.parse(JSON.stringify({ kind: P.EM_PATH.kind, version: P.EM_PATH.version, door,
  have: P.MATERIALS.map((m) => m.id).filter((id) => have.includes(id)), from: P.EM_PATH.from }, null, 1));
for (const d of doors) ok(errors(write(d, P.MATERIALS.map((m) => m.id))).length === 0, `door «${d}» with every material`);
ok(errors(write('reconstruct', [])).length === 0, 'a door with no material');
const base = write('inspect', ['hdt']);
ok(same(errors({ ...base, door: 'dig' }), ['door']), 'an unknown door is refused');
ok(same(errors({ ...base, version: 2 }), ['version']), 'a newer version is refused');
ok(same(errors({ ...base, extra: 1 }), ['extra extra']), 'a key the schema does not declare is refused');
console.log(`\ncheck-em-path: ${n} checks passed`);
