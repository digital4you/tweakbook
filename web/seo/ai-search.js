import {
  collection,
  R,
  P,
  percent,
  clamp,
  fade,
  clip,
  white,
  muted,
  mint,
  gold,
  blue,
  pink,
  lilac,
  ink,
  cos,
  sin,
  sqrt,
} from '../explorations/kit.js';

const add = collection('seo', 'AI search & authority');

function card(g, x, y, w, h, stroke = fade(muted, 0.4), fill = '#182136', r = 8) {
  g.r(x, y, w, h, fill, r, stroke, 1.1);
}

function pill(g, x, y, w, h, text, bg, fg = ink, size = 10, stroke = null) {
  g.r(x, y, w, h, bg, h / 2, stroke, stroke ? 1 : 0);
  g.txt(text, x + w / 2, y + h / 2 + 0.5, fg, size, 'center', Math.max(8, w - 8));
}

add(
  'LLMs.txt|AI crawler index|markdown mirror',
  'Give AI assistants a compact index and clean Markdown pages',
  'Publish llms.txt to save context tokens compared to raw HTML',
  'An llms.txt file sits at a site root and lists key pages alongside clean Markdown mirrors, stripping navigation, scripts and styles so AI agents spend context tokens on real content.',
  'How much of the context window is wasted on HTML chrome? Publish a curated /llms.txt index pointing to clean Markdown so agents read more pages with less noise.',
  [R('Site pages', 20, 200, 80, '', 10), P('Format served', 'Raw HTML|llms.txt + Markdown', 1)],
  (g, pages, md) => {
    const htmlTok = pages * 1600;
    const mdTok = pages * 160;
    const activeTok = md ? mdTok : htmlTok;
    const fits = activeTok <= 128000;
    const maxTok = 320000;
    const x0 = 24;
    const w = 368;
    const px = (t) => x0 + (t / maxTok) * w;
    card(g, 12, 10, 396, 138, fade(muted, 0.4), '#121a2b', 9);
    g.txt('Context window · ' + pages + ' pages', 24, 24, white, 11, 'left', 220);
    pill(
      g,
      284,
      15,
      112,
      18,
      fits ? 'Fits 128k ✓' : 'Over 128k limit',
      fits ? mint : pink,
      ink,
      9,
    );
    const limX = px(128000);
    g.p(
      [
        [limX, 38],
        [limX, 106],
      ],
      gold,
      1.3,
      [3, 3],
    );
    g.txt('128k window', limX + 4, 41, gold, 8, 'left', 70);
    const hw = Math.max(8, px(htmlTok) - x0);
    g.txt('Raw HTML (nav + JS + CSS)', x0, 50, md ? muted : white, 9.5, 'left', 200);
    g.r(x0, 58, hw, 18, fade(pink, md ? 0.25 : 0.85), 4);
    g.r(x0 + hw * 0.9, 58, hw * 0.1, 18, fade(mint, md ? 0.35 : 0.95), 2);
    if (!md) g.r(x0, 58, hw, 18, null, 4, white, 1.2);
    const htmlLbl = Math.round(htmlTok / 1000) + 'k tok';
    if (x0 + hw > 334) g.txt(htmlLbl, x0 + hw - hw * 0.1 - 5, 67, md ? white : ink, 9.5, 'right', 60);
    else g.txt(htmlLbl, x0 + hw + 5, 67, md ? muted : pink, 9.5, 'left', 56);
    const mw = Math.max(8, px(mdTok) - x0);
    g.txt('llms.txt + Markdown', x0, 86, md ? white : muted, 9.5, 'left', 200);
    g.r(x0, 94, Math.max(3, mw * 0.08), 18, fade(blue, md ? 0.95 : 0.35), 2);
    g.r(x0 + Math.max(3, mw * 0.08), 94, Math.max(5, mw * 0.92), 18, fade(mint, md ? 0.95 : 0.35), 4);
    if (md) g.r(x0, 94, mw, 18, null, 4, white, 1.2);
    g.txt((mdTok / 1000).toFixed(1) + 'k tok', x0 + mw + 6, 103, md ? mint : muted, 9.5, 'left', 70);
    pill(g, 24, 121, 114, 19, '90% fewer tokens', fade(mint, 0.16), mint, 8.5, fade(mint, 0.45));
    pill(
      g,
      146,
      121,
      122,
      19,
      md ? 'Signal: 95% text' : 'Signal: 10% text',
      fade(md ? mint : pink, 0.16),
      md ? mint : pink,
      8.5,
      fade(md ? mint : pink, 0.45),
    );
    pill(
      g,
      276,
      121,
      116,
      19,
      md ? 'Ratio 19 : 1' : 'Ratio 1 : 9',
      fade(md ? blue : pink, 0.16),
      md ? blue : pink,
      8.5,
      fade(md ? blue : pink, 0.45),
    );
    return pages + ' pages · ' + (md ? (mdTok / 1000).toFixed(1) + 'k MD (90% saved)' : Math.round(htmlTok / 1000) + 'k raw HTML');
  },
  {
    actions: [
      ['Toggle format', (a, b) => [a, 1 - b]],
      ['200 pages', (_, b) => [200, b]],
    ],
    links: 'xml-sitemap answer-first-formatting',
  },
);

