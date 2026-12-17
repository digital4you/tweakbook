import {
  collection,
  R,
  P,
  seq,
  clamp,
  mix,
  fade,
  white,
  muted,
  mint,
  gold,
  blue,
  pink,
  lilac,
  ink,
  clip,
} from '../explorations/kit.js';

const crawl = collection('seo', 'Crawling & indexing');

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

function segToggle(g, x, y, w, h, items, active, accent = mint, size = 10) {
  const sw = w / items.length;
  g.r(x, y, w, h, '#101728', 6, '#364463', 1);
  items.forEach((label, i) => {
    const on = i === active;
    if (on) g.r(x + i * sw + 1.5, y + 1.5, sw - 3, h - 3, accent, 5);
    g.txt(label, x + (i + 0.5) * sw, y + h / 2 + 0.5, on ? ink : muted, size, 'center', sw - 6);
  });
}

const robotPaths = ['/blog/post', '/admin/login', '/admin/help', '/search?q=1'];
const robotRuleSets = [
  [],
  [{ allow: false, prefix: '/admin' }],
  [
    { allow: false, prefix: '/admin' },
    { allow: true, prefix: '/admin/help' },
  ],
];

crawl(
  'Robots.txt|robots exclusion protocol|crawler rules',
  'Tell search bots which folders on a site they may and may not crawl',
  'Block crawlers from admin pages while leaving a help path open',
  'A robots.txt file lists path prefixes that crawlers should skip or fetch. When two directives match the same URL, the longest matching prefix wins rather than the first line.',
  'Does the longest matching prefix beat an earlier rule? Serve a plain-text /robots.txt file at the root and order specific Allow exceptions alongside broader Disallow prefixes.',
  [
    P('URL path', '/blog/post|/admin/login|/admin/help|/search?q=1'),
    P('Rule set', 'Default allow|Block /admin|Block + allow help', 2),
  ],
  (g, a, b) => {
    const path = robotPaths[a];
    const rules = robotRuleSets[b];
    let winner = -1;
    rules.forEach((rule, i) => {
      if (path.startsWith(rule.prefix) && (winner < 0 || rule.prefix.length > rules[winner].prefix.length)) {
        winner = i;
      }
    });
    const allowed = winner < 0 ? true : rules[winner].allow;
    const tone = allowed ? mint : pink;

    card(g, 10, 10, 196, 138, '#3b4a6b', '#141c30', 9);
    g.r(10, 10, 196, 22, '#1d2740', [9, 9, 0, 0]);
    g.txt('/robots.txt', 20, 21, white, 11, 'left', 110, 'monospace');
    g.txt(rules.length + ' rule' + (rules.length === 1 ? '' : 's'), 196, 21, muted, 10, 'right', 64);

    g.txt('User-agent: *', 20, 44, muted, 11, 'left', 174, 'monospace');
    if (!rules.length) {
      g.r(18, 57, 180, 24, fade(mint, 0.14), 5, fade(mint, 0.65), 1);
      g.txt('# no disallow rules', 26, 69, mint, 10.5, 'left', 164, 'monospace');
      g.txt('Default: crawl all paths', 20, 96, muted, 10, 'left', 176);
    } else {
      rules.forEach((rule, i) => {
        const y = 57 + i * 28;
        const matches = path.startsWith(rule.prefix);
        const wins = i === winner;
        const rc = rule.allow ? mint : pink;
        g.r(
          18,
          y,
          180,
          24,
          wins ? fade(rc, 0.22) : matches ? fade(gold, 0.12) : '#1a2339',
          5,
          wins ? rc : matches ? fade(gold, 0.55) : '#2d3a57',
          wins ? 1.4 : 1,
        );
        const text = (rule.allow ? 'Allow: ' : 'Disallow: ') + rule.prefix;
        g.txt(text, 24, y + 12, wins ? white : muted, 10.5, 'left', 130, 'monospace');
        g.txt(
          rule.prefix.length + (wins ? '★' : 'c'),
          192,
          y + 12,
          wins ? rc : matches ? gold : '#6c7996',
          9.5,
          'right',
          28,
        );
      });
      if (winner < 0) {
        g.r(18, 111, 180, 12, fade(blue, 0.14), 3);
        g.txt('No match → default allow', 108, 117, blue, 9, 'center', 172);
      } else if (b === 2 && a === 2) {
        g.txt('11 chars beats 6 chars', 108, 117, mint, 9.5, 'center', 176);
      } else {
        g.txt('Longest matching prefix wins', 108, 117, muted, 9, 'center', 176);
      }
    }
    segToggle(g, 16, 125, 184, 18, ['Default', 'Block', '+Allow'], b, blue, 9.5);

    card(g, 236, 10, 174, 138, '#3b4a6b', '#141c30', 9);
    g.r(236, 10, 174, 22, '#1d2740', [9, 9, 0, 0]);
    g.txt('Test URL path', 323, 21, white, 11, 'center', 150);

    robotPaths.forEach((p, i) => {
      const y = 37 + i * 22;
      const on = i === a;
      g.r(244, y, 158, 19, on ? fade(tone, 0.2) : '#1a2339', 5, on ? tone : '#2a3652', on ? 1.3 : 0.9);
      g.d(254, y + 9.5, 3, on ? tone : '#4e5d80');
      g.txt(p, 263, y + 9.5, on ? white : muted, 10.5, 'left', 132, 'monospace');
    });

    pill(g, 254, 127, 138, 16, allowed ? 'ALLOWED' : 'DISALLOWED', tone, ink, 10);

    const fromY = !rules.length ? 69 : winner >= 0 ? 69 + winner * 28 : 117;
    const toY = 46.5 + a * 22;
    arrow(g, 206, fromY, 235, toY, tone, 1.8, winner < 0 ? [3, 3] : []);

    if (!rules.length) return 'No disallow rules · ' + path + ' allowed';
    if (b === 2 && a === 2) return 'Allow /admin/help (11) beats /admin (6) · allowed';
    if (winner >= 0) return path + ' blocked by Disallow: ' + rules[winner].prefix;
    return path + ' · no rule matched · allowed by default';
  },
  {
    tip: 'Click a URL path on the right or pick a rule set along the bottom left.',
    point: (x, y) => {
      if (x >= 232) return [clamp(Math.floor((y - 35) / 22), 0, 3), null];
      if (x <= 210 && y >= 120) return [null, clamp(Math.floor((x - 16) / 61.3), 0, 2)];
      if (x <= 210) return [null, clamp(Math.floor((y - 46) / 28), 0, 2)];
      return null;
    },
    actions: [
      ['Next path', (a, b) => [(a + 1) % 4, b]],
      ['Next rules', (a, b) => [a, (b + 1) % 3]],
      ['Test override', [2, 2]],
    ],
    links: 'noindex-directive crawl-budget',
  },
);

