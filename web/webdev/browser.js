import {
  collection,
  R,
  P,
  percent,
  clamp,
  round,
  fade,
  handle,
  card,
  pill,
  segToggle,
  meter,
  tag,
  dashLine,
  white,
  muted,
  mint,
  gold,
  blue,
  pink,
  lilac,
  ink,
} from './kit.js';

const add = collection('web', 'Browser & rendering');

function stepBadge(g, x, y, num, color) {
  g.d(x, y, 7, color);
  g.txt(String(num), x, y + 0.4, ink, 8.2, 'center', 12);
}

// 1. Event Loop
const LOOP_WITH_PROMISE = [
  { stack: ['script'], micro: [], macro: [], out: [], note: 'Start main script' },
  { stack: ["log('1')"], micro: [], macro: [], out: ['1'], note: "Run sync log('1')" },
  { stack: ['setTimeout'], micro: [], macro: ["cb('4')"], out: ['1'], note: 'Queue macrotask 4' },
  { stack: ['Promise.then'], micro: ["cb('3')"], macro: ["cb('4')"], out: ['1'], note: 'Queue microtask 3' },
  { stack: ["log('2')"], micro: ["cb('3')"], macro: ["cb('4')"], out: ['1', '2'], note: 'Sync ends · stack empties' },
  { stack: ["cb('3')"], micro: [], macro: ["cb('4')"], out: ['1', '2', '3'], note: 'Drain microtask first!' },
  { stack: ["cb('4')"], micro: [], macro: [], out: ['1', '2', '3', '4'], note: 'Run next macrotask' },
];

const LOOP_NO_PROMISE = [
  { stack: ['script'], micro: [], macro: [], out: [], note: 'Start script (no Promise)' },
  { stack: ["log('1')"], micro: [], macro: [], out: ['1'], note: "Run sync log('1')" },
  { stack: ['setTimeout'], micro: [], macro: ["cb('4')"], out: ['1'], note: 'Queue macrotask 4' },
  { stack: ["log('2')"], micro: [], macro: ["cb('4')"], out: ['1', '2'], note: "Run sync log('2')" },
  { stack: [], micro: [], macro: ["cb('4')"], out: ['1', '2'], note: 'Check microtasks (empty)' },
  { stack: ["cb('4')"], micro: [], macro: [], out: ['1', '2', '4'], note: 'Run macrotask 4' },
  { stack: [], micro: [], macro: [], out: ['1', '2', '4'], note: 'Idle · queues drained' },
];

add(
  'Event Loop|call stack|microtask queue|macrotask queue',
  'Understand why Promise callbacks always run before setTimeout(0)',
  'Trace the JavaScript call stack, microtask queue, and macrotask queue order',
  'The JavaScript event loop runs synchronous code on the call stack until empty, then drains every queued microtask (such as Promise.then) before picking the next macrotask (such as setTimeout or a click handler).',
  'Does the code rely on setTimeout running before a resolved Promise? Remember that microtasks always drain completely after the call stack clears, before the next macrotask executes.',
  [R('Tick step', 0, 6, 3), P('Include Promise', 'Yes (microtask)|No (timeout only)', 0)],
  (g, step, noPromise) => {
    const trace = noPromise ? LOOP_NO_PROMISE : LOOP_WITH_PROMISE;
    const state = trace[clamp(Math.round(step), 0, 6)];

    // Top bar
    pill(g, 16, 8, 52, 19, 'Step ' + step + '/6', fade(blue, 0.22), blue, 8.2, fade(blue, 0.6));
    g.txt(state.note, 76, 17.5, white, 9, 'left', 178);
    segToggle(g, 260, 8, 144, 19, ['+ Promise', 'No Promise'], noPromise, noPromise ? gold : mint, 8.1);

    // Three queue columns
    const cols = [
      { title: 'Call Stack', items: state.stack, color: blue, hint: 'runs synchronously' },
      { title: 'Microtasks', items: state.micro, color: mint, hint: 'drains completely first' },
      { title: 'Macrotasks', items: state.macro, color: gold, hint: 'one per loop turn' },
    ];
    cols.forEach((col, i) => {
      const cx = 18 + i * 131;
      const cw = 122;
      const active = col.items.length > 0;
      card(g, cx, 34, cw, 72, active ? col.color : fade(muted, 0.32), active ? fade(col.color, 0.08) : '#0f1628', 7);
      g.txt(col.title, cx + cw / 2, 46, active ? col.color : muted, 9.2, 'center', cw - 12);
      if (active) {
        col.items.forEach((item, j) => {
          const iy = 58 + j * 22;
          g.r(cx + 12, iy, cw - 24, 22, col.color, 5);
          tag(g, cx + cw / 2, iy + 11.2, item, ink, 'center', cw - 30);
        });
      } else {
        g.r(cx + 16, 60, cw - 32, 18, null, 4, fade(muted, 0.25), 0.9);
        tag(g, cx + cw / 2, 69, 'empty', fade(muted, 0.65), 'center', cw - 36);
      }
      tag(g, cx + cw / 2, 95, col.hint, muted, 'center', cw - 10);
    });

    // Console output strip
    card(g, 18, 114, 384, 30, fade(muted, 0.35), '#0d1322', 6);
    tag(g, 28, 129, 'Console >', muted, 'left', 62);
    if (state.out.length === 0) {
      tag(g, 96, 129, '(no logs yet)', fade(muted, 0.6), 'left', 96);
    } else {
      state.out.forEach((val, i) => {
        const c = val === '3' ? mint : val === '4' ? gold : blue;
        pill(g, 94 + i * 32, 120, 26, 18, val, fade(c, 0.22), c, 9, fade(c, 0.7));
      });
    }
    const snippet = noPromise ? '1 · timeout(4) · 2' : '1 · timeout(4) · then(3) · 2';
    tag(g, 392, 129, snippet, fade(muted, 0.8), 'right', 158);

    const outStr = state.out.length ? state.out.join(', ') : 'none';
    return 'Step ' + step + '/6 · console: [' + outStr + ']';
  },
  {
    tip: 'Click Step to advance the tick, drag sideways to scrub steps, or toggle Promise.',
    point: (x, y, _oa, ob) => {
      if (y <= 30 && x >= 256) return [null, x < 332 ? 0 : 1];
      return [clamp(Math.round(((x - 18) / 384) * 6), 0, 6), ob];
    },
    actions: [
      ['Step', (a, b) => [(a + 1) % 7, b]],
      ['Reset', (a, b) => [0, b]],
      [(a, b) => (b ? 'Include Promise' : 'Timeout only'), (a, b) => [a, 1 - b]],
    ],
    links: 'layout-thrashing interaction-to-next-paint',
  },
);

