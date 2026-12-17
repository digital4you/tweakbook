import {
  collection,
  R,
  P,
  seq,
  clamp,
  mix,
  fade,
  circle,
  white,
  muted,
  mint,
  gold,
  blue,
  pink,
  ink,
  clip,
} from '../explorations/kit.js';

const onpage = collection('seo', 'On-page & semantics');

function card(g, x, y, w, h, border = '#364463', fill = '#141c30', rad = 8) {
  g.r(x, y, w, h, fill, rad, border, 1.1);
}

function pill(g, x, y, w, h, text, bg, fg = ink, size = 10, border = null) {
  g.r(x, y, w, h, bg, h / 2, border, border ? 1 : 0);
  g.txt(text, x + w / 2, y + h / 2 + 0.5, fg, size, 'center', Math.max(8, w - 8));
}

function bar(g, x, y, w, h, frac, color, track = '#242f49') {
  g.r(x, y, w, h, track, h / 2);
  if (frac > 0) g.r(x, y, Math.max(Math.min(h, w), w * clamp(frac)), h, color, h / 2);
}

function arrow(g, x1, y1, x2, y2, color, lw = 1.6, dash = []) {
  const a = Math.atan2(y2 - y1, x2 - x1);
  g.p(
    [
      [x1, y1],
      [x2, y2],
    ],
    color,
    lw,
    dash,
  );
  g.p([[x2, y2], ...[a + 0.5, a - 0.5].map((b) => [x2 - 6.5 * Math.cos(b), y2 - 6.5 * Math.sin(b)])], color, 0);
}

function biArrow(g, x1, y1, x2, y2, color, lw = 1.5) {
  const a = Math.atan2(y2 - y1, x2 - x1);
  g.p(
    [
      [x1, y1],
      [x2, y2],
    ],
    color,
    lw,
  );
  g.p([[x2, y2], ...[a + 0.5, a - 0.5].map((b) => [x2 - 5.5 * Math.cos(b), y2 - 5.5 * Math.sin(b)])], color, 0);
  g.p([[x1, y1], ...[a + Math.PI + 0.5, a + Math.PI - 0.5].map((b) => [x1 - 5.5 * Math.cos(b), y1 - 5.5 * Math.sin(b)])], color, 0);
}

function segToggle(g, x, y, w, h, items, active, accent = mint, size = 9.5) {
  const sw = w / items.length;
  g.r(x, y, w, h, '#101728', 6, '#364463', 1);
  items.forEach((label, i) => {
    const on = i === active;
    if (on) g.r(x + i * sw + 1.5, y + 1.5, sw - 3, h - 3, accent, 5);
    g.txt(label, x + (i + 0.5) * sw, y + h / 2 + 0.5, on ? ink : muted, size, 'center', sw - 6);
  });
}

function splitTwoLines(text, maxPerLine) {
  if (text.length <= maxPerLine) return [text, ''];
  const slice = text.slice(0, maxPerLine);
  const sp = slice.lastIndexOf(' ');
  const idx = sp > maxPerLine * 0.55 ? sp : maxPerLine;
  return [text.slice(0, idx).trimEnd(), text.slice(idx).trimStart()];
}

const sampleTitle =
  'Best Trail Running Shoes for Wet Rocks and Steep Muddy Mountain Paths 2026 Guide';

onpage(
  'Title Tag|meta title|SEO title|page title',
  'Write a page title that fits cleanly in search results without cutting off',
  'How long should a title tag be before Google adds an ellipsis',
  'The HTML title tag supplies the main clickable headline in search results and browser tabs. Search engines truncate titles by pixel width rather than exact character count, slightly tighter on mobile.',
  'Does the key topic appear before the truncation line? Front-load the primary phrase and keep each title unique, roughly 50–60 characters for desktop and around 50 for mobile.',
  [R('Title length', 20, 80, 56, 'chars', 2), P('Viewport', 'Desktop (600 px)|Mobile (520 px)')],
  (g, len, mobile) => {
    const maxChars = mobile ? 50 : 58;
    const pxBudget = mobile ? 520 : 600;
    const raw = sampleTitle.slice(0, len).trimEnd();
    const cut = len > maxChars;
    const short = len < 30;
    const shown = cut ? raw.slice(0, maxChars - 1).trimEnd() + '…' : raw;
    const estPx = Math.round((len / 58) * 600);
    const tone = cut ? pink : short ? gold : mint;

    g.txt('Search result preview', 14, 19, muted, 11, 'left', 210);
    segToggle(g, 260, 10, 146, 18, ['Desktop', 'Mobile'], mobile, blue, 9.5);

    card(g, 14, 34, 392, 82, '#3b4a6b', '#141c30', 9);
    const guideX = 28 + (mobile ? 286 : 336);
    if (cut) g.r(guideX, 60, 404 - guideX, 24, fade(pink, 0.14), 0);
    g.p(
      [
        [guideX, 55],
        [guideX, 86],
      ],
      cut ? pink : fade(mint, 0.7),
      1.3,
      [3, 3],
    );
    g.txt(pxBudget + ' px', guideX, 50, cut ? pink : mint, 8.5, 'center', 44);
    if (cut) g.txt('+' + (len - maxChars), guideX + (404 - guideX) / 2, 72, pink, 9.5, 'center', 38);

    g.d(34, 49, 6, fade(mint, 0.25));
    g.txt('T', 34, 49.5, mint, 8.5);
    g.txt('TrailPeak  ·  trailpeak.example › guides › shoes', 46, 49.5, muted, 9.5, 'left', 250);

    clip(g, 24, 59, guideX - 26, 26, () => {
      g.txt(shown, 28, 72, blue, 13, 'left', guideX - 32);
    });

    g.txt('Compare grip, cushion, and drainage across 14 tested trail shoes', 28, 94, muted, 10, 'left', 362);
    g.txt('with wet-rock traction scores and sizing notes.', 28, 106, muted, 10, 'left', 362);

    card(g, 14, 123, 392, 24, '#364463', '#141c30', 6);
    bar(g, 24, 131, 250, 8, len / 80, tone);
    const tickX = 24 + 250 * (maxChars / 80);
    g.p(
      [
        [tickX, 127],
        [tickX, 143],
      ],
      white,
      1.4,
    );
    g.txt(len + ' ch · ~' + estPx + ' px', 396, 135, tone, 10, 'right', 110);

    if (cut) return len + ' chars · trimmed at ' + maxChars + ' on ' + (mobile ? 'mobile' : 'desktop') + ' (…)';
    if (short) return len + ' chars · short, room for clearer context';
    return len + ' chars (~' + estPx + ' px) · fits ' + (mobile ? 'mobile' : 'desktop') + ' cleanly';
  },
  {
    tip: 'Drag sideways to resize the title, or toggle Desktop / Mobile width.',
    point: (x, y) => {
      if (y <= 30 && x >= 256) return [null, x >= 333 ? 1 : 0];
      return [clamp(Math.round(mix(20, 80, (x - 24) / 360) / 2) * 2, 20, 80), null];
    },
    actions: [
      [(a, b) => 'Switch to ' + (b ? 'Desktop' : 'Mobile'), (a, b) => [a, 1 - b]],
      ['Fit budget', (a, b) => [b ? 48 : 56, b]],
    ],
    links: 'meta-description rich-snippets',
  },
);