const siteNodes = [
  { id: '/', x: 283, y: 28, fresh: null, parent: -1 },
  { id: '/shop', x: 206, y: 58, fresh: null, parent: 0 },
  { id: '/blog', x: 283, y: 58, fresh: null, parent: 0 },
  { id: '/about', x: 360, y: 58, fresh: null, parent: 0 },
  { id: '/old-a', x: 186, y: 90, fresh: null, parent: 1 },
  { id: '/old-b', x: 244, y: 90, fresh: null, parent: 1 },
  { id: '/guide', x: 306, y: 90, fresh: '2d', parent: 2 },
  { id: '/new', x: 196, y: 125, fresh: 'today', parent: 4 },
  { id: '/sale', x: 266, y: 125, fresh: '1d', parent: 5 },
  { id: '/sizing', x: 338, y: 125, fresh: '3d', parent: 6 },
];
const bfsOrder = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];
const mapOrder = [7, 8, 6, 9, 0, 1, 2, 3, 4, 5];
const freshIds = [7, 8, 6, 9];

crawl(
  'XML Sitemap|sitemap.xml|sitemap index',
  'Hand search engines a list of important URLs so new pages are found fast',
  'Help crawlers discover deep pages without clicking through old links first',
  'An XML sitemap is a machine-readable manifest of canonical URLs paired with last-modified dates. It gives crawlers direct entry points to deep or newly updated pages.',
  'Are fresh deep pages reached before the crawl limit runs out? Publish a clean XML sitemap listing only indexable canonical URLs with accurate lastmod timestamps.',
  [R('Crawl limit', 2, 10, 5, 'pages'), P('Discovery', 'Links only|With sitemap', 1)],
  (g, limit, useMap) => {
    const order = useMap ? mapOrder : bfsOrder;
    const visited = new Set(order.slice(0, limit));
    const foundFresh = freshIds.filter((i) => visited.has(i)).length;

    card(g, 10, 10, 134, 138, useMap ? mint : '#364463', '#141c30', 9);
    g.r(10, 10, 134, 22, useMap ? fade(mint, 0.16) : '#1d2740', [9, 9, 0, 0]);
    g.txt('sitemap.xml', 19, 21, useMap ? mint : muted, 10.5, 'left', 84, 'monospace');
    g.txt(useMap ? 'active' : 'off', 135, 21, useMap ? mint : '#6e7b98', 9.5, 'right', 38);

    freshIds.forEach((idx, i) => {
      const node = siteNodes[idx];
      const y = 37 + i * 20;
      const hit = useMap && visited.has(idx);
      g.r(
        17,
        y,
        120,
        17,
        hit ? fade(mint, 0.2) : '#1a2339',
        4,
        hit ? mint : useMap ? fade(gold, 0.5) : '#2a3652',
        0.9,
      );
      g.txt(node.id, 23, y + 8.5, hit ? white : muted, 10, 'left', 62, 'monospace');
      g.txt(node.fresh, 131, y + 8.5, hit ? mint : useMap ? gold : '#606d8a', 9, 'right', 42);
    });

    segToggle(g, 16, 124, 122, 18, ['Links', 'Sitemap'], useMap, mint, 9.5);

    card(g, 152, 10, 258, 138, '#364463', '#141c30', 9);
    g.txt('Site tree', 162, 20, muted, 10, 'left', 68);
    g.d(326, 20, 3.5, mint);
    g.txt('Crawled', 333, 20, muted, 9, 'left', 40);
    g.d(376, 20, 3.5, gold);
    g.txt('Fresh', 383, 20, muted, 9, 'left', 28);

    siteNodes.forEach((node) => {
      if (node.parent >= 0) {
        const p = siteNodes[node.parent];
        g.p(
          [
            [p.x, p.y + 9],
            [node.x, node.y - 9],
          ],
          '#3a4869',
          1.2,
        );
      }
    });

    if (useMap) {
      freshIds.forEach((idx, i) => {
        if (!visited.has(idx)) return;
        const n = siteNodes[idx];
        g.ctx.save();
        g.ctx.beginPath();
        g.ctx.setLineDash([3, 3]);
        g.ctx.strokeStyle = fade(mint, 0.55);
        g.ctx.lineWidth = 1.2;
        g.ctx.moveTo(144, 45 + i * 20);
        g.ctx.quadraticCurveTo(154, n.y, n.x - 24, n.y);
        g.ctx.stroke();
        g.ctx.restore();
      });
    }

    siteNodes.forEach((node, i) => {
      const hit = visited.has(i);
      const isFresh = Boolean(node.fresh);
      const w = 48;
      const h = 19;
      g.r(
        node.x - w / 2,
        node.y - h / 2,
        w,
        h,
        hit ? mint : '#1e273e',
        5,
        hit ? (isFresh ? white : mint) : isFresh ? gold : '#425175',
        isFresh && !hit ? 1.4 : 1,
      );
      g.txt(node.id, node.x, node.y + 0.5, hit ? ink : isFresh ? gold : muted, 9.5, 'center', w - 6, 'monospace');
      if (isFresh) g.d(node.x + w / 2 - 2, node.y - h / 2 + 2, 3, hit ? white : gold);
    });

    return (
      'Crawled ' +
      limit +
      '/10 · ' +
      foundFresh +
      '/4 fresh pages (' +
      (useMap ? 'with sitemap' : 'links only') +
      ')'
    );
  },
  {
    tip: 'Drag across the site tree to change crawl limit, or toggle Links / Sitemap.',
    point: (x, y) => {
      if (x <= 146) return [null, x >= 77 ? 1 : 0];
      return [clamp(Math.round(mix(2, 10, (x - 166) / 230)), 2, 10), null];
    },
    actions: [
      [(a, b) => (b ? 'Try links only' : 'Enable sitemap'), (a, b) => [a, 1 - b]],
      ['Tight limit (4)', [4, null]],
    ],
    links: 'crawl-depth orphan-pages',
  },
);

const canonVariants = ['/shoes', '/shoes?sort=asc', '/shoes?utm=ad', '/shoes/', 'http://.../shoes'];

