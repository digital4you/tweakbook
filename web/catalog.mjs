import { readFileSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { labs } from './labs/index.js';
import { interactive } from './live/index.js';
import { slug } from './labs/core.js';
import { reading } from './reading.mjs';
import { queries } from './computer/queries.mjs';
import { vocabulary } from './field/aliases.mjs';
import { discover } from './discovery.mjs';

export const root = fileURLToPath(new URL('../', import.meta.url));
const original = {
  design: ['Visual Design', 'PenTool', '#b49aff'],
  ux: ['UX & Interaction', 'MousePointer2', '#8eb2ff'],
  code: ['Programming', 'CodeXml', '#57dbc1'],
  game: ['Game Design', 'Gamepad2', '#ffad69'],
  motion: ['Animation', 'Orbit', '#fd88b0'],
  agent: ['Agentic UI', 'Bot', '#70d0fa'],
  styles: ['Styles & Patterns', 'Shapes', '#f6c86c'],
  graphics: ['3D Graphics', 'Box', '#a298ff'],
  photo: ['Photography & Film', 'Camera', '#ff9382'],
  systems: ['Systems', 'Network', '#5dcacb'],
  data: ['Data & Charts', 'ChartColumn', '#76b7ff'],
  audio: ['Sound & Music', 'AudioLines', '#ee9aff'],
  writing: ['Writing', 'Feather', '#e4b780'],
  prompt: ['Prompting & Logic', 'BrainCircuit', '#7ddad4'],
  product: ['Product', 'Layers', '#f09785'],
  effects: ['VFX & Physics', 'Sparkles', '#ec86ad'],
  render: ['Rendering', 'ScanLine', '#94bfff'],
  world: ['Environments', 'MountainSnow', '#87d897'],
};
export const disciplines = {
  ...original,
  vision: ['Computer Vision', 'ScanLine', '#68dfd0'],
  desktop: ['Desktop Control', 'MousePointer2', '#96baff'],
  speech: ['Voice & Speech', 'AudioLines', '#fc9eca'],
  automation: ['Agent Systems', 'Network', '#beacff'],
  inference: ['AI & Performance', 'BrainCircuit', '#fdbe76'],
  mac: ['macOS Engineering', 'CodeXml', '#74d9ff'],
  evaluation: ['Agent Reliability', 'ChartColumn', '#a1d989'],
  seo: ['SEO & Search', 'Globe', '#6ee08e'],
  web: ['Web & CSS', 'PanelsTopLeft', '#4fc3f7'],
  security: ['Security & Networking', 'ShieldCheck', '#ff758f'],
  gamedev: ['Game Engineering', 'Cpu', '#b8e968'],
  aesthetics: ['UI Aesthetics', 'SwatchBook', '#f4a2e8'],
  growth: ['Growth & Copy', 'TrendingUp', '#ffd166'],
};
export const sheets = [
  'VFX & Physics',
  'Animation & Characters',
  'Anti-aliasing & Upscaling',
  'Post-processing & Camera',
  'Foliage & Nature',
  'Water',
  'Atmosphere & Sky',
  'Geometry & Detail',
  'Materials & Surfaces',
  'Ray Tracing & Path Tracing',
  'Reflections',
  'Shadows & Occlusion',
  'Lighting',
  'Technical & Design Principles',
].map((title, i) => ({
  id: i + 1,
  title,
  file: 'usfadd-2133281378150351182-' + (i + 1) + '.jpg',
}));

export const concepts = [];
export { slug };
const byId = new Map();
for (const area of Object.keys(original)) {
  const rows = readFileSync(resolve(root, 'library', area + '.txt'), 'utf8')
    .trim()
    .split(/\r?\n/);
  let topic, art, sheet;
  rows.forEach((row, i) => {
    const ref = area + '.txt line ' + (i + 1);
    if (!row.trim()) return;
    if (row.startsWith('# ')) {
      [topic, art, sheet] = row.slice(2).split('|');
      if (!topic || !art || (sheet && !sheets[Number(sheet) - 1])) throw Error('Invalid section at ' + ref);
      return;
    }
    const fields = row.split('|').map((v) => v.trim());
    const [title, tags, definition, apply, check] = fields;
    const id = slug(title);
    if (!topic || !id || fields.length !== 5 || fields.includes('') || !check.endsWith('?'))
      throw Error('Incomplete concept at ' + ref);
    if (byId.has(id)) throw Error('Duplicate ' + id + ' at ' + ref);
    const item = {
      id,
      title,
      tags,
      definition,
      apply,
      check,
      area,
      topic,
      art,
      sheet: Number(sheet) || 0,
      resources: [],
    };
    concepts.push(item);
    byId.set(id, item);
  });
}
for (const [id, { study, fields }] of labs) {
  if (!study) continue;
  if (
    byId.has(id) ||
    !Object.hasOwn(disciplines, study.area) ||
    !study.topic ||
    !study.definition ||
    !study.apply ||
    !study.check?.endsWith('?')
  )
    throw Error('Invalid or duplicate study ' + id);
  const item = {
    ...study,
    id,
    tags: fields.map((f) => f.name).join(' '),
    art: 'study',
    sheet: 0,
    resources: [],
  };
  concepts.push(item);
  byId.set(id, item);
}
// Match everyday wording to stable concept IDs, independently of catalog order.
for (const area of Object.keys(original)) {
  const file = 'library/descriptions/' + area + '.txt';
  const lines = readFileSync(resolve(root, file), 'utf8').trim().split(/\r?\n/);
  for (const line of lines) {
    const [id, description, extra, ...rest] = line.split('|').map((s) => s.trim());
    const c = byId.get(id);
    if (c?.area !== area || c.description || !description || rest.length)
      throw Error('Invalid or duplicate description for ' + id + ' in ' + file);
    c.description = description;
    if (extra) c.tags += ' ' + extra;
  }
}
const missingDescriptions = concepts.filter((c) => !c.description);
if (missingDescriptions.length)
  throw Error('Missing descriptions for ' + missingDescriptions.map((c) => c.id).join(', '));

const includesSheets =
  !process.argv.includes('--site') && sheets.every((sheet) => existsSync(resolve(root, sheet.file)));

// Short names used in design briefs point to the same interactive examples.
const aliases = {
  'tabular-figures': ['Tabular numbers', 'Tabular numerals'],
  'gestalt-proximity': ['Proximity'],
  'modular-grid': ['Grid'],
  'easing-curve': ['Easing'],
  'staggered-motion': ['Stagger animation', 'Animation stagger'],
  'spring-motion': ['Spring', 'Spring physics'],
  'interactive-canvas': ['Hit testing', 'Coordinate space transformation'],
  'fittss-law': ['Target acquisition'],
  cancellation: ['Task cancellation'],
  idempotency: ['Duplicate action prevention'],
  'retry-budget': ['Bounded retries'],
  'checkpoint-and-resume': ['Checkpointing'],
  'optimistic-ui': ['Optimistic update', 'Rollback'],
  'permission-scope': ['Action-level permissions'],
  'input-redaction': ['Sensitive data redaction'],
  'approval-gate': ['Human approval gates'],
  'timeout-budget': ['Timeout budgets'],
  'finite-state-machine': ['Finite state machines'],
  'interruptible-animation': ['Interruptible animations'],
  'retrieval-augmented-generation': ['Retrieval-Augmented Generation (RAG)', 'RAG'],
  'visible-focus': ['Focus state', 'Focus ring'],
  'empty-states': ['Empty state'],
};
for (const [id, names] of Object.entries(aliases)) byId.get(id).aliases = names;
for (const [id, names] of Object.entries(vocabulary)) {
  const item = byId.get(id);
  if (!item) throw Error('Unknown vocabulary item ' + id);
  item.aliases = [...new Set([...(item.aliases || []), ...names])];
}
for (const item of concepts) {
  if (!item.shortNames) continue;
  item.aliases = [...new Set([...(item.aliases || []), ...item.shortNames])];
  delete item.shortNames;
}
for (const [id, query] of Object.entries(queries)) {
  if (!byId.has(id)) throw Error('Unknown search example ' + id);
  byId.get(id).query = query;
}

// Expose connections in both directions, including from the earlier lessons.
for (const item of concepts) {
  for (const id of item.connections || []) {
    const target = byId.get(id);
    if (!target || target === item) throw Error('Invalid related concept ' + id + ' on ' + item.id);
    const back = (target.connections ??= []);
    if (!back.includes(item.id)) back.push(item.id);
  }
}

discover(concepts);
// Link resources to a topic, a whole discipline, or a single concept.
export const resources = [
  [
    'affectUI',
    'Agentic UI',
    'https://github.com/flohoeller/affectui',
    'React examples for inspecting agent activity, delegation and human decisions.',
    'agent',
  ],
  [
    'Shifty',
    'Animation',
    'https://github.com/jeremyckahn/shifty',
    'Interpolate JavaScript values with custom easing and render the result anywhere.',
    'tweening',
    'easing-curve',
  ],
  [
    'TweenJS',
    'Animation',
    'https://github.com/CreateJS/TweenJS',
    'Chain property changes, pauses and callbacks into a timed sequence.',
    'animation-timeline',
    'tweening',
  ],
  [
    'LUME',
    'Animation',
    'https://github.com/lume/lume',
    'Build a 3D scene from nested HTML elements and components.',
    'declarative-3d',
    'scene-graph',
  ],
  [
    'Motion',
    'Animation',
    'https://github.com/motiondivision/motion',
    'Explore springs, layout changes, gestures and exits on the web.',
    'spring-motion',
    'layout-transition',
    'shared-element-transition',
    'interruptible-animation',
    'origin-aware-animation',
    'exit-animation',
    'scroll-linked-motion',
    'reduced-motion',
  ],
  [
    'Ola',
    'Animation',
    'https://github.com/franciscop/ola',
    'Smooth frequently changing numerical targets such as counters and live values.',
    'continuous-interpolation',
  ],
  [
    'Konva',
    'Animation',
    'https://github.com/konvajs/konva',
    'Manage draggable shapes and layered interactions in a canvas editor.',
    'interactive-canvas',
    'scene-graph',
    'direct-manipulation',
  ],
  [
    'Anime.js',
    'Animation',
    'https://github.com/juliangarnier/anime',
    'Choreograph elements with timelines, staggering and SVG paths.',
    'animation-timeline',
    'staggered-motion',
    'keyframe-offset',
    'duration',
    'path-animation',
    'easing-curve',
  ],
  [
    'Motion Canvas',
    'Animation',
    'https://github.com/motion-canvas/motion-canvas',
    'Script an explainer with synchronized shapes, text and narration.',
    'programmatic-animation',
    'animation-timeline',
    'staging',
  ],
  [
    'Lottie Web',
    'Animation',
    'https://github.com/airbnb/lottie-web',
    'Play exported After Effects motion graphics in a browser.',
    'vector-animation-playback',
    'morphing-loader',
  ],
  [
    'Checklist Design',
    'Checklists',
    'https://www.checklist.design/',
    'Walk through pages, components and flows to find missing interaction states.',
    'Flow checklists',
    'empty-states',
    'design-tokens',
    'inline-validation',
  ],
  [
    'playgrnd',
    'Patterns',
    'https://www.playgrnd.tools/',
    'Experiment with repeating tiles, textures and procedural poster designs in a browser.',
    'Generative patterns',
    'risograph',
    'glyph-field',
  ],
  [
    'ASCII Magic',
    'Styles',
    'https://www.ascii-magic.com/styles',
    'Compare text-based, pixel and print treatments of the same source.',
    'Text and pixels',
    'Print techniques',
  ],
  [
    'Libraries.dev',
    'UI effects',
    'https://libraries.dev/',
    'Explore expressive state indicators, reactive controls and transition effects.',
    'Interface effects',
    'activity-indicator',
  ],
  ...reading,
].map(([title, topic, url, description, ...matches]) => {
  const id = slug(title);
  const related = new Set();
  for (const match of matches) {
    const group = concepts.filter((c) => [c.area, c.topic, c.id].includes(match));
    if (!group.length) throw Error('Unmatched resource ' + title + ' / ' + match);
    group.forEach((c) => related.add(c));
  }
  for (const c of related) c.resources.push(id);
  return { title, id, topic, url, description };
});

const featured = [
  'coyote-time',
  'progressive-disclosure',
  'debouncing',
  'rule-of-thirds',
  'agent-tree',
  'squash-and-stretch',
  'intersection-over-union',
  'ascii-art',
  'fresnel-effect',
  'visual-hierarchy',
  'spring-motion',
  'torus',
  'camera-pan',
  'trace-waterfall',
  'archipelago',
  'truchet-tiles',
  'rose-curve',
  'adsr-envelope',
  'voice-orbs',
  'gerstner-waves',
  'small-multiples',
  'idempotency',
  'type-scale',
  'particle-systems',
  'scene-graph',
  'aerial-perspective',
  'complementary-colors',
  'few-shot-prompting',
  'approval-gate',
  'voxel-art',
  'negative-space',
  'three-act-structure',
  'three-point-lighting',
  'level-of-detail',
  'frequency-masking',
];
const ordered = featured.map((id) => {
  if (!byId.has(id)) throw Error('Unknown featured concept ' + id);
  return byId.get(id);
});
// Deal out one entry from each subject at a time.
const queues = Object.keys(disciplines).map((area) => {
  const remaining = concepts.filter((c) => c.area === area && !ordered.includes(c));
  const byTopic = new Map();
  for (const c of remaining) {
    if (!byTopic.has(c.topic)) byTopic.set(c.topic, []);
    byTopic.get(c.topic).push(c);
  }
  const queue = [];
  while (queue.length < remaining.length)
    for (const items of byTopic.values()) if (items.length) queue.push(items.shift());
  return queue;
});
while (queues.some((q) => q.length)) for (const q of queues) if (q.length) ordered.push(q.shift());
const missing = ordered.filter((c) => !labs.has(c.id));
if (missing.length) throw Error('Missing examples for ' + missing.map((c) => c.id).join(', '));
for (const [id, lab] of labs) {
  if (!byId.has(id) || lab.fields.length < 2 || typeof lab.draw !== 'function')
    throw Error('Invalid example ' + id);
  for (const f of lab.fields) {
    const position = (f.start - f.min) / f.step;
    if (
      !(
        f.name &&
        f.min < f.max &&
        f.min <= f.start &&
        f.start <= f.max &&
        f.step > 0 &&
        Math.abs(position - Math.round(position)) < 1e-6
      )
    )
      throw Error('Invalid parameter ' + f.name + ' on ' + id);
  }
}
const handsOn = ordered.filter((c) => c.area === 'agent' || interactive(c)).length;
console.log(handsOn + ' hands-on examples and ' + (ordered.length - handsOn) + ' timelines.');
if (!includesSheets) for (const concept of ordered) concept.sheet = 0;
// Alphabetize all navigation surfaces without affecting the curated gallery rotation.
const navigation = Object.fromEntries(
  Object.entries(disciplines).sort(([, a], [, b]) => a[0].localeCompare(b[0], 'en')),
);
export const data = {
  disciplines: navigation,
  concepts: ordered,
  resources,
  sheets: includesSheets ? sheets : [],
};
console.log(
  concepts.length +
    ' concepts in ' +
    Object.keys(disciplines).length +
    ' disciplines, ' +
    resources.length +
    ' resources and ' +
    data.sheets.length +
    ' reference sheets.',
);