// 2. Layout Thrashing
add(
  'Layout Thrashing|forced synchronous layout|read-write batching',
  'Stop janky loops caused by reading element sizes right after mutating styles',
  'Fix forced synchronous layout by batching DOM reads before DOM writes',
  'Reading a geometric property like offsetHeight immediately after changing a style forces the browser to recalculate layout synchronously mid-frame. Batching all reads before all writes collapses those passes into one.',
  'Does a loop alternate between writing styles and reading layout metrics? Group all DOM reads first, compute the new values in memory, then apply all DOM writes together in one batch.',
  [R('Loop iterations', 2, 6, 4), P('Order', 'Interleaved (thrash)|Batched read → write', 0)],
  (g, n, batched) => {
    const tone = batched ? mint : pink;
    const totalMs = batched ? round(3 + n * 0.5) : round(4 + n * 4.5);
    const overBudget = totalMs > 16.7;
    const maxMs = 36;

    // Header
    tag(g, 18, 17.5, 'Loop: ' + n + ' iterations', white, 'left', 140);
    segToggle(g, 200, 8, 204, 19, ['Interleaved', 'Batched R → W'], batched, tone, 8.2);

    // Waterfall frame
    card(g, 18, 34, 386, 86, fade(muted, 0.35), '#0e1526', 7);
    const x0 = 30;
    const bw = 360;
    const px = (ms) => x0 + (ms / maxMs) * bw;

    // 16.7 ms deadline
    const dx = px(16.7);
    g.r(dx, 36, x0 + bw - dx + 4, 82, fade(pink, 0.06), 3);
    dashLine(g, dx, 48, dx, 102, gold, 1.4, [3, 3]);
    tag(g, dx, 42, '16.7 ms (60 fps)', gold, 'center', 104);

    // Draw waterfall segments
    const by = 56;
    const bh = 28;
    let cursor = 0;
    const seg = (dur, color, label) => {
      const sx = px(cursor);
      const sw = (dur / maxMs) * bw;
      g.r(sx + 0.5, by, Math.max(1.5, sw - 1), bh, color, 2.5);
      if (label && sw >= 10) {
        g.txt(label, sx + sw / 2, by + bh / 2 + 0.3, ink, 8.2, 'center', sw - 2);
      }
      cursor += dur;
    };

    if (!batched) {
      seg(1.5, blue, 'JS');
      for (let i = 0; i < n; i++) {
        seg(0.8, gold, n <= 4 ? 'W' : '');
        seg(0.7, lilac, '');
        seg(3.0, pink, 'L');
      }
      seg(2.5, blue, 'P');
    } else {
      for (let i = 0; i < n; i++) seg(0.25, lilac, '');
      for (let i = 0; i < n; i++) seg(0.25, gold, '');
      seg(2.0, mint, 'L');
      seg(1.0, blue, '');
    }

    // Total cost readout marker
    const endX = px(totalMs);
    g.txt(totalMs.toFixed(1) + ' ms', endX + 6, by + bh / 2, overBudget ? pink : mint, 9, 'left', 48);

    // Legend row
    const legend = [
      [gold, 'W write'],
      [lilac, 'R read'],
      [batched ? mint : pink, 'L layout'],
      [blue, 'JS / paint'],
    ];
    legend.forEach(([c, text], i) => {
      const lx = 30 + i * 88;
      g.r(lx, 93, 8, 8, c, 2);
      tag(g, lx + 12, 97, text, muted, 'left', 68);
    });

    // Ticks
    for (const ms of [0, 10, 20, 30]) {
      tag(g, px(ms), 112, ms + 'ms', fade(muted, 0.75), ms === 0 ? 'left' : 'center', 34);
    }

    // Bottom summary pills
    const layoutText = batched ? '1 batched layout pass' : n + ' forced sync layouts';
    pill(g, 18, 127, 152, 19, layoutText, fade(tone, 0.2), tone, 8.3, fade(tone, 0.6));
    const verdict = overBudget ? 'Drops frames (>16.7ms)' : 'Fits 60 fps budget';
    pill(g, 250, 127, 154, 19, verdict, overBudget ? pink : mint, ink, 8.3);

    return (
      (batched ? 'Batched: 1 layout' : 'Interleaved: ' + n + ' layouts') +
      ' · ' +
      totalMs.toFixed(1) +
      ' ms'
    );
  },
  {
    tip: 'Drag sideways to adjust loop iterations, or toggle interleaved vs batched order.',
    point: (x, y, _oa, ob) => {
      if (y <= 30 && x >= 196) return [null, x < 302 ? 0 : 1];
      return [clamp(Math.round(2 + ((x - 30) / 360) * 4), 2, 6), ob];
    },
    actions: [
      [(a, b) => (b ? 'Interleave (thrash)' : 'Batch reads → writes'), (a, b) => [a, 1 - b]],
      ['6 iterations', (a, b) => [6, b]],
    ],
    links: 'paint-vs-composite interaction-to-next-paint reflow',
  },
);

// 3. Paint vs Composite
add(
  'Paint vs Composite|compositor layers|transform vs top left|will-change',
  'Pick CSS properties that animate smoothly on the GPU without repainting',
  'Why animating transform and opacity is faster than animating top and left',
  'Animating top or left triggers Layout, Paint, and Composite on the CPU every frame. Animating background-color skips Layout, while animating transform or opacity runs directly on the GPU compositor thread.',
  'Does the animation jitter under load because it mutates layout or paint properties? Animate transform and opacity instead of top, left, width, or background-color whenever possible.',
  [
    P('Animated property', 'top / left|background-color|transform / opacity', 2),
    R('Animated elements', 5, 60, 25, '', 5),
  ],
  (g, prop, count) => {
    const tone = [pink, gold, mint][prop];
    const activeStages = [
      [true, true, true, true],
      [true, false, true, true],
      [false, false, false, true],
    ][prop];
    const cost = [round(2.5 + count * 0.55), round(2.0 + count * 0.3), round(1.0 + count * 0.08)][prop];
    const fps = cost <= 16.7 ? 60 : Math.max(15, Math.round(1000 / cost));
    const over = cost > 16.7;

    // Header
    segToggle(g, 16, 8, 286, 19, ['top / left', 'background', 'transform'], prop, tone, 8.2);
    tag(g, 404, 17.5, count + ' elements', white, 'right', 90);

    // 4-stage pipeline
    const stages = ['JS', 'Layout', 'Paint', 'Composite'];
    const sw = 76;
    const gap = 26;
    stages.forEach((name, i) => {
      const sx = 19 + i * (sw + gap);
      const sy = 40;
      const sh = 36;
      const on = activeStages[i];
      if (i > 0) {
        g.arrow(sx - gap + 4, sy + sh / 2, sx - 4, sy + sh / 2, on && activeStages[i - 1] ? tone : fade(muted, 0.35));
      }
      g.r(sx, sy, sw, sh, on ? fade(tone, 0.22) : '#0f1628', 6, on ? tone : fade(muted, 0.28), on ? 1.5 : 1);
      g.txt(name, sx + sw / 2, sy + sh / 2, on ? white : fade(muted, 0.55), 9.4, 'center', sw - 8);
      if (!on) {
        tag(g, sx + sw / 2, sy + sh + 9, 'skipped', fade(muted, 0.6), 'center', 64);
      } else if (prop === 2 && i === 3) {
        tag(g, sx + sw / 2, sy + sh + 9, 'GPU fast lane', mint, 'center', 82);
      } else {
        tag(g, sx + sw / 2, sy + sh + 9, i === 3 ? 'GPU' : 'CPU', tone, 'center', 48);
      }
    });

    // Frame cost meter card
    card(g, 18, 98, 386, 48, fade(over ? pink : tone, 0.45), '#101728', 7);
    tag(g, 30, 110, 'Est. frame time', muted, 'left', 110);
    pill(
      g,
      272,
      102,
      120,
      16,
      cost.toFixed(1) + ' ms · ' + fps + ' fps',
      over ? pink : tone,
      ink,
      8.1,
    );

    const mx = 30;
    const mw = 362;
    const my = 123;
    const maxMs = 40;
    meter(g, mx, my, mw, 8, cost / maxMs, over ? pink : tone);
    const budgetX = mx + (16.7 / maxMs) * mw;
    dashLine(g, budgetX, my - 3, budgetX, my + 11, white, 1.3, [2, 2]);
    handle(g, mx + clamp((count - 5) / 55) * mw, my + 4, white);

    tag(g, mx, 139, '5 elems', fade(muted, 0.7), 'left', 52);
    tag(g, budgetX, 139, '16.7 ms', white, 'center', 54);
    tag(g, mx + mw, 139, '60 elems', fade(muted, 0.7), 'right', 56);

    const propLabel = ['top / left', 'background-color', 'transform / opacity'][prop];
    return propLabel + ' · ' + cost.toFixed(1) + ' ms (' + fps + ' fps)';
  },
  {
    tip: 'Click an animated property tab and drag along the meter to scale element count.',
    point: (x, y, oa, ob) => {
      if (y <= 32 && x <= 306) {
        return [clamp(Math.floor((x - 16) / (286 / 3)), 0, 2), ob];
      }
      return [oa, clamp(Math.round(5 + ((x - 30) / 362) * 55), 5, 60)];
    },
    actions: [
      ['Next property', (a, b) => [(a + 1) % 3, b]],
      ['50 elements', (a) => [a, 50]],
    ],
    links: 'layout-thrashing css-containment interaction-to-next-paint',
  },
);

