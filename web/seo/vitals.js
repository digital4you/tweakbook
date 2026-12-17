import {
  collection,
  R,
  P,
  clamp,
  round,
  mix,
  fade,
  handle,
  white,
  muted,
  mint,
  gold,
  blue,
  pink,
  lilac,
  ink,
} from '../explorations/kit.js';

const add = collection('seo', 'Performance & Web Vitals');

function card(g, x, y, w, h, stroke = fade(muted, 0.4), fill = '#182136', r = 8) {
  g.r(x, y, w, h, fill, r, stroke, 1.1);
}

function pill(g, x, y, w, h, text, bg, fg = ink, size = 10, stroke = null) {
  g.r(x, y, w, h, bg, h / 2, stroke, stroke ? 1 : 0);
  g.txt(text, x + w / 2, y + h / 2 + 0.5, fg, size, 'center', Math.max(8, w - 8));
}

function grade(v, good, poor) {
  if (v <= good) return [mint, 'Good'];
  if (v <= poor) return [gold, 'Needs work'];
  return [pink, 'Poor'];
}

add(
  'Largest Contentful Paint|LCP|hero load time',
  'Measure when the main hero image or heading finishes painting',
  'Keep LCP under 2.5 seconds by speeding up TTFB and hero render',
  'Largest Contentful Paint marks the time from navigation start until the largest visible image or text block renders. It combines server latency (TTFB) with downloading and rendering the hero element.',
  'Does total TTFB plus hero render finish inside 2.5 seconds? Cut server wait and preload the hero image without render-blocking scripts so LCP stays green.',
  [R('TTFB', 0.2, 2.0, 0.6, 's', 0.1), R('Hero load + render', 0.4, 3.6, 1.6, 's', 0.2)],
  (g, ttfb, hero) => {
    const total = round(ttfb + hero);
    const [tone, verdict] = grade(total, 2.5, 4.0);
    const x0 = 76;
    const w = 324;
    const maxS = 5.6;
    const px = (s) => x0 + (s / maxS) * w;
    g.r(x0, 32, px(2.5) - x0, 82, fade(mint, 0.12));
    g.r(px(2.5), 32, px(4.0) - px(2.5), 82, fade(gold, 0.12));
    g.r(px(4.0), 32, x0 + w - px(4.0), 82, fade(pink, 0.12));
    for (const [t, c] of [
      [2.5, mint],
      [4.0, gold],
    ]) {
      g.p(
        [
          [px(t), 30],
          [px(t), 116],
        ],
        fade(c, 0.7),
        1.2,
        [3, 3],
      );
    }
    g.txt('Good ≤ 2.5 s', (x0 + px(2.5)) / 2, 20, mint, 9.5);
    g.txt('≤ 4.0 s', (px(2.5) + px(4.0)) / 2, 20, gold, 9.5);
    g.txt('Poor', (px(4.0) + x0 + w) / 2, 20, pink, 9.5);
    g.txt('TTFB', 68, 56, white, 10.5, 'right', 60);
    const tw = px(ttfb) - x0;
    g.r(x0, 45, tw, 22, blue, 4);
    if (tw > 30) g.txt(ttfb.toFixed(1) + 's', x0 + tw / 2, 56, ink, 9.5, 'center', tw - 4);
    g.txt('Hero', 68, 90, white, 10.5, 'right', 60);
    const hw = px(total) - px(ttfb);
    g.r(px(ttfb), 79, hw, 22, lilac, 4);
    if (hw > 34) g.txt(hero.toFixed(1) + 's', px(ttfb) + hw / 2, 90, ink, 9.5, 'center', hw - 4);
    const tx = px(total);
    g.p(
      [
        [tx, 34],
        [tx, 114],
      ],
      tone,
      2,
    );
    handle(g, tx, 90, tone);
    for (const t of [0, 1, 2.5, 4, 5.5]) {
      g.txt(t + 's', px(t), 125, muted, 9);
    }
    pill(g, 16, 134, 150, 16, 'TTFB ' + ttfb.toFixed(1) + 's + Hero ' + hero.toFixed(1) + 's', fade(muted, 0.16), white, 8.5);
    pill(g, 268, 132, 134, 19, 'LCP ' + total.toFixed(1) + ' s · ' + verdict, tone, ink, 9.5);
    return 'LCP ' + total.toFixed(1) + ' s (' + ttfb.toFixed(1) + ' + ' + hero.toFixed(1) + ' s) · ' + verdict;
  },
  {
    tip: 'Drag the hero handle sideways to move LCP, or drag the top TTFB bar.',
    point: (x, y, oa) => {
      const s = ((x - 76) / 324) * 5.6;
      return y < 72 ? [clamp(s, 0.2, 2.0), null] : [oa, clamp(s - oa, 0.4, 3.6)];
    },
    actions: [
      ['Good (2.0 s)', [0.4, 1.6]],
      ['Poor (4.6 s)', [1.4, 3.2]],
    ],
    links: 'time-to-first-byte resource-hints critical-rendering-path',
  },
);