add(
  'Answer-First Formatting|GEO|Generative Engine Optimization|AEO|featured snippet',
  'Lead with a direct answer and structured facts for easy citation',
  'Structure articles so featured snippets and AI engines cite them',
  'Answer-first formatting places a concise, standalone answer in the opening lines followed by structured facts and sources, making extraction unambiguous for snippets and generative search.',
  'Can an engine quote the answer from the first two lines alone? Open with a direct verdict and back it up with a compact fact table tied to primary sources.',
  [P('Opening', 'Buried anecdote|Direct answer first', 1), P('Evidence block', 'Wall of prose|Facts + source table', 1)],
  (g, direct, table) => {
    const score = (direct ? 48 : 10) + (table ? 44 : 6);
    const tone = direct && table ? mint : direct || table ? gold : pink;
    card(g, 12, 10, 184, 138, fade(muted, 0.45), '#182136', 8);
    g.txt('When to replace trail shoes?', 22, 23, white, 10, 'left', 164);
    if (direct) {
      g.r(20, 34, 168, 34, fade(mint, 0.16), 5, fade(mint, 0.65), 1);
      g.txt('Every 500–800 km, or when', 27, 45, mint, 9, 'left', 154);
      g.txt('lugs flatten and foam creases.', 27, 57, white, 9, 'left', 154);
    } else {
      g.r(20, 34, 168, 34, fade(muted, 0.1), 5);
      g.txt('Last autumn on a rainy ridge', 27, 45, muted, 8.5, 'left', 154);
      g.txt('hike, my old pair began to...', 27, 57, muted, 8.5, 'left', 154);
    }
    if (table) {
      g.r(20, 76, 168, 16, fade(blue, 0.2), 3);
      g.txt('Metric       Value        Src', 26, 84, blue, 8, 'left', 156, 'monospace');
      g.r(20, 95, 168, 16, '#121a2b', 3);
      g.txt('Lifespan   500–800 km   Lab', 26, 103, white, 8, 'left', 156, 'monospace');
      g.r(20, 114, 168, 16, '#121a2b', 3);
      g.txt('Lug wear   < 2 mm      Test', 26, 122, white, 8, 'left', 156, 'monospace');
    } else {
      for (let i = 0; i < 6; i++) {
        g.r(22, 78 + i * 9, i === 5 ? 112 : 162, 4.5, fade(muted, 0.28), 2);
      }
      if (!direct) g.r(108, 114, 52, 4.5, fade(gold, 0.65), 2);
    }
    g.arrow(199, 79, 219, 79, tone);
    card(g, 222, 10, 186, 138, fade(tone, 0.6), '#121a2b', 8);
    pill(
      g,
      232,
      18,
      104,
      18,
      direct && table ? 'Clean citation' : direct || table ? 'Partial extract' : 'Skipped / vague',
      fade(tone, 0.2),
      tone,
      8.5,
      fade(tone, 0.6),
    );
    if (direct) {
      g.r(232, 44, 166, 42, fade(tone, 0.14), 6, fade(tone, 0.6), 1);
      g.txt('“Every 500–800 km, or', 240, 58, white, 9.5, 'left', 150);
      g.txt('when lugs flatten.” [1]', 240, 72, mint, 9.5, 'left', 150);
    } else {
      g.r(232, 44, 166, 42, fade(pink, 0.08), 6, fade(tone, 0.5), 1);
      g.txt('No crisp opening answer', 315, 65, tone, 9.5);
    }
    if (table) {
      pill(g, 232, 94, 78, 17, '500–800 km', fade(blue, 0.2), blue, 8.5);
      pill(g, 316, 94, 82, 17, 'Source: Lab', fade(mint, 0.2), mint, 8.5);
    } else {
      g.txt('Missing structured source rows', 315, 103, muted, 8.5);
    }
    g.r(232, 122, 118, 12, '#1d2740', 6);
    g.r(232, 122, (118 * score) / 100, 12, tone, 6);
    g.txt(score + '%', 396, 128, tone, 10.5, 'right', 38);
    return (direct ? 'Direct lead' : 'Buried lead') + ' + ' + (table ? 'fact table' : 'prose') + ' · ' + score + '% clarity';
  },
  {
    actions: [
      ['Toggle opening', (a, b) => [1 - a, b]],
      ['Toggle evidence', (a, b) => [a, 1 - b]],
    ],
    links: 'inverted-pyramid source-grounding evidence-links',
  },
);

