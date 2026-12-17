import { createHash } from 'node:crypto';
import { mkdirSync, writeFileSync, copyFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { labs, fmt } from './labs/index.js';
import { origin, page, areaPath, conceptPath, credit } from './pages.js';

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

// A readable, linked edition is available before JavaScript loads or if it is disabled.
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
  const related = siblings.filter((c) => c.topic === item.topic && c !== item).slice(0, 6);
  return `<div class="trail">${home} / ${link(areaPath(area), name)}</div>
    <h1>${escape(item.title)}</h1><p>${escape(item.definition)}</p>
    ${item.aliases ? '<p>Also called ' + escape(item.aliases.join(' or ')) + '</p>' : ''}
    <h2>Example prompt</h2><p>${escape(example)}</p><ul>${fields}</ul>
    <h2>Check the result</h2><p>${escape(item.check)}</p>
    ${related.length ? '<h2>Related concepts</h2><div class="directory">' + links(related) + '</div>' : ''}`;
}

export function publish(root, data, { script, css, license, favicon }) {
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
  const js = asset('js', script),
    style = asset('css', css);
  write('favicon.svg', favicon);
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
<div id="app"><main class="reading-page">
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