add(
  'Interaction to Next Paint|INP|input responsiveness',
  'Track the full delay from a user click to the next painted frame',
  'Fix sluggish button clicks by lowering INP below 200 ms',
  'Interaction to Next Paint (INP) reports one of the slowest interactions during a visit, ignoring some outliers on busy pages. Each click, tap or key press includes input delay, event processing and time to paint the next frame. This example models one interaction.',
  'Does the click produce a visible frame within 200 ms? Break up long event handlers and defer non-urgent rendering so interactions stay responsive.',
  [R('Input + render', 20, 260, 70, 'ms', 10), R('Event handler', 20, 440, 110, 'ms', 10)],
  (g, overhead, handler) => {
    const input = Math.round(overhead * 0.45);
    const present = overhead - input;
    const total = overhead + handler;
    const [tone, verdict] = grade(total, 200, 500);
    const x0 = 22;
    const w = 376;
    const maxMs = 700;
    const px = (ms) => x0 + (ms / maxMs) * w;
    g.r(x0, 38, px(200) - x0, 68, fade(mint, 0.12));
    g.r(px(200), 38, px(500) - px(200), 68, fade(gold, 0.12));
    g.r(px(500), 38, x0 + w - px(500), 68, fade(pink, 0.12));
    for (const [t, c] of [
      [200, mint],
      [500, gold],
    ]) {
      g.p(
        [
          [px(t), 36],
          [px(t), 108],
        ],
        fade(c, 0.7),
        1.2,
        [3, 3],
      );
    }
    pill(g, 20, 12, 82, 18, 'Input ' + input + 'ms', fade(blue, 0.2), blue, 8.5, fade(blue, 0.5));
    pill(g, 108, 12, 92, 18, 'Handler ' + handler + 'ms', fade(gold, 0.2), gold, 8.5, fade(gold, 0.5));
    pill(g, 206, 12, 78, 18, 'Paint ' + present + 'ms', fade(lilac, 0.2), lilac, 8.5, fade(lilac, 0.5));
    pill(g, 290, 12, 110, 18, total + ' ms · ' + verdict, tone, ink, 8.5);
    g.r(x0, 58, px(input) - x0, 28, blue, 4);
    g.r(px(input), 58, px(input + handler) - px(input), 28, gold, 4);
    g.r(px(input + handler), 58, px(total) - px(input + handler), 28, lilac, 4);
    if (px(input + handler) - px(input) > 46) {
      g.txt('Processing', (px(input) + px(input + handler)) / 2, 72, ink, 9.5);
    }
    g.d(x0, 72, 5, white);
    g.txt('Click', x0 + 2, 48, white, 8.5, 'left', 40);
    const tx = px(total);
    g.p(
      [
        [tx, 42],
        [tx, 102],
      ],
      tone,
      2,
    );
    handle(g, tx, 72, tone);
    g.txt('Next frame', clamp(tx, 74, 360), 48, tone, 8.5);
    for (const [t, c] of [
      [0, muted],
      [200, mint],
      [500, gold],
      [700, pink],
    ]) {
      g.txt(t + ' ms', px(t), 118, c, 9);
    }
    const frames = Math.ceil(total / 16.7);
    pill(g, 118, 131, 184, 18, '≈ ' + frames + ' frames at 60 Hz (16.7 ms each)', fade(muted, 0.16), muted, 8.5);
    return 'INP ' + total + ' ms (' + handler + ' ms handler) · ' + verdict;
  },
  {
    tip: 'Drag the Next frame handle sideways for handler time, or up/down for input and paint.',
    point: (x, y, oa) => [
      clamp(mix(20, 260, (124 - y) / 90), 20, 260),
      clamp(((x - 22) / 376) * 700 - oa, 20, 440),
    ],
    actions: [
      ['Snappy (120 ms)', [40, 80]],
      ['Sluggish (560 ms)', [120, 440]],
    ],
    links: 'time-to-value largest-contentful-paint',
  },
);