add(
  'E-E-A-T|EEAT|search quality signals|trust signals',
  'Demonstrate firsthand experience, expertise, authority and trust',
  'Strengthen E-E-A-T trust signals on sensitive pages',
  'E-E-A-T stands for experience, expertise, authoritativeness and trustworthiness. Search quality raters use these qualities to assess reliability, looking for evidence such as first-hand work, relevant qualifications and transparent sources.',
  'Is Trustworthiness backed by verifiable authorship and evidence? Show named author credentials, cite primary sources, display update dates and state who owns the site.',
  [percent('Primary evidence', 75), percent('Author + trust cues', 70)],
  (g, ev, cue) => {
    const exp = ev * 0.75 + cue * 0.25;
    const expt = ev * 0.55 + cue * 0.45;
    const auth = ev * 0.3 + cue * 0.7;
    const trust = Math.round(ev * 0.35 + cue * 0.55 + Math.min(ev, cue) * 0.1);
    const tTone = trust >= 65 ? mint : trust >= 40 ? gold : pink;
    card(g, 12, 10, 254, 138, fade(muted, 0.4), '#182136', 8);
    g.txt('Evidence ' + ev + '% · Cues ' + cue + '%', 22, 20, muted, 8.5, 'left', 234);
    const pillars = [
      ['Experience', exp, blue, false],
      ['Expertise', expt, lilac, false],
      ['Authority', auth, gold, false],
      ['Trust', trust, tTone, true],
    ];
    pillars.forEach(([name, val, col, core], i) => {
      const y = core ? 105 : 31 + i * 21;
      const bh = core ? 21 : 12;
      if (core) g.r(19, 98, 240, 41, fade(tTone, 0.08), 6, fade(tTone, 0.5), 1);
      g.txt(name, 88, y + bh / 2, core ? tTone : white, core ? 11.5 : 10, 'right', 66);
      g.r(96, y, 124, bh, '#101726', bh / 2);
      g.r(96, y, Math.max(6, (124 * val) / 100), bh, col, bh / 2);
      g.txt(Math.round(val), 252, y + bh / 2, col, core ? 12 : 10, 'right', 26);
      if (core) g.txt('Core anchor signal', 158, 132, tTone, 7.5);
    });
    card(g, 276, 10, 132, 138, fade(muted, 0.4), '#182136', 8);
    g.txt('Trust cues', 288, 25, white, 10.5, 'left', 108);
    const checks = [
      ['Author bio', cue >= 40],
      ['Primary sources', ev >= 50],
      ['Updated date', ev >= 30 && cue >= 30],
      ['Clear ownership', cue >= 70],
    ];
    let done = 0;
    checks.forEach(([label, ok], i) => {
      if (ok) done++;
      const y = 48 + i * 21;
      g.r(288, y - 7, 14, 14, ok ? mint : '#101726', 3, ok ? mint : muted, 1);
      if (ok) g.txt('✓', 295, y + 0.5, ink, 10);
      g.txt(label, 308, y, ok ? white : muted, 9.5, 'left', 92);
    });
    pill(g, 288, 123, 108, 17, done + ' / 4 verified', fade(tTone, 0.2), tTone, 8.5, fade(tTone, 0.5));
    return 'Trust ' + trust + '/100 (core) · ' + done + '/4 cues verified';
  },
  {
    actions: [
      ['Strong (85 / 85%)', [85, 85]],
      ['Weak (20 / 20%)', [20, 20]],
    ],
    links: 'source-grounding evidence-links backlink-profile',
  },
);