const sampleMeta =
  'Compare 14 waterproof trail running shoes lab-tested for wet rock grip, mud shedding, and heel lockdown. Includes weight charts, drop measurements, sizing notes, durability updates, and picks for wide feet and steep runs.';

onpage(
  'Meta Description|SERP snippet|snippet summary',
  'Write the two-line preview text shown beneath a page title in search',
  'Why search engines sometimes rewrite my meta description from page text',
  'A meta description summarizes a page for the search result snippet. It fits roughly 155 characters before truncating, and search engines often replace it with body text when it misses the user query.',
  'Does the summary match the query inside roughly 155 characters? Write a concise, accurate meta description using the wording searchers expect so the snippet stays intact.',
  [R('Length', 60, 220, 148, 'chars', 4), P('Query match', 'Matches query|Off-topic', 0)],
  (g, len, offTopic) => {
    const cut = len > 155;
    const short = len < 110;
    const raw = sampleMeta.slice(0, len).trimEnd();
    const shown = cut ? raw.slice(0, 154).trimEnd() + '…' : raw;
    const tone = offTopic ? gold : cut ? pink : short ? gold : mint;

    g.r(14, 10, 226, 20, '#141c30', 10, '#364463', 1);
    g.txt('Search:', 26, 20, muted, 9.5, 'left', 40);
    g.txt('trail shoes wet rock grip', 66, 20, white, 10, 'left', 166);
    segToggle(g, 250, 10, 156, 20, ['Matches', 'Off-topic'], offTopic, offTopic ? gold : mint, 9.5);

    card(g, 14, 36, 392, 82, offTopic ? gold : '#3b4a6b', '#141c30', 9);
    g.txt('trailpeak.example › trail-shoes', 26, 49, muted, 9.5, 'left', 180);
    if (offTopic) {
      pill(g, 214, 41, 184, 15, 'Likely rewritten from page body', gold, ink, 9);
    } else {
      pill(g, 314, 41, 84, 15, 'Meta tag used', fade(mint, 0.2), mint, 9, fade(mint, 0.6));
    }

    g.txt('Best Trail Running Shoes for Wet Rocks (2026)', 26, 67, blue, 13, 'left', 366);

    if (offTopic) {
      g.r(24, 79, 3, 30, gold, 1.5);
      g.ctx.font = '600 10px DM';
      const p1 = '…our lab measured outsole compounds for ';
      const p2 = 'wet rock grip';
      const w1 = g.ctx.measureText(p1).width;
      const w2 = g.ctx.measureText(p2).width;
      g.txt(p1, 34, 87, muted, 10, 'left', 260);
      g.txt(p2, 34 + w1, 87, gold, 10, 'left', 120);
      g.txt(' on wet', 34 + w1 + w2, 87, muted, 10, 'left', Math.max(20, 356 - w1 - w2));
      g.txt('granite slabs before ranking 14 waterproof trail running shoes…', 34, 101, muted, 10, 'left', 356);
    } else {
      const [l1, l2] = splitTwoLines(shown, 78);
      g.txt(l1, 26, 87, white, 10, 'left', 368);
      if (l2) g.txt(l2, 26, 101, cut ? '#d6dced' : muted, 10, 'left', 368);
    }

    card(g, 14, 124, 392, 24, '#364463', '#141c30', 6);
    bar(g, 24, 132, 236, 8, (len - 60) / 160, tone);
    const tickX = 24 + 236 * ((155 - 60) / 160);
    g.p(
      [
        [tickX, 128],
        [tickX, 144],
      ],
      white,
      1.4,
    );
    const tag = offTopic ? 'rewritten' : cut ? '+' + (len - 155) + ' cut' : short ? 'short' : 'ideal';
    g.txt(len + ' / 155 ch · ' + tag, 396, 136, tone, 9.5, 'right', 124);

    if (offTopic) return 'Off-topic meta (' + len + ' ch) · likely rewritten from body';
    if (cut) return len + ' chars · truncated near 155 chars (…)';
    if (short) return len + ' chars · short, add a clearer page summary';
    return len + ' chars · fits 2-line SERP snippet cleanly';
  },
  {
    tip: 'Drag sideways for meta length, or toggle Matches / Off-topic.',
    point: (x, y) => {
      if (y <= 32 && x >= 246) return [null, x >= 328 ? 1 : 0];
      return [clamp(60 + Math.round(mix(0, 160, (x - 24) / 360) / 4) * 4, 60, 220), null];
    },
    actions: [
      [(a, b) => (b ? 'Match query' : 'Make off-topic'), (a, b) => [a, 1 - b]],
      ['Ideal (148)', [148, null]],
    ],
    links: 'title-tag rich-snippets',
  },
);

const intentRows = [
  { name: 'Informational', q: '“how to run faster”' },
  { name: 'Navigational', q: '“nike login”' },
  { name: 'Commercial', q: '“best trail shoes”' },
  { name: 'Transactional', q: '“buy trail shoes”' },
];
const pageRows = [
  { name: 'Guide', sub: 'Steps & tips' },
  { name: 'Homepage', sub: 'Brand & login' },
  { name: 'Comparison', sub: 'Top picks & table' },
  { name: 'Product page', sub: 'Price & Buy button' },
];

