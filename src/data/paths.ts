/**
 * THE DOORS, THE MATERIALS, THE PATH FILE (MICRO-PT87, E.D. 20 Dec 2026).
 *
 * One data file for the whole site: the home and /start draw the doors from
 * here, /start/<door>/ draws each door's two tracks, «Find your path» reads
 * its goals (one per intention) and its materials from here, and writes the
 * path file EMStudio opens.
 *
 * The ids are SHARED with EMStudio (frontend/src/em-path.ts, MICRO-PT86) and
 * with the em.json header `header.em_path` (s3Dgraphy em.json schema 1.1):
 * they do not change. `developers` is a door of the site only.
 *
 * Perspective: in front of the person the intentions, not the mechanisms
 * (brain, «Extended Matrix è un linguaggio per grafi di conoscenza nel
 * tempo»). Embargoed lab functions appear only as names (`COMING_SOON`).
 */

import emProfiles from './em-profiles.json';

export type DoorId =
  | 'document-excavation' | 'reconstruct' | 'work-with-sources' | 'start-from-hdt'
  | 'bring-in-data' | 'publish-and-tell' | 'inspect';
export type SiteDoorId = DoorId | 'developers';

export type MaterialId =
  | 'written-sources' | 'drawings' | 'photos' | '3d-survey' | 'tabular' | 'remote-sensing'
  | 'gis' | 'existing-em-graph' | 'cad' | 'hdt'
  | 'geophysics-data' | 'surface-degradation' | 'imaging-data';

/** A step of a track: HTML (links built with the helpers below). */
export type Step = string;

export interface Track {
  steps: [Step, Step, Step];
  /** where the track goes after the three steps */
  go?: { href: string; label: string };
}

export interface Door {
  id: SiteDoorId;
  /** first person (W5) */
  title: string;
  /** one line under the title */
  line: string;
  /** what the door is for, on its own page and as the «Find your path» goal */
  desc: string;
  /** EM glyphs shown on the card (names of Glyph.astro) */
  glyphs: string[];
  /** a door that exists only in 1.6 (W2): dashed, «1.6 preview», one track */
  only16: boolean;
  /** the 1.5 track (absent for the 1.6-only doors) */
  lts?: Track;
  /** the 1.6 track (EMStudio alpha) */
  preview: Track;
  /** for the 1.6-only doors: how it was done in 1.5, when a way exists */
  before?: Step;
  /** «Who does this»: persona slugs (src/content/personas) */
  who: string[];
}

// ── links ───────────────────────────────────────────────────────────────────

const B = import.meta.env.BASE_URL.replace(/\/$/, '');
/** the recommended line's manuals (1.5 today) */
const LTS = '1.5';
const D = `https://docs.extendedmatrix.org/en/${LTS}`;
const T = `https://docs.extendedmatrix.org/projects/EM-tools/en/${LTS}`;
const H = `https://docs.extendedmatrix.org/projects/heriverse/en/${LTS}`;
/** the EMStudio 1.6 manual */
export const S = 'https://docs.extendedmatrix.org/projects/emstudio-doc/en/1.6';
const x = (href: string, text: string) => `<a href="${href}" target="_blank" rel="noopener">${text}</a>`;
const i = (href: string, text: string) => `<a href="${B}${href}">${text}</a>`;
const getStudio = (door: string) =>
  `${x(`${S}/tutorial/get-emstudio.html`, 'Get EMStudio')} and choose <b>${door}</b> at the start.`;

// ── the doors ───────────────────────────────────────────────────────────────

