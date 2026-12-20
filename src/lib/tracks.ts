/**
 * The two tracks of every door (MICRO-PT87, W1 + W3): «Today · <recommended>
 * LTS · recommended» and «Preview · <dev> · EMStudio <phase>». The versions,
 * the phase and the beta date are READ from the manifest and from the
 * milestones of the dev line (src/content/versions), never written by hand.
 */
import { getCollection } from 'astro:content';
import { manifesto } from './releases';

export interface Tracks {
  lts: { version: string; label: string; slug: string };
  preview: { version: string; phase: string; label: string; slug: string; beta?: string };
}

const fmt = (d: Date) => d.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });

let memo: Promise<Tracks> | null = null;
export function tracks(): Promise<Tracks> {
  if (!memo) memo = build();
  return memo;
}

async function build(): Promise<Tracks> {
  const m = await manifesto();
  const rec = m.recommended;
  const dev = m.dev;
  const entry = dev ? (await getCollection('versions')).find((v) => v.id.replace(/\.md$/, '') === dev.slug) : undefined;
  const today = new Date();
  const ms = entry?.data.milestones ?? [];
  // the phase open today: the last milestone already reached
  const reached = ms.filter((x) => x.date <= today).sort((a, b) => a.date.valueOf() - b.date.valueOf());
  const phase = reached.length ? reached[reached.length - 1].phase : 'development';
  const beta = ms.find((x) => x.phase === 'beta');
  const lv = rec?.version ?? '1.5';
  const pv = dev?.version ?? '1.6';
  return {
    lts: { version: lv, slug: rec?.slug ?? '1-5', label: `Today · ${lv} LTS · recommended` },
    preview: {
      version: pv, phase, slug: dev?.slug ?? '1-6',
      label: `Preview · ${pv} · EMStudio ${phase}`,
      beta: beta && beta.date > today ? fmt(beta.date) : undefined,
    },
  };
}