onpage(
  'Search Intent|user intent|query intent',
  'Match the type of page you build to what the searcher actually wants',
  'Why a product page rarely ranks for a how-to question',
  'Search intent is the goal behind a query: learning, navigating, comparing, or buying. Serving the wrong page format causes quick bounces and keeps the page from ranking.',
  'Does the page format match the top results for this query? Align each target keyword with a guide, homepage, comparison, or product page that satisfies its intent.',
  [
    P('Query intent', 'Informational|Navigational|Commercial|Transactional'),
    P('Page type', 'Guide|Homepage|Comparison|Product page'),
  ],
  (g, a, b) => {
    const matched = a === b;
    const tone = matched ? mint : pink;

    g.txt('Query intent', 90, 15, muted, 10.5, 'center', 140);
    g.txt('Page type', 330, 15, muted, 10.5, 'center', 140);

    const ry = (i) => 25 + i * 31;

    if (!matched) {
      arrow(g, 170, ry(a) + 13, 250, ry(a) + 13, fade(mint, 0.45), 1.3, [3, 3]);
    }
    arrow(g, 170, ry(a) + 13, 250, ry(b) + 13, tone, 2, matched ? [] : [5, 3]);

    intentRows.forEach((row, i) => {
      const y = ry(i);
      const on = i === a;
      g.r(12, y, 156, 26, on ? fade(blue, 0.2) : '#161e33', 6, on ? blue : '#2f3d5d', on ? 1.5 : 1);
      g.txt(row.name, 20, y + 9, on ? white : muted, 10, 'left', 140);
      g.txt(row.q, 20, y + 19.5, on ? blue : '#6c7996', 9, 'left', 140);
    });

    pageRows.forEach((row, i) => {
      const y = ry(i);
      const on = i === b;
      const expected = !matched && i === a;
      const bc = on ? tone : expected ? fade(mint, 0.7) : '#2f3d5d';
      g.r(252, y, 156, 26, on ? fade(tone, 0.2) : '#161e33', 6, bc, on ? 1.5 : 1);
      g.txt(row.name, 260, y + 9, on ? white : expected ? mint : muted, 10, 'left', 108);
      g.txt(row.sub, 260, y + 19.5, on ? white : '#6c7996', 9, 'left', 140);
      if (expected) g.txt('best', 400, y + 13, mint, 8.5, 'right', 30);
    });

    card(g, 175, 68, 70, 34, tone, '#0e1424', 7);
    g.txt(matched ? 'MATCHED' : 'MISMATCH', 210, 80, tone, 9.5, 'center', 62);
    g.txt(matched ? 'strong fit' : 'high bounce', 210, 92, white, 8.5, 'center', 62);

    return matched
      ? 'Matched · ' + intentRows[a].name + ' → ' + pageRows[b].name
      : 'Mismatch · ' + intentRows[a].name + ' expects ' + pageRows[a].name;
  },
  {
    tip: 'Click an intent on the left, a page type on the right, or the center badge.',
    point: (x, y, a) => {
      const idx = clamp(Math.floor((y - 23) / 31), 0, 3);
      if (x <= 172) return [idx, null];
      if (x >= 248) return [null, idx];
      return [a, a];
    },
    actions: [
      ['Next query', (a, b) => [(a + 1) % 4, b]],
      ['Next page', (a, b) => [a, (b + 1) % 4]],
      ['Match intent', (a) => [a, a]],
    ],
    links: 'keyword-cannibalization title-tag',
  },
);

const outlines = [
  [
    [1, 'Trail Running Shoes', 'ok'],
    [2, 'Best Wet-Rock Picks', 'ok'],
    [3, 'Outsole Lug Depth', 'ok'],
    [2, 'Sizing & Fit Guide', 'ok'],
    [3, 'Wide Toe-Box Models', 'ok'],
  ],
  [
    [1, 'Trail Running Shoes', 'ok'],
    [4, 'Outsole Lug Depth', 'skip'],
    [2, 'Sizing & Fit Guide', 'ok'],
    [5, 'Wide Toe-Box Models', 'skip'],
    [3, 'Care & Drying Tips', 'ok'],
  ],
  [
    [1, 'Trail Running Shoes', 'ok'],
    [1, 'Best Wet-Rock Picks', 'dup'],
    [2, 'Outsole Lug Depth', 'ok'],
    [1, 'Sizing & Fit Guide', 'dup'],
    [2, 'Wide Toe-Box Models', 'ok'],
  ],
];

