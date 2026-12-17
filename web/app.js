import {
  createElement,
  Search,
  Plus,
  X,
  Check,
  Copy,
  ArrowUpRight,
  ChevronDown,
  ChevronRight,
  Menu,
  List,
  Grid2x2,
  Shuffle,
  Bookmark,
  Images,
  Library,
  Layers,
  Orbit,
  Gamepad2,
  CodeXml,
  Bot,
  PenTool,
  MousePointer2,
  Shapes,
  Box,
  Camera,
  Network,
  ChartColumn,
  AudioLines,
  Feather,
  BrainCircuit,
  Sparkles,
  ScanLine,
  MountainSnow,
  BookOpen,
  SlidersHorizontal,
  Sun,
  Moon,
  ArrowUpDown,
  Expand,
  RotateCcw,
  Play,
  Pause,
  ZoomIn,
  ZoomOut,
  CircleHelp,
} from 'lucide';
import { illustrate } from './art.js';
import { windows, hasFigure } from './figures.js';
import { labs, initial, fmt, render } from './labs/index.js';
import { listen, silence } from './labs/sound.js';

const $ = (s) => document.querySelector(s);
const icons = {
  Search,
  Plus,
  X,
  Check,
  Copy,
  ArrowUpRight,
  ChevronDown,
  ChevronRight,
  Menu,
  List,
  Grid2x2,
  Shuffle,
  Bookmark,
  Images,
  Library,
  Layers,
  Orbit,
  Gamepad2,
  CodeXml,
  Bot,
  PenTool,
  MousePointer2,
  Shapes,
  Box,
  Camera,
  Network,
  ChartColumn,
  AudioLines,
  Feather,
  BrainCircuit,
  Sparkles,
  ScanLine,
  MountainSnow,
  BookOpen,
  SlidersHorizontal,
  Sun,
  Moon,
  ArrowUpDown,
  Expand,
  RotateCcw,
  Play,
  Pause,
  ZoomIn,
  ZoomOut,
  CircleHelp,
};
const cache = {};
const icon = (name, size = 18) =>
  (cache[name + size] ??= createElement(icons[name], {
    width: size,
    height: size,
    'aria-hidden': 'true',
    'stroke-width': 1.8,
  }).outerHTML);
const esc = (t) =>
  String(t)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
const { disciplines: areas, concepts, resources, sheets } = JSON.parse($('#catalog').textContent);
const index = new Map(concepts.map((c) => [c.id, c]));
const library = new Map(resources.map((r) => [r.id, r]));
const read = (name, fallback) => {
  try {
    return JSON.parse(localStorage.getItem('library.' + name)) ?? fallback;
  } catch {
    return fallback;
  }
};
const write = (name, v) => {
  try {
    localStorage.setItem('library.' + name, JSON.stringify(v));
  } catch {
    notify('Browser storage is unavailable. Changes last for this session.');
  }
};
const existing = (name) => new Set([].concat(read(name, [])).filter((id) => index.has(id)));
const saved = existing('saved'),
  selected = existing('selected');
let current = 'all',
  topic = '',
  sort = 'Curated',
  count = 24,
  results = [],
  goal = '',
  mode = 'Apply',
  preview = '',
  edited = false;
let layout = read('view', 'grid') === 'list' ? 'list' : 'grid';
let light = read('light', false);
const button = (act, symbol, title, extra = '') =>
  `<button class="icon ${extra}" data-do="${act}" title="${esc(title)}" aria-label="${esc(title)}">${icon(symbol)}</button>`;