add(
  'Backlink Profile|backlinks|domain authority|link building',
  'Compare a few relevant editorial links against many spam links',
  'See how referring domain quality beats raw backlink count',
  'A backlink profile captures the external domains linking to your site. A handful of relevant editorial mentions builds far more durable authority than dozens of low-quality spam links.',
  'Are inbound links earned from relevant editorial sites rather than spam networks? Prioritize quality referring domains and mark paid or untrusted links with sponsored or nofollow.',
  [R('Referring domains', 2, 24, 8), P('Link quality', 'Low-quality spam|Editorial relevant|Mixed nofollow', 1)],
  (g, n, q) => {
    const auth =
      q === 0
        ? Math.min(18, Math.round(n * 0.65))
        : q === 1
          ? Math.min(98, Math.round(28 + sqrt(n) * 14.5))
          : Math.min(82, Math.round(16 + sqrt(n) * 10.5));
    const risk = q === 0 ? Math.min(98, 28 + n * 3) : q === 1 ? 4 : 8;
    const tone = q === 1 ? mint : q === 2 ? gold : pink;
    card(g, 12, 10, 274, 138, fade(muted, 0.35), '#121a2b', 9);
    const hx = 228;
    const hy = 79;
    const hr = 24;
    let follow = 0;
    for (let i = 0; i < n; i++) {
      const inner = n > 12 && i >= Math.ceil(n / 2);
      const count = n > 12 ? (inner ? n - Math.ceil(n / 2) : Math.ceil(n / 2)) : n;
      const idx = inner ? i - Math.ceil(n / 2) : i;
      const frac = count === 1 ? 0.5 : idx / (count - 1);
      const ang = Math.PI * (0.64 + frac * 0.72);
      const rx = inner ? 104 : 168;
      const ry = inner ? 48 : 66;
      const dx = clamp(hx + cos(ang) * rx, 24, 182);
      const dy = clamp(hy + sin(ang) * ry, 20, 138);
      const isNf = q === 2 && i % 2 === 1;
      if (!isNf && q !== 0) follow++;
      const col = q === 0 ? pink : isNf ? muted : mint;
      const len = Math.hypot(hx - dx, hy - dy);
      const ex = hx - ((hx - dx) / len) * (hr + 4);
      const ey = hy - ((hy - dy) / len) * (hr + 4);
      if (q === 0 || isNf) {
        g.p(
          [
            [dx, dy],
            [ex, ey],
          ],
          fade(col, isNf ? 0.45 : 0.6),
          1.1,
          [3, 3],
        );
      } else {
        g.arrow(dx, dy, ex, ey, fade(mint, 0.85));
      }
      g.d(dx, dy, q === 1 ? 4.8 : isNf ? 3.5 : 3.2, col);
    }
    g.glow(hx, hy, 42, fade(tone, 0.35));
    g.d(hx, hy, hr, '#19243d');
    g.r(hx - hr, hy - hr, hr * 2, hr * 2, null, hr, tone, 2);
    g.txt('Your', hx, hy - 5, white, 9.5);
    g.txt('site', hx, hy + 6, white, 9.5);
    card(g, 296, 10, 112, 138, fade(muted, 0.4), '#182136', 8);
    g.txt(n + ' domains', 352, 24, white, 12);
    g.txt(
      q === 0 ? 'spammy network' : q === 1 ? 'editorial relevant' : follow + ' follow · ' + (n - follow) + ' nf',
      352,
      38,
      tone,
      8.5,
      'center',
      98,
    );
    g.txt('Authority', 308, 60, muted, 9, 'left', 60);
    g.txt(auth, 396, 60, tone, 9.5, 'right', 30);
    g.r(308, 68, 88, 10, '#101726', 5);
    g.r(308, 68, (88 * auth) / 100, 10, tone, 5);
    g.txt('Spam risk', 308, 94, muted, 9, 'left', 60);
    g.txt(risk + '%', 396, 94, q === 0 ? pink : mint, 9.5, 'right', 30);
    g.r(308, 102, 88, 10, '#101726', 5);
    g.r(308, 102, (88 * risk) / 100, 10, q === 0 ? pink : mint, 5);
    pill(
      g,
      306,
      121,
      92,
      18,
      q === 0 ? 'Penalty risk' : q === 1 ? 'High value' : 'Mixed credit',
      fade(tone, 0.2),
      tone,
      8.5,
      fade(tone, 0.5),
    );
    return n + ' domains · ' + ['spam', 'editorial', 'mixed nofollow'][q] + ' · authority ' + auth;
  },
  {
    actions: [
      ['Next quality', (a, b) => [a, (b + 1) % 3]],
      ['6 editorial', [6, 1]],
    ],
    links: 'internal-linking e-e-a-t anchor-text',
  },
);