// 4. Web Rendering Modes
const RENDER_MODES = [
  {
    name: 'CSR',
    warm: { ttfb: 120, fcp: 720, tti: 980, fresh: 'Client fetch', server: 'Static host', note: 'Empty HTML shell' },
    cold: { ttfb: 180, fcp: 1120, tti: 1480, fresh: 'Client fetch', server: 'Bundle miss', note: 'Cold JS download' },
  },
  {
    name: 'SSR',
    warm: { ttfb: 320, fcp: 480, tti: 860, fresh: 'Fresh / req', server: 'Per request', note: 'Warm DB cache' },
    cold: { ttfb: 680, fcp: 860, tti: 1260, fresh: 'Fresh (DB hit)', server: 'Heavy / req', note: 'Cold server query' },
  },
  {
    name: 'SSG',
    warm: { ttfb: 60, fcp: 200, tti: 520, fresh: 'At build time', server: 'CDN (0 work)', note: 'Built once' },
    cold: { ttfb: 140, fcp: 300, tti: 640, fresh: 'Stale till build', server: 'Origin miss', note: 'Rebuild needed' },
  },
  {
    name: 'ISR',
    warm: { ttfb: 70, fcp: 210, tti: 530, fresh: 'Cached · fresh', server: 'CDN hit', note: 'Within TTL' },
    cold: { ttfb: 90, fcp: 240, tti: 560, fresh: 'Stale · bg regen', server: 'Async rebuild', note: 'Revalidates in bg' },
  },
];

add(
  'Web Rendering Modes|CSR SSR SSG ISR|server-side rendering',
  'Compare CSR, SSR, SSG, and ISR across load speed and data freshness',
  'Choose between client-side rendering, SSR, static generation, and ISR',
  'Web rendering modes trade server work and freshness against first-paint latency. CSR shifts rendering to the browser, SSR builds HTML per request, SSG pre-renders at build time, and ISR serves cached HTML while regenerating stale pages in the background.',
  'Does the page need per-request freshness or instant CDN speed? Match each route to SSG, ISR, SSR, or CSR rather than forcing the entire application into one rendering mode.',
  [P('Strategy', 'CSR|SSR|SSG|ISR', 1), P('Cache state', 'Warm cache|Cold / stale', 0)],
  (g, modeIdx, cold) => {
    const mode = RENDER_MODES[modeIdx];
    const data = cold ? mode.cold : mode.warm;
    const tone = [gold, blue, mint, lilac][modeIdx];
    const maxMs = 1600;

    // Header
    segToggle(g, 16, 8, 218, 19, ['CSR', 'SSR', 'SSG', 'ISR'], modeIdx, tone, 8.3);
    segToggle(g, 242, 8, 162, 19, ['Warm cache', 'Cold / stale'], cold, cold ? gold : mint, 8.1);

    // Timeline chart
    card(g, 18, 34, 386, 76, fade(muted, 0.35), '#0e1526', 7);
    const x0 = 64;
    const cw = 290;
    const px = (ms) => x0 + (ms / maxMs) * cw;

    const rows = [
      { label: 'TTFB', val: data.ttfb, color: blue, y: 44 },
      { label: 'FCP', val: data.fcp, color: mint, y: 62 },
      { label: 'TTI', val: data.tti, color: lilac, y: 80 },
    ];
    rows.forEach((row) => {
      g.txt(row.label, x0 - 8, row.y + 6, white, 8.8, 'right', 38);
      g.r(x0, row.y, cw, 12, '#1a2338', 3);
      const bw = Math.max(4, (row.val / maxMs) * cw);
      g.r(x0, row.y, bw, 12, row.color, 3);
      tag(g, x0 + bw + 5, row.y + 6, row.val + ' ms', row.color, 'left', 44);
    });

    // Background regeneration segment for stale ISR
    if (modeIdx === 3 && cold === 1) {
      const rx = px(data.ttfb) + 52;
      const rw = 108;
      g.r(rx, 44, rw, 12, fade(gold, 0.16), 3, gold, 1);
      tag(g, rx + rw / 2, 50, 'bg regenerate', gold, 'center', rw - 8);
    }

    // Scale ticks
    for (const ms of [0, 400, 800, 1200, 1600]) {
      tag(g, px(ms), 101, ms + 'ms', fade(muted, 0.72), ms === 0 ? 'left' : 'center', 40);
    }

    // Bottom info cards
    card(g, 18, 117, 188, 29, fade(cold && modeIdx >= 2 ? gold : tone, 0.45), '#101728', 6);
    tag(g, 28, 131.5, 'Freshness', muted, 'left', 58);
    pill(
      g,
      90,
      122,
      108,
      19,
      data.fresh,
      fade(cold && modeIdx >= 2 ? gold : tone, 0.2),
      cold && modeIdx >= 2 ? gold : tone,
      8,
      fade(cold && modeIdx >= 2 ? gold : tone, 0.55),
    );

    card(g, 216, 117, 188, 29, fade(muted, 0.35), '#101728', 6);
    tag(g, 226, 131.5, 'Server', muted, 'left', 46);
    pill(g, 278, 122, 118, 19, data.server, fade(blue, 0.18), white, 8, fade(blue, 0.45));

    return (
      mode.name +
      ' (' +
      (cold ? 'cold' : 'warm') +
      ') · TTFB ' +
      data.ttfb +
      ' · FCP ' +
      data.fcp +
      ' · TTI ' +
      data.tti +
      ' ms'
    );
  },
  {
    tip: 'Click a rendering strategy or toggle warm vs cold/stale cache state.',
    point: (x, y, oa, ob) => {
      if (y <= 32) {
        if (x < 238) return [clamp(Math.floor((x - 16) / (218 / 4)), 0, 3), ob];
        return [oa, x < 323 ? 0 : 1];
      }
      return [(oa + 1) % 4, ob];
    },
    actions: [
      ['Next mode', (a, b) => [(a + 1) % 4, b]],
      [(a, b) => (b ? 'Warm cache' : 'Cold / stale'), (a, b) => [a, 1 - b]],
    ],
    links: 'hydration time-to-first-byte largest-contentful-paint',
  },
);