onpage(
  'Heading Hierarchy|H1 to H6|document outline',
  'Organize page headings in a clear nested outline from H1 down to H6',
  'Should a page have only one H1 and avoid skipping from H1 to H4',
  'Heading hierarchy uses H1 through H6 tags to express document structure to both readers and crawlers. Skipping levels or repeating H1 tags muddies the outline and hides section priority.',
  'Does the document outline step down cleanly from a single H1? Use one H1 for the main topic, nest H2 and H3 tags in order, and pick font sizes with CSS rather than skipping levels.',
  [P('Structure', 'Clean nested|Skipped levels|Multiple H1s'), P('Show tags', 'Visible|Compact')],
  (g, mode, compact) => {
    const rows = outlines[mode];
    const h1Count = rows.filter(([l]) => l === 1).length;
    const skips = rows.filter(([, , f]) => f === 'skip').length;
    const tone = mode === 0 ? mint : mode === 1 ? pink : gold;

    segToggle(g, 12, 10, 286, 18, ['Clean nested', 'Skipped levels', 'Multiple H1s'], mode, tone, 9.5);
    segToggle(g, 306, 10, 102, 18, ['Tags', 'Compact'], compact, blue, 9.5);

    card(g, 12, 34, 286, 114, '#364463', '#141c30', 9);
    seq(5, (i) => {
      const rx = 26 + i * 18;
      g.p(
        [
          [rx, 42],
          [rx, 140],
        ],
        '#232e48',
        1,
      );
    });

    rows.forEach(([lvl, text, flag], i) => {
      const y = 41 + i * 20;
      const ix = 22 + (lvl - 1) * 18;
      const rc = flag === 'skip' ? pink : flag === 'dup' ? gold : lvl === 1 ? mint : blue;

      if (flag === 'skip' && i > 0) {
        const prevX = 22 + (rows[i - 1][0] - 1) * 18 + 8;
        g.p(
          [
            [prevX, y + 8],
            [ix - 2, y + 8],
          ],
          pink,
          1.4,
          [3, 2],
        );
      }

      if (!compact) {
        g.r(ix, y + 1, 24, 15, rc, 4);
        g.txt('H' + lvl, ix + 12, y + 9, ink, 9, 'center', 20, 'monospace');
        const sz = lvl === 1 ? 11.5 : lvl === 2 ? 10.5 : 9.5;
        g.txt(text, ix + 30, y + 9, flag === 'ok' ? white : rc, sz, 'left', 262 - ix - 30);
      } else {
        g.r(ix, y + 5, 6, 7, rc, 2);
        const bw = Math.max(44, 128 - lvl * 16);
        g.r(ix + 11, y + 5, bw, 7, fade(rc, 0.35), 3);
        g.txt(text, ix + 16 + bw, y + 8.5, muted, 8.5, 'left', Math.max(24, 266 - ix - 16 - bw));
      }

      if (flag === 'skip') g.txt('skip', 290, y + 9, pink, 8.5, 'right', 26);
      if (flag === 'dup') g.txt('dup', 290, y + 9, gold, 8.5, 'right', 26);
    });

    card(g, 306, 34, 102, 114, tone, fade(tone, 0.08), 9);
    g.txt('H1 tags', 357, 48, muted, 9.5);
    g.txt(String(h1Count), 357, 63, h1Count === 1 ? mint : gold, 16);
    g.txt('Skipped', 357, 83, muted, 9.5);
    g.txt(String(skips), 357, 98, skips === 0 ? mint : pink, 16);
    pill(
      g,
      318,
      118,
      78,
      18,
      mode === 0 ? 'CLEAR' : mode === 1 ? 'BROKEN' : 'DILUTED',
      tone,
      ink,
      9.5,
    );

    if (mode === 0) return 'Clean H1 → H2 → H3 outline · 1 topic, 0 skips';
    if (mode === 1) return 'Skipped levels (H1→H4, H2→H5) · breaks tree';
    return '3 competing H1 tags · keep one primary H1 per page';
  },
  {
    tip: 'Pick an outline style at top, or toggle between Tags and Compact view.',
    point: (x, y, a, b) => {
      if (y <= 30 && x <= 300) return [clamp(Math.floor((x - 12) / 95.3), 0, 2), null];
      if (y <= 30 && x >= 304) return [null, x >= 357 ? 1 : 0];
      return [a, 1 - b];
    },
    actions: [
      ['Next structure', (a, b) => [(a + 1) % 3, b]],
      [(a, b) => (b ? 'Show H-tags' : 'Compact view'), (a, b) => [a, 1 - b]],
    ],
    links: 'information-hierarchy visual-hierarchy',
  },
);

onpage(
  'Internal Linking|internal links|link equity flow',
  'Route authority from your strongest pages to the pages you want to rank',
  'How link equity splits when a hub page links to many destinations',
  'Internal links guide crawlers and distribute authority from strong hub pages to deeper pages. Each added outgoing link divides the hub’s passed equity, shrinking the share each destination receives.',
  'Are key pages linked from your strongest hubs without excessive dilution? Add contextual links from authoritative pages to priority targets and prune unnecessary low-value links.',
  [R('Links from hub', 1, 10, 4), P('Link to target', 'No|Yes', 1)],
  (g, n, linked) => {
    const share = Math.round(85 / n);
    const others = linked ? n - 1 : n;
    const targetTone = linked ? mint : pink;

    card(g, 12, 36, 86, 76, blue, fade(blue, 0.14), 10);
    g.txt('Hub page', 55, 50, blue, 10, 'center', 76);
    g.txt('100', 55, 74, white, 22);
    g.txt('85 passed', 55, 96, muted, 9, 'center', 76);

    const cols = others > 5 ? 2 : 1;
    const perCol = Math.ceil(Math.max(1, others) / cols);
    const lw = clamp(share / 28, 0.9, 2.5);

    seq(others, (i) => {
      const col = Math.floor(i / perCol);
      const row = i % perCol;
      const countInCol = col === cols - 1 ? others - col * perCol : perCol;
      const px = cols === 1 ? 168 : 148 + col * 68;
      const stepY = 16.5;
      const span = countInCol * stepY;
      const py = 80 - span / 2 + row * stepY;
      arrow(g, 99, 76, px - 2, py + 7, fade(blue, 0.65), lw);
      g.r(px, py, 60, 14, '#1a2339', 4, '#3e4d70', 0.9);
      g.txt('P' + (i + 1) + ' +' + share, px + 30, py + 7.5, muted, 8.5, 'center', 54);
    });

    if (others === 0) {
      g.txt('All equity goes', 202, 74, muted, 9.5, 'center', 100);
      g.txt('straight to target', 202, 86, muted, 9.5, 'center', 100);
    }

    g.ctx.save();
    g.ctx.beginPath();
    g.ctx.strokeStyle = targetTone;
    g.ctx.lineWidth = linked ? Math.max(1.8, lw + 0.5) : 1.4;
    if (!linked) g.ctx.setLineDash([4, 4]);
    g.ctx.moveTo(98, 52);
    g.ctx.quadraticCurveTo(204, 4, 308, 52);
    g.ctx.stroke();
    g.ctx.restore();

    if (linked) {
      g.p(
        [
          [309, 53],
          [301, 46],
          [304, 55],
        ],
        mint,
        0,
      );
      pill(g, 164, 12, 80, 15, '+' + share + ' equity', mint, ink, 9);
    } else {
      pill(g, 170, 12, 68, 15, 'no link ×', pink, ink, 9);
    }

    card(g, 310, 32, 98, 84, targetTone, fade(targetTone, 0.14), 10);
    g.txt('/target', 359, 46, white, 10.5, 'center', 86, 'monospace');
    g.txt(linked ? '+' + share : '0', 359, 71, targetTone, 22);
    bar(g, 322, 88, 74, 7, linked ? share / 85 : 0, targetTone);
    g.txt(linked ? 'LINKED' : 'UNLINKED', 359, 105, targetTone, 9, 'center', 80);

    card(g, 12, 126, 396, 22, '#364463', '#141c30', 6);
    g.txt(
      '100 × 0.85 ÷ ' + n + ' link' + (n > 1 ? 's' : '') + ' = ' + share + ' equity per outgoing link',
      210,
      137,
      muted,
      10,
      'center',
      378,
    );

    return linked
      ? 'Target gets +' + share + ' equity (85 ÷ ' + n + ' link' + (n > 1 ? 's' : '') + ')'
      : n + ' hub links × ' + share + ' each · target gets 0';
  },
  {
    tip: 'Drag sideways across the fan to change link count, or click /target.',
    point: (x, y, a, b) => {
      if (x >= 306) return [a, 1 - b];
      return [clamp(Math.round(mix(1, 10, (x - 102) / 194)), 1, 10), null];
    },
    actions: [
      [(a, b) => (b ? 'Unlink target' : 'Link target'), (a, b) => [a, 1 - b]],
      ['Focused (2)', [2, null]],
      ['Diluted (10)', [10, null]],
    ],
    links: 'crawl-depth orphan-pages topic-clusters',
  },
);