add(
  'Thin Content|shallow page|doorway page|low-value content',
  'Spot pages dominated by repeated boilerplate and little text',
  'Check unique word count versus boilerplate share on a page',
  'Thin content offers little unique, helpful substance relative to repeated navigation, template blocks or near-duplicate pages, making it unlikely to rank and prone to bloating an index.',
  'Does unique copy outweigh the repeated template around it? Expand shallow pages with original detail, merge overlapping stubs or noindex pages that exist only for layout.',
  [R('Unique words', 40, 800, 180, 'words', 20), percent('Boilerplate share', 60)],
  (g, words, boil) => {
    const uniq = 100 - boil;
    const thin = words < 220 || boil >= 65;
    const mid = !thin && (words < 400 || boil >= 45);
    const tone = thin ? pink : mid ? gold : mint;
    const status = thin ? 'Thin content risk' : mid ? 'Borderline' : 'Substantive';
    card(g, 18, 10, 156, 138, fade(tone, 0.6), '#121a2b', 9);
    g.r(19, 11, 154, 15, '#1c2640', 8);
    g.d(29, 18.5, 2.5, muted);
    g.d(37, 18.5, 2.5, muted);
    g.d(45, 18.5, 2.5, muted);
    const innerH = 110;
    const topH = (innerH * boil * 0.55) / 100;
    const botH = (innerH * boil * 0.45) / 100;
    const midH = Math.max(0, innerH - topH - botH);
    const ix = 26;
    const iw = 140;
    const iy = 31;
    if (topH > 1) {
      g.r(ix, iy, iw, topH, fade(muted, 0.3), 3);
      if (topH > 14) g.txt('nav / header', 96, iy + topH / 2, muted, 8);
    }
    if (midH > 1) {
      g.r(ix, iy + topH, iw, midH, fade(mint, 0.16), 3, fade(mint, 0.55), 0.9);
      const fillFrac = clamp(words / 800, 0.16, 1);
      const lines = Math.floor((midH - 4) / 7);
      for (let i = 0; i < lines; i++) {
        const lw = (i === lines - 1 ? 0.6 : 1) * (iw - 14) * fillFrac;
        g.r(ix + 7, iy + topH + 4 + i * 7, Math.max(10, lw), 3.5, mint, 1.5);
      }
      if (lines === 0) g.txt('unique', 96, iy + topH + midH / 2, mint, 7.5);
    }
    if (botH > 1) {
      g.r(ix, iy + topH + midH, iw, botH, fade(muted, 0.3), 3);
      if (botH > 14) g.txt('footer / sidebar', 96, iy + topH + midH + botH / 2, muted, 8);
    }
    card(g, 188, 10, 218, 138, fade(muted, 0.4), '#182136', 8);
    pill(g, 200, 18, 194, 21, status, tone, ink, 10);
    g.txt('Unique words', 200, 52, muted, 9.5, 'left', 100);
    g.txt(words + ' w', 394, 52, words < 220 ? pink : mint, 10.5, 'right', 60);
    g.r(200, 61, 194, 12, '#101726', 5);
    g.r(200, 61, (194 * words) / 800, 12, words < 220 ? pink : words < 400 ? gold : mint, 5);
    const g300 = 200 + (194 * 300) / 800;
    g.p(
      [
        [g300, 59],
        [g300, 75],
      ],
      white,
      1.1,
      [2, 2],
    );
    g.txt('Unique ' + uniq + '%', 200, 88, mint, 9, 'left', 90);
    g.txt('Template ' + boil + '%', 394, 88, muted, 9, 'right', 96);
    g.r(200, 96, 194, 14, fade(muted, 0.4), 5);
    if (uniq > 0) g.r(200, 96, (194 * uniq) / 100, 14, mint, 5);
    const estTotal = boil >= 100 ? '100% template' : '~' + Math.round(words / (uniq / 100)) + ' total words';
    g.txt(estTotal, 297, 121, white, 9.5);
    g.txt(thin ? 'Expand, merge or noindex' : 'Healthy unique-to-template mix', 297, 136, muted, 8.5);
    return words + ' unique words · ' + boil + '% boilerplate · ' + status;
  },
  {
    actions: [
      ['Substantive (600w, 25%)', [600, 25]],
      ['Thin (80w, 80%)', [80, 80]],
    ],
    links: 'index-bloat programmatic-seo',
  },
);