// 5. Hydration
add(
  'Hydration|SSR hydration|hydration mismatch|selective hydration',
  'See the inert gap before JS attaches listeners and how mismatches break it',
  'Fix a React hydration mismatch error caused by differing server and client HTML',
  'Hydration attaches JavaScript event listeners and state onto server-rendered HTML without rebuilding the DOM. During the uncanny valley before JS loads, visible controls are inert; if client markup differs from SSR HTML, a mismatch forces a re-render.',
  'Does the server HTML match the initial client render and hydrate quickly? Avoid nondeterministic values like Date.now() or Math.random() during initial render, and defer heavy below-the-fold bundles.',
  [percent('Load timeline', 45), P('Server vs client', 'Matching HTML|Mismatch (date/random)', 0)],
  (g, progress, mismatch) => {
    const t = progress / 100;
    const isBlank = progress < 15;
    const isInert = progress >= 15 && progress < 70;
    const isReady = progress >= 70;
    const stateTone = isBlank ? blue : isInert ? gold : mismatch ? pink : mint;

    // Header
    tag(g, 18, 17.5, 'Timeline: ' + progress + '%', white, 'left', 120);
    segToggle(g, 200, 8, 204, 19, ['Matching HTML', 'Mismatch'], mismatch, mismatch ? pink : mint, 8.2);

    // Phase bar
    const bx = 20;
    const by = 36;
    const bw = 380;
    const bh = 22;
    const w1 = bw * 0.15;
    const w2 = bw * 0.55;
    const w3 = bw * 0.3;

    g.r(bx, by, w1 - 1, bh, fade(blue, isBlank ? 0.45 : 0.2), 4, fade(blue, 0.7), 1);
    g.r(bx + w1, by, w2 - 1, bh, fade(gold, isInert ? 0.42 : 0.16), 2, fade(gold, 0.7), 1);
    const p3Color = mismatch ? pink : mint;
    g.r(bx + w1 + w2, by, w3, bh, fade(p3Color, isReady ? 0.42 : 0.16), 4, fade(p3Color, 0.7), 1);

    tag(g, bx + w1 / 2, by + bh / 2, 'HTML', white, 'center', w1 - 6);
    tag(g, bx + w1 + w2 / 2, by + bh / 2, 'Uncanny valley (inert!)', isInert ? white : muted, 'center', w2 - 10);
    tag(g, bx + w1 + w2 + w3 / 2, by + bh / 2, isReady && mismatch ? 'Re-render' : 'Interactive', isReady ? white : muted, 'center', w3 - 8);

    // Milestone ticks
    tag(g, bx, 67, '0%', muted, 'left', 26);
    tag(g, bx + w1, 67, '15% Paint', blue, 'center', 58);
    tag(g, bx + w1 + w2, 67, '70% Hydrated', p3Color, 'center', 78);
    tag(g, bx + bw, 67, '100%', muted, 'right', 32);

    // Playhead
    const hx = bx + t * bw;
    g.p(
      [
        [hx, by - 3],
        [hx, by + bh + 3],
      ],
      white,
      2,
    );
    handle(g, hx, by + bh / 2, stateTone);

    // Bottom detail panel: interactive button + SSR/CSR diff
    card(g, 20, 77, 174, 68, fade(stateTone, 0.5), '#101728', 7);
    tag(g, 107, 89, 'Rendered button', muted, 'center', 120);
    if (isBlank) {
      g.r(56, 98, 102, 20, fade(muted, 0.15), 5, fade(muted, 0.3), 1);
      tag(g, 107, 108, 'streaming...', muted, 'center', 90);
      tag(g, 107, 132, 'Waiting for HTML', blue, 'center', 148);
    } else if (isInert) {
      pill(g, 56, 98, 102, 21, 'Buy now', fade(gold, 0.28), white, 9, gold);
      pill(g, 42, 124, 130, 15, 'No listener yet', gold, ink, 7.8);
    } else {
      pill(g, 56, 98, 102, 21, 'Buy now', mint, ink, 9);
      pill(g, 52, 124, 110, 15, 'Interactive', fade(mint, 0.24), mint, 7.8, fade(mint, 0.7));
    }

    // SSR vs CSR diff card
    const diffColor = mismatch ? (isReady ? pink : gold) : mint;
    card(g, 206, 77, 194, 68, fade(diffColor, mismatch && isReady ? 0.8 : 0.4), '#101728', 7);
    tag(g, 218, 89, 'SSR vs CSR markup', muted, 'left', 140);
    pill(g, 218, 98, 78, 18, 'SSR "12:01"', fade(blue, 0.2), blue, 7.9, fade(blue, 0.5));
    pill(
      g,
      308,
      98,
      80,
      18,
      mismatch ? 'CSR "12:02"' : 'CSR "12:01"',
      fade(mismatch ? pink : mint, 0.2),
      mismatch ? pink : mint,
      7.9,
      fade(mismatch ? pink : mint, 0.6),
    );
    g.txt(mismatch ? '≠' : '=', 302, 107, mismatch ? pink : mint, 11, 'center', 12);

    if (mismatch && isReady) {
      pill(g, 218, 122, 170, 17, 'Mismatch · subtree re-rendered', pink, ink, 7.7);
    } else if (mismatch) {
      tag(g, 303, 131, 'Will mismatch at 70% hydration', gold, 'center', 176);
    } else {
      tag(g, 303, 131, isReady ? 'DOM reused · listeners attached' : 'Markup matches · ready to attach', mint, 'center', 176);
    }

    if (isBlank) return 'HTML arriving (' + progress + '%) · ' + (mismatch ? 'mismatch queued' : 'matching');
    if (isInert) return 'Uncanny valley (' + progress + '%) · inert until JS loads';
    return mismatch ? 'Hydration mismatch at ' + progress + '% · subtree re-rendered' : 'Hydrated (' + progress + '%) · interactive & reused';
  },
  {
    tip: 'Drag sideways along the timeline to scrub load progress, or toggle HTML mismatch.',
    point: (x, y, _oa, ob) => {
      if (y <= 30 && x >= 196) return [null, x < 302 ? 0 : 1];
      return [clamp(Math.round(((x - 20) / 380) * 100), 0, 100), ob];
    },
    actions: [
      ['Uncanny valley', (a, b) => [45, b]],
      ['Hydrated (85%)', (a, b) => [85, b]],
      [(a, b) => (b ? 'Match HTML' : 'Trigger mismatch'), (a, b) => [a, 1 - b]],
    ],
    links: 'web-rendering-modes progressive-enhancement interaction-to-next-paint',
  },
);

