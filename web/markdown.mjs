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
  ].slice(0, 6);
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
      '> ' + c.description,
      c.definition,
      c.simulation &&
        'This interactive simulation uses sample data. Results illustrate the concept and do not measure a live system.',
      c.aliases?.length && 'Also called ' + c.aliases.join(' or ') + '.',
      '## Find it in plain language',
      list(c.discovery.phrases.filter((phrase) => phrase !== c.description && phrase !== c.check)),
      c.discovery.traits !== c.definition && 'What to notice · ' + c.discovery.traits,
      'Where to use it · ' + c.discovery.uses,
      c.discovery.problem !== c.check && 'Problem to check · ' + c.discovery.problem,
      'Compare with ' + c.discovery.compare.map((id) => conceptLink(byId.get(id))).join(', '),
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
      list(related.map(conceptLink)),
      c.resources.length && '## References',
      list(
        c.resources.map((id) => {
          const r = resources.get(id);
          return `[${r.title}](${r.url})`;
        }),
      ),
    ]
      .filter(Boolean)
      .join('\n\n') + '\n'
  );
}

// Keep the full list searchable in one fetch. The alternate route through
// index.md lets readers with smaller context windows fetch one subject at a time.
export function publishMarkdown(write, { concepts, disciplines, resources }) {
  const byId = new Map(concepts.map((c) => [c.id, c]));
  const links = new Map(resources.map((r) => [r.id, r]));
  const summary = `> Tweakbook is an interactive encyclopedia of ${concepts.length} concepts across ${Object.keys(disciplines).length} disciplines. Find a term from a description, try its settings and adapt a prompt.`;
  const home = ['# Tweakbook', summary, '## Disciplines'];
  const full = [
    '# Tweakbook',
    summary,
    'For a shorter index, [browse by discipline](' +
      origin +
      '/index.md). Each concept page includes a definition, example prompt, settings, a question to check the result and a link to the interactive version.',
  ];
  const menus = [];
  for (const [area, [name]] of Object.entries(disciplines)) {
    const items = concepts.filter((c) => c.area === area).sort(alphabetical);
    menus.push(disciplineLink(area, name) + ' (' + items.length + ')');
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
  write('index.md', [...home, list(menus)].join('\n\n') + '\n');
  write('llms.txt', full.join('\n\n') + '\n');
}