crawl(
  'Canonical URL|rel canonical|canonical tag',
  'Merge duplicate URLs so search engines rank one preferred address',
  'Stop query parameters and trailing slashes from splitting ranking signals',
  'A canonical URL tag tells search engines which version of duplicate or near-duplicate pages is the master copy. It consolidates link signals instead of diluting them across variants.',
  'Are all URL variants pointing back to one preferred address? Add a self-referencing rel="canonical" link on the master page and point every duplicate variant to it.',
  [R('URL variants', 2, 5, 4), P('Canonical tag', 'Missing|Self + consolidated', 1)],
  (g, n, hasTag) => {
    const share = Math.round(100 / n);
    g.txt(
      hasTag ? 'Consolidated via rel="canonical"' : 'Split signals (no canonical tag)',
      14,
      19,
      hasTag ? mint : gold,
      11.5,
      'left',
      226,
    );
    segToggle(g, 248, 10, 158, 18, ['Missing', 'Consolidated'], hasTag, hasTag ? mint : gold, 9.5);

    const rowH = 19;
    const gap = 4;
    const startY = 34 + ((5 - n) * (rowH + gap)) / 2;

    seq(n, (i) => {
      const y = startY + i * (rowH + gap);
      const isMain = i === 0;
      const border = hasTag ? (isMain ? mint : '#465475') : gold;
      const fill = hasTag && isMain ? fade(mint, 0.16) : '#172036';
      g.r(14, y, 162, rowH, fill, 5, border, isMain && hasTag ? 1.4 : 1);
      g.txt(canonVariants[i], 22, y + rowH / 2, hasTag && !isMain ? muted : white, 10, 'left', 118, 'monospace');
      if (hasTag) {
        g.txt(isMain ? 'self' : 'canon', 170, y + rowH / 2, isMain ? mint : blue, 9, 'right', 32);
        arrow(g, 178, y + rowH / 2, 246, 86, isMain ? mint : fade(mint, 0.7), isMain ? 1.8 : 1.2, isMain ? [] : [3, 2]);
      } else {
        bar(g, 186, y + 5, 114, 9, 1 / n, i % 2 ? pink : gold);
        g.txt('~' + share + '%', 308, y + rowH / 2, gold, 10, 'left', 34);
      }
    });

    if (hasTag) {
      card(g, 248, 42, 158, 88, mint, fade(mint, 0.1), 10);
      g.txt('Canonical index entry', 327, 56, mint, 10, 'center', 142);
      g.txt('/shoes', 327, 74, white, 15, 'center', 142, 'monospace');
      bar(g, 266, 89, 122, 11, 1, mint);
      g.txt('100% signals · ' + (n - 1) + ' merged', 327, 113, white, 10.5, 'center', 144);
    } else {
      card(g, 342, 42, 64, 88, pink, fade(pink, 0.08), 8);
      g.txt(String(n), 374, 73, pink, 24, 'center', 50);
      g.txt('URLs', 374, 95, white, 10.5, 'center', 52);
      g.txt('indexed', 374, 109, muted, 9.5, 'center', 52);
    }

    return hasTag
      ? n + ' variants → 1 canonical · 100% signals merged'
      : n + ' duplicates indexed · ~' + share + '% signal each';
  },
  {
    tip: 'Drag vertically on the left to change variant count, or toggle canonical.',
    point: (x, y) => {
      if (y <= 30 && x >= 244) return [null, x >= 327 ? 1 : 0];
      return [clamp(Math.round(mix(2, 5, (y - 38) / 100)), 2, 5), null];
    },
    actions: [
      [(a, b) => (b ? 'Remove canonical' : 'Add canonical'), (a, b) => [a, 1 - b]],
      ['5 variants', [5, null]],
    ],
    links: 'http-redirects noindex-directive',
  },
);