// 6. List Virtualization
add(
  'List Virtualization|windowing|virtual scrolling',
  'Render ten thousand rows smoothly by mounting only the visible window',
  'Fix a sluggish long list by virtualizing DOM nodes with top and bottom spacers',
  'List virtualization mounts only the rows inside the scroll viewport plus a small overscan buffer, using empty top and bottom spacer elements to preserve the total scrollbar height regardless of dataset size.',
  'Is a long list rendering thousands of offscreen DOM nodes? Virtualize the list so only visible rows plus a small overscan buffer are mounted, paired with spacer heights or CSS transforms.',
  [R('Total rows', 100, 10000, 2000, 'rows', 100), P('Strategy', 'Render all DOM|Virtualized window', 1)],
  (g, total, virt) => {
    const tone = virt ? mint : pink;
    const windowRows = Math.min(total, 14);
    const nodes = virt ? windowRows : total;
    const memMb = virt ? round(0.18 + total * 0.00018) : round(total * 0.0016);
    const rowPx = 40;
    const topRows = virt ? Math.min(Math.floor(total * 0.12), Math.max(0, total - windowRows)) : 0;
    const botRows = Math.max(0, total - topRows - windowRows);

    // Header
    tag(g, 18, 17.5, total.toLocaleString('en-US') + ' total rows', white, 'left', 160);
    segToggle(g, 200, 8, 204, 19, ['Render all DOM', 'Virtualized'], virt, tone, 8.2);

    // Left scroll track visual
    card(g, 20, 35, 178, 110, fade(muted, 0.35), '#0e1526', 7);
    const tx = 30;
    const ty = 43;
    const tw = 74;
    const th = 94;
    g.r(tx, ty, tw, th, '#131c31', 4, fade(muted, 0.35), 1);

    if (virt) {
      const topH = 18;
      const winH = clamp((windowRows / total) * th * 6, 18, 30);
      const winY = ty + topH;
      const botY = winY + winH;
      const botH = ty + th - botY;

      // Top spacer
      g.r(tx + 3, ty + 2, tw - 6, topH - 3, fade(muted, 0.08), 2, fade(muted, 0.28), 0.7);
      tag(g, tx + tw + 8, ty + topH / 2, 'Top: ' + (topRows * rowPx).toLocaleString('en-US') + 'px', muted, 'left', 84);

      // Mounted window (10 visible + 4 overscan)
      g.r(tx + 2, winY, tw - 4, winH, fade(mint, 0.28), 3, mint, 1.4);
      g.r(tx + 4, winY + 4, tw - 8, winH - 8, fade(mint, 0.72), 2);
      tag(g, tx + tw + 8, winY + winH / 2, '10 + 4 overscan', mint, 'left', 86);

      // Bottom spacer
      g.r(tx + 3, botY + 2, tw - 6, botH - 4, fade(muted, 0.08), 2, fade(muted, 0.28), 0.7);
      tag(g, tx + tw + 8, botY + botH / 2 - 5, 'Bottom spacer', muted, 'left', 84);
      tag(g, tx + tw + 8, botY + botH / 2 + 6, (botRows * rowPx).toLocaleString('en-US') + 'px', fade(muted, 0.8), 'left', 84);
    } else {
      // Densely packed DOM nodes
      const lines = 22;
      for (let i = 0; i < lines; i++) {
        g.r(tx + 4, ty + 3 + i * 4.1, tw - 8, 2.6, fade(pink, i < 5 ? 0.85 : 0.45), 1);
      }
      g.r(tx + 1, ty + 2, tw - 2, 22, null, 3, white, 1.3);
      tag(g, tx + tw + 8, ty + 14, 'Viewport (10)', white, 'left', 84);
      tag(g, tx + tw + 8, ty + 52, (total - 10).toLocaleString('en-US') + ' offscreen', pink, 'left', 84);
      tag(g, tx + tw + 8, ty + 64, 'all in DOM!', fade(pink, 0.8), 'left', 84);
    }

    // Right twin KPI gauges
    card(g, 210, 35, 192, 41, fade(tone, 0.45), '#101728', 7);
    tag(g, 222, 46, 'DOM nodes mounted', muted, 'left', 120);
    g.txt(nodes.toLocaleString('en-US'), 390, 46, tone, 12, 'right', 64);
    meter(g, 222, 60, 168, 7, nodes / 10000, tone);

    card(g, 210, 82, 192, 41, fade(tone, 0.35), '#101728', 7);
    tag(g, 222, 93, 'Est. memory', muted, 'left', 100);
    g.txt(memMb.toFixed(2) + ' MB', 390, 93, virt ? blue : pink, 11.5, 'right', 76);
    meter(g, 222, 107, 168, 7, memMb / 16, virt ? blue : pink);

    // Bottom right slider for total rows
    const frac = (total - 100) / 9900;
    meter(g, 214, 134, 184, 5, frac, white);
    handle(g, 214 + frac * 184, 136.5, white);
    tag(g, 214, 146, '100', fade(muted, 0.7), 'left', 30);
    tag(g, 398, 146, '10,000', fade(muted, 0.7), 'right', 42);

    return virt
      ? 'Virtualized: ' + nodes + ' DOM nodes for ' + total.toLocaleString('en-US') + ' rows'
      : 'Render all: ' + nodes.toLocaleString('en-US') + ' DOM nodes (' + memMb.toFixed(1) + ' MB)';
  },
  {
    tip: 'Drag the bottom-right slider to change row count, or toggle virtualization.',
    point: (x, y, oa, ob) => {
      if (y <= 30 && x >= 196) return [null, x < 302 ? 0 : 1];
      return [clamp(Math.round(100 + ((x - 214) / 184) * 9900), 100, 10000), ob];
    },
    actions: [
      [(a, b) => (b ? 'Render all DOM' : 'Virtualize'), (a, b) => [a, 1 - b]],
      ['10,000 rows', (a, b) => [10000, b]],
    ],
    links: 'css-containment pagination cursor-pagination',
  },
);

// 7. Code Splitting
const CHUNKS = [
  { name: 'core', kb: 110, color: blue },
  { name: 'charts', kb: 140, color: mint },
  { name: 'editor', kb: 130, color: lilac },
  { name: 'admin', kb: 100, color: gold },
];