add(
  'Cumulative Layout Shift|CLS|visual stability score',
  'Stop late-loading banners from jumping page content downward',
  'Compute CLS from impact, distance and the time between unexpected shifts',
  'Cumulative Layout Shift (CLS) measures visual instability. Each unexpected shift scores the affected fraction of the viewport times the distance fraction. Shifts less than a second apart form windows up to five seconds long. The largest window total is CLS. Try changing the gap between two equal shifts.',
  'Does the worst window stay at or below 0.1? Reserve space for images and banners before they load. Measure unexpected shifts across the visit and aim for CLS at or below 0.1.',
  [
    R('Impact fraction', 0.1, 0.9, 0.4, '', 0.05),
    R('Distance fraction', 0, 0.6, 0.2, '', 0.05),
    R('Gap between shifts', 0.1, 3, 0.5, 's', 0.1),
  ],
  (g, impact, dist, gap) => {
    // Both fractions step by 0.05. Score in ten-thousandths to avoid
    // rounding across a grade boundary, including exact 0.10 and 0.25.
    const shift = Math.round(impact * dist * 10000) / 10000;
    const joined = gap < 1;
    const cls = joined ? shift * 2 : shift;
    const [tone, verdict] = grade(cls, 0.1, 0.25);
    card(g, 20, 10, 98, 138, fade(muted, 0.55), '#111829', 12);
    g.r(56, 15, 26, 3.5, fade(muted, 0.4), 2);
    const vy = 24;
    const vh = 114;
    const impH = clamp(impact * vh, 12, vh);
    const distH = clamp(dist * vh, 0, vh - 22);
    g.r(27, vy, 84, impH, fade(gold, 0.18), 4, fade(gold, 0.65), 1);
    const cardH = clamp(impH - distH, 18, 42);
    g.r(31, vy + 2, 76, cardH, null, 4, fade(blue, 0.45), 1);
    if (distH >= 8) {
      g.r(31, vy + 2, 76, distH - 2, fade(pink, 0.8), 3);
      if (distH >= 15 && !g.compact) g.txt('AD BANNER', 69, vy + 1 + distH / 2, ink, 7.5, 'center', 70);
    }
    const afterY = Math.min(vy + vh - cardH, vy + 2 + distH);
    g.r(31, afterY, 76, cardH, '#253554', 4, blue, 1);
    g.r(37, afterY + 6, 46, 4, white, 2);
    if (cardH >= 24) g.r(37, afterY + 13, 60, 3.5, muted, 2);
    if (distH >= 6) g.arrow(123, vy + 4, 123, afterY + 2, pink);
    else g.txt('0', 124, vy + 12, mint, 9);
    card(g, 138, 10, 268, 138, fade(muted, 0.4), '#182136', 8);
    if (g.compact) {
      g.legend(['Impact', impact, gold], ['Distance', dist, pink], ['Each shift', impact + ' × ' + dist + ' = ' + shift, blue]);
      g.txt(joined ? 'One window' : 'Two windows', 272, 30, white, g.labelSize);
    } else g.txt('Each shift   ' + impact + ' × ' + dist + ' = ' + shift, 272, 28, white, 15, 'center', 232);
    const x2 = 255 + gap * 33;
    g.p([[188, 73], [x2, 73]], muted, 2, [3, 3]);
    if (joined) g.r(149, 51, x2 - 110, 44, fade(tone, 0.16), 9, tone);
    for (const x of [188, x2]) {
      if (!joined) g.r(x - 39, 51, 78, 44, fade(tone, 0.16), 9, tone);
      pill(g, x - 32, 59, 64, 28, shift, '#101727', tone, g.compact ? g.labelSize : 15);
    }
    g.txt(gap + ' s gap', 272, g.compact ? 119 : 108, muted, g.compact ? g.labelSize : 13);
    if (!g.compact) g.txt(joined ? 'One window · add both' : 'Two windows · tied', 272, 130, tone, 14);
    return (joined ? shift + ' + ' + shift : 'max(' + shift + ', ' + shift + ')') + ' = CLS ' + cls + ' · ' + verdict;
  },
  {
    compact: true,
    actions: [
      ['Same window', [0.4, 0.2, 0.5]],
      ['Separate windows', [0.4, 0.2, 2]],
      ['Reserve space', (a) => [a, 0]],
    ],
    links: 'layout-shift skeleton-loading aspect-ratio',
  },
);