const kwTokens = [
  ['Best', 0],
  ['trail shoes', 1],
  ['for', 0],
  ['wet', 0],
  ['rock:', 0],
  ['our', 0],
  ['runners', 2],
  ['pair', 0],
  ['grippy', 0],
  ['lugs', 0],
  ['with', 0],
  ['light', 0],
  ['foam.', 0],
  ['Pick', 0],
  ['footwear', 2],
  ['that', 0],
  ['drains', 0],
  ['fast', 0],
  ['and', 0],
  ['trainers', 2],
  ['built', 0],
  ['for', 0],
  ['steep', 0],
  ['mud.', 0],
];

add(
  'Keyword Stuffing|keyword density|spam repetition',
  'Spot unnatural keyword repetition before it hurts readability',
  'Keep keyword density natural using synonyms instead of stuffing',
  'Keyword stuffing forces the same target phrase into a page repeatedly to chase rankings. Modern search engines treat heavy repetition as spam while readers bounce from awkward prose.',
  'Does the target phrase repeat awkwardly across the paragraph? Keep density natural and weave in accurate synonyms so the copy reads clearly to humans.',
  [R('Keyword density', 1, 18, 9, '%'), P('Synonyms used', 'No|Natural mix')],
  (g, density, syn) => {
    const tone = density <= 3 ? mint : density <= 6 ? gold : pink;
    const verdict = density <= 3 ? 'Natural' : density <= 6 ? 'Borderline' : 'Stuffed';
    const hits = clamp(Math.round(density * 0.62), 1, 11);
    const read = clamp(Math.round(98 - Math.max(0, density - 2) * 5.6 + syn * 10), 8, 98);
    const spam = clamp(Math.round(Math.max(0, density - 2) * 6.1 - syn * 8), 2, 98);
    card(g, 12, 10, 260, 138, fade(tone, 0.55), '#182136', 8);
    g.txt('Target: "trail shoes"', 22, 24, muted, 9.5, 'left', 160);
    pill(g, 214, 15, 48, 17, density + '%', tone, ink, 9);
    const hitSlots = new Set([1, 4, 7, 10, 13, 16, 18, 20, 22, 23, 3].slice(0, hits));
    clip(g, 18, 36, 248, 106, () => {
      let cx = 20;
      let cy = 45;
      kwTokens.forEach(([word, kind], i) => {
        const isHit = hitSlots.has(i);
        const isSyn = !isHit && kind === 2 && syn === 1;
        const text = isHit ? 'trail shoes' : word;
        g.ctx.font = '600 9px DM';
        const tw = g.ctx.measureText(text).width + (isHit || isSyn ? 7 : 1);
        if (cx + tw > 264) {
          cx = 20;
          cy += 15.5;
        }
        if (isHit) {
          g.r(cx, cy - 6.5, tw, 13, fade(tone, 0.24), 3, fade(tone, 0.7), 0.9);
          g.txt(text, cx + tw / 2, cy + 0.5, tone, 8.5, 'center', tw - 4);
        } else if (isSyn) {
          g.r(cx, cy - 6.5, tw, 13, fade(blue, 0.2), 3, fade(blue, 0.6), 0.9);
          g.txt(text, cx + tw / 2, cy + 0.5, blue, 8.5, 'center', tw - 4);
        } else {
          g.txt(text, cx + 1, cy + 0.5, white, 9, 'left', tw);
        }
        cx += tw + 3;
      });
    });
    card(g, 282, 10, 126, 138, fade(muted, 0.4), '#182136', 8);
    pill(g, 294, 18, 102, 20, verdict, tone, ink, 10);
    g.txt('Readability', 294, 52, muted, 9, 'left', 66);
    g.txt(read + '%', 396, 52, read >= 70 ? mint : read >= 45 ? gold : pink, 9.5, 'right', 36);
    g.r(294, 60, 102, 10, '#101726', 5);
    g.r(294, 60, (102 * read) / 100, 10, read >= 70 ? mint : read >= 45 ? gold : pink, 5);
    g.txt('Spam risk', 294, 84, muted, 9, 'left', 66);
    g.txt(spam + '%', 396, 84, tone, 9.5, 'right', 36);
    g.r(294, 92, 102, 10, '#101726', 5);
    g.r(294, 92, (102 * spam) / 100, 10, tone, 5);
    pill(
      g,
      294,
      118,
      102,
      19,
      syn ? 'Synonyms: mix' : 'Synonyms: none',
      fade(syn ? blue : muted, 0.18),
      syn ? blue : muted,
      8.5,
      fade(syn ? blue : muted, 0.5),
    );
    return density + '% density · ' + verdict + ' · ' + (syn ? 'with synonyms' : 'no synonyms');
  },
  {
    actions: [
      ['Natural (2% + mix)', [2, 1]],
      ['Stuffed (14%)', [14, 0]],
    ],
    links: 'anchor-text thin-content',
  },
);