crawl(
  'Noindex Directive|meta robots noindex|X-Robots-Tag',
  'Keep a page out of search results while still letting people visit it',
  'Why blocking a page in robots.txt stops Google from seeing noindex',
  'A noindex directive removes a URL from search results, but a crawler must fetch the page to read it. Blocking the same URL in robots.txt hides the tag and can leave the bare URL indexed.',
  'Can the crawler actually reach the noindex tag? Keep the URL crawlable in robots.txt and send a meta robots noindex tag or X-Robots-Tag header on the response.',
  [P('robots.txt', 'Allow crawl|Disallow crawl'), P('Page tag', 'Indexable|noindex', 1)],
  (g, blocked, noindex) => {
    const outcomes = [
      { badge: 'INDEXED', tone: blue, note: 'Bot reads page · indexed with full title and snippet' },
      { badge: 'DROPPED', tone: mint, note: 'Bot reads noindex · cleanly removed from search index' },
      { badge: 'URL ONLY', tone: gold, note: 'Blocked at gate · URL may show without a snippet' },
      { badge: 'STUCK!', tone: pink, note: 'Trap: Disallow hides noindex · URL can stay indexed' },
    ];
    const out = outcomes[blocked * 2 + noindex];

    g.txt('Click robots.txt gate or page tag to test', 14, 19, muted, 11, 'left', 260);
    pill(g, 314, 11, 92, 16, blocked && noindex ? 'CLASSIC TRAP' : out.badge, out.tone, ink, 9.5);

    card(g, 14, 44, 62, 62, blue, '#172036', 8);
    g.r(31, 56, 28, 19, '#273554', 5, blue, 1.2);
    g.d(40, 65.5, 2.6, mint);
    g.d(50, 65.5, 2.6, mint);
    g.p(
      [
        [45, 56],
        [45, 51],
      ],
      blue,
      1.3,
    );
    g.d(45, 50, 2, blue);
    g.txt('Crawler', 45, 89, white, 10.5, 'center', 54);

    arrow(g, 78, 75, 112, 75, blocked ? pink : mint, 1.8);

    const gateColor = blocked ? pink : mint;
    card(g, 114, 34, 82, 82, gateColor, fade(gateColor, 0.1), 8);
    g.txt('robots.txt', 155, 47, white, 10.5, 'center', 72, 'monospace');
    if (blocked) {
      for (let i = 0; i < 4; i++) g.r(131 + i * 14, 58, 5, 29, pink, 2);
      g.r(124, 69, 62, 6, pink, 2);
    } else {
      g.r(130, 58, 5, 29, mint, 2);
      g.r(175, 58, 5, 29, mint, 2);
      g.txt('open', 155, 73, mint, 9.5, 'center', 36);
    }
    pill(g, 123, 94, 64, 16, blocked ? 'DISALLOW' : 'ALLOW', gateColor, ink, 9);

    if (blocked) {
      g.p(
        [
          [198, 75],
          [217, 75],
        ],
        pink,
        1.6,
        [3, 3],
      );
      g.txt('×', 222, 75, pink, 16);
      g.txt('unseen', 216, 60, gold, 9.5, 'center', 38);
    } else {
      arrow(g, 198, 75, 234, 75, mint, 1.8);
    }

    const pageColor = noindex ? (blocked ? gold : mint) : blue;
    card(g, 236, 34, 88, 82, pageColor, fade(pageColor, blocked ? 0.06 : 0.1), 8);
    g.txt('HTML <head>', 280, 47, muted, 10, 'center', 78, 'monospace');
    g.r(245, 59, 70, 26, '#101728', 5, fade(pageColor, 0.7), 1);
    g.txt(noindex ? 'noindex' : 'index', 280, 72, pageColor, 11.5, 'center', 62, 'monospace');
    g.txt(blocked ? '(not read)' : '(read ok)', 280, 99, blocked ? gold : muted, 9.5, 'center', 76);

    arrow(g, 326, 75, 344, 75, out.tone, 1.6, blocked ? [3, 3] : []);

    card(g, 346, 40, 60, 70, out.tone, fade(out.tone, 0.12), 8);
    g.txt('Index', 376, 54, muted, 10, 'center', 50);
    g.txt(blocked && noindex ? '?' : noindex ? '—' : '✓', 376, 77, out.tone, 19);
    g.txt(out.badge, 376, 98, out.tone, 9, 'center', 52);

    card(g, 14, 123, 392, 24, out.tone, fade(out.tone, 0.12), 6);
    g.txt(out.note, 210, 135, white, 10.5, 'center', 376);

    if (!blocked && !noindex) return 'Allowed + indexable · appears normally in search';
    if (!blocked && noindex) return 'Allowed + noindex · crawler sees tag & drops URL';
    if (blocked && !noindex) return 'Disallowed + indexable · uncrawled · no snippet';
    return 'Trap: Disallow hides noindex · URL can stay indexed';
  },
  {
    tip: 'Click the robots.txt gate or HTML page card to flip each setting.',
    point: (x, y, a, b) => {
      if (x >= 110 && x <= 200 && y >= 30 && y <= 118) return [1 - a, b];
      if (x >= 232 && x <= 328 && y >= 30 && y <= 118) return [a, 1 - b];
      return null;
    },
    actions: [
      [(a) => 'robots.txt → ' + (a ? 'Allow' : 'Disallow'), (a, b) => [1 - a, b]],
      [(a, b) => 'Page tag → ' + (b ? 'Indexable' : 'noindex'), (a, b) => [a, 1 - b]],
      ['Show trap', [1, 1]],
    ],
    links: 'robots-txt canonical-url',
  },
);

const redirectCodes = [
  { code: '301', label: '301 Perm', perm: true, method: 'POST may become GET', tone: mint },
  { code: '302', label: '302 Temp', perm: false, method: 'POST may become GET', tone: gold },
  { code: '308', label: '308 Perm', perm: true, method: 'Keeps HTTP method', tone: blue },
  { code: '307', label: '307 Temp', perm: false, method: 'Keeps HTTP method', tone: lilac },
];

crawl(
  'HTTP Redirects|301 redirect|302 redirect|redirect chain',
  'Forward visitors and search signals when a URL moves to a new address',
  'Choose between 301 and 302 redirects and shorten multi-hop chains',
  'HTTP redirect status codes tell browsers and crawlers whether a move is permanent or temporary. Permanent codes pass canonical signals forward, while multi-hop chains add latency and risk dropping equity.',
  'Does every moved URL land on its final destination in one hop? Use 301 or 308 for permanent moves, 302 or 307 for temporary ones, and flatten chains of three or more hops.',
  [P('Status code', '301 permanent|302 temporary|308 permanent|307 temporary'), R('Chain hops', 1, 5, 2)],
  (g, ci, hops) => {
    const info = redirectCodes[ci];
    redirectCodes.forEach((item, i) => {
      const x = 14 + i * 99;
      const on = i === ci;
      g.r(x, 10, 93, 22, on ? item.tone : '#172036', 6, on ? item.tone : '#364463', 1.1);
      g.txt(item.label, x + 46.5, 21.5, on ? ink : muted, 10.5, 'center', 82);
    });

    g.txt(info.code + ' · ' + (info.perm ? 'Permanent move' : 'Temporary move') + ' · ' + info.method, 210, 42, muted, 10, 'center', 386);

    const nodes = hops + 1;
    const nw = Math.max(46, Math.min(82, Math.floor(290 / nodes) - 10));
    const span = 388 - nw;
    const step = span / hops;
    const cy = 76;

    seq(hops, (i) => {
      const x1 = 16 + i * step + nw;
      const x2 = 16 + (i + 1) * step;
      const mx = (x1 + x2) / 2;
      arrow(g, x1 + 2, cy, x2 - 2, cy, hops >= 3 ? pink : info.tone, 1.6);
      g.txt(info.code, mx, cy - 12, hops >= 3 ? pink : info.tone, 9.5, 'center', Math.max(20, x2 - x1 + 4), 'monospace');
    });

    seq(nodes, (i) => {
      const x = 16 + i * step;
      const first = i === 0;
      const last = i === hops;
      const tone = last ? (info.perm ? mint : gold) : first ? muted : hops >= 3 ? pink : gold;
      g.r(x, cy - 17, nw, 34, last ? fade(tone, 0.16) : '#172036', 6, tone, last ? 1.5 : 1);
      const name = first ? 'Old' : last ? 'Target' : 'Hop ' + i;
      g.txt(name, x + nw / 2, cy - 4, last || first ? white : tone, 10.5, 'center', nw - 6);
      g.txt(last ? '200 OK' : info.code, x + nw / 2, cy + 9, muted, 8.5, 'center', nw - 6, 'monospace');
    });

    const latency = hops * 110;
    const healthTone = hops >= 3 ? pink : hops === 2 ? gold : mint;
    const stats = [
      { k: 'Added latency', v: '+' + latency + ' ms', c: healthTone, w: 120, x: 14 },
      { k: 'Canonical signal', v: info.perm ? 'Moves to target' : 'Stays on source', c: info.perm ? mint : gold, w: 138, x: 142 },
      { k: 'Chain status', v: hops >= 3 ? 'Flatten chain!' : hops === 2 ? 'Extra hop' : 'Direct · ideal', c: healthTone, w: 118, x: 288 },
    ];
    stats.forEach((s) => {
      card(g, s.x, 108, s.w, 39, fade(s.c, 0.65), fade(s.c, 0.08), 7);
      g.txt(s.k, s.x + s.w / 2, 120, muted, 9.5, 'center', s.w - 8);
      g.txt(s.v, s.x + s.w / 2, 136, s.c, 10.5, 'center', s.w - 8);
    });

    return (
      info.code +
      ' · ' +
      hops +
      ' hop' +
      (hops > 1 ? 's' : '') +
      ' (+' +
      latency +
      ' ms) · ' +
      (hops >= 3 ? 'flatten chain' : info.perm ? 'transfers canonical' : 'keeps old URL')
    );
  },
  {
    tip: 'Click a status code at top, or drag sideways across the chain to set hops.',
    point: (x, y) => {
      if (y <= 36) return [clamp(Math.floor((x - 14) / 99), 0, 3), null];
      return [null, clamp(Math.round(mix(1, 5, (x - 42) / 336)), 1, 5)];
    },
    actions: [
      ['Next status', (a, b) => [(a + 1) % 4, b]],
      ['Flatten to 1 hop', [null, 1]],
    ],
    links: 'canonical-url soft-404',
  },
);