add(
  'Time to First Byte|TTFB|server response time',
  'See how edge caching collapses wait time before HTML arrives',
  'Reduce slow TTFB below 800 ms using a CDN cache hit',
  'Time to First Byte measures the delay from sending an HTTP request until the browser receives the first byte of HTML. It bundles DNS, TLS and server generation time.',
  'Does the first byte arrive within 800 ms? Cache cacheable HTML at the CDN edge and trim slow origin queries before rendering can even begin.',
  [R('Origin work', 80, 1200, 480, 'ms', 40), P('Edge cache', 'Origin miss|CDN hit', 0)],
  (g, origin, hit) => {
    const net = hit ? 80 : 140;
    const wait = hit ? 25 : origin;
    const total = net + wait;
    const missTotal = 140 + origin;
    const saved = missTotal - 105;
    const [tone, verdict] = total <= 800 ? [mint, 'Good ≤ 800 ms'] : [pink, 'Slow > 800 ms'];
    const x0 = 20;
    const w = 378;
    const maxMs = 1400;
    const px = (ms) => x0 + (ms / maxMs) * w;
    g.r(x0, 36, px(800) - x0, 82, fade(mint, 0.1));
    g.r(px(800), 36, x0 + w - px(800), 82, fade(pink, 0.1));
    g.p(
      [
        [px(800), 34],
        [px(800), 120],
      ],
      fade(mint, 0.75),
      1.3,
      [3, 3],
    );
    g.r(20, 16, 10, 10, blue, 2);
    g.txt('DNS + TLS', 35, 21, white, 9.5, 'left', 66);
    g.r(108, 16, 10, 10, hit ? mint : gold, 2);
    g.txt(hit ? 'Edge hit (25 ms)' : 'Origin work', 123, 21, white, 9.5, 'left', 100);
    pill(g, 286, 11, 112, 20, total + ' ms · ' + verdict, tone, ink, 9);
    g.txt(hit ? 'Served (CDN hit)' : 'Served (Origin miss)', x0, 48, white, 10, 'left', 180);
    g.r(x0, 56, px(net) - x0, 22, blue, 4);
    g.r(px(net), 56, px(total) - px(net), 22, hit ? mint : gold, 4);
    if (px(total) > 336) g.txt(total + ' ms', px(total) - 6, 67, ink, 10, 'right', 64);
    else g.txt(total + ' ms', px(total) + 6, 67, tone, 10.5, 'left', 64);
    g.txt(
      hit ? 'Bypassed origin miss (−' + saved + ' ms)' : 'Reference CDN hit (would save ' + saved + ' ms)',
      x0,
      90,
      muted,
      9.5,
      'left',
      300,
    );
    const refMs = hit ? missTotal : 105;
    g.r(x0, 98, px(refMs) - x0, 14, fade(muted, 0.18), 4, fade(hit ? pink : mint, 0.5), 1);
    if (px(refMs) > 342) g.txt(refMs + ' ms', px(refMs) - 6, 105, white, 8.5, 'right', 56);
    else g.txt(refMs + ' ms', px(refMs) + 6, 105, muted, 9, 'left', 56);
    for (const [t, c] of [
      [0, muted],
      [400, muted],
      [800, mint],
      [1200, pink],
    ]) {
      g.txt(t + ' ms', px(t), 129, c, 9);
    }
    g.txt('Threshold: 800 ms (0.8 s)', 398, 141, muted, 8.5, 'right', 160);
    g.txt('DNS+TLS ' + net + ' ms · wait ' + wait + ' ms', 20, 141, muted, 8.5, 'left', 180);
    return (hit ? 'CDN hit · ' : 'Origin miss · ') + total + ' ms TTFB (saves ' + saved + ' ms on edge)';
  },
  {
    actions: [
      ['Toggle edge cache', (a, b) => [a, 1 - b]],
      ['Slow origin (1 s)', [1000, 0]],
    ],
    links: 'largest-contentful-paint critical-rendering-path',
  },
);