add(
  'Code Splitting|dynamic import|tree shaking|lazy chunk',
  'Download only the JavaScript needed for the current route and lazy-load the rest',
  'Reduce initial JS bundle size with route-based code splitting and dynamic import',
  'Code splitting breaks a monolithic JavaScript bundle into smaller chunks loaded on demand via dynamic import(). Visitors pay the download and parse cost only for the routes they actually open.',
  'Are first-time visitors downloading code for routes they never visit? Split route bundles with dynamic import() so only the core shell and active route load upfront.',
  [P('Bundling', 'Single bundle|Route-split chunks', 1), R('Visited routes', 1, 4, 1, 'routes')],
  (g, split, visited) => {
    const totalKb = 480;
    const usedKb = CHUNKS.slice(0, visited).reduce((sum, c) => sum + c.kb, 0);
    const loadedKb = split ? usedKb : totalKb;
    const savedKb = totalKb - loadedKb;
    const unusedKb = loadedKb - usedKb;
    const tone = split ? mint : pink;

    // Header
    segToggle(g, 16, 8, 214, 19, ['Single bundle', 'Route-split'], split, tone, 8.2);
    tag(g, 404, 17.5, 'Visited: ' + visited + ' / 4 routes', white, 'right', 150);

    // Chunks area
    const ax = 20;
    const ay = 36;
    const aw = 380;
    const ah = 58;

    if (!split) {
      g.r(ax, ay, aw, ah, fade(pink, 0.14), 8, pink, 1.5);
      tag(g, ax + 10, ay + 11, 'bundle.js · 480 KB downloaded upfront', pink, 'left', 260);
      let cx = ax + 8;
      const innerW = aw - 16;
      CHUNKS.forEach((ch, i) => {
        const cw = (ch.kb / totalKb) * innerW - 3;
        const used = i < visited;
        g.r(cx, ay + 21, cw, 29, used ? fade(pink, 0.45) : fade(pink, 0.18), 4, fade(pink, used ? 0.9 : 0.45), 1);
        g.txt(ch.name, cx + cw / 2, ay + 31, white, 8.8, 'center', cw - 6);
        tag(g, cx + cw / 2, ay + 42, ch.kb + ' KB', used ? white : muted, 'center', cw - 6);
        cx += cw + 4;
      });
    } else {
      const gap = 8;
      const innerW = aw - gap * 3;
      let cx = ax;
      CHUNKS.forEach((ch, i) => {
        const cw = (ch.kb / totalKb) * innerW;
        const loaded = i < visited;
        g.r(
          cx,
          ay + 4,
          cw,
          50,
          loaded ? fade(mint, 0.2) : '#0f1628',
          7,
          loaded ? mint : fade(muted, 0.35),
          loaded ? 1.5 : 1,
        );
        g.txt(ch.name + '.js', cx + cw / 2, ay + 19, loaded ? white : muted, 8.8, 'center', cw - 6);
        tag(g, cx + cw / 2, ay + 32, ch.kb + ' KB', loaded ? mint : fade(muted, 0.7), 'center', cw - 6);
        tag(g, cx + cw / 2, ay + 44, loaded ? 'loaded' : 'deferred', loaded ? white : fade(muted, 0.55), 'center', cw - 6);
        cx += cw + gap;
      });
    }

    // Bottom summary card
    card(g, 20, 102, 380, 44, fade(tone, 0.4), '#101728', 7);
    tag(g, 32, 114, 'Downloaded: ' + loadedKb + ' / ' + totalKb + ' KB', white, 'left', 190);
    if (split) {
      const pct = Math.round((savedKb / totalKb) * 100);
      pill(g, 260, 106, 128, 17, savedKb > 0 ? 'Saved ' + savedKb + ' KB (' + pct + '%)' : 'All 4 loaded', mint, ink, 8);
    } else {
      pill(g, 260, 106, 128, 17, unusedKb > 0 ? 'Unused: ' + unusedKb + ' KB' : 'All 4 used', pink, ink, 8);
    }
    meter(g, 32, 129, 356, 8, loadedKb / totalKb, tone);

    return split
      ? 'Route-split (' + visited + '/4): ' + loadedKb + ' KB loaded · ' + savedKb + ' KB saved'
      : 'Single bundle: ' + totalKb + ' KB loaded · ' + unusedKb + ' KB unused';
  },
  {
    tip: 'Click a chunk to change visited routes, or toggle single bundle vs route-split.',
    point: (x, y, oa, ob) => {
      if (y <= 30 && x <= 234) return [x < 123 ? 0 : 1, ob];
      const idx = clamp(Math.ceil(((x - 20) / 380) * 4), 1, 4);
      return [oa, idx];
    },
    actions: [
      [(a) => (a ? 'Single bundle' : 'Route-split'), (a, b) => [1 - a, b]],
      ['Next route', (a, b) => [a, (b % 4) + 1]],
    ],
    links: 'critical-rendering-path largest-contentful-paint lazy-evaluation',
  },
);