crawl(
  'Crawl Budget|crawl rate limit|crawl demand',
  'Stop search bots from wasting their daily visits on junk URLs',
  'Why duplicate filter URLs starve important product pages of crawling',
  'Crawl budget is the number of URLs a search engine will fetch from a site in a given period. Duplicate parameter traps eat those slots first, delaying discovery and updates of valuable pages.',
  'Are crawlers spending most visits on canonical, high-value pages? Block or consolidate duplicate parameter traps so the crawl budget stays reserved for key pages.',
  [R('Budget', 4, 16, 10, 'URLs'), R('Duplicate traps', 0, 12, 8, 'URLs')],
  (g, budget, traps) => {
    const wasted = Math.min(budget, traps);
    const useful = Math.max(0, budget - traps);
    const eff = Math.round((useful / budget) * 100);
    const effTone = eff >= 70 ? mint : eff >= 40 ? gold : pink;

    card(g, 12, 10, 274, 138, '#364463', '#141c30', 9);
    g.txt('Crawl slots (' + budget + ' budget)', 22, 22, white, 10.5, 'left', 148);
    g.txt(wasted + ' dup · ' + useful + ' useful', 276, 22, muted, 9.5, 'right', 110);

    seq(16, (i) => {
      const col = i % 8;
      const row = Math.floor(i / 8);
      const x = 22 + col * 32;
      const y = 32 + row * 22;
      const isTrap = i < wasted;
      const isUseful = i >= wasted && i < budget;
      g.r(
        x,
        y,
        28,
        18,
        isTrap ? pink : isUseful ? mint : '#192237',
        4,
        isTrap || isUseful ? null : '#2e3c5a',
        0.9,
      );
      if (isTrap || isUseful) {
        g.txt(isTrap ? 'dup' : 'P' + (i - wasted + 1), x + 14, y + 9.5, ink, 9, 'center', 24);
      } else {
        g.txt('·', x + 14, y + 9.5, '#465475', 12);
      }
    });

    g.txt('Important pages (16)', 22, 88, muted, 10, 'left', 136);
    g.txt(16 - useful + ' un-crawled', 276, 88, useful < 8 ? gold : muted, 9.5, 'right', 96);

    seq(16, (i) => {
      const col = i % 8;
      const row = Math.floor(i / 8);
      const x = 22 + col * 32;
      const y = 98 + row * 22;
      const hit = i < useful;
      g.r(x, y, 28, 18, hit ? fade(mint, 0.24) : '#182034', 4, hit ? mint : '#313f5e', 1);
      g.txt('P' + (i + 1), x + 14, y + 9.5, hit ? white : '#637191', 9, 'center', 24);
    });

    card(g, 294, 10, 114, 138, '#364463', '#141c30', 9);
    const rows = [
      ['Wasted', wasted, 12, pink],
      ['Useful', useful, 16, mint],
      ['Traps in site', traps, 12, gold],
    ];
    rows.forEach(([label, val, max, col], i) => {
      const y = 24 + i * 29;
      g.txt(label, 304, y, muted, 9.5, 'left', 68);
      g.txt(String(val), 398, y, col, 10.5, 'right', 24);
      bar(g, 304, y + 9, 94, 7, val / max, col);
    });

    card(g, 303, 110, 96, 30, effTone, fade(effTone, 0.14), 7);
    g.txt(eff + '%', 351, 121, effTone, 14, 'center', 84);
    g.txt('efficiency', 351, 133, white, 8.5, 'center', 84);

    return useful + ' useful · ' + wasted + ' wasted on traps · ' + eff + '% efficiency';
  },
  {
    tip: 'Drag sideways for crawl budget and vertically for duplicate trap count.',
    point: (x, y) => [
      clamp(Math.round(mix(4, 16, (x - 22) / 256)), 4, 16),
      clamp(Math.round(mix(0, 12, (140 - y) / 118)), 0, 12),
    ],
    actions: [
      ['Block all traps', [null, 0]],
      ['Heavy traps (10)', [null, 10]],
    ],
    links: 'faceted-navigation robots-txt crawl-depth',
  },
);