const anchorStyles = [
  { name: 'Generic', text: 'click here', clarity: [28, 15], risk: [10, 12], tone: gold, w: 68 },
  { name: 'Descriptive', text: 'compare trail running shoes', clarity: [92, 78], risk: [12, 14], tone: mint, w: 170 },
  {
    name: 'Over-optimized',
    text: 'best cheap trail shoes buy now',
    clarity: [44, 34],
    risk: [90, 82],
    tone: pink,
    w: 188,
  },
];

onpage(
  'Anchor Text|link text|anchor distribution',
  'Write clear clickable link labels instead of generic click-here text',
  'What words should go inside an internal link for readers and crawlers',
  'Anchor text is the visible, clickable wording of a link. Descriptive phrases tell readers and crawlers what the destination covers, while generic labels waste context and stuffed text looks spammy.',
  'Does the clickable phrase explain the target page on its own? Replace vague labels like "click here" with natural, concise descriptions and avoid repeating stuffed exact-match phrases.',
  [P('Anchor style', 'Generic|Descriptive|Over-optimized', 1), P('Context', 'Inline sentence|Nav list')],
  (g, si, nav) => {
    const st = anchorStyles[si];
    const clarity = st.clarity[nav];
    const risk = st.risk[nav];
    const cTone = clarity >= 70 ? mint : clarity >= 40 ? gold : pink;
    const rTone = risk >= 70 ? pink : risk >= 30 ? gold : mint;

    segToggle(g, 12, 10, 286, 18, ['Generic', 'Descriptive', 'Over-optimized'], si, st.tone, 9.5);
    segToggle(g, 306, 10, 102, 18, ['Inline', 'Nav'], nav, blue, 9.5);

    card(g, 12, 35, 396, 56, '#3b4a6b', '#141c30', 9);
    if (!nav) {
      g.txt('Before your next wet-weather mountain run, you can', 24, 52, muted, 11, 'left', 370);
      g.r(24, 62, st.w, 19, fade(st.tone, 0.2), 4, fade(st.tone, 0.75), 1);
      g.txt(st.text, 24 + st.w / 2, 71.5, st.tone, 10.5, 'center', st.w - 8);
      g.p(
        [
          [30, 78],
          [24 + st.w - 6, 78],
        ],
        st.tone,
        1,
      );
      g.txt('for grip and sizing notes.', 24 + st.w + 7, 71.5, muted, 10.5, 'left', 396 - (24 + st.w + 14));
    } else {
      g.txt('SITE NAVIGATION', 24, 49, '#6c7996', 8.5, 'left', 120);
      const items = [
        { t: 'Home', w: 50, on: false },
        { t: 'Guides', w: 54, on: false },
        { t: st.text, w: st.w, on: true },
        { t: 'Contact', w: 58, on: false },
      ];
      let cx = 24;
      items.forEach((it) => {
        if (cx + it.w > 400) return;
        g.r(cx, 59, it.w, 20, it.on ? fade(st.tone, 0.22) : '#1d2740', 5, it.on ? st.tone : '#364463', 1);
        g.txt(it.t, cx + it.w / 2, 69, it.on ? st.tone : muted, 10, 'center', it.w - 8);
        cx += it.w + 7;
      });
    }

    card(g, 12, 98, 396, 50, '#364463', '#141c30', 8);
    g.txt('User / bot clarity', 24, 114, white, 10.5, 'left', 114);
    bar(g, 146, 109, 206, 10, clarity / 100, cTone);
    g.txt(clarity + '%', 396, 114, cTone, 11, 'right', 36);

    g.txt('Over-opt risk', 24, 134, white, 10.5, 'left', 114);
    bar(g, 146, 129, 206, 10, risk / 100, rTone);
    g.txt(risk + '%', 396, 134, rTone, 11, 'right', 36);

    return st.name + ' · clarity ' + clarity + '% · risk ' + risk + '%';
  },
  {
    tip: 'Pick an anchor style at top, or click the snippet to toggle Inline / Nav.',
    point: (x, y, a, b) => {
      if (y <= 30 && x <= 300) return [clamp(Math.floor((x - 12) / 95.3), 0, 2), null];
      if (y <= 30 && x >= 304) return [null, x >= 357 ? 1 : 0];
      if (y > 32 && y < 94) return [a, 1 - b];
      return null;
    },
    actions: [
      ['Next anchor', (a, b) => [(a + 1) % 3, b]],
      [(a, b) => (b ? 'Inline sentence' : 'Nav list'), (a, b) => [a, 1 - b]],
    ],
    links: 'internal-linking keyword-stuffing',
  },
);

const canniUrls = ['/guide-2026', '/trail-shoes-tips', '/blog/shoe-guide', '/running-gear'];
const canniLinks = [[48], [26, 22], [18, 16, 14], [14, 12, 12, 10]];
const canniRanks = [[2], [7, 11], [9, 14, 19], [11, 16, 22, 28]];