// 8. Service Worker Caching
add(
  'Service Worker Caching|stale-while-revalidate|cache-first|network-first',
  'Serve assets instantly and keep working offline with a Service Worker strategy',
  'Compare cache-first, network-first, and stale-while-revalidate caching flows',
  'A Service Worker intercepts page requests between the browser and the network. Cache-first favors speed, network-first favors freshness with offline fallback, and stale-while-revalidate returns cached data immediately while refreshing in the background.',
  'Which caching strategy fits this resource? Use cache-first for versioned static assets, network-first for live data with fallback, and stale-while-revalidate for fast UI that tolerates brief staleness.',
  [P('Strategy', 'Cache-first|Network-first|Stale-while-revalidate', 2), P('Network', 'Online|Offline', 0)],
  (g, strat, offline) => {
    const tone = [mint, blue, lilac][strat];

    // Header
    segToggle(g, 16, 8, 250, 19, ['Cache-first', 'Net-first', 'SWR'], strat, tone, 8.2);
    segToggle(g, 274, 8, 130, 19, ['Online', 'Offline'], offline, offline ? pink : mint, 8.2);

    // Node boxes
    const page = { x: 20, y: 60, w: 72, h: 36 };
    const sw = { x: 146, y: 60, w: 102, h: 36 };
    const cache = { x: 308, y: 38, w: 92, h: 30 };
    const net = { x: 308, y: 86, w: 92, h: 30 };

    const drawNode = (b, title, sub, color) => {
      card(g, b.x, b.y, b.w, b.h, color, fade(color, 0.14), 6);
      g.txt(title, b.x + b.w / 2, b.y + (sub ? b.h * 0.36 : b.h / 2), white, 9, 'center', b.w - 8);
      if (sub) tag(g, b.x + b.w / 2, b.y + b.h * 0.72, sub, color, 'center', b.w - 8);
    };

    const cacheUsed = true;
    const netUsed = strat !== 0;
    drawNode(page, 'Page', 'fetch()', white);
    drawNode(sw, 'Service Worker', 'intercept', tone);
    drawNode(cache, 'Cache', cacheUsed ? 'HIT' : 'idle', mint);
    drawNode(net, 'Network', offline ? 'OFFLINE' : '200 OK', offline ? pink : netUsed ? blue : muted);

    // Step 1: Page -> SW
    g.arrow(page.x + page.w + 2, 73, sw.x - 2, 73, white);
    stepBadge(g, 119, 62, 1, white);

    let latency = '15 ms';
    let freshness = 'Instant · updates in bg';
    let latTone = mint;

    if (strat === 0) {
      // Cache-first
      g.arrow(sw.x + sw.w + 2, 70, cache.x - 2, 53, mint);
      stepBadge(g, 278, 52, 2, mint);
      g.arrow(sw.x - 2, 84, page.x + page.w + 2, 84, mint);
      stepBadge(g, 119, 95, 3, mint);
      dashLine(g, sw.x + sw.w + 2, 86, net.x - 2, 100, fade(muted, 0.25), 1, [3, 3]);
      latency = '15 ms';
      freshness = offline ? 'Offline · cached' : 'May be stale';
      latTone = mint;
    } else if (strat === 1) {
      // Network-first
      g.arrow(sw.x + sw.w + 2, 86, net.x - 2, 101, offline ? pink : blue);
      stepBadge(g, 278, 103, 2, offline ? pink : blue);
      if (!offline) {
        g.arrow(sw.x + sw.w + 2, 70, cache.x - 2, 53, fade(mint, 0.8));
        stepBadge(g, 278, 52, 3, mint);
        g.arrow(sw.x - 2, 84, page.x + page.w + 2, 84, blue);
        latency = '240 ms';
        freshness = 'Fresh from network';
        latTone = gold;
      } else {
        g.arrow(sw.x + sw.w + 2, 70, cache.x - 2, 53, mint);
        stepBadge(g, 278, 52, 3, mint);
        g.arrow(sw.x - 2, 84, page.x + page.w + 2, 84, gold);
        latency = '45 ms';
        freshness = 'Offline fallback';
        latTone = gold;
      }
    } else {
      // Stale-while-revalidate
      g.arrow(sw.x + sw.w + 2, 70, cache.x - 2, 53, mint);
      stepBadge(g, 278, 52, 2, mint);
      g.arrow(sw.x - 2, 84, page.x + page.w + 2, 84, lilac);
      dashLine(g, sw.x + sw.w + 2, 86, net.x - 2, 101, offline ? pink : gold, 1.5, [3, 3]);
      stepBadge(g, 278, 103, 3, offline ? pink : gold);
      latency = '15 ms';
      freshness = offline ? 'Offline · stale cached' : 'Instant · updates in bg';
      latTone = mint;
    }

    // Bottom pills
    pill(g, 20, 126, 118, 20, 'Latency: ' + latency, fade(latTone, 0.2), latTone, 8.4, fade(latTone, 0.65));
    pill(g, 148, 126, 252, 20, freshness, fade(tone, 0.2), tone, 8.4, fade(tone, 0.6));

    const stratName = ['Cache-first', 'Network-first', 'SWR'][strat];
    return stratName + ' (' + (offline ? 'offline' : 'online') + ') · ' + latency + ' · ' + freshness;
  },
  {
    tip: 'Click a caching strategy or toggle online vs offline to trace request flow.',
    point: (x, y, oa, ob) => {
      if (y <= 32) {
        if (x < 270) return [clamp(Math.floor((x - 16) / (250 / 3)), 0, 2), ob];
        return [oa, x < 339 ? 0 : 1];
      }
      if (x > 290 && y > 78) return [oa, 1 - ob];
      return [(oa + 1) % 3, ob];
    },
    actions: [
      ['Next strategy', (a, b) => [(a + 1) % 3, b]],
      [(a, b) => (b ? 'Go online' : 'Go offline'), (a, b) => [a, 1 - b]],
    ],
    links: 'cache-aside web-storage progressive-enhancement',
  },
);

// 9. Web Storage
const STORAGE_APIS = [
  {
    name: 'Cookies',
    cap: '4 KB',
    frac: 0.1,
    scope: 'Origin+HTTP',
    color: pink,
    http: 'Yes!',
    reload: 'Yes',
    close: 'Until exp',
    async: 'No',
  },
  {
    name: 'sessionStorage',
    cap: '~5 MB',
    frac: 0.42,
    scope: 'Tab only',
    color: gold,
    http: 'No',
    reload: 'Yes',
    close: 'No',
    async: 'No',
  },
  {
    name: 'localStorage',
    cap: '5–10 MB',
    frac: 0.56,
    scope: 'Origin·tabs',
    color: blue,
    http: 'No',
    reload: 'Yes',
    close: 'Yes',
    async: 'No',
  },
  {
    name: 'IndexedDB',
    cap: '100s MB+',
    frac: 0.96,
    scope: 'Origin·tabs',
    color: mint,
    http: 'No',
    reload: 'Yes',
    close: 'Yes',
    async: 'Yes',
  },
];

add(
  'Web Storage|localStorage sessionStorage IndexedDB cookies',
  'Pick the right browser storage API for capacity, persistence, and HTTP behavior',
  'Compare cookies, sessionStorage, localStorage, and IndexedDB tradeoffs',
  'Browsers offer four main client storage APIs with different limits and lifetimes. Cookies are tiny and sent on every HTTP request; sessionStorage and localStorage hold synchronous strings per tab or origin; IndexedDB stores large structured data asynchronously.',
  'Is client data stored in the right browser API? Avoid putting large values in cookies, avoid synchronous localStorage for bulk blobs, and never store unencrypted secrets readable by scripts.',
  [P('API', 'Cookies|sessionStorage|localStorage|IndexedDB', 2), P('Inspect', 'Limits & scope|Behavior', 0)],
  (g, apiIdx, behavior) => {
    const sel = STORAGE_APIS[apiIdx];

    // Header
    segToggle(g, 16, 8, 228, 19, ['Cookies', 'session', 'local', 'IDB'], apiIdx, sel.color, 8.2);
    segToggle(g, 252, 8, 152, 19, ['Limits & scope', 'Behavior'], behavior, behavior ? lilac : blue, 8);

    // Table card
    card(g, 18, 34, 386, 112, fade(muted, 0.35), '#0e1526', 7);

    if (!behavior) {
      tag(g, 28, 45, 'API', muted, 'left', 86);
      tag(g, 126, 45, 'Capacity (log)', muted, 'left', 100);
      tag(g, 246, 45, 'Limit', muted, 'left', 54);
      tag(g, 350, 45, 'Scope', muted, 'center', 76);

      STORAGE_APIS.forEach((api, i) => {
        const ry = 55 + i * 22;
        const on = i === apiIdx;
        g.r(24, ry, 374, 19, on ? fade(api.color, 0.16) : 'transparent', 5, on ? api.color : fade(muted, 0.12), on ? 1.3 : 0.6);
        g.txt(api.name, 30, ry + 9.5, on ? white : muted, 8.6, 'left', 90);
        meter(g, 126, ry + 6.5, 108, 6, api.frac, on ? api.color : fade(api.color, 0.4));
        tag(g, 242, ry + 9.5, api.cap, on ? api.color : muted, 'left', 58);
        pill(
          g,
          306,
          ry + 2,
          86,
          15,
          api.scope,
          on ? fade(api.color, 0.25) : fade(muted, 0.12),
          on ? api.color : muted,
          7.6,
        );
      });
    } else {
      tag(g, 28, 45, 'API', muted, 'left', 86);
      tag(g, 152, 45, 'HTTP?', muted, 'center', 50);
      tag(g, 214, 45, 'Reload?', muted, 'center', 54);
      tag(g, 280, 45, 'Tab close?', muted, 'center', 62);
      tag(g, 350, 45, 'Async?', muted, 'center', 50);

      STORAGE_APIS.forEach((api, i) => {
        const ry = 55 + i * 22;
        const on = i === apiIdx;
        g.r(24, ry, 374, 19, on ? fade(api.color, 0.16) : 'transparent', 5, on ? api.color : fade(muted, 0.12), on ? 1.3 : 0.6);
        g.txt(api.name, 30, ry + 9.5, on ? white : muted, 8.6, 'left', 90);
        const cells = [
          [152, api.http, api.http === 'Yes!' ? pink : muted],
          [214, api.reload, mint],
          [280, api.close, api.close === 'No' ? pink : api.close === 'Yes' ? mint : gold],
          [350, api.async, api.async === 'Yes' ? mint : muted],
        ];
        cells.forEach(([cx, text, col]) => {
          tag(g, cx, ry + 9.5, text, on ? col : fade(muted, 0.72), 'center', 56);
        });
      });
    }

    return behavior
      ? sel.name + ': HTTP ' + sel.http + ' · close ' + sel.close + ' · async ' + sel.async
      : sel.name + ': ' + sel.cap + ' · ' + sel.scope;
  },
  {
    tip: 'Click an API row or toggle between capacity/scope and behavior columns.',
    point: (x, y, oa, ob) => {
      if (y <= 32) {
        if (x < 248) return [clamp(Math.floor((x - 16) / (228 / 4)), 0, 3), ob];
        return [oa, x < 328 ? 0 : 1];
      }
      if (y >= 52 && y <= 144) return [clamp(Math.floor((y - 55) / 22), 0, 3), ob];
      return [oa, 1 - ob];
    },
    actions: [
      ['Next API', (a, b) => [(a + 1) % 4, b]],
      [(a, b) => (b ? 'Show limits' : 'Show behavior'), (a, b) => [a, 1 - b]],
    ],
    links: 'service-worker-caching url-as-state',
  },
);