crawl(
  'Crawl Depth|click depth|site depth',
  'Keep key pages within a few clicks of the homepage',
  'Why pages buried five clicks deep get crawled less often',
  'Crawl depth counts the fewest internal clicks needed to reach a page from the homepage. Deeper pages receive weaker crawl priority and less link equity unless surfaced through hubs or shortcuts.',
  'Are important pages reachable in three clicks or fewer? Flatten deep folder chains and link priority pages from high-traffic hub pages or navigation.',
  [R('Clicks from home', 1, 6, 3), P('Shortcut link', 'None|From hub page')],
  (g, clicks, shortcut) => {
    const activeShortcut = shortcut === 1 && clicks > 2;
    const eff = activeShortcut ? 2 : clicks;
    const priority = Math.round(100 * 0.65 ** (eff - 1));
    const origPriority = Math.round(100 * 0.65 ** (clicks - 1));
    const tone = eff <= 2 ? mint : eff === 3 ? gold : pink;

    g.txt('Click path from homepage', 14, 19, muted, 11, 'left', 220);
    segToggle(g, 250, 10, 156, 18, ['No shortcut', 'Hub shortcut'], shortcut, mint, 9.5);

    const cy = 74;
    const nx = (i) => 34 + i * 58.5;

    seq(6, (i) => {
      const x1 = nx(i) + 16;
      const x2 = nx(i + 1) - 16;
      const bypassed = activeShortcut && i >= 1 && i < clicks;
      const onPath = i < clicks && !bypassed;
      arrow(g, x1, cy, x2, cy, onPath ? tone : '#3c4a6b', onPath ? 1.8 : 1.1, bypassed ? [3, 3] : []);
    });

    if (activeShortcut) {
      const sx = nx(1);
      const tx = nx(clicks);
      const mx = (sx + tx) / 2;
      g.ctx.save();
      g.ctx.beginPath();
      g.ctx.strokeStyle = mint;
      g.ctx.lineWidth = 2;
      g.ctx.moveTo(sx + 6, cy - 15);
      g.ctx.quadraticCurveTo(mx, 28, tx - 6, cy - 15);
      g.ctx.stroke();
      g.ctx.restore();
      g.p(
        [
          [tx - 5, cy - 14],
          [tx - 12, cy - 17],
          [tx - 8, cy - 22],
        ],
        mint,
        0,
      );
      pill(g, mx - 50, 32, 100, 15, 'shortcut · 2 clicks', mint, ink, 9);
    } else if (shortcut === 1) {
      pill(g, 146, 33, 128, 15, 'already ≤ 2 clicks', fade(mint, 0.2), mint, 9, fade(mint, 0.6));
    }

    seq(7, (i) => {
      const x = nx(i);
      const isHome = i === 0;
      const isHub = i === 1;
      const isTarget = i === clicks;
      const isReached = i <= clicks;
      if (isTarget) g.d(x, cy, 20, fade(tone, 0.22));
      g.d(x, cy, 15, isTarget ? tone : isHome ? blue : '#1c253c');
      g.ctx.beginPath();
      g.ctx.arc(x, cy, 15, 0, Math.PI * 2);
      g.ctx.lineWidth = isTarget || (isHub && shortcut) ? 1.8 : 1.1;
      g.ctx.strokeStyle = isTarget ? white : isHub && shortcut ? mint : isReached ? tone : '#3e4d70';
      g.ctx.stroke();
      g.txt(isHome ? 'H' : String(i), x, cy + 0.5, isTarget || isHome ? ink : white, 12);
      if (isHome) g.txt('Home', x, cy + 24, muted, 9.5);
      else if (isHub) g.txt(shortcut ? 'Hub ★' : 'Hub', x, cy + 24, shortcut ? mint : muted, 9.5);
      if (isTarget) g.txt('Target', x, cy + (isHub ? 34 : 24), tone, 9.5);
    });

    card(g, 14, 114, 392, 34, '#364463', '#141c30', 8);
    g.txt('Crawl priority', 24, 131, muted, 10.5, 'left', 86);
    bar(g, 116, 124, 198, 13, priority / 100, tone);
    if (activeShortcut) {
      const gx = 116 + 198 * (origPriority / 100);
      g.p(
        [
          [gx, 121],
          [gx, 140],
        ],
        pink,
        1.5,
      );
      g.txt(origPriority + '%', gx, 119, pink, 8, 'center', 28);
    }
    g.txt(priority + '%', 324, 131, tone, 13, 'left', 40);
    g.txt('d = ' + eff, 396, 131, white, 10.5, 'right', 36, 'monospace');

    return activeShortcut
      ? 'Shortcut: ' + clicks + ' → 2 clicks · priority ' + priority + '%'
      : eff +
          ' click' +
          (eff > 1 ? 's' : '') +
          ' from home · priority ' +
          priority +
          '%' +
          (eff >= 4 ? ' · too deep' : '');
  },
  {
    tip: 'Click a node 1–6 to place the target page, or toggle the hub shortcut.',
    point: (x, y) => {
      if (y <= 30 && x >= 246) return [null, x >= 328 ? 1 : 0];
      return [clamp(Math.round((x - 34) / 58.5), 1, 6), null];
    },
    actions: [
      [(a, b) => (b ? 'Remove shortcut' : 'Add hub shortcut'), (a, b) => [a, 1 - b]],
      ['Deep page (6)', [6, null]],
    ],
    links: 'internal-linking orphan-pages xml-sitemap',
  },
);

const graphNodes = [
  { name: 'Home', x: 70, y: 48 },
  { name: 'Hub', x: 184, y: 54 },
  { name: 'Blog', x: 52, y: 112 },
  { name: 'Docs', x: 124, y: 120 },
  { name: 'Shop', x: 194, y: 112 },
];
const graphEdges = [
  [0, 1],
  [0, 2],
  [0, 3],
  [1, 3],
  [1, 4],
  [2, 3],
];