export const DOORS: readonly Door[] = [
  {
    id: 'document-excavation', title: 'I document my excavation', only16: false,
    line: 'Units, relations, sources: the record of what you dig, as a graph.',
    desc: 'Structure your sources, paradata and stratigraphic record into a queryable graph. Whether you are excavating now or re-analysing previous data, this is the foundation.',
    glyphs: ['US', 'SF'],
    lts: {
      steps: [
        `Read ${x(`${D}/learn_EM.html`, 'Learn EM')}: the method on paper, no software needed.`,
        `Walk through the ${x(`${D}/stratigraphic_nodes.html`, 'stratigraphic nodes')} and the ${x(`${D}/paradata_nodes.html`, 'paradata nodes')}.`,
        `Draw your first matrix in ${x(`${T}/tutorials/12-install-yed-blender.html`, 'yEd with the EM palette')}.`,
      ],
      go: { href: `${B}/download/?role=archaeologist`, label: 'Tools for archaeologists' },
    },
    preview: {
      steps: [
        getStudio('I document my excavation'),
        `Open ${x(`${S}/tutorial/first-study.html`, 'your first study')}: the matrix is there from the first unit.`,
        `${x(`${S}/how-to/stratigraphy/add-and-connect-units.html`, 'Add and connect the units')}, then ${x(`${S}/how-to/stratigraphy/check-the-chronology.html`, 'check the chronology')}.`,
      ],
    },
    who: ['stratigrapher', 'em-drawer', 'survey-specialist'],
  },
  {
    id: 'reconstruct', title: 'I reconstruct', only16: false,
    line: 'A virtual reconstruction that keeps its evidence chain.',
    desc: 'Build a proxy-based reconstruction with its full evidence chain, and reassemble re-used elements (anastylosis) where you have them: for internal use, academic publication or further refinement.',
    glyphs: ['USVs', 'USVn'],
    lts: {
      steps: [
        `${x(`${T}/installation.html`, 'Install EM Tools')} in Blender, by drag and drop.`,
        `Follow ${x(`${T}/tutorials/13-first-matrix-creation.html`, 'your first matrix')} with the EM palette in yEd.`,
        `${x(`${T}/tutorials/build-proxies.html`, 'Model the proxies')} and the USV on the survey.`,
      ],
      go: { href: `${B}/download/?role=modeller`, label: 'Tools for 3D modellers' },
    },
    preview: {
      steps: [
        getStudio('I reconstruct'),
        `${x(`${S}/how-to/space/load-models-and-tilesets.html`, 'Bring in the 3D survey')}, with the drawings as references.`,
        `Keep the matrix and the 3D space ${x(`${S}/reference/workspaces.html`, 'side by side')}.`,
      ],
    },
    who: ['basic-modeller', 'advanced-modeller', 'survey-specialist'],
  },
  {
    id: 'work-with-sources', title: 'I work with sources', only16: false,
    line: 'Every statement tied to the documents it comes from.',
    desc: 'Collect the written, drawn and photographic sources behind your statements and cite them in the graph: extractors and combiners make the reasoning explicit as paradata.',
    glyphs: ['doc', 'ext'],
    lts: {
      steps: [
        `Read the ${x(`${D}/paradata_nodes.html`, 'paradata nodes')}: document, extractor, combiner.`,
        `Compile the ${x(`${D}/source_node.html#source-list-schema`, 'source list')} (the <code>source_list.xlsx</code> register).`,
        `${x(`${T}/tutorials/21-sources-metadata.html`, 'Bring the sources into the graph')} with EM Tools.`,
      ],
      go: { href: `${B}/download/?role=archaeologist`, label: 'Tools for archaeologists' },
    },
    preview: {
      steps: [
        getStudio('I work with sources'),
        `${x(`${S}/how-to/sources/documents-and-media.html`, 'Attach documents and media')} to the study.`,
        `${x(`${S}/how-to/sources/declare-provenance.html`, 'Declare the provenance')} of each statement.`,
      ],
    },
    who: ['source-hunter', 'stratigrapher'],
  },
  {
    id: 'start-from-hdt', title: 'I start from an HDT', only16: true,
    line: 'A heritage digital twin, enriched with its stratigraphy.',
    desc: 'Begin from a heritage digital twin, from the Collaborative Cloud or from a file, and enrich it stratigraphically: your enrichment stays a signed contribution, not a rewrite.',
    glyphs: ['doc', 'comb'],
    preview: {
      steps: [
        getStudio('I start from an HDT'),
        `Pick the HDT, from the Collaborative Cloud or from a file, as ${x(`${S}/reference/study-window.html`, 'the HDT of the study')}.`,
        `${x(`${S}/how-to/stratigraphy/add-and-connect-units.html`, 'Add the stratigraphy')} on top of it: a signed contribution.`,
      ],
    },
    who: ['source-hunter', 'survey-specialist', 'it-specialist'],
  },
  {
    id: 'bring-in-data', title: 'I bring in data', only16: true,
    line: 'Tables, databases and old graphs, through a mapping.',
    desc: 'Bring tables, databases (pyArchInit) and existing graphs into the graph through a mapping you can check, keep and reuse.',
    glyphs: ['prop', 'comb'],
    preview: {
      steps: [
        getStudio('I bring in data'),
        `${x(`${S}/how-to/bring-in/read-a-table-through-a-mapping.html`, 'Read a table through a mapping')}.`,
        `${x(`${S}/how-to/bring-in/import-graphml.html`, 'Import an existing GraphML')} into the native format.`,
      ],
    },
    before: `In 1.5, a pyArchInit project comes in through s3dgraphy: see the ${x(`${D}/cookbook/pyarchinit_integration.html`, 'pyArchInit cookbook')}.`,
    who: ['it-specialist', 'em-drawer'],
  },
  {
    id: 'publish-and-tell', title: 'I publish and tell', only16: false,
    line: 'A dataset with a DOI, a scene online, a narrative on the graph.',
    desc: 'Publish a citable dataset with a DOI, an interactive reconstruction online with its paradata, polished images for outreach, and a narrative built on the graph itself.',
    glyphs: ['USVs', 'doc'],
    lts: {
      steps: [
        `${x(`${T}/panels/rm_manager.html`, 'Add representation models')} for polished images.`,
        `${x(`${H}/user_dashboard.html`, 'Publish the scene online')} with Heriverse, paradata included.`,
        `${x(`${D}/cookbook/publish_zenodo.html`, 'Publish the dataset on Zenodo')} with a DOI.`,
      ],
      go: { href: `${B}/download/?role=modeller`, label: 'Tools for 3D modellers' },
    },
    preview: {
      steps: [
        getStudio('I publish and tell'),
        `${x(`${S}/how-to/narrative/write-the-narrative.html`, 'Write the narrative')} on the graph.`,
        `${x(`${S}/how-to/narrative/export-the-narrative.html`, 'Export it')} for the page, the screen or the archive.`,
      ],
    },
    who: ['storyteller', 'advanced-modeller'],
  },
  {
    id: 'inspect', title: 'Inspect a graph', only16: true,
    line: 'Open a graph someone gave you and see what is in it.',
    desc: 'Open a graph you received and read what it holds: its units, its sources, its epochs, the candidates to its main object.',
    glyphs: ['US', 'prop'],
    preview: {
      steps: [
        getStudio('Inspect a graph'),
        `${x(`${S}/how-to/files/open-save-recent.html`, 'Open the graph')}: em.json, or a GraphML of the 1.5 line.`,
        `Window ▸ Inspect: ${x(`${S}/reference/inspect.html`, 'one card per loaded graph')}.`,
      ],
    },
    before: 'In 1.5, a graph is read in yEd with the EM palette, or loaded in EM Tools.',
    who: ['it-specialist', 'stratigrapher'],
  },
  {
    id: 'developers', title: 'I build tools', only16: false,
    line: 'Extend, integrate, contribute: for developers.',
    desc: 'Read and write EM graphs from your own code, build a community package, contribute to the tools.',
    glyphs: ['ext', 'comb'],
    lts: {
      steps: [
        `<code>pip install s3dgraphy</code> and read the ${x('https://github.com/ExtendedMatrix/s3Dgraphy', 'README')}.`,
        `Read the ${i('/standards/', 'open standards')} (CRMem, em.json, vocabularies) and the ${x(`${T}/api_reference.html`, 'API reference')}.`,
        `Open an issue, or join the ${x('https://t.me/UserGroupEM', 'Telegram group')} and the monthly dev meeting.`,
      ],
      go: { href: `${B}/download/?role=developer`, label: 'Tools for developers' },
    },
    preview: {
      steps: [
        `<code>pip install --pre s3dgraphy</code>: the 1.6 development line, published as pre-releases.`,
        `${x(`${S}/extending/first-package.html`, 'Write your first package')} for EMStudio.`,
        `Read the ${x('https://github.com/ExtendedMatrix/em-profiles/blob/main/SPEC.md', 'EM Profiles specification')}: how a community brings its vocabularies and mappings.`,
      ],
    },
    who: ['it-specialist'],
  },
];