onpage(
  'Keyword Cannibalization|competing pages|self-competition',
  'Stop multiple pages on your own site from fighting for the same query',
  'Merge overlapping blog posts so one strong page ranks higher',
  'Keyword cannibalization happens when several pages on one site target the same query and intent. Links and relevance split across them, causing rankings to fluctuate and stall lower in results.',
  'Is only one URL targeting this query and intent? Combine overlapping pages into a single authoritative guide and 301-redirect the retired URLs to it.',
  [R('Competing pages', 1, 4, 2), P('Strategy', 'Leave split|Consolidate + redirect')],
  (g, n, merge) => {
    const split = n > 1 && !merge;
    const tone = split ? pink : mint;

    g.r(12, 10, 214, 18, '#141c30', 9, '#364463', 1);
    g.txt('Query: “trail shoe guide”', 119, 19.5, white, 9.5, 'center', 200);
    segToggle(g, 236, 10, 172, 18, ['Leave split', 'Consolidate'], merge, split ? gold : mint, 9.5);

    const rowH = 24;
    const gap = 5;
    const startY = 36 + ((4 - n) * (rowH + gap)) / 2;

    seq(n, (i) => {
      const y = startY + i * (rowH + gap);
      const links = canniLinks[n - 1][i];
      const rank = canniRanks[n - 1][i];
      const isMain = i === 0;
      const retired = merge && !isMain;
      const bc = split ? (i === 0 ? gold : pink) : retired ? '#465475' : mint;
      g.r(12, y, 188, rowH, retired ? '#151c2e' : '#182138', 5, bc, isMain || split ? 1.2 : 0.9);
      g.txt(canniUrls[i], 20, y + 12, retired ? muted : white, 9.5, 'left', 116, 'monospace');
      if (retired) {
        pill(g, 146, y + 5, 48, 14, '301 →', fade(mint, 0.2), mint, 8.5);
        arrow(g, 202, y + 12, 236, 86, fade(mint, 0.75), 1.4, [3, 2]);
      } else {
        g.txt(links + ' lnk', 193, y + 12, split ? gold : mint, 9.5, 'right', 48);
        if (merge || n === 1) {
          arrow(g, 202, y + 12, 236, 86, mint, 1.9);
        } else {
          arrow(g, 202, y + 12, 236, 48 + i * 22, bc, 1.3);
        }
      }
      if (split && i > 0) g.txt('↕', 216, y - 2, pink, 12);
      if (split) {
        g.r(240, 38 + i * 22, 166, 18, fade(bc, 0.12), 4, fade(bc, 0.55), 0.9);
        g.txt('#' + rank, 254, 47.5 + i * 22, bc, 10, 'center', 24);
        g.txt(canniUrls[i], 270, 47.5 + i * 22, white, 9, 'left', 128, 'monospace');
      }
    });

    if (split) {
      card(g, 240, 126, 166, 22, pink, fade(pink, 0.12), 6);
      g.txt('↕ Ranks fluctuate · self-split', 323, 137, pink, 9.5, 'center', 154);
    } else {
      card(g, 238, 38, 170, 108, mint, fade(mint, 0.1), 10);
      g.txt('SERP position', 323, 52, muted, 9.5);
      g.txt('#2', 323, 76, mint, 28);
      g.txt('/guide-2026', 323, 98, white, 10.5, 'center', 152, 'monospace');
      bar(g, 256, 110, 134, 8, 1, mint);
      const sub =
        n > 1
          ? '48 links · ' + (n - 1) + ' redirected'
          : merge
            ? '48 links · already consolidated'
            : '48 links · single target';
      g.txt(sub, 323, 131, tone, 9.5, 'center', 154);
    }

    if (n === 1) return '1 focused page · 48 links · rank #2 (no overlap)';
    if (merge) return n + ' pages merged → 1 via 301 · rank #2 (48 links)';
    return n + ' pages split 48 links · best rank #' + canniRanks[n - 1][0] + ' (unstable)';
  },
  {
    tip: 'Drag vertically on the left for page count, or toggle Leave split / Consolidate.',
    point: (x, y) => {
      if (y <= 30 && x >= 232) return [null, x >= 322 ? 1 : 0];
      return [clamp(Math.floor((y - 34) / 28) + 1, 1, 4), null];
    },
    actions: [
      [(a, b) => (b ? 'Leave split' : 'Consolidate + 301'), (a, b) => [a, 1 - b]],
      ['4 competing', [4, null]],
    ],
    links: 'canonical-url http-redirects topic-clusters',
  },
);

const clusterNames = ['Grip', 'Sizing', 'Mud', 'Socks', 'Lacing', 'Drop', 'Care', 'Water'];

onpage(
  'Topic Clusters|pillar page|hub and spoke SEO',
  'Group related articles around one main guide with links both ways',
  'How pillar pages and supporting articles reinforce topical authority',
  'A topic cluster connects a comprehensive pillar page to focused subtopic articles. Bidirectional links between the hub and every spoke signal deep topical coverage and share authority across the group.',
  'Does every cluster article link back to the pillar page? Build one broad pillar guide, cover each subtopic in a dedicated spoke, and maintain two-way contextual links between them.',
  [R('Cluster articles', 2, 8, 5), P('Back-links to pillar', 'Missing|Bidirectional', 1)],
  (g, n, bi) => {
    const cx = 154;
    const cy = 80;
    const rx = 104;
    const ry = 53;
    const tone = bi ? mint : gold;
    const unit = circle(0, 0, 1, n, -Math.PI / 2).slice(0, n);

    unit.forEach(([ux, uy]) => {
      const sx = cx + ux * rx;
      const sy = cy + uy * ry;
      const x1 = cx + ux * 33;
      const y1 = cy + uy * 21;
      const x2 = sx - ux * 23;
      const y2 = sy - uy * 13;
      if (bi) {
        biArrow(g, x1, y1, x2, y2, mint, 1.5);
      } else {
        arrow(g, x1, y1, x2, y2, gold, 1.3, [4, 3]);
      }
    });

    unit.forEach(([ux, uy], i) => {
      const sx = cx + ux * rx;
      const sy = cy + uy * ry;
      g.r(sx - 24, sy - 11, 48, 22, '#182138', 11, bi ? mint : gold, 1.1);
      g.txt(clusterNames[i], sx, sy + 0.5, white, 9.5, 'center', 40);
    });

    g.d(cx, cy, 34, fade(tone, 0.14), 22);
    g.r(cx - 34, cy - 20, 68, 40, '#121a2d', 10, tone, 1.8);
    g.txt('Pillar', cx, cy - 5, tone, 11.5);
    g.txt('Trail Guide', cx, cy + 8, white, 8.5, 'center', 60);

    card(g, 298, 14, 110, 130, '#364463', '#141c30', 9);
    g.txt('Spokes', 310, 30, muted, 9.5, 'left', 56);
    g.txt(String(n), 396, 30, white, 12, 'right', 30);

    g.txt('Links', 310, 50, muted, 9.5, 'left', 56);
    g.txt(String(bi ? n * 2 : n), 396, 50, tone, 12, 'right', 30);

    const score = Math.round((n / 8) * (bi ? 100 : 45));
    g.txt('Reinforcement', 353, 72, muted, 9, 'center', 94);
    bar(g, 310, 82, 86, 9, score / 100, tone);
    g.txt(score + '%', 353, 100, tone, 11);

    segToggle(g, 306, 114, 94, 20, ['1-way', '2-way'], bi, tone, 9.5);

    return bi
      ? n + ' articles · ' + n * 2 + ' two-way links · reinforced'
      : n + ' articles · one-way links only · add back-links';
  },
  {
    tip: 'Drag sideways across the cluster to change article count, or toggle 1-way / 2-way.',
    point: (x, y, a, b) => {
      if (x >= 294 && y >= 108) return [a, x >= 353 ? 1 : 0];
      if (x >= 294) return [a, 1 - b];
      return [clamp(Math.round(mix(2, 8, (x - 36) / 236)), 2, 8), null];
    },
    actions: [
      [(a, b) => (b ? 'Drop back-links' : 'Link both ways'), (a, b) => [a, 1 - b]],
      ['Full cluster (8)', [8, null]],
    ],
    links: 'internal-linking keyword-cannibalization',
  },
);

