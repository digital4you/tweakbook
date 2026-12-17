import {
  collection,
  R,
  P,
  seq,
  grid,
  white,
  mint,
  ink,
  gold,
  muted,
  blue,
  pink,
  palette,
  clamp,
  round,
  handle,
  cos,
  sin,
  fade,
} from './kit.js';
const view = collection('data', 'Public data displays');
view(
  'Choropleth map|Thematic area map',
  'Shade districts by the value in each area',
  'Compare totals and rates on a colored region map',
  'A choropleth fills each geographic region according to a statistic. Dividing counts by population can reverse the apparent ranking of large and small districts.',
  'Does the same district lead in both views? Use one color ramp for counts and another for rates per thousand residents. Label the unit.',
  [P('Metric', 'Total|Per thousand', 1), R('Central population', 1, 25, 15, 'k')],
  (g, k, p) => {
    const pts = (i, j) => [
      29 + i * 72 + (i === 0 || i === 5 ? 0 : 15 * sin(i * 3 + j * 4)),
      10 + j * 46 + (j === 0 || j === 3 ? 0 : 11 * cos(i * 2 - j * 3)),
    ];
    const a = seq(15, (i) => (13 + ((i * 29) % 38)) / (k ? (i === 7 ? p : 3 + ((i * 7) % 15)) : 1)),
      max = Math.max(...a);
    grid(5, 3, (i, j) => {
      const idx = j * 5 + i,
        poly = [pts(i, j), pts(i + 1, j), pts(i + 1, j + 1), pts(i, j + 1)];
      g.p(poly, fade(k ? mint : blue, 0.15 + (0.82 * a[idx]) / max), 0);
      g.p([...poly, poly[0]], ink, 2);
      g.txt(round(a[idx]), 29 + (i + 0.5) * 72, 10 + (j + 0.5) * 46, a[idx] / max > 0.67 ? ink : white, 12);
      if (idx === 7) g.p([...poly, poly[0]], gold, 2);
    });
    return 'Central district · ' + round(a[7]) + (k ? ' per thousand' : ' total cases');
  },
);
view(
  'Transit headway|Service frequency',
  'See how far apart buses arrive at each stop',
  'Compare waiting times on two routes',
  'Headway is the time between consecutive vehicles on a route. With even spacing and random passenger arrivals the average wait is half the headway.',
  'Does arriving just after a bus cause a full interval of waiting? Plot two repeating departure schedules and identify the next bus on each line.',
  [R('Blue headway', 4, 20, 12, 'min'), R('Arrival', 0, 40, 17, 'min')],
  (g, h, a) => {
    [h, 10].forEach((v, i) => {
      const y = 47 + i * 61;
      g.r(27, y - 2, 366, 4, muted, 2);
      for (let t = 0; t <= 60; t += v) {
        const x = 27 + t * 6.1;
        g.r(x - 9, y - 14, 18, 28, i ? gold : blue, 4);
        g.r(x - 6, y - 8, 12, 7, ink, 2);
      }
    });
    g.r(26 + a * 6.1, 12, 2, 134, white);
    return 'Wait · blue ' + ((h - (a % h)) % h) + ' min / gold ' + ((10 - (a % 10)) % 10) + ' min';
  },
  { point: (x) => [null, (x - 27) / 6.1], tip: 'Drag the white arrival marker across the schedule.' },
);
view(
  'Time distance diagram|Stringline chart',
  'Draw vehicle journeys as sloping lines between stops',
  'See when a faster service catches a local train',
  'A time-distance diagram places time across the page and distance up the page. A steeper line means faster travel, and an intersection means two services share a location at the same time.',
  'Can a later departure catch an earlier one? Plot a local trip and a faster express with separate start times and mark their meeting point.',
  [R('Express delay', 0, 30, 12, 'min'), R('Speed ratio', 1.1, 3, 1.8, '×', 0.1)],
  (g, d, s) => {
    seq(5, (i) => g.r(28, 141 - i * 30, 362, 1, muted));
    const p = (t, v) => [28 + t * 4.5, 141 - v * 120];
    g.p([p(0, 0), p(50, 1)], gold, 3);
    g.p([p(d, 0), p(d + 50 / s, 1)], blue, 3);
    const t = (d * s) / (s - 1);
    if (t <= 50) handle(g, ...p(t, t / 50));
    return t <= 50 ? 'Services meet after ' + round(t) + ' min' : 'No meeting before the terminus';
  },
);
const ops = collection('systems', 'Tracing requests');
ops(
  'Distributed tracing|Trace context|Parent span',
  'Follow one request through several services',
  'See where a request loses its identity as it crosses services',
  'A distributed trace ties operations in multiple services to one request. Shared trace identifiers and parent links show which operation triggered each downstream call.',
  'Can every span be traced to its parent? Propagate the trace ID and mark the first service boundary where context is dropped.',
  [P('Context loss', 'None|API|Storage'), R('Storage time', 5, 70, 47, 'ms')],
  (g, k, n) => {
    ['Client', 'API', 'Storage'].forEach((s, i) => {
      const x = 99 + i * 38,
        y = 31 + 48 * i,
        w = (n + 30 - 15 * i) * 2.5;
      const lost = k > 0 && i >= k;
      g.txt(s, 84, y, white, 13, 'right');
      g.r(x, y - 13, w, 26, lost ? pink : blue, 5);
      g.txt(lost ? 'B' : 'A', x + w / 2, y, ink, 12);
      if (i)
        g.p(
          [
            [x - 15, y - 34],
            [x - 15, y],
            [x - 2, y],
          ],
          k === i ? pink : muted,
          1.6,
          k === i ? [3, 4] : [],
        );
    });
    return k ? 'Trace splits at ' + (k === 1 ? 'API' : 'storage') : 'One trace · ' + (n + 30) + ' ms total';
  },
  { links: 'trace-waterfall' },
);
ops(
  'Tail sampling|Head sampling',
  'Keep traces of slow requests even when storage is limited',
  'Decide which traces to save after seeing the outcome',
  'Tail sampling decides which traces to retain after the request finishes. Head sampling chooses at the start, before duration or failure is known.',
  'Does the retained set include the slowest requests? Compare an early random decision with retaining the longest durations at the same sample budget.',
  [R('Keep', 1, 22, 6), P('Decision', 'At start|At finish', 1)],
  (g, n, m) => {
    const v = seq(22, (_, i) => ({ latency: g.rand() ** 3 * 90 + 13, coin: g.rand() })),
      kept = new Set([...v].sort((a, b) => (m ? b.latency - a.latency : a.coin - b.coin)).slice(0, n));
    v.forEach((u, i) => g.r(24 + 17 * i, 139 - u.latency, 13, u.latency, kept.has(u) ? mint : '#475570', 2));
    g.r(22, 69, 376, 1, gold);
    return (
      [...kept].filter((u) => u.latency >= 70).length +
      ' of ' +
      v.filter((u) => u.latency >= 70).length +
      ' slow traces retained'
    );
  },
  { links: 'distributed-tracing' },
);
const code = collection('code', 'Routing requests');
code(
  'Middleware chain|Request middleware',
  'Run checks around a request before returning a response',
  'Why a short circuit prevents my handler from running',
  'Middleware wraps a request handler with steps such as logging or validation. A step can return early, skipping later work while earlier wrappers still finish.',
  'Which layers run after an early response? Enter the middleware in order and unwind the active layers in reverse.',
  [P('Stop at', 'Handler|Cache|Validation'), R('Nested cost', 1, 20, 8, 'ms')],
  (g, s, t) => {
    const a = ['Log', 'Validate', 'Cache', 'Handler'],
      n = 4 - s;
    a.forEach((label, i) => {
      const x = 128 + i * t * 1.65,
        y = 23 + i * 35;
      g.txt(label, 104, y + 6, i < n ? white : muted, 13, 'right');
      if (i < n) {
        const w = (n - i) * t * 3.3;
        g.r(x, y + 4, w, 5, palette[i], 2);
        g.d(x, y + 6, 4, gold);
        g.d(x + w, y + 6, 4, mint);
      }
    });
    return 'Return from ' + a[n - 1] + ' · ' + n * t + ' ms total at ' + t + ' ms per layer';
  },
);
code(
  'Route parameters|Dynamic path segments',
  'Extract an item number from a web address',
  'Use the same page for many products and collections',
  'A route parameter captures a variable segment of a matching URL. A single route can load a different record for each identifier while keeping the surrounding structure fixed.',
  'Does only the dynamic part change? Match the category and item segments of a path and pass them as named parameters to the view.',
  [P('Collection', 'Prints|Books|Music'), R('Item ID', 1, 80, 24)],
  (g, i, n) => {
    const name = ['prints', 'books', 'music'][i];
    g.r(30, 13, 360, 39, '#34415e', 9);
    g.txt('/shop/', 91, 33, white, 16);
    g.txt(name, 168, 33, mint, 16);
    g.txt('/items/', 247, 33, white, 16);
    g.txt(n, 320, 33, gold, 16);
    g.arrow(168, 54, 137, 96, mint);
    g.arrow(320, 54, 290, 96, gold);
    g.box(132, 119, 'group = ' + name, mint, 134);
    g.box(293, 119, 'id = ' + n, gold, 123);
    return 'One route · /shop/:group/items/:id';
  },
);
code(
  'Route grouping',
  'Apply a common URL prefix to several routes together',
  'Give an entire group of endpoints the same version',
  'A route group shares a prefix or middleware across multiple handlers. Changing the prefix moves every route in the group while unrelated routes stay put.',
  'Does a change reach every child without moving the status route? Group the item routes under a versioned prefix and leave the public status page outside it.',
  [R('Version', 1, 4, 2), R('Child routes', 1, 4, 3)],
  (g, a, n) => {
    const root = '/api/v' + a;
    g.box(76, 68, root, blue, 101);
    seq(n, (i) => {
      const y = 20 + i * 30;
      g.p(
        [
          [127, 68],
          [154, 68],
          [154, y],
          [190, y],
        ],
        blue,
        2,
      );
      g.txt(root + '/' + ['art', 'items', 'authors', 'editions'][i], 205, y, mint, 15, 'left');
    });
    g.txt('/status', 110, 139, muted);
    return n + ' child routes inherit ' + root;
  },
);
const type = collection('design', 'Constructing type');
type(
  'Glyph averaging|Average handwriting',
  'Combine several hand drawn letters into one typeface',
  'See the average of different handwriting samples',
  'Glyph averaging aligns several drawings of the same character and averages corresponding landmarks. Common shapes persist while individual irregularities are reduced.',
  'Does alignment preserve the character as more hands join? Combine matching landmarks from multiple letter outlines and show the mean stroke.',
  [R('Writers', 2, 22, 8), R('Variation', 2, 38, 19, 'px')],
  (g, n, v) => {
    const a = seq(n, () =>
      [
        [36, 134],
        [92, 24],
        [148, 134],
        [58, 93],
        [125, 93],
      ].map(([x, y]) => [x + v * (g.rand() - 0.5), y + v * (g.rand() - 0.5)]),
    );
    const draw = (p, c, w) => {
      g.p(p.slice(0, 3), c, w);
      g.p(p.slice(3), c, w);
    };
    for (const p of a) draw(p, blue + '52', 3);
    g.arrow(176, 79, 239, 79, muted);
    draw(
      a[0].map((_, i) => [0, 1].map((k) => a.reduce((s, p) => s + p[i][k] / n, k ? 0 : 222))),
      gold,
      7,
    );
    return n + ' aligned drawings → one averaged letter';
  },
);
type(
  'Eyedropper sampling|Color picker',
  'Pick a color from one spot in an image',
  'Find out which color is under my pointer',
  'An eyedropper samples the color at a position on an image. A magnified grid lets you avoid sampling an edge pixel that mixes two colors.',
  'Does the swatch match the selected pixel? Sample the underlying RGB values before painting the pointer and show a magnified neighborhood.',
  [R('Column', 1, 28, 19), R('Row', 1, 14, 6)],
  (g, x, y) => {
    const color = (i, j) => palette[(Math.floor(i / 8) + (j > 7 + 3 * sin(i * 0.3) ? 2 : 0)) % 5];
    grid(28, 14, (i, j) => g.r(12 + i * 9, 15 + j * 9, 9.15, 9.15, color(i, j)));
    g.r(12 + (x - 1) * 9, 15 + (y - 1) * 9, 9, 9, null, 0, ink, 2);
    grid(5, 5, (i, j) =>
      g.r(301 + i * 17, 14 + j * 17, 16, 16, color(clamp(x - 3 + i, 0, 27), clamp(y - 3 + j, 0, 13))),
    );
    g.r(335, 48, 16, 16, null, 0, white, 2);
    g.box(343, 128, color(x - 1, y - 1), color(x - 1, y - 1), 115, 31);
    return 'Pixel (' + x + ', ' + y + ') · ' + color(x - 1, y - 1);
  },
  {
    tip: 'Drag across the picture on the left to sample its colors.',
    point: (x, y) => [1 + Math.floor((x - 12) / 9), 1 + Math.floor((y - 15) / 9)],
  },
);
