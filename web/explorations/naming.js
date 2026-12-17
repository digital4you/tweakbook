import catalog from './ucs.json';
import { lab, labs, range, white, mint, blue, ink, muted, gold } from '../labs/core.js';
import { btn } from '../live/kit.js';

// UCS 8.2.1, public domain. Preserve the case of each CatID. The checked-in
// snapshot keeps search, filename assembly and export available offline.
const id = 'sound-effect-naming';
const start = catalog.findIndex(([code]) => code === 'GLASImpt');
const name = (i, take) => {
  const [code, group, type] = catalog[i - 1];
  return code + '_' + group + ' ' + type + ' ' + String(take).padStart(2, '0') + '_TB_Studio.wav';
};
const words = (text) =>
  text
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter(Boolean);
const index = catalog.map(([id, group, type, synonyms]) => ({
  code: id.toLowerCase(),
  exact: words(group + ' ' + type),
  related: words(synonyms),
}));
function search(text) {
  const tokens = words(text);
  const byName = [],
    byPrefix = [],
    byWord = [];
  for (const [i, { code, exact, related }] of index.entries()) {
    if (tokens.length === 1 && tokens[0] === code) return [i];
    if (tokens.every((w) => exact.includes(w))) byName.push(i);
    else if (tokens.every((w) => code.startsWith(w) || exact.some((s) => s.startsWith(w)))) byPrefix.push(i);
    else if (tokens.every((w) => [...exact, ...related].some((s) => s.startsWith(w)))) byWord.push(i);
  }
  return [...byName, ...byPrefix, ...byWord];
}
lab(id, [range('Category number', 1, catalog.length, start + 1), range('Take', 1, 99, 3)], (g, i, take) => {
  const [code, group, type] = catalog[i - 1];
  g.r(23, 22, 132, 42, gold, 10);
  g.r(23, 41, 374, 126, g.grad(20, 41, 20, 166, '#3d4861', ink), 12, muted);
  g.txt('Sound library', 86, 33, ink, 13);
  g.txt(group + ' / ' + type, 210, 74, white, 17, 'center', 334);
  g.txt(code, 210, 110, mint, 29);
  g.txt(name(i, take), 210, 145, blue, 14, 'center', 338);
  return name(i, take);
});
Object.assign(labs.get(id), {
  study: {
    title: 'Sound effect naming',
    area: 'audio',
    topic: 'Sound libraries',
    aliases: ['UCS', 'CatID', 'Universal Category System'],
    description: 'Find the right category code and filename for a sound recording',
    query: 'Organize a folder of sound effects by material and action',
    definition:
      'The Universal Category System gives each type of sound a short code called a CatID. Putting it first in filenames groups related recordings even when their descriptions use different words.',
    apply:
      'Choose a UCS category and lead the filename with its exact CatID. Follow it with a descriptive sound name, take number, creator ID and library ID.',
    check: 'Can someone identify the material, action and take from the filename?',
    connections: ['foley', 'clink', 'shatter'],
  },
  prompt(i, take) {
    const [code, group, type] = catalog[i - 1];
    return (
      'Catalog this recording under ' +
      group +
      ' / ' +
      type +
      ' (' +
      code +
      '). Start with ' +
      name(i, take) +
      '. Replace the generic description and sample creator and library IDs with the actual source details. Preserve the code and take number.'
    );
  },
  interact({ view, one, values, local, act, set, say, esc }) {
    const q = document.getElementById('q')?.value.trim() || '';
    if (local.term == null) {
      const matches = search(q);
      local.term = q && q.length > 2 && matches.length > 0 && matches.length < catalog.length ? q : '';
      if (local.term) set(0, matches[0] + 1);
    }
    view(
      'Search 753 UCS categories by source, action, synonym or code. Choose a result and adjust the take number.',
      '<div class="sheet"><small>Sample library filename</small><strong class="filename"></strong><small class="terms"></small></div>' +
        '<input type="search" aria-label="Find a sound category" placeholder="Try glass, creak or AIRHiss" autocomplete="off">' +
        '<small class="matches" role="status"></small><div class="stack sound-categories"></div>',
    );
    const input = one('input'),
      choices = one('.sound-categories');
    input.value = local.term;
    const batch = 32;
    let rows;
    function append(from) {
      const limit = local.limit || batch;
      const items = rows.slice(from, limit).map((i) => {
        const [code, group, type] = catalog[i];
        return btn(
          i,
          esc(code + ' · ' + group + ' / ' + type),
          'aria-pressed="' + (i === values[0] - 1) + '"',
        );
      });
      if (limit < rows.length) items.push(btn('more', 'Show more categories'));
      choices.insertAdjacentHTML('beforeend', items.join(''));
    }
    function more(focus) {
      const from = local.limit || batch;
      if (from >= rows.length) return;
      local.limit = from + batch;
      choices.lastElementChild.remove();
      append(from);
      if (focus) choices.children[from].focus();
    }
    choices.onscroll = () => {
      local.scrollTop = choices.scrollTop;
      if (
        choices.scrollHeight - choices.scrollTop - choices.clientHeight < 85 &&
        choices.lastElementChild !== document.activeElement
      )
        more(false);
    };
    function show() {
      const [n, t] = values,
        [code, group, type, terms] = catalog[n - 1];
      one('.filename').textContent = name(n, t);
      one('.terms').textContent = terms.split(', ').slice(0, 6).join(' · ');
      say(group + ' / ' + type + ' · ' + code + ' · take ' + t);
    }
    function list() {
      rows = search(local.term);
      one('.matches').textContent = rows.length
        ? rows.length + ' matches'
        : 'No matches. Try a material or a shorter word.';
      choices.replaceChildren();
      append(0);
    }
    input.oninput = () => {
      local.term = input.value;
      local.limit = batch;
      local.scrollTop = 0;
      list();
      choices.scrollTop = 0;
    };
    act((i, button) => {
      if (i === 'more') return more(true);
      set(0, +i + 1);
      choices.querySelector('[aria-pressed="true"]')?.setAttribute('aria-pressed', 'false');
      button.setAttribute('aria-pressed', 'true');
      show();
      button.focus({ preventScroll: true });
    });
    show();
    list();
    if (local.scrollTop) choices.scrollTop = local.scrollTop;
    return () => {
      if (choices.clientHeight) local.scrollTop = choices.scrollTop;
    };
  },
});