const logo = `<svg width="31" height="32" viewBox="0 0 31 32" fill="none" aria-hidden="true"><path d="M1 7 9 3v23l-8 4z" fill="#d2c5ff"/><path d="M11 7 19 3v23l-8 4z" fill="#aa8dff"/><path d="m20.5 6 7.3-3 3 22-7.5 4z" fill="#8161ed"/></svg>`;
$('#app').innerHTML = `
<header>
  <button class="brand" data-do="nav:all">${logo}<span>Tweakbook<small>See it. Tweak it. Prompt it.</small></span></button>
  ${button('menu', 'Menu', 'Browse library', 'mobile')}
  <div class="toolbar">
    <label class="search">${icon('Search', 20)}<input id="q" autocomplete="off" aria-label="Search library" placeholder="Search concepts, styles, tools…"><kbd>/</kbd>${button('clear', 'X', 'Clear search')}</label>
    <div class="tools"><button class="shuffle practice" data-do="practice" aria-label="Practice" title="Practice concepts from this view">${icon('BookOpen')}<span>Practice</span></button>
    <button class="shuffle surprise" data-do="random" aria-label="Surprise me" title="Surprise me">${icon('Shuffle')}<span>Surprise me</span></button>
    <button class="primary" data-do="builder" aria-label="Prompt builder">${icon('Layers', 19)}<span>Prompt builder</span><b id="basket"></b></button></div>
  </div>
</header>
<aside><nav aria-label="Browse library"></nav></aside>
<main>
  <div class="heading">
    <div class="title"><h1></h1><span id="count" aria-live="polite"></span></div>
    <div class="options">
      <label class="select" id="topics">${icon('SlidersHorizontal', 16)}<span></span>${icon('ChevronDown', 15)}<select aria-label="Filter by topic"></select></label>
      <label class="select" id="ordering">${icon('ArrowUpDown', 16)}<span>Curated</span>${icon('ChevronDown', 15)}<select aria-label="Sort by"><option>Curated</option><option>A–Z</option><option>Z–A</option></select></label>
      <div class="views">${button('grid', 'Grid2x2', 'Grid view')}${button('list', 'List', 'List view')}</div>
    </div>
  </div>
  <div id="filter"></div>
  <section id="cards" aria-label="Library results"></section>
  <button class="secondary more" data-do="more">Show more ${icon('ChevronDown')}</button>
</main>
<dialog id="mobilemenu" aria-label="Browse library"></dialog>
<dialog id="detail" aria-labelledby="modal-title"></dialog>
<div id="toast" role="status"></div>`;
const q = $('#q'),
  dialog = $('#detail'),
  menu = $('#mobilemenu'),
  cards = $('#cards');
const mainNav = {
  all: ['All concepts', 'Grid2x2'],
  saved: ['Saved', 'Bookmark'],
  resources: ['Resources', 'Library'],
  ...(sheets.length ? { sheets: ['Reference sheets', 'Images'] } : {}),
};
const row = (key, title, symbol, n, color = '') =>
  `<button data-do="nav:${key}" aria-current="${key === current ? 'page' : 'false'}"><span style="color:${color}">${icon(symbol, 18)}</span>${title}<small>${n}</small></button>`;