// 10. Responsive Images
const CANDIDATES = [
  { w: 400, kb: 35 },
  { w: 800, kb: 110 },
  { w: 1600, kb: 380 },
  { w: 2400, kb: 840 },
];

add(
  'Responsive Images|srcset sizes|picture element|DPR',
  'Serve smaller images to phones instead of forcing a 2400px desktop photo',
  'Save bandwidth and speed up LCP using HTML img srcset and sizes',
  'Using srcset with width descriptors and sizes tells the browser each image candidate’s intrinsic width before downloading. The browser picks the smallest asset wide enough for the slot instead of always fetching the largest file.',
  'Are mobile screens downloading oversized desktop images? Provide multiple width candidates in srcset alongside an accurate sizes attribute (or picture for art direction) so browsers fetch only what they need.',
  [R('Viewport width', 360, 1440, 420, 'px', 60), P('Selection', 'Fixed 2400w|srcset + sizes', 1)],
  (g, width, useSrcset) => {
    const tone = useSrcset ? mint : pink;
    const optimal = CANDIDATES.find((c) => c.w >= width) || CANDIDATES[CANDIDATES.length - 1];
    const picked = useSrcset ? optimal : CANDIDATES[CANDIDATES.length - 1];
    const diffKb = 840 - optimal.kb;
    const diffPct = Math.round((diffKb / 840) * 100);

    // Header
    tag(g, 18, 17.5, 'Viewport: ' + width + ' px · 100vw (1×)', white, 'left', 186);
    segToggle(g, 210, 8, 194, 19, ['Fixed 2400w', 'srcset + sizes'], useSrcset, tone, 8.2);

    // Scaled viewport preview track
    const tx = 20;
    const ty = 34;
    const tw = 380;
    g.r(tx, ty, tw, 24, '#0f1628', 6, fade(muted, 0.3), 1);
    const vw = clamp((width / 1440) * tw, 95, tw);
    g.r(tx, ty, vw, 24, fade(blue, 0.24), 6, blue, 1.4);
    g.txt(width + ' px', tx + vw / 2, ty + 12, white, 9.2, 'center', vw - 14);
    handle(g, tx + vw, ty + 12, blue);
    tag(g, tx, 66, '360 px', fade(muted, 0.65), 'left', 44);
    tag(g, tx + tw, 66, '1440 px', fade(muted, 0.65), 'right', 50);

    // 4 candidate boxes
    CANDIDATES.forEach((c, i) => {
      const cx = 20 + i * 97;
      const cy = 74;
      const cw = 89;
      const ch = 46;
      const isPicked = c.w === picked.w;
      const tooSmall = c.w < width;
      const border = isPicked ? tone : fade(muted, 0.28);
      const fill = isPicked ? fade(tone, 0.2) : '#101728';
      card(g, cx, cy, cw, ch, border, fill, 6);
      g.txt(c.w + 'w', cx + cw / 2, cy + 14, isPicked ? white : muted, 10, 'center', cw - 8);
      tag(g, cx + cw / 2, cy + 26, c.kb + ' KB', isPicked ? tone : fade(muted, 0.72), 'center', cw - 8);
      const note = isPicked ? 'selected' : tooSmall ? 'too small' : 'skipped';
      tag(g, cx + cw / 2, cy + 38, note, isPicked ? white : fade(muted, 0.55), 'center', cw - 8);
    });

    // Bottom summary strip
    tag(g, 20, 136, 'Fetched: ' + picked.w + 'w (' + picked.kb + ' KB)', white, 'left', 190);
    pill(
      g,
      230,
      127,
      170,
      19,
      useSrcset ? 'Saved ' + diffKb + ' KB (' + diffPct + '%)' : 'Wasted ' + diffKb + ' KB (' + diffPct + '%)',
      tone,
      ink,
      8.3,
    );

    return useSrcset
      ? width + ' px → ' + picked.w + 'w (' + picked.kb + ' KB) · saved ' + diffKb + ' KB'
      : width + ' px → fixed 2400w (840 KB) · wasted ' + diffKb + ' KB';
  },
  {
    tip: 'Drag the viewport handle sideways to resize width, or toggle Fixed 2400w vs srcset.',
    point: (x, y, _oa, ob) => {
      if (y <= 30 && x >= 206) return [null, x < 307 ? 0 : 1];
      return [clamp(Math.round(((x - 20) / 380) * 1440), 360, 1440), ob];
    },
    actions: [
      ['Mobile (420 px)', (a, b) => [420, b]],
      ['Desktop (1200 px)', (a, b) => [1200, b]],
      [(a, b) => (b ? 'Fix at 2400w' : 'Use srcset'), (a, b) => [a, 1 - b]],
    ],
    links: 'image-seo largest-contentful-paint aspect-ratio',
  },
);