export const doorOf = (id: string) => DOORS.find((d) => d.id === id);

// ── the materials of «Find your path» ───────────────────────────────────────

export interface Material {
  id: MaterialId; title: string; desc: string;
  /** stable: in the 1.5 workflow · preview: 1.6 only · in-development: needs a community profile still to come */
  status: 'stable' | 'preview' | 'in-development';
}

/** The ids of EMStudio, in the same order; `hdt` is 1.6 preview. */
export const MATERIALS: readonly Material[] = [
  { id: 'written-sources', title: 'Written sources', desc: 'Publications, grey literature, archive documents.', status: 'stable' },
  { id: 'drawings', title: 'Drawings', desc: 'Sections, elevations, plans.', status: 'stable' },
  { id: 'photos', title: 'Photos', desc: 'Historical or fieldwork imagery.', status: 'stable' },
  { id: '3d-survey', title: '3D survey', desc: 'Photogrammetry, laser scan, drone capturing.', status: 'stable' },
  { id: 'tabular', title: 'Tabular data', desc: 'xlsx, csv, databases.', status: 'stable' },
  { id: 'remote-sensing', title: 'Remote sensing', desc: 'Satellite imagery, multispectral, lidar-from-air, geomatic surfaces.', status: 'stable' },
  { id: 'gis', title: 'GIS data', desc: 'Shapefile, territorial layers.', status: 'stable' },
  { id: 'existing-em-graph', title: 'Existing EM graph', desc: 'Inherit a graph to extend, correct, or migrate.', status: 'stable' },
  { id: 'cad', title: 'CAD files', desc: 'dwg, dxf, technical drawings (DXF supports georef).', status: 'stable' },
  { id: 'hdt', title: 'An HDT', desc: 'A heritage digital twin, from the Collaborative Cloud or a file.', status: 'preview' },
  { id: 'geophysics-data', title: 'Geophysics data', desc: 'Georadar, magnetometry, geoelectric surveys.', status: 'in-development' },
  { id: 'surface-degradation', title: 'Surface degradation', desc: 'Analytics on material decay, pathology mapping.', status: 'in-development' },
  { id: 'imaging-data', title: 'Imaging data', desc: 'X-ray, multispectral imaging, tomographies.', status: 'in-development' },
];

