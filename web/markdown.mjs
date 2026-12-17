import { fmt, initial, labs } from './labs/index.js';
import { examplePrompt } from './instructions.js';
import { origin, conceptPath, areaPath } from './pages.js';
import soundCategories from './explorations/ucs.json';

const alphabetical = (a, b) => a.title.localeCompare(b.title, 'en');
const list = (lines) => lines.map((line) => '- ' + line).join('\n');
const conceptLink = (c) => `[${c.title}](${origin}${conceptPath(c.id)}index.md)`;
const entry = (c) =>
  conceptLink(c) +
  ': ' +
  c.description +
  (c.aliases?.length ? ' (' + c.aliases.join(', ') + ')' : '') +
  (c.query ? ' · ' + c.query : '') +
  ' · ' +
  c.definition;
const disciplineLink = (area, name) => `[${name}](${origin}${areaPath(area)}index.md)`;
const stripDot = (s) => String(s ?? '').trim().replace(/\.+$/, '');

function control(field) {
  const choices = field.options
    ? field.options.join(' / ')
    : field.unit === 'powers of two'
      ? Array.from({ length: (field.max - field.min) / field.step + 1 }, (_, i) =>
          fmt(field, field.min + i * field.step),
        ).join(' / ')
      : fmt(field, field.min) +
        ' to ' +
        fmt(field, field.max) +
        ' in steps of ' +
        (field.unit === 'f/' || field.unit === '1/s' ? field.step : fmt(field, field.step));
  return `**${field.name}** (${fmt(field, field.start)} by default) · ${choices}`;
}

function conceptPage(c, areaName, siblings, resources, byId) {
  const lab = labs.get(c.id);
  const related = [
    ...new Set([
      ...(c.connections || []).map((id) => byId.get(id)),
      ...siblings.filter((item) => item.topic === c.topic && item !== c),
    ]),
  ]
    .filter(Boolean)
    .slice(0, 6);
  const fixes = (c.solvedBy || []).map((id) => byId.get(id)).filter(Boolean);
  const compare = (c.discovery?.compare || []).map((id) => byId.get(id)).filter(Boolean);
  const contrasts = (c.discovery?.contrasts || [])
    .map(([otherId, difference, useThis, useOther]) => {
      const other = byId.get(otherId);
      return other
        ? `**${conceptLink(other)}** · ${difference} *(Use ${c.title}: ${stripDot(useThis)}. Use ${other.title}: ${stripDot(useOther)}.)*`
        : null;
    })
    .filter(Boolean);
  const phrases = (c.discovery?.phrases || []).filter((phrase) => phrase !== c.description && phrase !== c.check);
  return (
    [
      '# ' + c.title,
      disciplineLink(c.area, areaName) +
        ' / ' +
        c.topic +
        ' · [Interactive example](' +
        origin +
        conceptPath(c.id) +
        ')',
      c.kind === 'anti-pattern' && '**Anti-pattern / pitfall**',
      '> ' + c.description,
      c.definition,
      c.simulation &&
        'This interactive simulation uses sample data. Results illustrate the concept and do not measure a live system.',
      c.aliases?.length && 'Also called ' + c.aliases.join(' or ') + '.',
      c.kind === 'anti-pattern' && fixes.length && '## Usually fixed with\n\n' + list(fixes.map(conceptLink)),
      '## Find it in plain language',
      phrases.length && list(phrases),
      c.discovery?.traits && c.discovery.traits !== c.definition && 'What to notice · ' + c.discovery.traits,
      c.discovery?.uses && 'Where to use it · ' + c.discovery.uses,
      c.discovery?.problem && c.discovery.problem !== c.check && 'Problem to check · ' + c.discovery.problem,
      compare.length && 'Compare with ' + compare.map(conceptLink).join(', '),
      contrasts.length && "## Don't confuse with\n\n" + list(contrasts),
      '## Example prompt',
      '```text\n' + examplePrompt(c, initial(c.id)) + '\n```',
      '## Settings',
      list(lab.fields.map(control)),
      '## Check the result',
      c.check,
      c.id === 'sound-effect-naming' &&
        '## UCS 8.2.1 category codes\n\n' +
        list(soundCategories.map(([code, group, type]) => `\`${code}\` · ${group} / ${type}`)),
      related.length && '## Related concepts',
      related.length && list(related.map(conceptLink)),
      c.resources?.length && '## References',
      c.resources?.length &&
        list(
          c.resources
            .map((id) => resources.get(id))
            .filter(Boolean)
            .map((r) => `[${r.title}](${r.url})`),
        ),
    ]
      .filter(Boolean)
      .join('\n\n') + '\n'
  );
}