crawl(
  'Orphan Pages|unlinked page|orphaned URL',
  'Find published pages that have zero internal links pointing to them',
  'Why a page listed only in a sitemap still struggles to rank',
  'An orphan page has no incoming internal links from the rest of the site. Even when listed in a sitemap, it stays isolated with zero internal link equity until a hub page links to it.',
  'Does every live page have at least one incoming internal link? Audit sitemaps and analytics against crawl graphs, then connect useful orphan pages from relevant hubs.',
  [P('Internal link', 'None (orphan)|Linked from hub'), P('In sitemap', 'No|Yes')],
  (g, linked, inMap) => {
    const tone = linked ? mint : inMap ? gold : pink;
    const status = linked ? (inMap ? 'LINKED + MAP' : 'CONNECTED') : inMap ? 'ISOLATED' : 'INVISIBLE';

    card(g, 12, 10, 224, 138, '#364463', '#141c30', 9);
    g.txt('Connected site graph', 22, 22, muted, 10, 'left', 140);

    graphEdges.forEach(([u, v]) => {
      g.p(
        [
          [graphNodes[u].x, graphNodes[u].y],
          [graphNodes[v].x, graphNodes[v].y],
        ],
        '#3d4d72',
        1.5,
      );
    });

    graphNodes.forEach((n, i) => {
      const isHub = i === 1;
      const isHome = i === 0;
      g.d(n.x, n.y, 17, isHome ? blue : isHub && linked ? mint : '#202a43');
      g.ctx.beginPath();
      g.ctx.arc(n.x, n.y, 17, 0, Math.PI * 2);
      g.ctx.lineWidth = isHub ? 1.6 : 1;
      g.ctx.strokeStyle = isHub ? (linked ? white : mint) : isHome ? white : '#4d5e88';
      g.ctx.stroke();
      g.txt(n.name, n.x, n.y + 0.5, isHome || (isHub && linked) ? ink : white, 9.5, 'center', 30);
    });

    if (linked) {
      arrow(g, 202, 54, 286, 62, mint, 2.2);
      g.txt('link + equity', 244, 46, mint, 9, 'center', 68);
    } else {
      g.p(
        [
          [202, 54],
          [282, 62],
        ],
        pink,
        1.4,
        [4, 4],
      );
      g.txt('×', 244, 58, pink, 15);
      g.txt('no path', 244, 45, pink, 9, 'center', 54);
    }

    pill(g, 288, 10, 118, 16, status, tone, ink, 9);

    card(g, 288, 32, 118, 68, linked ? tone : null, fade(tone, 0.12), 9);
    if (!linked) {
      g.ctx.save();
      g.ctx.beginPath();
      g.ctx.roundRect(288, 32, 118, 68, 9);
      g.ctx.setLineDash([4, 3]);
      g.ctx.strokeStyle = tone;
      g.ctx.lineWidth = 1.4;
      g.ctx.stroke();
      g.ctx.restore();
    }
    g.txt('/promo-page', 347, 52, white, 11, 'center', 106, 'monospace');
    g.txt(linked ? '1 internal link' : '0 internal links', 347, 69, tone, 10, 'center', 106);
    g.txt(linked ? 'equity flowing in' : '0 internal equity', 347, 83, muted, 9.5, 'center', 106);

    if (inMap) {
      arrow(g, 347, 125, 347, 103, blue, 1.6, [3, 2]);
      g.txt('discovery', 379, 114, blue, 8.5, 'center', 48);
    } else {
      g.txt('omitted', 347, 114, '#606d8a', 8.5, 'center', 50);
    }

    g.r(288, 127, 118, 21, inMap ? fade(blue, 0.2) : '#172036', 6, inMap ? blue : '#364463', 1.1);
    g.txt(inMap ? '✓ sitemap.xml' : 'Not in sitemap', 347, 137.5, inMap ? white : muted, 10, 'center', 106);

    if (!linked && !inMap) return 'Orphan + no sitemap · crawler cannot discover page';
    if (!linked && inMap) return 'Sitemap only · discovered, but 0 internal equity';
    if (linked && !inMap) return 'Linked from hub · crawled & receives link equity';
    return 'Linked + in sitemap · fast discovery & equity flow';
  },
  {
    tip: 'Click the gap/page to toggle the internal link, or click the sitemap pill.',
    point: (x, y, a, b) => {
      if (x >= 280 && y >= 118) return [a, 1 - b];
      if (x >= 164) return [1 - a, b];
      return null;
    },
    actions: [
      [(a) => (a ? 'Remove link' : 'Link from hub'), (a, b) => [1 - a, b]],
      [(a, b) => (b ? 'Drop sitemap' : 'Add to sitemap'), (a, b) => [a, 1 - b]],
    ],
    links: 'internal-linking crawl-depth xml-sitemap',
  },
);

const softStatuses = [
  { code: '200', full: '200 OK', tone: mint },
  { code: '404', full: '404 Not Found', tone: gold },
  { code: '410', full: '410 Gone', tone: blue },
];

crawl(
  'Soft 404|fake 200|empty page status',
  'Return a real 404 or 410 code instead of showing a not-found message with 200 OK',
  'Why an empty page returning HTTP 200 wastes crawl budget',
  'A soft 404 happens when a missing or empty page returns a 200 OK status code. Search engines keep re-crawling it like a live document instead of dropping it cleanly.',
  'Does the HTTP status match whether the page has real content? Return 404 or 410 for missing pages and reserve 200 OK strictly for pages with substantive content.',
  [P('HTTP status', '200 OK|404 Not Found|410 Gone'), P('Page content', 'Real product|Missing / empty', 1)],
  (g, si, empty) => {
    const st = softStatuses[si];
    const verdicts = [
      [
        { tag: 'HEALTHY', tone: mint, l1: 'Live product indexed', l2: 'with matching 200 OK' },
        { tag: 'SOFT 404!', tone: pink, l1: '200 on empty page', l2: 'wastes crawl budget' },
      ],
      [
        { tag: 'DROP ERROR', tone: pink, l1: '404 on live product', l2: 'accidental de-index!' },
        { tag: 'CLEAN 404', tone: mint, l1: 'Missing page dropped', l2: 'after re-check' },
      ],
      [
        { tag: 'DROP ERROR', tone: pink, l1: '410 on live product', l2: 'rapid de-index risk!' },
        { tag: 'FAST 410', tone: blue, l1: 'Permanent removal', l2: 'drops faster than 404' },
      ],
    ];
    const v = verdicts[si][empty];

    card(g, 12, 10, 246, 138, '#3b4a6b', '#141c30', 9);
    g.r(12, 10, 246, 26, '#1d2740', [9, 9, 0, 0]);
    [pink, gold, mint].forEach((c, i) => g.d(24 + i * 10, 23, 3, fade(c, 0.75)));
    g.r(54, 15, 118, 16, '#101728', 4);
    g.txt('/item/trail-shoe', 113, 23.5, muted, 9.5, 'center', 110, 'monospace');
    pill(g, 178, 15, 72, 16, st.code + (si === 0 ? ' OK' : si === 1 ? ' NF' : ' GONE'), v.tone, ink, 9);

    if (!empty) {
      g.r(24, 48, 76, 70, fade(blue, 0.16), 7, fade(blue, 0.55), 1);
      g.r(36, 78, 52, 16, blue, 6);
      g.r(38, 68, 28, 12, '#b6e2ff', 4);
      g.txt('SHOE', 62, 106, blue, 8.5, 'center', 64);

      g.txt('Trail Runner X', 112, 56, white, 12.5, 'left', 132);
      g.txt('$129 · In stock', 112, 72, mint, 10, 'left', 132);
      g.r(112, 83, 124, 5, '#2f3d5d', 2.5);
      g.r(112, 92, 98, 5, '#2f3d5d', 2.5);
      pill(g, 112, 104, 86, 18, 'Add to cart', mint, ink, 9.5);
    } else {
      g.d(135, 68, 15, '#1e273e');
      g.txt('∅', 135, 69, muted, 16);
      g.txt('Product not found', 135, 96, white, 12.5, 'center', 210);
      g.txt('This item is no longer available.', 135, 112, muted, 9.5, 'center', 210);
    }
    g.txt('Response: HTTP/2 ' + st.full, 135, 137, muted, 9, 'center', 220, 'monospace');

    card(g, 266, 10, 142, 138, '#364463', '#141c30', 9);
    g.txt('HTTP status', 337, 20, muted, 9, 'center', 120);
    segToggle(g, 274, 27, 126, 20, ['200', '404', '410'], si, v.tone, 10);

    g.txt('Page body', 337, 56, muted, 9, 'center', 120);
    segToggle(g, 274, 63, 126, 20, ['Real', 'Empty'], empty, empty ? gold : mint, 10);

    card(g, 274, 91, 126, 49, v.tone, fade(v.tone, 0.14), 7);
    pill(g, 286, 97, 102, 16, v.tag, v.tone, ink, 9.5);
    g.txt(v.l1, 337, 121, white, 9.5, 'center', 116);
    g.txt(v.l2, 337, 132, muted, 9, 'center', 116);

    if (si === 0 && !empty) return '200 OK + real product · healthy, stays indexed';
    if (si === 0 && empty) return 'Soft 404 · 200 OK on empty page wastes crawls';
    if (si === 1 && !empty) return '404 on live product · risks dropping a real page';
    if (si === 1 && empty) return '404 on missing page · cleanly removed from index';
    if (si === 2 && !empty) return '410 on live product · rapidly drops a real page';
    return '410 on missing page · removed faster than 404';
  },
  {
    tip: 'Pick an HTTP status or toggle Real / Empty body on the right.',
    point: (x, y, a, b) => {
      if (x >= 270 && y >= 22 && y <= 50) return [clamp(Math.floor((x - 274) / 42), 0, 2), null];
      if (x >= 270 && y >= 56 && y <= 86) return [null, x >= 337 ? 1 : 0];
      if (x < 260 && y > 36) return [null, 1 - b];
      return null;
    },
    actions: [
      ['Next status', (a, b) => [(a + 1) % 3, b]],
      [(a, b) => (b ? 'Show real page' : 'Make empty'), (a, b) => [a, 1 - b]],
      ['Trigger soft 404', [0, 1]],
    ],
    links: 'http-redirects index-bloat',
  },
);