function navigation() {
  const before = $('nav .scroll')?.scrollTop || 0;
  document.body.classList.toggle('light', light);
  $('nav').innerHTML = `
    <div class="mobile navtitle">${logo}Tweakbook${button('close-menu', 'X', 'Close menu')}</div>
    <div class="scroll">
    ${Object.entries(mainNav)
      .map(([id, [title, sym]], i) =>
        row(id, title, sym, [concepts.length, saved.size, resources.length, sheets.length][i]),
      )
      .join('')}
    <div class="line"></div><h2>Disciplines</h2>
    ${Object.entries(areas)
      .map(([k, [name, sym, col]]) => row(k, name, sym, concepts.filter((c) => c.area === k).length, col))
      .join('')}
    </div>
    <div class="navbottom"><button data-do="theme">${icon(light ? 'Moon' : 'Sun', 18)} ${light ? 'Dark' : 'Light'} mode</button>${button('help', 'CircleHelp', 'How to use Tweakbook')}</div>`;
  $('nav .scroll').scrollTop = before;
  $('#basket').textContent = selected.size || '';
}
const normalize = (s) =>
  s
    .toLowerCase()
    .replace(/[’']/g, '')
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim();
const toolNames = new Map(resources.map((r) => [normalize(r.title).replaceAll(' ', ''), r.id]));
const keywords = new Map(
  concepts.map((c) => [
    c.id,
    normalize(
      [
        areas[c.area][0],
        c.topic,
        c.tags,
        ...c.resources.map((k) => library.get(k).title),
        c.definition,
        c.apply,
        c.check,
      ].join(' '),
    ),
  ]),
);
function rank(item, query) {
  const title = normalize(item.title),
    tags = normalize(item.tags || item.topic || '');
  const exactTool = toolNames.get(query.replaceAll(' ', ''));
  if (exactTool && item.resources) {
    if (item.resources.includes(exactTool)) return 1000;
    if (!title.split(' ').includes(query)) return 0;
  }
  const text = keywords.get(item.id) ?? normalize([item.description, item.topic, item.url].join(' '));
  const words = query
    .split(' ')
    .filter((w) => !['a', 'the', 'to', 'is', 'my', 'and', 'i', 'in', 'for', 'how'].includes(w));
  let score = 0;
  for (const term of words) {
    const word = term.length > 4 && !term.endsWith('ss') ? term.replace(/s$/, '') : term;
    if (title.includes(word)) score += 12;
    else if (tags.includes(word)) score += 7;
    else if (text.includes(word)) score += 2;
    else if (words.length < 3) return 0;
    else score -= 2;
  }
  return title === query ? 1000 : title.includes(query) ? 100 + score : score;
}
function browse(reset = true) {
  if (reset) {
    count = 24;
    window.scrollTo(0, 0);
  }
  navigation();
  const source =
    current === 'resources'
      ? resources
      : current === 'sheets'
        ? sheets
        : current === 'saved'
          ? concepts.filter((c) => saved.has(c.id))
          : current === 'all'
            ? concepts
            : concepts.filter((c) => c.area === current);
  const topics = [...new Set(source.map((c) => c.topic).filter(Boolean))].sort();
  if (!topics.includes(topic)) topic = '';
  const filter = $('#topics');
  filter.hidden = topics.length < 2;
  $('select[aria-label="Filter by topic"]').innerHTML =
    '<option value="">All topics</option>' +
    topics.map((t) => `<option ${topic === t ? 'selected' : ''}>${esc(t)}</option>`).join('');
  $('#topics span').textContent = topic || 'All topics';
  const query = normalize(q.value);
  q.parentElement.classList.toggle('filled', !!q.value);
  results = source.filter((item) => !topic || item.topic === topic);
  if (query)
    results = results
      .map((c) => [c, rank(c, query)])
      .filter((pair) => pair[1] > 0)
      .sort((a, b) => b[1] - a[1])
      .map((pair) => pair[0]);
  if (sort !== 'Curated') results.sort((a, b) => a.title.localeCompare(b.title) * (sort === 'A–Z' ? 1 : -1));
  $('#ordering span').textContent = query && sort === 'Curated' ? 'Relevance' : sort;
  $('#ordering option').value = 'Curated';
  $('#ordering option').textContent = query ? 'Relevance' : 'Curated';
  $('h1').textContent = (mainNav[current] || areas[current])[0];
  $('#count').textContent = results.length;
  $('#filter').innerHTML =
    query && current !== 'all'
      ? `<button class="link" data-do="search-all">Search all concepts for “${esc(q.value)}” ${icon('ArrowUpRight', 16)}</button>`
      : '';
  $('.surprise').disabled = !results.length;
  $('.practice').hidden = !results.length || ['sheets', 'resources'].includes(current);
  paint();
}
const category = (c) =>
  `<span class="category" style="--color:${areas[c.area][2]}">${icon(areas[c.area][1], 15)}${areas[c.area][0]}</span>`;
function figure(c, width = 840) {
  const win = windows[c.id];
  if (win && c.sheet && !tuned.has(c.id)) {
    const { sheet, x, y, w, h } = win;
    return `<span class="figure"><span class="crop" style="height:${Math.min(1, (42 * h) / (19 * w)) * 100}%;width:${Math.min(1, (19 * w) / (42 * h)) * 100}%">
      <img loading="lazy" alt="" src="${picture(sheets[sheet - 1])}" style="width:${66000 / w}%;top:${(-y * 100) / h}%;left:${(-x * 100) / w}%">
    </span></span>`;
  }
  return `<canvas aria-hidden="true" width="${width}" height="${(width * 19) / 42}" data-scene="${c.id}"></canvas>`;
}
const saveButton = (c) =>
  button(
    'save:' + c.id,
    'Bookmark',
    (saved.has(c.id) ? 'Unsave ' : 'Save ') + c.title,
    'save ' + (saved.has(c.id) ? 'on' : ''),
  );
const selectButton = (c) =>
  button(
    'add:' + c.id,
    selected.has(c.id) ? 'Check' : 'Plus',
    (selected.has(c.id) ? 'Remove from prompt' : 'Add to prompt') + ' · ' + c.title,
    'add ' + (selected.has(c.id) ? 'on' : ''),
  );
const external = (r) =>
  `<a href="${r.url}" target="_blank" rel="noreferrer" title="Open ${esc(r.title)}">${esc(r.title)} ${icon('ArrowUpRight', 15)}</a>`;
const imageCache = new Map();
function picture(s) {
  if (imageCache.has(s.id)) return imageCache.get(s.id);
  const node = $('#sheet-' + s.id);
  if (!node) return s.file;
  const url = URL.createObjectURL(
    new Blob([Uint8Array.from(atob(node.textContent), (v) => v.charCodeAt(0))], { type: 'image/jpeg' }),
  );
  imageCache.set(s.id, url);
  return url;
}
function card(c) {
  if (current === 'resources') {
    const matches = concepts.filter((item) => item.resources.includes(c.id));
    return `<article class="resource"><div class="box"><small>${c.topic}</small><h2>${external(c)}</h2><p>${esc(c.description)}</p>
    <button class="link" data-do="resource:${c.id}">${matches.length} related concept${matches.length === 1 ? '' : 's'} ${icon('ChevronRight', 16)}</button></div></article>`;
  }
  if (current === 'sheets')
    return `<article><button class="open sheet" data-do="sheet:${c.id}"><img loading="lazy" src="${picture(c)}" alt=""><span class="box"><strong>${c.title} ${icon('Expand', 18)}</strong></span></button></article>`;
  return `<article class="illustrated" style="--color:${areas[c.area][2]}">
    <button class="open" data-do="open:${c.id}">${figure(c)}
      <span class="box">${category(c)}<strong>${esc(c.title)}</strong><span class="desc">${esc(c.definition)}</span></span>
    </button>
    ${saveButton(c)}${selectButton(c)}
  </article>`;
}
const observer = new IntersectionObserver(
  (entries) => {
    for (const { isIntersecting, target } of entries)
      if (isIntersecting) {
        const c = index.get(target.dataset.scene);
        if (hasFigure(c) && !windows[c.id] && !tuned.has(c.id)) illustrate(target, c, areas[c.area][2]);
        else render(target, c, areas[c.area][2], settings(c));
        observer.unobserve(target);
      }
  },
  { rootMargin: '180px' },
);
function paint(append = false) {
  cards.className = layout;
  for (const el of document.querySelectorAll('.views button'))
    el.setAttribute('aria-pressed', String(el.dataset.do === layout));
  $('.more').hidden = count >= results.length;
  if (!append) {
    observer.disconnect();
    cards.innerHTML = '';
  }
  if (!results.length) {
    const empty = current === 'saved' && !saved.size;
    cards.innerHTML = `<div class="empty">${icon(empty ? 'Bookmark' : 'Search', 32)}<h2>${empty ? 'No saved concepts yet' : 'No matches found'}</h2>
    <p>${empty ? 'Use the bookmark on any concept to keep it here.' : 'Try a shorter search or clear the filters.'}</p>
    <button class="secondary" data-do="${empty ? 'nav:all' : 'reset'}">${empty ? 'Explore concepts' : 'Clear filters'}</button></div>`;
    return;
  }
  const start = cards.children.length;
  cards.insertAdjacentHTML('beforeend', results.slice(start, count).map(card).join(''));
  [...cards.children].slice(start).forEach((node) => {
    const el = node.querySelector('canvas');
    if (el) observer.observe(el);
  });
}
let timer;
function notify(text) {
  const el = $('#toast');
  el.textContent = text;
  el.classList.add('show');
  clearTimeout(timer);
  timer = setTimeout(() => el.classList.remove('show'), 2300);
}
function modal(html, kind = '') {
  stopPlayback();
  dialog.className = kind;
  dialog.innerHTML = button('close', 'X', 'Close', 'close') + html;
  if (!dialog.open) dialog.showModal();
  dialog.scrollTop = 0;
  dialog.querySelector('.close').focus({ preventScroll: true });
}
const tuned = new Map();
for (const [id, values] of Object.entries(read('settings', {}))) {
  const fields = labs.get(id)?.fields;
  if (
    fields &&
    Array.isArray(values) &&
    values.length === fields.length &&
    fields.every(
      (f, i) =>
        Number.isFinite(values[i]) &&
        values[i] >= f.min &&
        values[i] <= f.max &&
        (!f.options || f.options[values[i]]),
    )
  )
    tuned.set(id, values);
}
const settings = (c) => tuned.get(c.id) ?? initial(c.id);
let animation;
function stopPlayback() {
  cancelAnimationFrame(animation);
  animation = 0;
  silence();
}
dialog.addEventListener('close', stopPlayback);
function parameters(c) {
  const vals = settings(c);
  return labs
    .get(c.id)
    .fields.map((f, i) => f.name + ' = ' + fmt(f, vals[i]))
    .join('\n');
}
function instruction(c) {
  const example = labs.get(c.id);
  const action = example.prompt ? example.prompt(...settings(c)) : c.apply;
  return 'Apply ' + c.title + '. ' + action + '\n\n' + parameters(c);
}
const pairings = [
  ['coyote-time', 'input-buffering', 'variable-jump-height', 'perceived-latency'],
  ['agent-tree', 'tool-call-card', 'trace-waterfall', 'agent-handoff', 'approval-gate'],
  ['progressive-disclosure', 'information-scent', 'accordion', 'visual-hierarchy', 'settings-page'],
  ['debouncing', 'throttling', 'cancellation', 'race-condition', 'filter-controls'],
  ['rule-of-thirds', 'negative-space', 'aerial-perspective', 'visual-hierarchy'],
  ['optimistic-ui', 'idempotency', 'optimistic-concurrency', 'undo'],
  ['spring-motion', 'overshoot', 'continuous-interpolation', 'reduced-motion'],
  ['ascii-art', 'glyph-field', 'ordered-dithering', 'halftone', 'pixel-art'],
];
function show(c) {
  const related = [
    ...new Set([
      ...(pairings.find((g) => g.includes(c.id)) || []),
      ...concepts.filter((item) => item.topic === c.topic).map((item) => item.id),
    ]),
  ]
    .filter((id) => id !== c.id && index.has(id))
    .slice(0, 4);
  const { fields, duration, seconds } = labs.get(c.id);
  const references = c.resources.map((id) => external(library.get(id)));
  if (c.sheet)
    references.push(
      `<button data-do="sheet:${c.sheet}">${icon('Images', 15)}${sheets[c.sheet - 1].title}</button>`,
    );
  modal(
    `
    <div class="lab-head">${saveButton(c)}
      <div class="meta">${category(c)} ${icon('ChevronRight', 13)} ${c.topic}</div>
      <h2 id="modal-title">${esc(c.title)}</h2><p>${esc(c.definition)}</p>
    </div>
    <div class="workbench"><div class="experiment">
      <div class="stage"><canvas role="img" aria-label="${esc(c.title)} example" aria-describedby="reading" width="1260" height="570"></canvas>
        ${duration ? '<div class="transport"><button class="playback" aria-label="Play example">' + icon('Play', 16) + '</button><input type="range" min="0" max="1000" value="600" aria-label="Animation position"></div>' : ''}
      </div>
      ${seconds ? '<button class="listen secondary">' + icon('Play', 16) + 'Listen</button>' : ''}
      <div class="reading" id="reading" aria-live="polite"></div>
      <div class="between"><h3>Parameters</h3><button class="link reset">${icon('RotateCcw', 14)}Reset</button></div>
      <div class="params">${fields
        .map(
          (f, i) =>
            `<label><span>${esc(f.name)}</span>${
              f.options
                ? `<select aria-label="${esc(f.name)}">${f.options.map((s, j) => `<option value="${j}">${esc(s)}</option>`).join('')}</select>`
                : `<output></output><input type="range" min="${f.min}" max="${f.max}" step="${f.step}" aria-label="${esc(f.name)}">`
            }</label>`,
        )
        .join('')}</div>
    </div>
    <div class="info">
      <div class="snippet"><div class="between"><h3>Your prompt</h3><button class="link" data-do="learn:${c.id}">${icon('BookOpen', 15)} Copy study prompt</button></div>
      <p></p></div>
      <h3>Check the result</h3><p>${esc(c.check)}</p>
      ${references.length ? `<h3>References</h3><div class="refs">${references.join('')}</div>` : ''}
    </div></div>
    <div class="related chips">${related.map((id) => `<button data-do="open:${id}">${esc(index.get(id).title)}</button>`).join('')}</div>
    <div class="actions"><button class="secondary" data-do="pick:${c.id}">${selected.has(c.id) ? icon('Layers') + ' Open builder' : icon('Plus') + ' Add to prompt'}</button>
    <button class="primary" data-do="copy:${c.id}">${icon('Copy')}Copy prompt</button></div>`,
    'concept',
  );
  const canvas = $('.stage canvas'),
    scrub = $('.transport input'),
    play = $('.playback'),
    reading = $('#reading');
  const controls = [...dialog.querySelectorAll('.params input,.params select')];
  const draw = () => {
    const message = render(canvas, c, areas[c.area][2], settings(c), scrub ? scrub.value / 1000 : 0.6);
    if (message !== reading.textContent) reading.textContent = message;
  };
  const update = () => {
    controls.forEach((node, i) => {
      const v = settings(c)[i],
        f = fields[i];
      node.value = v;
      if (!f.options) {
        node.previousElementSibling.textContent = fmt(f, v);
        node.setAttribute('aria-valuetext', fmt(f, v));
      }
    });
    $('.snippet p').textContent = instruction(c);
    draw();
  };
  const listenButton = $('.listen');
  function stopSound() {
    silence();
    if (listenButton) listenButton.innerHTML = icon('Play', 16) + 'Listen';
  }
  if (listenButton)
    listenButton.onclick = () => {
      if (listenButton.textContent === 'Stop') return stopSound();
      try {
        listen(c.id, settings(c), stopSound);
        listenButton.innerHTML = icon('Pause', 16) + 'Stop';
      } catch {
        listenButton.textContent = 'Audio unavailable';
      }
    };
  const change = (reset) => {
    stopSound();
    if (reset) tuned.delete(c.id);
    else
      tuned.set(
        c.id,
        controls.map((el) => Number(el.value)),
      );
    write('settings', Object.fromEntries(tuned));
    if (selected.has(c.id)) edited = false;
    update();
    const card = cards.querySelector('[data-do="open:' + c.id + '"]');
    if (card) {
      let tile = card.querySelector('canvas');
      if (!tile || reset) {
        card.querySelector('.figure,canvas').outerHTML = figure(c);
        tile = card.querySelector('canvas');
      }
      if (tile) {
        if (reset && hasFigure(c) && !windows[c.id]) illustrate(tile, c, areas[c.area][2]);
        else render(tile, c, areas[c.area][2], settings(c));
      }
    }
  };
  controls.forEach((node) => (node.oninput = () => change(false)));
  const pause = () => {
    stopPlayback();
    if (play) {
      play.innerHTML = icon('Play', 16);
      play.setAttribute('aria-label', 'Play example');
    }
  };
  $('.reset').onclick = () => {
    pause();
    if (scrub) scrub.value = 600;
    change(true);
  };
  if (play) {
    scrub.oninput = () => {
      pause();
      draw();
    };
    play.onclick = () => {
      if (animation) {
        pause();
        return;
      }
      play.innerHTML = icon('Pause', 16);
      play.setAttribute('aria-label', 'Pause example');
      const start = performance.now() - (scrub.value === '1000' ? 0 : scrub.value / 1000) * duration;
      const tick = (now) => {
        if (!canvas.isConnected || !dialog.open) return pause();
        scrub.value = (((now - start) / duration) % 1) * 1000;
        draw();
        animation = requestAnimationFrame(tick);
      };
      animation = requestAnimationFrame(tick);
    };
  }
  update();
}
function showSheet(s) {
  const matches = concepts.filter((c) => c.sheet === s.id);
  modal(
    `<div class="sheet-head"><h2 id="modal-title">${s.title}</h2>${button('zoom', 'ZoomIn', 'Toggle zoom')}</div>
    <div class="zoom"><img src="${picture(s)}" alt="${s.title} reference sheet" data-do="zoom"></div>
    <div class="chips">${matches.map((c) => `<button data-do="open:${c.id}">${esc(c.title)}</button>`).join('')}</div>`,
    'poster',
  );
}
function showResource(r) {
  modal(`<div class="info"><h2 id="modal-title">${external(r)}</h2><p>${r.description}</p><h3>Related concepts</h3>
    <div class="chips">${concepts
      .filter((c) => c.resources.includes(r.id))
      .map((c) => `<button data-do="open:${c.id}">${c.title}</button>`)
      .join('')}</div></div>`);
}
function compose(items, mode, goal = '', links = false) {
  const opening = {
    Apply:
      'Apply the following principles where they fit. Resolve any conflicts explicitly and show the result.',
    Learn:
      'Teach me these concepts with a worked example for each. Explain when each helps, where it fails, and give me a new exercise to try before showing a solution.',
    Review:
      'Review the work against these principles. For each relevant issue, cite a specific detail and propose a concrete revision.',
  }[mode];
  const sources = links ? [...new Set(items.flatMap((c) => c.resources))].map((id) => library.get(id)) : [];
  const references = sources.length
    ? 'Relevant resources\n' + sources.map((r) => '- ' + r.title + ' ' + r.url).join('\n')
    : '';
  return [
    goal.trim(),
    opening,
    ...items.map((c) =>
      mode === 'Learn'
        ? c.title + '\n' + c.definition + '\nUse these example settings.\n' + parameters(c)
        : mode === 'Review'
          ? c.title + '\n' + c.check + '\n' + parameters(c)
          : instruction(c) + '\n' + c.check,
    ),
    references,
  ]
    .filter(Boolean)
    .join('\n\n');
}
let includeLinks = false;
function builder() {
  const items = [...selected].map((id) => index.get(id));
  if (!items.length) {
    modal(`<div class="info"><h2 id="modal-title">Prompt builder</h2>
      <p>Use the + on a concept to add it here. Combine ideas from any discipline or try a starting set.</p>
      ${[
        ['Make a platformer more forgiving', 'coyote-time,input-buffering,variable-jump-height'],
        ['Design an agent activity panel', 'agent-tree,tool-call-card,progressive-disclosure'],
        ['Make search feel faster', 'perceived-latency,debouncing,cancellation'],
      ]
        .map(
          ([title, ids]) => `<button class="starter" data-do="start:${ids}">${title}${icon('Plus')}</button>`,
        )
        .join('')}</div>`);
    return;
  }
  modal(
    `<div class="info"><h2 id="modal-title">Prompt builder</h2>
    <div class="modes">${['Apply', 'Learn', 'Review'].map((name) => `<button aria-pressed="${name === mode}" data-do="mode:${name}">${name}</button>`).join('')}</div>
    <label>Your task <small>(optional)</small><textarea id="goal" rows="2" placeholder="What are you working on?">${esc(goal)}</textarea></label>
    <div class="between"><h3>Concepts (${items.length})</h3><button class="link" data-do="empty">Clear all</button></div>
    <div class="chips choices">${items.map((c) => `<button data-do="remove:${c.id}" aria-label="Remove ${esc(c.title)}">${esc(c.title)} ${icon('X', 14)}</button>`).join('')}</div>
    ${items.some((c) => c.resources.length) ? `<label class="include"><input type="checkbox" id="links" ${includeLinks ? 'checked' : ''}>Include resource links</label>` : ''}
    <label>Prompt <small>(editable)</small><textarea id="preview" rows="9"></textarea></label>
    <small>Changing the task, mode, selection or parameters rebuilds this draft.</small>
    </div>
    <div class="actions"><button class="secondary" data-do="close">${icon('Plus')} Browse concepts</button>
    <button class="primary" data-do="copydraft">${icon('Copy')}Copy prompt</button></div>`,
    'builder',
  );
  const update = () => {
    if (!edited) preview = compose(items, mode, goal, includeLinks);
    $('#preview').value = preview;
  };
  update();
  if ($('#links'))
    $('#links').onchange = (e) => {
      includeLinks = e.target.checked;
      edited = false;
      update();
    };
  $('#goal').oninput = (e) => {
    goal = e.target.value;
    edited = false;
    update();
  };
  $('#preview').oninput = (e) => {
    edited = true;
    preview = e.target.value;
  };
}
function shuffle(items) {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}
let lesson, missed, step;
function practice(items) {
  lesson = shuffle(items).slice(0, 5);
  missed = [];
  step = 0;
  question();
}
function question() {
  const c = lesson[step];
  if (!c) {
    modal(`<div class="info"><h2 id="modal-title">${lesson.length - missed.length} of ${lesson.length} correct</h2>
      <p>${missed.length ? 'Review the concepts you missed or try them again.' : 'You matched every concept. Try another set or use one in a prompt.'}</p>
      <div class="chips choices">${(missed.length ? missed : lesson).map((item) => `<button data-do="open:${item.id}">${esc(item.title)}</button>`).join('')}</div>
      <button class="primary" data-do="${missed.length ? 'retry' : 'practice'}">${missed.length ? 'Retry missed concepts' : 'Practice again'}</button></div>`);
    return;
  }
  const others = shuffle(concepts.filter((item) => item !== c && item.area === c.area)).slice(0, 3);
  modal(
    `<div class="info"><div class="meta">Practice · ${step + 1} of ${lesson.length}</div>
    <h2 id="modal-title">Which concept fits?</h2><p>${esc(c.definition)}</p>
    ${shuffle([...others, c])
      .map((item) => `<button class="starter" data-do="answer:${item.id}">${esc(item.title)}</button>`)
      .join('')}
    <div id="feedback" aria-live="polite"></div></div>`,
    'quiz',
  );
}
function answer(c) {
  const correct = lesson[step];
  if (c !== correct) missed.push(correct);
  for (const btn of dialog.querySelectorAll('.starter')) {
    btn.disabled = true;
    if (btn.dataset.do === 'answer:' + correct.id) btn.classList.add('right');
    else if (btn.dataset.do === 'answer:' + c.id) btn.classList.add('wrong');
  }
  $('#feedback').innerHTML =
    `<h3>${c === correct ? 'Correct' : 'The answer is ' + esc(correct.title)}</h3><p>${esc(correct.apply)}</p>
    <button class="primary" data-do="next">${step + 1 === lesson.length ? 'See results' : 'Next question'} ${icon('ChevronRight')}</button>`;
  $('#feedback button').focus();
}
async function copy(text) {
  const btn = dialog.querySelector('.actions .primary');
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    const el = document.createElement('textarea');
    el.value = text;
    dialog.append(el);
    el.select();
    if (!document.execCommand('copy')) {
      el.focus();
      el.select();
      return;
    }
    el.remove();
    btn?.focus();
  }
  const tip = document.createElement('div');
  tip.className = 'copied';
  tip.textContent = 'Copied to clipboard';
  dialog.append(tip);
  setTimeout(() => tip.remove(), 1600);
}
function setSelection(ids) {
  selected.clear();
  for (const id of ids) selected.add(id);
  edited = false;
  write('selected', [...selected]);
  navigation();
  for (const btn of cards.querySelectorAll('.add'))
    btn.outerHTML = selectButton(index.get(btn.dataset.do.split(':')[1]));
}
function act(action) {
  const [op, key] = action.split(':'),
    c = index.get(key);
  switch (op) {
    case 'menu':
      menu.append($('nav'));
      menu.showModal();
      break;
    case 'close-menu':
      menu.close();
      break;
    case 'nav':
      menu.close();
      current = key;
      q.value = '';
      topic = '';
      browse();
      break;
    case 'theme':
      light = !light;
      write('light', light);
      navigation();
      break;
    case 'reset':
      topic = '';
      q.value = '';
      browse();
      break;
    case 'search-all':
      current = 'all';
      topic = '';
      browse();
      break;
    case 'clear':
      q.value = '';
      q.focus();
      browse();
      break;
    case 'grid':
    case 'list':
      layout = op;
      write('view', op);
      paint();
      break;
    case 'more':
      count += 24;
      paint(true);
      break;
    case 'save':
      if (saved.has(key)) saved.delete(key);
      else saved.add(key);
      write('saved', [...saved]);
      navigation();
      if (current === 'saved') browse(false);
      for (const btn of document.querySelectorAll('[data-do="save:' + key + '"]'))
        btn.outerHTML = saveButton(c);
      notify(saved.has(key) ? 'Saved to library' : 'Removed from saved');
      break;
    case 'add':
      setSelection(selected.has(key) ? [...selected].filter((id) => id !== key) : [...selected, key]);
      notify(selected.has(key) ? 'Added to prompt' : 'Removed from prompt');
      break;
    case 'pick':
      if (!selected.has(key)) setSelection([...selected, key]);
      builder();
      break;
    case 'remove':
      setSelection([...selected].filter((id) => id !== key));
      builder();
      break;
    case 'empty':
      setSelection([]);
      builder();
      break;
    case 'mode':
      mode = key;
      edited = false;
      builder();
      break;
    case 'start':
      setSelection(key.split(','));
      builder();
      break;
    case 'builder':
      builder();
      break;
    case 'practice':
      practice(results);
      break;
    case 'answer':
      answer(c);
      break;
    case 'next':
      step++;
      question();
      break;
    case 'retry':
      practice(missed);
      break;
    case 'copydraft':
      copy(preview);
      break;
    case 'copy':
      copy(instruction(c));
      break;
    case 'learn':
      copy(compose([c], 'Learn'));
      break;
    case 'random': {
      const item = results[Math.floor(Math.random() * results.length)];
      if (item)
        current === 'resources' ? showResource(item) : current === 'sheets' ? showSheet(item) : show(item);
      break;
    }
    case 'open':
      show(c);
      break;
    case 'sheet':
      showSheet(sheets[Number(key) - 1]);
      break;
    case 'resource':
      showResource(library.get(key));
      break;
    case 'zoom': {
      const zoomed = $('.zoom').classList.toggle('zoomed');
      $('.sheet-head button').innerHTML = icon(zoomed ? 'ZoomOut' : 'ZoomIn');
      break;
    }
    case 'close':
      dialog.close();
      break;
    case 'help':
      modal(
        `<div class="info"><h2 id="modal-title">Tweakbook</h2><p>An interactive encyclopedia for people who build things.</p><h3>See it. Tweak it. Prompt it.</h3><p>Search by name, problem or tool. Press / to search, Enter to open the first result or Escape to close a panel.</p><h3>Explore a concept</h3><p>Change parameters to update the visual and the prompt together. Play or scrub animations and press Listen to hear synthesized audio examples. The diagrams use simplified teaching models. Reset restores the original settings for one concept.</p><h3>Build a prompt</h3><p>Use + to combine concepts. Choose Apply, Learn or Review in the builder, add a task, then copy the draft to the tool of your choice.</p><h3>Stored in this browser</h3><p>Parameters, bookmarks, selected concepts and display preferences stay in browser storage when available. Edited prompt text lasts until you reload.</p></div>`,
      );
      break;
  }
}
menu.onclose = () => $('aside').append($('nav'));
const mobile = matchMedia('(max-width: 680px)');
function adjustSearch() {
  q.placeholder = mobile.matches ? 'Search library…' : 'Search concepts, styles, tools…';
}
mobile.onchange = adjustSearch;
adjustSearch();
matchMedia('(min-width: 941px)').onchange = (e) => {
  if (e.matches) menu.close();
};
for (const el of [menu, dialog])
  el.addEventListener('click', (e) => {
    if (e.target === el) {
      const r = el.getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) el.close();
    }
  });
document.addEventListener('click', (e) => {
  const btn = e.target.closest('[data-do]');
  if (btn) act(btn.dataset.do);
});
$('#topics select').onchange = (e) => {
  topic = e.target.value;
  browse();
};
$('#ordering select').onchange = (e) => {
  sort = e.target.value;
  browse();
};
q.oninput = () => browse();
document.addEventListener('keydown', (e) => {
  if (dialog.open || menu.open) return;
  if (e.key === 'Escape' && document.activeElement === q) {
    q.value = '';
    q.blur();
    browse();
  } else if (e.key === 'Enter' && document.activeElement === q)
    cards.querySelector('.open,.resource .link')?.click();
  else if ((e.key === '/' && document.activeElement !== q) || ((e.ctrlKey || e.metaKey) && e.key === 'k')) {
    e.preventDefault();
    q.focus();
    q.select();
  }
});
browse();
