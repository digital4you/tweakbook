import { createHash } from 'node:crypto';
import { mkdirSync, writeFileSync, copyFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { labs, fmt, initial } from './labs/index.js';
import { examplePrompt } from './instructions.js';
import { contrastPairs } from './contrasts.mjs';
import { origin, page, areaPath, conceptPath, credit, logo } from './pages.js';
import { publishMarkdown } from './markdown.mjs';

const escape = (value) =>
  String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
export function head({ title, description, url, structured }, icon = '/favicon.svg') {
  return `<!doctype html>
<html lang="en"><head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${escape(title)}</title>
<meta name="description" content="${escape(description)}">
<link rel="canonical" href="${url}">
<link rel="alternate" type="text/markdown" href="${url}index.md">${
    url === origin + '/'
      ? `\n<link rel="alternate" type="application/json" href="${origin}/catalog.json">`
      : ''
  }
<link rel="describedby" href="${origin}/llms.txt">
<link rel="icon" type="image/svg+xml" sizes="any" href="${icon}">
<meta name="theme-color" content="#12141a">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Tweakbook">
<meta property="og:url" content="${url}">
<meta property="og:title" content="${escape(title)}">
<meta property="og:description" content="${escape(description)}">
<meta property="og:image" content="${origin}/tweakbook.png">
<meta property="og:image:alt" content="Tweakbook gallery of interactive examples">
<meta name="twitter:card" content="summary_large_image">
<script type="application/ld+json">${JSON.stringify(structured).replaceAll('<', '\\u003c')}</script>
`;
}

// Show the gallery layout on the first paint. The directory remains available
// without scripting, or if the deferred app bundle fails to load.
function initialView({ concepts, disciplines }, area, item) {
  const entries = area === 'all' ? concepts : concepts.filter((c) => c.area === area);
  const title = disciplines[area]?.[0] ?? 'All concepts';
  const row = (key, s) =>
    `<div data-do="" aria-current="${key === area ? 'page' : 'false'}">${escape(s)}</div>`;
  const header = `<header><a href="/" class="brand">${logo}<span>Tweakbook<small>See it. Tweak it. Prompt it.</small></span></a><span class="icon mobile"></span><div class="toolbar"><div class="search">Search by name or describe what you want…</div><div class="bar"></div></div></header>`;
  if (item)
    return (
      header +
      `<main class="launch-concept"><div class="lab-head"><span class="category" style="--color:${disciplines[area][2]}">${escape(title)}</span><h2>${escape(item.title)}</h2><p>${escape(item.definition)}</p></div><div class="bar"></div></main>`
    );
  return (
    header +
    `<aside><nav><div class="scroll">${row('all', 'All concepts')}${row('saved', 'Saved')}${row('resources', 'Resources')}
 <div class="line"></div><h2>Disciplines</h2>${Object.entries(disciplines)
   .map(([k, [name]]) => row(k, name))
   .join('')}</div></nav></aside>
 <main><div class="heading"><div class="title"><div class="launch-title">${escape(title)}</div><span id="count">${entries.length}</span></div><div class="options bar"></div></div>
 <section id="cards" class="grid">${entries
   .slice(0, 12)
   .map(
     (c) =>
       `<article class="illustrated" style="--color:${disciplines[c.area][2]}"><a class="open" href="${conceptPath(c.id)}"><canvas width="1" height="1"></canvas><span class="box"><span class="category">${escape(disciplines[c.area][0])}</span><strong>${escape(c.title)}</strong><span class="desc">${escape(c.definition)}</span></span></a></article>`,
   )
   .join('')}</section></main>`
  );
}

const link = (path, title) => `<a href="${path}">${escape(title)}</a>`;
const stripDot = (s) => String(s ?? '').trim().replace(/\.+$/, '');
function reading(data, area, item) {
  const { disciplines, concepts } = data;
  const name = disciplines[area]?.[0];
  if (!name) {
    const links = Object.entries(disciplines)
      .map(([key, [label]]) => link(areaPath(key), label))
      .join('');
    return `<h1>Tweakbook</h1><p>See it. Tweak it. Prompt it.</p>
      <p>An interactive encyclopedia for people who build things. Explore ${concepts.length} examples, change their settings and copy a prompt for your project.</p>
      <h2>Browse by discipline</h2><div class="directory">${links}</div>`;
  }
  const home = link('/', 'Tweakbook');
  const siblings = concepts.filter((c) => c.area === area);
  const links = (list) => list.map((c) => link(conceptPath(c.id), c.title)).join('');
  if (!item) {
    const topics = [...new Set(siblings.map((c) => c.topic))];
    return (
      home +
      '<h1>' +
      escape(name) +
      '</h1>' +
      topics
        .map(
          (topic) =>
            '<h2>' +
            escape(topic) +
            '</h2><div class="directory">' +
            links(siblings.filter((c) => c.topic === topic)) +
            '</div>',
        )
        .join('')
    );
  }
  const lab = labs.get(item.id);
  const example = lab.prompt ? lab.prompt(...lab.fields.map((f) => f.start)) : item.apply;
  const fields = lab.fields
    .map((f) => '<li>' + escape(f.name) + ' = ' + escape(fmt(f, f.start)) + '</li>')
    .join('');
  const byId = new Map(concepts.map((c) => [c.id, c]));
  const related = [
    ...new Set([
      ...(item.connections || []).map((id) => byId.get(id)),
      ...siblings.filter((c) => c.topic === item.topic && c !== item),
    ]),
  ]
    .filter(Boolean)
    .slice(0, 6);
  const fixes = (item.solvedBy || []).map((id) => byId.get(id)).filter(Boolean);
  const contrasts = (item.discovery?.contrasts || [])
    .map(([otherId, difference, useThis, useOther]) => {
      const other = byId.get(otherId);
      if (!other) return '';
      return (
        '<li><strong>' +
        link(conceptPath(other.id), other.title) +
        '</strong> — ' +
        escape(difference) +
        ' <em>(Use ' +
        escape(item.title) +
        ': ' +
        escape(stripDot(useThis)) +
        '. Use ' +
        escape(other.title) +
        ': ' +
        escape(stripDot(useOther)) +
        '.)</em></li>'
      );
    })
    .filter(Boolean)
    .join('');
  return `<div class="trail">${home} / ${link(areaPath(area), name)}</div>
    <h1>${escape(item.title)}</h1>
    ${item.kind === 'anti-pattern' ? '<p><strong>Anti-pattern / pitfall</strong></p>' : ''}
    <p>${escape(item.definition)}</p>
    ${item.aliases?.length ? '<p>Also called ' + escape(item.aliases.join(' or ')) + '</p>' : ''}
    ${item.kind === 'anti-pattern' && fixes.length ? '<h2>Usually fixed with</h2><div class="directory">' + links(fixes) + '</div>' : ''}
    <h2>Example request</h2><p>${escape(item.description)}</p>
    <h2>Example prompt</h2><p>${escape(example)}</p><ul>${fields}</ul>
    <h2>Check the result</h2><p>${escape(item.check)}</p>
    ${contrasts ? '<h2>Don’t confuse with</h2><ul>' + contrasts + '</ul>' : ''}
    ${related.length ? '<h2>Related concepts</h2><div class="directory">' + links(related) + '</div>' : ''}`;
}

export function buildCatalogJson({ concepts, disciplines }) {
  const byArea = new Map();
  for (const c of concepts) {
    let list = byArea.get(c.area);
    if (!list) byArea.set(c.area, (list = []));
    list.push(c);
  }
  const areas = Object.fromEntries(
    Object.entries(disciplines).map(([id, [name, , color]]) => {
      const items = byArea.get(id) || [];
      return [
        id,
        {
          id,
          name,
          color,
          count: items.length,
          topics: [...new Set(items.map((c) => c.topic))].sort(),
          url: origin + areaPath(id),
          md_url: origin + areaPath(id) + 'index.md',
        },
      ];
    }),
  );
  const serialized = concepts.map((c) => {
    const lab = labs.get(c.id);
    return {
      id: c.id,
      title: c.title,
      area: c.area,
      topic: c.topic,
      kind: c.kind || 'concept',
      solved_by: c.solvedBy ? [...c.solvedBy] : [],
      aliases: c.aliases ? [...c.aliases] : [],
      description: c.description,
      definition: c.definition,
      apply: c.apply,
      check: c.check,
      fields: lab.fields.map((f) => ({
        name: f.name,
        type: f.options ? 'pick' : 'range',
        min: f.min,
        max: f.max,
        step: f.step,
        start: f.start,
        unit: f.unit || '',
        ...(f.options ? { options: [...f.options] } : {}),
        formatted_start: fmt(f, f.start),
      })),
      prompt: examplePrompt(c, initial(c.id)),
      phrases: c.discovery?.phrases ? [...c.discovery.phrases] : [],
      traits: c.discovery?.traits || '',
      uses: c.discovery?.uses || '',
      problem: c.discovery?.problem || '',
      compare: c.discovery?.compare ? [...c.discovery.compare] : [],
      contrasts: (c.discovery?.contrasts || []).map(([id, difference, use_this, use_other]) => ({
        id,
        difference,
        use_this,
        use_other,
      })),
      url: origin + conceptPath(c.id),
      md_url: origin + conceptPath(c.id) + 'index.md',
    };
  });
  return {
    version: 1,
    origin,
    count: concepts.length,
    disciplines: areas,
    concepts: serialized,
    contrasts: contrastPairs,
  };
}

export function publish(root, data, { script, css, license, favicon, model }) {
  const out = join(root, '_site');
  const write = (path, content) => {
    const file = join(out, path);
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, content);
  };
  function asset(extension, content) {
    const hash = createHash('sha256').update(content).digest('hex').slice(0, 12);
    const path = '/tweakbook.' + hash + '.' + extension;
    write(path, content);
    return path;
  }
  const js = asset('js', 'window.searchAsset="' + asset('bin', model) + '";' + script),
    style = asset('css', css);
  write('favicon.svg', favicon);
  publishMarkdown(write, data);
  write('catalog.json', JSON.stringify(buildCatalogJson(data)) + '\n');
  write('licenses.txt', license);
  copyFileSync(join(root, 'tweakbook.png'), join(out, 'tweakbook.png'));
  const urls = [];
  function publishPage(area = 'all', item) {
    const meta = page(data, area, item);
    const html =
      head(meta) +
      `<link rel="stylesheet" href="${style}">
<script defer src="${js}"></script></head>
<body data-area="${area}" data-concept="${item?.id || ''}">
<script>
document.body.classList.add('starting');
document.addEventListener('DOMContentLoaded',function(){document.body.classList.remove('starting')});
try{
 if(localStorage.getItem('library.light')==='true')document.body.classList.add('light');
 if(localStorage.getItem('library.reduced')==='true')document.body.classList.add('reduce');
}catch{}
</script>
<div id="app"><div class="startup" aria-busy="true">${initialView(data, area, item)}</div>
<script>try{if(localStorage.getItem('library.view')==='"list"'&&document.getElementById('cards'))document.getElementById('cards').className='list'}catch{}</script>
<main class="reading-page">
${reading(data, area, item)}
<footer>By ${credit}</footer>
</main></div></body></html>`;
    write(meta.path + 'index.html', html);
    urls.push('<url><loc>' + escape(meta.url) + '</loc></url>');
  }
  publishPage();
  for (const area of Object.keys(data.disciplines)) publishPage(area);
  for (const item of data.concepts) publishPage(item.area, item);
  write(
    'sitemap.xml',
    '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
      urls.join('\n') +
      '\n</urlset>\n',
  );
  write('robots.txt', 'User-agent: *\nAllow: /\n\nSitemap: ' + origin + '/sitemap.xml\n');
  console.log('Published ' + urls.length + ' linked pages to _site/.');
}