const facetGroups = ['Color', 'Size', 'Brand', 'Sort'];

crawl(
  'Faceted Navigation|filter URLs|layered navigation',
  'Stop product filters from generating thousands of duplicate URLs',
  'Why combining color, size, brand, and sort explodes the URL count',
  'Faceted navigation multiplies URL counts with every added filter group. Letting search engines index every combination creates severe crawl bloat unless filters canonicalize back to the category.',
  'Are non-essential filter combinations kept out of the index? Canonicalize or block combinational filter URLs and index only curated, high-demand category views.',
  [R('Filter groups', 1, 4, 3), P('Crawl handling', 'Index all combos|Canonical to category', 1)],
  (g, n, canonical) => {
    const total = 4 ** n;
    const indexed = canonical ? 1 : total;
    const explode = !canonical && n >= 3;
    const tone = canonical ? mint : explode ? pink : gold;

    card(g, 12, 10, 122, 138, '#364463', '#141c30', 9);
    g.txt('Facets (4 each)', 73, 21, muted, 10, 'center', 108);

    facetGroups.forEach((name, i) => {
      const y = 31 + i * 28;
      const on = i < n;
      g.r(19, y, 108, 24, on ? '#1d2740' : '#161d31', 5, on ? (explode ? pink : blue) : '#2a3652', 1);
      g.txt(name, 26, y + 12, on ? white : '#5f6c8a', 10, 'left', 44);
      seq(4, (k) => {
        g.r(74 + k * 12, y + 8, 9, 8, on ? (explode ? pink : blue) : '#28334e', 2);
      });
    });

    card(g, 142, 10, 266, 138, '#364463', '#141c30', 9);
    g.txt('4^' + n + ' = ' + total + ' filter URLs', 152, 21, white, 10.5, 'left', 132);
    segToggle(g, 286, 13, 114, 17, ['Index all', 'Canonical'], canonical, tone, 9);

    clip(g, 152, 36, 246, 62, () => {
      seq(256, (i) => {
        const col = i % 32;
        const row = Math.floor(i / 32);
        const x = 153 + col * 7.6;
        const y = 37 + row * 7.6;
        let fill = '#1a2236';
        if (i === 0) fill = mint;
        else if (i < total) fill = canonical ? '#334466' : explode ? pink : gold;
        g.r(x, y, 6.2, 6.2, fill, 1.4);
      });
    });

    g.txt('Indexed', 152, 113, muted, 10, 'left', 46);
    bar(g, 200, 108, 128, 10, indexed / 256, tone);
    g.txt(indexed + (indexed === 1 ? ' URL' : ' URLs'), 335, 113, tone, 10, 'left', 62);

    const note = canonical
      ? 'Saved ' + (total - 1) + ' redundant URLs → /shoes'
      : explode
        ? 'Crawl explosion! ' + total + ' thin combos indexed'
        : total - 1 + ' near-duplicate URLs indexed';
    pill(g, 152, 126, 246, 16, note, fade(tone, 0.16), tone, 9.5, fade(tone, 0.55));

    return canonical
      ? total + ' combos → 1 canonical URL (' + (total - 1) + ' merged)'
      : '4^' + n + ' = ' + total + ' indexed URLs' + (explode ? ' · crawl explosion!' : ' · near-dupes');
  },
  {
    tip: 'Click a filter group on the left to add facets, or toggle Index all / Canonical.',
    point: (x, y) => {
      if (x <= 136) return [clamp(Math.floor((y - 28) / 28) + 1, 1, 4), null];
      if (y <= 32 && x >= 282) return [null, x >= 343 ? 1 : 0];
      return [clamp(Math.round(mix(1, 4, (x - 154) / 240)), 1, 4), null];
    },
    actions: [
      [(a, b) => (b ? 'Index all combos' : 'Canonicalize to 1'), (a, b) => [a, 1 - b]],
      ['All 4 filters', [4, null]],
    ],
    links: 'crawl-budget canonical-url index-bloat',
  },
);