const cities = [
  ['cairo', '29°C · 24%', [10, 18, 26, 29, 24], gold],
  ['lima', '20°C · 81%', [18, 20, 21, 19, 17], blue],
  ['kyoto', '18°C · 62%', [8, 15, 22, 27, 16], lilac],
  ['lisbon', '22°C · 48%', [14, 17, 23, 28, 20], mint],
  ['oslo', '14°C · 76%', [4, 11, 20, 16, 7], blue],
];

add(
  'Programmatic SEO|pSEO|template pages',
  'Scale templated pages with real data instead of swapped words',
  'Avoid doorway page penalties when generating hundreds of pages',
  'Programmatic SEO generates many landing pages from a structured dataset and template. It succeeds when each URL offers genuinely distinct data, and fails as doorway bloat when only a keyword swaps.',
  'Does each generated page earn its own URL with unique data? Populate every template with distinct metrics, charts or local insight rather than swapping city names.',
  [R('Generated pages', 10, 200, 60, '', 10), P('Unique value', 'City name swap only|Original data + stats', 1)],
  (g, pages, unique) => {
    const tone = unique ? mint : pink;
    const vis = clamp(Math.round(2 + (pages / 200) * 3), 2, 5);
    const slice = cities.slice(5 - vis);
    const spreadX = 16 + (pages / 200) * 8;
    const spreadY = 5;
    slice.forEach(([city, stat, bars, col], i) => {
      const x = 18 + i * spreadX;
      const y = 32 - i * spreadY;
      const w = 138;
      const h = 95;
      const front = i === slice.length - 1;
      card(g, x, y, w, h, fade(front ? tone : muted, front ? 0.75 : 0.4), '#162036', 8);
      g.txt('/weather/' + city, x + 10, y + 12, front ? blue : muted, 9, 'left', 118, 'monospace');
      g.txt('Weather in', x + 10, y + 27, white, 10, 'left', 62);
      const cap = city[0].toUpperCase() + city.slice(1);
      pill(g, x + 70, y + 19, 56, 16, cap, fade(unique ? col : pink, 0.28), unique ? col : pink, 9, fade(unique ? col : pink, 0.7));
      if (unique) {
        g.r(x + 10, y + 40, 118, 34, '#101726', 5, fade(col, 0.35), 0.9);
        bars.forEach((v, j) => {
          const bh = Math.max(4, (v / 30) * 24);
          g.r(x + 20 + j * 21, y + 69 - bh, 13, bh, col, 2);
        });
        g.txt(stat, x + 10, y + 83, col, 9.5, 'left', 118);
      } else {
        for (let r = 0; r < 4; r++) {
          g.r(x + 10, y + 44 + r * 8, r === 3 ? 78 : 118, 4, fade(muted, 0.35), 2);
        }
        g.txt('95% identical template', x + 10, y + 83, pink, 8.5, 'left', 118);
      }
    });
    pill(g, 82, 132, 126, 16, '+' + (pages - vis) + ' more in catalog', '#101726', muted, 8.5, fade(muted, 0.45));
    card(g, 282, 10, 126, 138, fade(tone, 0.55), '#182136', 8);
    g.txt(pages + ' pages', 345, 28, tone, 17);
    g.txt(unique ? 'original data' : 'name swap only', 345, 44, muted, 9);
    const pct = unique ? 78 : 5;
    g.txt('Unique content', 294, 68, muted, 9, 'left', 78);
    g.txt(pct + '%', 396, 68, tone, 9.5, 'right', 30);
    g.r(294, 76, 102, 11, '#101726', 5);
    g.r(294, 76, Math.max(6, (102 * pct) / 100), 11, tone, 5);
    pill(g, 294, 98, 102, 19, unique ? 'Useful catalog' : 'Doorway risk', tone, ink, 9);
    g.txt(unique ? pages + ' distinct URLs' : Math.round(pages * 0.95) + ' thin duplicates', 345, 130, muted, 8.5);
    return pages + ' pages · ' + (unique ? '78% unique data' : '95% identical · doorway risk');
  },
  {
    actions: [
      ['Toggle unique value', (a, b) => [a, 1 - b]],
      ['Scale to 200', (_, b) => [200, b]],
    ],
    links: 'thin-content index-bloat xml-sitemap',
  },
);