/** The goals of «Find your path» before MICRO-PT87, and the intention each
 *  became: shared links (`?goals=…`) keep working. */
export const LEGACY_GOALS: Readonly<Record<string, DoorId>> = {
  'build-knowledge-base': 'document-excavation',
  'documented-reconstruction': 'reconstruct',
  'anastylosis': 'reconstruct',
  'polished-viz': 'publish-and-tell',
  'publish-zenodo': 'publish-and-tell',
  'publish-online': 'publish-and-tell',
};

// ── the path file (.empath.json) ────────────────────────────────────────────

export const EM_PATH = {
  kind: 'em-path',
  version: 1,
  from: 'extendedmatrix.org/find-your-path',
  file: 'my-path.empath.json',
  schema: '/schemas/em-path.v1.schema.json',
} as const;

// ── other communities and what is coming ────────────────────────────────────

const P = 'https://github.com/ExtendedMatrix/em-profiles/tree/main/profiles';
/** MICRO-PT89 (E.D., 20 Dec 2026) · `scope` is a key every profile.json of
 *  em-profiles declares: `community` (the dialect of a scientific community:
 *  geofisica, quote) or `project` (the package of one project or partner:
 *  starc). The site READS it from src/data/em-profiles.json, which
 *  scripts/sync-profiles.mjs writes from em-profiles (prebuild); the rule of
 *  PT88 (derived from the content) is only the fallback of that script for a
 *  profile that does not say it, as in s3Dgraphy (profiles.profile_scope). */
export type ProfileScope = 'community' | 'project';
const SAID: Readonly<Record<string, { scope: ProfileScope; scope_declared: boolean; version: string }>> =
  Object.fromEntries(emProfiles.profiles.map((p) => [p.id, { scope: p.scope as ProfileScope, scope_declared: p.scope_declared, version: p.version }]));
/** the scope a profile of em-profiles says (a profile the snapshot lacks: none, so it is shown in no row) */
export function scopeOf(id: string): ProfileScope | undefined {
  return SAID[id]?.scope;
}
/** The profiles that exist in em-profiles (read 20 Dec 2026), with their own tagline; `scope` from the profile. */
const LISTED: readonly { id: string; name: string; tagline: string; href: string }[] = [
  { id: 'geofisica', name: 'Geophysics', tagline: 'Geophysical slices as documents: GPR, ERT and more', href: `${P}/geofisica` },
  { id: 'quote', name: 'Spot heights', tagline: 'Spot heights from cores, maps and testimonies', href: `${P}/quote` },
  { id: 'starc', name: 'STARC · The Cyprus Institute', tagline: 'STARC and Derynia XML records into EM, mapped on CIDOC', href: `${P}/starc` },
];
export const PROFILES: readonly { id: string; name: string; tagline: string; href: string; scope: ProfileScope | undefined }[] =
  LISTED.map((p) => ({ ...p, scope: scopeOf(p.id) }));
/** «Other communities» shows only these */
export const COMMUNITY_PROFILES = PROFILES.filter((p) => p.scope === 'community');
/** the packages of a project or a partner: a row of their own */
export const PROJECT_PROFILES = PROFILES.filter((p) => p.scope === 'project');
/** Named by E.D., not yet in em-profiles: only the name. */
export const PROFILES_COMING: readonly string[] = ['Conservation', 'Performing arts (EMN)'];

/** Lab functions under embargo (W4): only the name, no description, no image. */
export const COMING_SOON: readonly string[] = ['Palimpsest', 'Landscape'];
