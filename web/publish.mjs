import { createHash } from 'node:crypto';
import { mkdirSync, writeFileSync, copyFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { labs, fmt } from './labs/index.js';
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
<link rel="alternate" type="text/markdown" href="${url}index.md">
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
  const related = [
    ...new Set([
      ...(item.connections || []).map((id) => concepts.find((c) => c.id === id)),
      ...siblings.filter((c) => c.topic === item.topic && c !== item),
    ]),
  ].slice(0, 6);
  return `<div class="trail">${home} / ${link(areaPath(area), name)}</div>
    <h1>${escape(item.title)}</h1><p>${escape(item.definition)}</p>
    ${item.aliases ? '<p>Also called ' + escape(item.aliases.join(' or ')) + '</p>' : ''}
    <h2>Example request</h2><p>${escape(item.description)}</p>
    <h2>Example prompt</h2><p>${escape(example)}</p><ul>${fields}</ul>
    <h2>Check the result</h2><p>${escape(item.check)}</p>
    ${related.length ? '<h2>Related concepts</h2><div class="directory">' + links(related) + '</div>' : ''}`;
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