add(
  'Critical Rendering Path|render-blocking resources|FCP|First Contentful Paint',
  'Remove blocking scripts and CSS that stall the first paint',
  'Speed up First Contentful Paint by deferring JS and inlining CSS',
  'The critical rendering path is the work a browser must finish before it can draw a page. First Contentful Paint (FCP) records when text or an image first appears. This simplified timeline adds blocking work in sequence. FCP is good up to 1.8 s and poor above 3 s.',
  'Are synchronous scripts or full stylesheets stalling first paint? Inline only essential above-the-fold styles where practical and defer nonessential scripts. Measure FCP again and aim for 1.8 seconds or less.',
  [R('Blocking scripts', 0, 4, 2), P('CSS strategy', 'Full blocking CSS|Inline critical CSS'), R('Time per script', 100, 760, 260, 'ms', 20)],
  (g, scripts, inlineCss, jsMs) => {
    const htmlMs = 180;
    const cssMs = inlineCss ? 80 : 420;
    const fcp = htmlMs + cssMs + scripts * jsMs;
    const [tone, verdict] = grade(fcp, 1800, 3000);
    if (g.compact) {
      const px = ms => 18 + ms * 0.1;
      g.txt('FCP   ' + fcp + ' ms', 18, 24, white, g.labelSize, 'left');
      g.txt(verdict, 398, 24, tone, g.labelSize, 'right');
      g.r(18, 52, 380, 38, '#252f48', 5);
      g.r(18, 52, htmlMs * 0.1, 38, blue, 3);
      g.r(px(htmlMs), 52, cssMs * 0.1, 38, lilac, 3);
      for (let i = 0; i < scripts; i++) g.r(px(htmlMs + cssMs + i * jsMs), 52, jsMs * 0.1 - 1, 38, gold, 3);
      g.p([[px(fcp), 46], [px(fcp), 96]], white, 3);
      for (const [ms, color] of [[1800, mint], [3000, pink]]) {
        g.r(px(ms), 96, 2, 10, color);
        g.txt(ms / 1000 + ' s', px(ms), 125, color, g.labelSize);
      }
      g.legend(['HTML', htmlMs + ' ms', blue], [inlineCss ? 'Inline CSS' : 'Full CSS', cssMs + ' ms', lilac],
        ['Scripts', scripts + ' × ' + jsMs + ' ms', gold]);
      return fcp + ' ms FCP · ' + verdict + ' · ' + scripts + ' blocking scripts';
    }
    const x0 = 64;
    const w = 304;
    const maxMs = 3800;
    const px = (ms) => x0 + (ms / maxMs) * w;
    pill(g, 266, 10, 134, 19, 'FCP ' + fcp + ' ms · ' + verdict, tone, ink, 9);
    g.txt(inlineCss ? 'Inline critical CSS (80 ms)' : 'Full CSS (420 ms)', 14, 19, inlineCss ? mint : pink, 9.5, 'left', 220);
    const rows = [
      ['HTML', 0, htmlMs, blue, true],
      ['CSS', htmlMs, cssMs, inlineCss ? mint : pink, true],
    ];
    for (let i = 0; i < 4; i++) {
      rows.push(['JS ' + (i + 1), htmlMs + cssMs + i * jsMs, jsMs, gold, i < scripts]);
    }
    rows.forEach(([name, start, dur, col, active], i) => {
      const y = 35 + i * 16;
      g.txt(name, 56, y + 6, active ? white : muted, 9.5, 'right', 48);
      if (active) {
        g.r(px(start), y, Math.max(8, px(start + dur) - px(start)), 12, col, 3);
        g.txt(dur + 'ms', px(start + dur) + 4, y + 6, muted, 8, 'left', 40);
      } else {
        g.r(px(start), y, 52, 12, fade(muted, 0.08), 3, fade(muted, 0.28), 0.9);
        g.txt('deferred', px(start) + 26, y + 6, muted, 7.5);
      }
    });
    const fx = px(fcp);
    g.p(
      [
        [fx, 32],
        [fx, 130],
      ],
      tone,
      2,
    );
    g.txt('FCP', fx, 134, tone, 10);
    for (const t of [0, 900, 1800, 2400, 3000, 3800]) {
      g.txt(t + ' ms', px(t), 147, t === 1800 ? mint : t === 3000 ? gold : muted, 9);
    }
    return fcp + ' ms FCP · ' + verdict + ' · ' + scripts + ' blocking scripts';
  },
  {
    compact: true,
    actions: [
      ['Toggle inline CSS', (a, b) => [a, 1 - b]],
      ['Defer all JS', (_, b) => [0, b]],
      ['Slow scripts', [4, 0, 680]],
    ],
    links: 'largest-contentful-paint resource-hints font-display',
  },
);