const locales = ['en-US', 'en-GB', 'de-DE', 'fr-FR'];
const hrefCards = [
  { code: 'en-US', path: '/us/', cur: '$ USD', x: 150, y: 31 },
  { code: 'en-GB', path: '/uk/', cur: '£ GBP', x: 296, y: 31 },
  { code: 'de-DE', path: '/de/', cur: '€ EUR', x: 150, y: 86 },
  { code: 'x-default', path: '/', cur: 'Global', x: 296, y: 86 },
];

onpage(
  'Hreflang|international SEO|localized URLs|x-default',
  'Show visitors the right language and currency version of a page',
  'Why hreflang links stop working when a page forgets the return tag',
  'Hreflang annotations map localized equivalents of a page so search engines serve the right language or region. Tags must be reciprocal: if page A points to B without B pointing back, search engines ignore the pair.',
  'Does every localized URL include reciprocal hreflang tags and an x-default fallback? Emit matching return links plus a self-reference across all language variants.',
  [P('Visitor locale', 'en-US|en-GB|de-DE|fr-FR'), P('Return tags', 'Reciprocal|Missing return')],
  (g, li, broken) => {
    const ideal = li < 3 ? li : 3;
    const served = broken ? 0 : ideal;
    const wrong = broken && li !== 0;
    const routeTone = wrong ? pink : li === 3 ? blue : mint;

    card(g, 10, 10, 96, 138, '#364463', '#141c30', 9);
    g.txt('Visitor', 58, 21, muted, 10, 'center', 80);
    locales.forEach((loc, i) => {
      const y = 31 + i * 28;
      const on = i === li;
      g.r(18, y, 80, 22, on ? fade(routeTone, 0.22) : '#182138', 5, on ? routeTone : '#313f5e', on ? 1.4 : 1);
      g.txt(loc, 58, y + 11.5, on ? white : muted, 10.5, 'center', 68, 'monospace');
    });

    segToggle(g, 228, 9, 178, 17, ['Reciprocal', 'Missing return'], broken, broken ? pink : mint, 9);
    g.txt('Localized pages', 150, 17.5, muted, 9.5, 'left', 74);

    if (!broken) {
      biArrow(g, 258, 50, 294, 50, mint, 1.5);
      biArrow(g, 258, 105, 294, 105, mint, 1.5);
      biArrow(g, 203, 71, 203, 84, mint, 1.5);
      biArrow(g, 349, 71, 349, 84, mint, 1.5);
    } else {
      arrow(g, 258, 50, 294, 50, pink, 1.4, [3, 2]);
      arrow(g, 258, 105, 294, 105, pink, 1.4, [3, 2]);
      arrow(g, 203, 71, 203, 84, pink, 1.4, [3, 2]);
      arrow(g, 349, 71, 349, 84, pink, 1.4, [3, 2]);
      g.txt('×', 276, 42, pink, 12);
      g.txt('×', 276, 97, pink, 12);
      g.txt('×', 213, 78, pink, 12);
    }

    hrefCards.forEach((c, i) => {
      const hit = i === served;
      const bc = hit ? routeTone : '#3b4a6b';
      card(g, c.x, c.y, 106, 38, bc, hit ? fade(routeTone, 0.16) : '#161e33', 7);
      g.txt(c.code, c.x + 10, c.y + 13, hit ? white : muted, 10, 'left', 62, 'monospace');
      g.txt(c.cur, c.x + 96, c.y + 13, hit ? routeTone : '#6e7b98', 9, 'right', 38);
      g.txt(c.path, c.x + 10, c.y + 27, hit ? routeTone : muted, 9.5, 'left', 54, 'monospace');
      if (hit) pill(g, c.x + 58, c.y + 20, 42, 13, wrong ? 'wrong' : 'served', routeTone, ink, 8);
    });

    const vy = 42 + li * 28;
    const target = hrefCards[served];
    const tx = target.x - 2;
    const ty = target.y + 19;
    g.ctx.save();
    g.ctx.beginPath();
    g.ctx.strokeStyle = routeTone;
    g.ctx.lineWidth = 2;
    if (wrong) g.ctx.setLineDash([4, 3]);
    if (served === 1 || served === 3) {
      g.ctx.moveTo(100, vy);
      g.ctx.lineTo(126, vy);
      g.ctx.lineTo(126, 77.5);
      g.ctx.lineTo(276, 77.5);
      g.ctx.lineTo(276, ty);
      g.ctx.lineTo(tx, ty);
    } else {
      g.ctx.moveTo(100, vy);
      g.ctx.bezierCurveTo(126, vy, 126, ty, tx, ty);
    }
    g.ctx.stroke();
    g.ctx.restore();
    g.p(
      [
        [tx + 1, ty],
        [tx - 6, ty - 4],
        [tx - 6, ty + 4],
      ],
      routeTone,
      0,
    );

    const note = wrong
      ? 'Missing return tag → pair ignored, serves /us/ ($ USD)'
      : broken
        ? '/us/ served, but missing return tags break other locales'
        : li === 3
          ? 'No fr-FR page → routed to x-default (/)'
          : locales[li] + ' matched cleanly → ' + target.path + ' (' + target.cur + ')';
    card(g, 114, 130, 292, 18, routeTone, fade(routeTone, 0.12), 5);
    g.txt(note, 260, 139, white, 9.5, 'center', 280);

    if (broken && li === 0) return 'en-US → /us/ · return tags missing for others';
    if (wrong) return locales[li] + ' → ignored · wrong /us/ served';
    if (li === 3) return 'fr-FR → / (x-default fallback)';
    return locales[li] + ' → ' + target.path + ' (' + target.cur + ') · clean match';
  },
  {
    tip: 'Click a visitor locale on the left, or toggle Reciprocal / Missing return.',
    point: (x, y, a, b) => {
      if (x <= 108) return [clamp(Math.floor((y - 28) / 28), 0, 3), null];
      if (y <= 28 && x >= 224) return [null, x >= 317 ? 1 : 0];
      return [a, 1 - b];
    },
    actions: [
      ['Next locale', (a, b) => [(a + 1) % 4, b]],
      [(a, b) => (b ? 'Restore returns' : 'Break returns'), (a, b) => [a, 1 - b]],
      ['Test fr-FR', [3, 0]],
    ],
    links: 'canonical-url',
  },
);