export function skillGuide({ concepts, disciplines }) {
  const counts = new Map();
  for (const c of concepts) counts.set(c.area, (counts.get(c.area) || 0) + 1);
  const disciplineList = Object.entries(disciplines).map(
    ([area, [name]]) => `\`${area}\` · ${name} (${counts.get(area) || 0})`,
  );
  return (
    [
      '---',
      'name: tweakbook',
      'description: Resolve vague visual, UX, motion, game-dev, audio, SEO, and engineering descriptions into exact canonical terms, tweakable parameters, and copyable prompts.',
      '---',
      '',
      '# Tweakbook',
      '',
      `Use Tweakbook (${concepts.length} concepts across ${Object.keys(disciplines).length} disciplines) to turn informal descriptions and symptoms into precise technical vocabulary, concrete parameter ranges, and ready-to-use prompts.`,
      '',
      '## When to invoke',
      '',
      '- The user describes a visual feel, UX symptom, motion behavior, audio cue, SEO issue, or engineering problem without naming the canonical term.',
      '- The request relies on vague adjectives or complaints such as "snappy", "premium", "smooth", "juicy", "broken SEO", "page jumps", or "feels sluggish".',
      '- You need to distinguish between easily confused techniques, verify whether a pattern is an anti-pattern, or choose concrete starting parameters.',
      '',
      '## How to query (lowest token cost first)',
      '',
      '1. **Local MCP server** (`bun bin/tweakbook-mcp.mjs`) · structured stdio tools `tweakbook_search`, `tweakbook_get`, `tweakbook_compare`, `tweakbook_translate_prompt`, and `tweakbook_list_disciplines`.',
      '2. **Local CLI** · `bun bin/tweakbook.mjs find "..." --json`, `get <id>`, `compare <a> <b>`, and `translate "..."`.',
      `3. **Hosted JSON index** · [catalog.json](${origin}/catalog.json) returns all concepts, fields, aliases, \`kind\`, \`solved_by\`, \`contrasts\`, and \`md_url\` in one structured payload.`,
      `4. **Hosted Markdown** · start at [index.md](${origin}/index.md) and drill into discipline and concept \`index.md\` pages, or fetch the full single-file [llms.txt](${origin}/llms.txt).`,
      '',
      '## Workflow',
      '',
      '1. **Resolve** · search the user’s wording (or run `translate` on a multi-part request) to map symptoms and adjectives to canonical concept IDs.',
      '2. **Disambiguate** · inspect `contrasts` so you pick the right technique over a close neighbor, and inspect `solved_by` whenever `kind` is `anti-pattern`.',
      '3. **Parameterize** · fetch the concept with `get`, adjust its tweakable fields to fit the user’s context, and keep values within valid ranges/options.',
      '4. **Cite** · name the canonical term(s) and include the interactive Tweakbook link (`url`) so the user can inspect and tweak the settings directly.',
      '',
      '## Disciplines',
      '',
      list(disciplineList),
      '',
    ].join('\n')
  );
}

export function indexMarkdown({ concepts, disciplines }) {
  const summary = `> Tweakbook is an interactive encyclopedia of ${concepts.length} concepts across ${Object.keys(disciplines).length} disciplines. Find a term from a description, try its settings and adapt a prompt.`;
  const intro = `For coding agents and tools: read the [agent skill guide](${origin}/skill.md), fetch the structured [JSON catalog](${origin}/catalog.json), or load the full single-file [llms.txt](${origin}/llms.txt).`;
  const menus = Object.entries(disciplines).map(([area, [name]]) => {
    const count = concepts.filter((c) => c.area === area).length;
    return disciplineLink(area, name) + ' (' + count + ')';
  });
  return ['# Tweakbook', summary, intro, '## Disciplines', list(menus)].join('\n\n') + '\n';
}

// Keep the full list searchable in one fetch. The alternate route through
// index.md lets readers with smaller context windows fetch one subject at a time.
export function publishMarkdown(write, data) {
  const { concepts, disciplines, resources } = data;
  const byId = new Map(concepts.map((c) => [c.id, c]));
  const links = new Map(resources.map((r) => [r.id, r]));
  const summary = `> Tweakbook is an interactive encyclopedia of ${concepts.length} concepts across ${Object.keys(disciplines).length} disciplines. Find a term from a description, try its settings and adapt a prompt.`;
  const full = [
    '# Tweakbook',
    summary,
    'For a shorter index, [browse by discipline](' +
      origin +
      '/index.md). For agents and scripts, see the [agent skill guide](' +
      origin +
      '/skill.md) or the structured [JSON catalog](' +
      origin +
      '/catalog.json). Each concept page includes a definition, example prompt, settings, a question to check the result and a link to the interactive version.',
  ];
  for (const [area, [name]] of Object.entries(disciplines)) {
    const items = concepts.filter((c) => c.area === area).sort(alphabetical);
    full.push('## ' + name, list(items.map(entry)));
    const overview = [
      '# ' + name,
      '[All disciplines](' + origin + '/index.md) · [Browse examples](' + origin + areaPath(area) + ')',
    ];
    for (const topic of [...new Set(items.map((c) => c.topic))].sort()) {
      overview.push('## ' + topic, list(items.filter((c) => c.topic === topic).map(entry)));
    }
    write(areaPath(area) + 'index.md', overview.join('\n\n') + '\n');
    for (const item of items)
      write(conceptPath(item.id) + 'index.md', conceptPage(item, name, items, links, byId));
  }
  write('index.md', indexMarkdown(data));
  write('llms.txt', full.join('\n\n') + '\n');
  write('skill.md', skillGuide(data));
}