add(
  'Resource Hints|preload prefetch preconnect|fetchpriority',
  'Warm up connections or fetch the hero image ahead of discovery',
  'Compare preconnect, preload and prefetch on a loading waterfall',
  'Resource hints let HTML warn the browser early about critical origins, high-priority hero assets, or likely next-page navigations so networking overlaps with parsing.',
  'Is the hero asset waiting for HTML parsing before fetching starts? Use preconnect for critical third-party origins, preload for the LCP asset and prefetch only for likely next routes.',
  [P('Hint', 'None|preconnect|preload hero|prefetch next', 2), R('RTT latency', 40, 240, 120, 'ms', 20)],
  (g, hint, rtt) => {
    const x0 = 76;
    const w = 324;
    const maxMs = 2000;
    const px = (ms) => x0 + (ms / maxMs) * w;
    const baseDone = 6 * rtt + 100;
    const hintName = ['None', 'preconnect', 'preload hero', 'prefetch next'][hint];
    let connStart = 2 * rtt;
    let connEnd = 4 * rtt;
    let heroStart = 4 * rtt;
    let heroEnd = 6 * rtt + 100;
    let badgeText = 'Saved 0 ms';
    let tone = muted;
    if (hint === 1) {
      connStart = 0.5 * rtt;
      connEnd = 2.5 * rtt;
      heroStart = 2.5 * rtt;
      heroEnd = 4.5 * rtt + 100;
      badgeText = '−' + Math.round(1.5 * rtt) + ' ms hero';
      tone = gold;
    } else if (hint === 2) {
      connStart = 0.5 * rtt;
      connEnd = 0.5 * rtt;
      heroStart = 0.5 * rtt;
      heroEnd = 2.5 * rtt + 100;
      badgeText = '−' + Math.round(3.5 * rtt) + ' ms hero';
      tone = mint;
    } else if (hint === 3) {
      badgeText = 'Next nav −' + 2 * rtt + ' ms';
      tone = lilac;
    }
    g.txt('Hint: ' + hintName + ' · RTT ' + rtt + ' ms', 14, 19, white, 10.5, 'left', 250);
    pill(g, 286, 10, 114, 19, badgeText, tone, ink, 9);
    g.txt('HTML', 68, 44, white, 10, 'right', 60);
    g.r(x0, 36, px(rtt) - x0, 16, blue, 3);
    g.r(px(rtt), 36, px(2 * rtt) - px(rtt), 16, fade(blue, 0.5), 3);
    g.txt('parse', (px(rtt) + px(2 * rtt)) / 2, 44, white, 7.5, 'center', Math.max(12, px(rtt) - x0));
    g.txt('No hint', 68, 70, muted, 9.5, 'right', 60);
    g.r(px(2 * rtt), 63, px(4 * rtt) - px(2 * rtt), 14, fade(muted, 0.2), 3, fade(muted, 0.45), 1);
    g.r(px(4 * rtt), 63, px(baseDone) - px(4 * rtt), 14, fade(muted, 0.28), 3, fade(muted, 0.5), 1);
    g.txt(baseDone + 'ms', px(baseDone) + 4, 70, muted, 8, 'left', 40);
    g.txt('With hint', 68, 96, white, 10, 'right', 60);
    if (connEnd > connStart) {
      g.r(px(connStart), 88, px(connEnd) - px(connStart), 16, gold, 3);
      if (px(connEnd) - px(connStart) > 28) g.txt('TLS', (px(connStart) + px(connEnd)) / 2, 96, ink, 8);
    }
    g.r(px(heroStart), 88, px(heroEnd) - px(heroStart), 16, hint === 2 ? mint : blue, 3);
    g.txt('Hero', (px(heroStart) + px(heroEnd)) / 2, 96, ink, 8, 'center', Math.max(14, px(heroEnd) - px(heroStart) - 4));
    if (heroEnd < baseDone) {
      g.p(
        [
          [px(heroEnd), 107],
          [px(baseDone), 107],
        ],
        tone,
        1.8,
      );
      g.txt('−' + (baseDone - heroEnd) + 'ms', (px(heroEnd) + px(baseDone)) / 2, 114, tone, 8);
    }
    g.txt('Next route', 68, 126, hint === 3 ? lilac : muted, 9.5, 'right', 60);
    if (hint === 3) {
      const ps = Math.min(baseDone + 60, maxMs - 220);
      const pe = Math.min(ps + 2 * rtt + 80, maxMs);
      g.r(px(ps), 119, px(pe) - px(ps), 14, lilac, 3);
      g.txt('idle', (px(ps) + px(pe)) / 2, 126, ink, 8);
    } else {
      g.r(px(baseDone + 40), 119, 64, 14, fade(muted, 0.08), 3, fade(muted, 0.25), 0.9);
      g.txt('not queued', px(baseDone + 40) + 32, 126, muted, 7.5);
    }
    for (const t of [0, 500, 1000, 1500, 2000]) {
      g.txt(t + 'ms', px(t), 144, muted, 8.5);
    }
    return hintName + ' · RTT ' + rtt + ' ms · ' + badgeText;
  },
  {
    actions: [
      ['Next hint', (a) => [(a + 1) % 4]],
      ['High RTT (200 ms)', (a) => [a, 200]],
    ],
    links: 'largest-contentful-paint critical-rendering-path time-to-first-byte',
  },
);