const slugScores = [
  [
    [96, 94, 92],
    [76, 82, 56],
  ],
  [
    [18, 22, 10],
    [16, 20, 10],
  ],
  [
    [34, 24, 48],
    [16, 18, 22],
  ],
];

onpage(
  'URL Slug|permalink|clean URL|slug hygiene',
  'Make web addresses short, readable, and separated with hyphens',
  'Should URLs use hyphens or underscores between words',
  'A URL slug is the readable path identifying a page. Short, lowercase, hyphenated slugs help visitors and search engines parse words cleanly, because Google treats hyphens as separators and underscores as word joiners.',
  'Can someone tell what the page covers from the URL alone? Keep slugs concise, lowercase, descriptive, and hyphen-separated instead of exposing opaque IDs or stuffed paths.',
  [P('Style', 'Clean descriptive|Query IDs|Deep stuffed'), P('Separator', 'Hyphens (-)|Underscores (_)')],
  (g, si, under) => {
    const sep = under ? '_' : '-';
    const urls = [
      '/guides/trail' + sep + 'shoes',
      '/p.php?id=8492&cat=3',
      '/2026/04/12/the' + sep + 'best' + sep + 'trail' + sep + 'shoes' + sep + 'running' + sep + 'buy',
    ];
    const url = urls[si];
    const [read, share, clarity] = slugScores[si][under];
    const tone = si === 0 ? (under ? gold : mint) : si === 1 ? pink : under ? pink : gold;

    segToggle(g, 12, 10, 232, 18, ['Clean', 'Query IDs', 'Deep stuffed'], si, tone, 9.5);
    segToggle(g, 252, 10, 156, 18, ['Hyphens (-)', 'Underscores (_)'], under, under ? gold : mint, 9);

    card(g, 12, 35, 396, 28, tone, '#141c30', 8);
    g.r(21, 43, 10, 11, fade(mint, 0.25), 2, mint, 1);
    g.ctx.font = '600 10.5px monospace';
    const hostW = Math.min(78, g.ctx.measureText('example.com').width);
    g.txt('example.com', 38, 49.5, muted, 10.5, 'left', 78, 'monospace');
    g.txt(url, 38 + hostW, 49.5, tone, 10.5, 'left', 358 - (38 + hostW), 'monospace');
    pill(g, 364, 41, 37, 16, url.length + 'c', '#232e48', white, 9);

    card(g, 12, 69, 396, 24, '#364463', '#141c30', 6);
    g.txt('Tokens:', 22, 81, muted, 9.5, 'left', 40);
    const tokenSets = [
      under ? ['guides', 'trail_shoes'] : ['guides', 'trail', 'shoes'],
      ['id=8492', 'cat=3'],
      under
        ? ['2026', '04', '12', 'the_best_trail_shoes_…']
        : ['2026', '04', '12', 'the', 'best', 'trail', 'shoes', '+2'],
    ];
    let tx = 64;
    tokenSets[si].forEach((tok) => {
      const avail = 282 - tx;
      if (avail < 24) return;
      const tw = Math.min(avail, Math.max(24, tok.length * 5.6 + 10));
      g.r(tx, 74, tw, 14, fade(tone, 0.2), 4, fade(tone, 0.6), 0.9);
      g.txt(tok, tx + tw / 2, 81.5, white, 8.5, 'center', tw - 6, 'monospace');
      tx += tw + 4;
    });
    const rule =
      si === 1 ? 'No words to split' : under ? '“_” joins into 1 word' : '“-” splits into words';
    g.txt(rule, 398, 81, si === 1 ? pink : under ? gold : mint, 9, 'right', 112);

    card(g, 12, 99, 396, 49, '#364463', '#141c30', 8);
    const metrics = [
      ['Readability', read],
      ['Shareability', share],
      ['Keyword clarity', clarity],
    ];
    metrics.forEach(([label, val], i) => {
      const y = 109 + i * 14;
      const mc = val >= 75 ? mint : val >= 40 ? gold : pink;
      g.txt(label, 22, y, white, 9.5, 'left', 92);
      bar(g, 120, y - 4, 240, 8, val / 100, mc);
      g.txt(val + '%', 398, y, mc, 9.5, 'right', 32);
    });

    if (si === 0 && !under) return 'Clean hyphenated slug · 3 clear tokens · ideal';
    if (si === 0 && under) return 'Underscores join trail_shoes · prefer hyphens (-)';
    if (si === 1 && !under) return 'Opaque query IDs · no readable topic words';
    if (si === 1 && under) return 'Opaque query IDs · no words (prefer hyphens)';
    if (si === 2 && !under) return 'Deep stuffed slug · ' + url.length + ' chars · noisy';
    return 'Deep + underscores · joined into one giant token';
  },
  {
    tip: 'Pick a URL style or separator at top, or click the address bar to cycle.',
    point: (x, y, a, b) => {
      if (y <= 30 && x <= 248) return [clamp(Math.floor((x - 12) / 77.3), 0, 2), null];
      if (y <= 30 && x >= 250) return [null, x >= 330 ? 1 : 0];
      if (y >= 68 && y <= 94) return [a, 1 - b];
      if (y > 32 && y < 66) return [(a + 1) % 3, b];
      return null;
    },
    actions: [
      ['Next style', (a, b) => [(a + 1) % 3, b]],
      [(a, b) => 'Use ' + (b ? 'hyphens (-)' : 'underscores (_)'), (a, b) => [a, 1 - b]],
    ],
    links: 'title-tag breadcrumb-markup',
  },
);