add(
  'Font Display|FOUT|FOIT|flash of invisible text',
  'Decide whether text waits invisibly or renders in a fallback font',
  'Compare font-display block, swap, fallback and optional',
  'The CSS font-display property balances blank text (FOIT) against font swapping (FOUT) while a webfont downloads, controlling how long the browser waits before showing a fallback.',
  'Does a slow webfont leave headlines invisible? Pick swap for immediate readability, or fallback/optional with matched metrics to avoid late layout shifts.',
  [P('font-display', 'block|swap|fallback|optional', 1), R('Font load time', 80, 1200, 420, 'ms', 20)],
  (g, mode, load) => {
    const names = ['block', 'swap', 'fallback', 'optional'];
    const notes = ['Blank until loaded', 'Fallback then swap', 'Swap ≤ 600 ms (simplified)', 'Use only if ≤ 100 ms'];
    const x0 = 20;
    const w = 378;
    const maxMs = 1400;
    const px = (ms) => x0 + (ms / maxMs) * w;
    g.r(20, 15, 9, 9, pink, 2);
    g.txt('Blank (FOIT)', 33, 19.5, muted, 8.5, 'left', 70);
    g.r(108, 15, 9, 9, gold, 2);
    g.txt('Fallback (FOUT)', 121, 19.5, muted, 8.5, 'left', 82);
    g.r(210, 15, 9, 9, mint, 2);
    g.txt('Webfont', 223, 19.5, muted, 8.5, 'left', 54);
    g.txt(notes[mode], 398, 19.5, white, 8.5, 'right', 130);
    const segs = [];
    if (mode === 0) {
      segs.push([0, load, pink, 'invisible'], [load, maxMs, mint, 'webfont']);
    } else if (mode === 1) {
      segs.push([0, load, gold, 'fallback'], [load, maxMs, mint, 'webfont']);
    } else if (mode === 2) {
      const blk = Math.min(100, load);
      segs.push([0, blk, pink, '']);
      if (load <= 600) {
        if (load > 100) segs.push([100, load, gold, 'fallback']);
        segs.push([load, maxMs, mint, 'webfont']);
      } else {
        segs.push([100, maxMs, gold, 'stays fallback']);
      }
    } else {
      const blk = Math.min(100, load);
      segs.push([0, blk, pink, '']);
      segs.push([blk, maxMs, load <= 100 ? mint : gold, load <= 100 ? 'webfont' : 'stays fallback']);
    }
    for (const [s, e, col, lbl] of segs) {
      const sw = px(e) - px(s);
      if (sw < 1) continue;
      g.r(px(s), 34, sw, 28, col, 3);
      if (lbl && sw > 44) g.txt(lbl, px(s) + sw / 2, 48, ink, 9, 'center', sw - 6);
    }
    const lx = px(load);
    g.p(
      [
        [lx, 30],
        [lx, 66],
      ],
      white,
      2,
    );
    handle(g, lx, 48, white);
    for (const t of [0, 100, 600, 1000, 1400]) {
      g.txt(t + 'ms', px(t), 75, muted, 8.5);
    }
    const stateAt = (t) => {
      if (mode === 0) return t < load ? 'blank' : 'web';
      if (mode === 1) return t < load ? 'sys' : 'web';
      if (mode === 2) return t < Math.min(100, load) ? 'blank' : t < load || load > 600 ? 'sys' : 'web';
      return t < Math.min(100, load) ? 'blank' : load <= 100 ? 'web' : 'sys';
    };
    const times = [
      [60, 'At 60 ms'],
      [300, 'At 300 ms'],
      [1200, 'At 1200 ms'],
    ];
    times.forEach(([t, title], i) => {
      const cx = 20 + i * 130;
      const st = stateAt(t);
      const col = st === 'blank' ? pink : st === 'sys' ? gold : mint;
      card(g, cx, 88, 118, 58, fade(col, 0.55), '#121a2b', 7);
      g.txt(title, cx + 59, 100, muted, 8.5);
      if (st === 'blank') {
        g.r(cx + 22, 111, 74, 15, fade(pink, 0.08), 3, fade(pink, 0.5), 1);
        g.txt('(invisible)', cx + 59, 118.5, pink, 8);
      } else if (st === 'sys') {
        g.txt('Headline', cx + 59, 119, white, 14, 'center', 100, 'Georgia, serif');
      } else {
        g.txt('Headline', cx + 59, 119, mint, 14.5, 'center', 100, 'DM');
      }
      g.txt(st === 'blank' ? 'FOIT' : st === 'sys' ? 'system' : 'webfont', cx + 59, 136, col, 8.5);
    });
    const used = stateAt(1200) === 'web' ? 'webfont used' : 'stays fallback';
    return 'font-display: ' + names[mode] + ' · ' + load + ' ms · ' + used;
  },
  {
    tip: 'Drag the white marker sideways to change font load time.',
    point: (x, _, oa) => [oa, clamp(((x - 20) / 378) * 1400, 80, 1200)],
    actions: [
      ['Next mode', (a) => [(a + 1) % 4]],
      ['Cached (80 ms)', (a) => [a, 80]],
    ],
    links: 'cumulative-layout-shift critical-rendering-path',
  },
);

add(
  'Mobile-First Indexing|mobile parity|mobile crawler',
  'Check whether content hidden on mobile vanishes from search',
  'Keep desktop and mobile content and schema equal for Googlebot',
  'With mobile-first indexing, search engines crawl and rank your page from its smartphone view. Content blocks or structured data served only on desktop are absent from the index.',
  'Are all core content blocks and JSON-LD present in the mobile DOM? Maintain content, heading and structured-data parity between mobile and desktop.',
  [R('Hidden on mobile', 0, 4, 2, 'blocks'), P('Structured data', 'Both views|Desktop only', 0)],
  (g, hidden, deskOnly) => {
    const kept = 4 - hidden;
    const blocks = ['Hero copy', 'Specs table', 'Reviews', 'FAQ section'];
    const parity = hidden === 0 && deskOnly === 0;
    card(g, 12, 12, 144, 136, fade(muted, 0.45), '#182136', 8);
    g.txt('Desktop · 4/4', 84, 24, muted, 9.5);
    blocks.forEach((name, i) => {
      const lost = i >= kept;
      g.r(22, 34 + i * 21, 124, 16, fade(lost ? pink : blue, lost ? 0.14 : 0.22), 3, fade(lost ? pink : blue, 0.5), 1);
      g.txt(name, 84, 42 + i * 21, lost ? muted : white, 9, 'center', 114);
    });
    pill(g, 28, 122, 112, 18, 'JSON-LD ✓', fade(mint, 0.2), mint, 8.5, fade(mint, 0.5));
    card(g, 174, 12, 92, 136, fade(mint, 0.7), '#182136', 12);
    g.r(208, 17, 24, 3, fade(muted, 0.5), 1.5);
    g.txt('Mobile · ' + kept + '/4', 220, 27, mint, 9);
    blocks.forEach((name, i) => {
      const lost = i >= kept;
      g.r(
        183,
        36 + i * 20,
        74,
        15,
        lost ? fade(pink, 0.08) : fade(mint, 0.24),
        3,
        fade(lost ? pink : mint, 0.65),
        1,
      );
      g.txt(lost ? 'hidden' : name.split(' ')[0], 220, 43.5 + i * 20, lost ? pink : white, 8.5, 'center', 66);
    });
    pill(
      g,
      183,
      121,
      74,
      18,
      deskOnly ? 'JSON-LD ✗' : 'JSON-LD ✓',
      fade(deskOnly ? pink : mint, 0.2),
      deskOnly ? pink : mint,
      8.5,
      fade(deskOnly ? pink : mint, 0.6),
    );
    g.arrow(268, 80, 290, 80, mint);
    g.txt('crawls', 279, 70, mint, 7.5);
    const itone = parity ? mint : kept === 0 ? pink : gold;
    card(g, 292, 12, 116, 136, fade(itone, 0.65), '#121a2b', 8);
    g.txt('Search index', 350, 26, white, 10.5);
    g.txt('from mobile', 350, 38, muted, 8.5);
    g.txt(kept + ' / 4', 350, 68, itone, 26);
    g.txt('blocks indexed', 350, 89, muted, 9);
    pill(
      g,
      302,
      102,
      96,
      18,
      deskOnly ? 'Schema: Lost' : 'Schema: Kept',
      fade(deskOnly ? pink : mint, 0.2),
      deskOnly ? pink : mint,
      8.5,
      fade(deskOnly ? pink : mint, 0.6),
    );
    pill(g, 302, 124, 96, 17, parity ? 'Full parity' : 'Lost ' + hidden + ' blk', itone, ink, 8.5);
    return kept + '/4 blocks indexed · schema ' + (deskOnly ? 'lost (desktop only)' : 'kept');
  },
  {
    actions: [
      ['Full parity', [0, 0]],
      ['Toggle schema', (a, b) => [a, 1 - b]],
    ],
    links: 'structured-data title-tag',
  },
);
