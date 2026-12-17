import { series, R, px, seq, tau, gold, mint, blue, lilac, pink } from './series.js';
const { sin, cos, abs, pow, sign, sqrt } = Math;
const polar = (a, r) => [r * cos(a), r * sin(a)];
const signed = (x, p) => sign(x) * pow(abs(x), p);
const trace = series(
  'styles',
  'Parametric curves',
  'Where do the traced segments cross and which intervals repeat?',
);
for (const [title, def, act, key, fn] of [
  [
    'Rose curve',
    'A rose curve draws a flower by varying the distance from a center as the angle changes. The frequency controls how many petals appear.',
    'Compare odd and even angular frequencies.',
    'Angular frequency',
    (u, n) => polar(tau * u, 76 * cos(n * tau * u)),
  ],
  [
    'Lissajous figure',
    'Two perpendicular oscillations combine into a looping trace.',
    'Hold the vertical frequency at three and vary the horizontal frequency.',
    'Horizontal cycles',
    (u, n) => [119 * sin(n * u * tau + 0.4), 73 * sin(3 * u * tau)],
  ],
  [
    'Archimedean spiral',
    'An Archimedean spiral increases its radius by the same amount each turn, leaving evenly spaced coils.',
    'Keep a uniform gap between successive coils.',
    'Turns',
    (u, n) => polar(n * u * tau, 79 * u),
  ],
  [
    'Logarithmic spiral',
    'A logarithmic spiral multiplies its radius by the same factor each turn. Its coils spread farther apart as they grow.',
    'Use exponential growth to widen the outer coils.',
    'Turns',
    (u, n) => polar(n * u * tau, 79 * Math.exp(3.5 * (u - 1))),
  ],
  [
    'Fermat spiral',
    'A Fermat spiral increases the square of the radius steadily with angle. Its turns get closer together as the curve grows outward.',
    'Mirror two square-root spiral arms around the origin.',
    'Turns per arm',
    (u, n) => {
      const v = u * 2 - 1;
      return polar(n * abs(v) * tau, sign(v) * 78 * sqrt(abs(v)));
    },
  ],
  [
    'Superellipse',
    'A shared exponent changes an oval into a rounded rectangle.',
    'Use a power curve to control corner fullness.',
    'Exponent',
    (u, n) => [118 * signed(cos(u * tau), 2 / n), 74 * signed(sin(u * tau), 2 / n)],
  ],
  [
    'Hypocycloid',
    'A point on a circle rolling inside another traces inward arcs.',
    'Keep the rolling radius an integer fraction of the outer one.',
    'Radius ratio',
    (u, n) => {
      const a = u * tau;
      return [
        (78 * ((n - 1) * cos(a) + cos((n - 1) * a))) / n,
        (78 * ((n - 1) * sin(a) - sin((n - 1) * a))) / n,
      ];
    },
  ],
  [
    'Epicycloid',
    'A point on an externally rolling circle draws outward lobes.',
    'Roll a smaller circle around a larger fixed rim.',
    'Radius ratio',
    (u, n) => {
      const a = u * tau;
      return [
        (78 * ((n + 1) * cos(a) - cos((n + 1) * a))) / (n + 2),
        (78 * ((n + 1) * sin(a) - sin((n + 1) * a))) / (n + 2),
      ];
    },
  ],
  [
    'Hypotrochoid',
    'An offset pen inside a rolling circle softens or loops its cusps.',
    'Fix the pen halfway to the rim and vary the radius ratio.',
    'Radius ratio',
    (u, n) => {
      const a = u * tau;
      return [
        (80 * ((n - 1) * cos(a) + 0.5 * cos((n - 1) * a))) / n,
        (80 * ((n - 1) * sin(a) - 0.5 * sin((n - 1) * a))) / n,
      ];
    },
  ],
  [
    'Cycloid',
    'A cycloid is the path traced by a point on the rim of a rolling wheel. Each revolution draws another arch.',
    'Trace a point on the rim as the wheel rolls along a level path.',
    'Wheel turns',
    (u, n) => {
      const a = u * n * tau;
      return [35 + ((a - sin(a)) * 350) / (n * tau) - 210, (350 * cos(a)) / (n * tau)];
    },
  ],
  [
    'Damped harmonograph',
    'Decaying oscillations layer shrinking loops into a drawing.',
    'Use nearby frequencies with a slight phase drift and gradual decay.',
    'Horizontal cycles',
    (u, n) => [130 * sin(tau * n * u) * Math.exp(-1.7 * u), 78 * cos(tau * 5.2 * u) * Math.exp(-1.7 * u)],
  ],
  [
    'Spirolateral',
    'A repeated turn after increasing segment lengths builds angular paths.',
    'Repeat a run of increasing lengths at right angles.',
    'Segments per run',
    (u, n) => {
      const k = u * 4 * n;
      let x = 0,
        y = 0;
      for (let j = 0; j < k; j++) {
        let l = (((j % n) + 1) * Math.min(1, k - j) * 55) / (n * n);
        x += l * cos((j * tau) / 4);
        y += l * sin((j * tau) / 4);
      }
      return [x, y];
    },
  ],
]) {
  trace(
    title,
    def,
    act,
    [R(key, 3, 10, 5), px('Stroke', 1, 6, 2)],
    (g, n, w, t) => {
      const pts = seq(481, (i) => fn(i / 480, n));
      if (title === 'Spirolateral') {
        const xs = pts.map((p) => p[0]),
          ys = pts.map((p) => p[1]),
          xLo = Math.min(...xs),
          xHi = Math.max(...xs),
          yLo = Math.min(...ys),
          yHi = Math.max(...ys),
          scale = 140 / Math.max(xHi - xLo, yHi - yLo);
        for (const p of pts) {
          p[0] = (p[0] - (xLo + xHi) / 2) * scale;
          p[1] = (p[1] - (yLo + yHi) / 2) * scale;
        }
      }
      g.ctx.translate(210, 95);
      const end = Math.floor(480 * t),
        color = g.grad(-100, -65, 100, 70, mint, lilac, pink);
      g.p(pts, lilac + '45', w);
      g.p(pts.slice(0, end + 1), color, w);
      g.glow(...pts[end], 15, gold + '88');
      g.d(...pts[end], 4, gold);
      return key + ' = ' + n + '. ' + act;
    },
    5400,
  );
}
const ornament = series(
  'styles',
  'Geometric ornament',
  'Do adjacent units meet cleanly at the boundary of the repeat?',
);
for (const [name, def, act, paint] of [
  [
    'Herringbone',
    'Short rectangular runs turn at right angles like fish bones.',
    'Stagger perpendicular strokes to interlock the rows.',
    (g, s, f, i, j) => {
      g.ctx.rotate(-tau / 8);
      g.r(-s * 0.45, -s * 0.48, s * 0.88, s * 0.34, f);
      g.r(s * 0.11, -s * 0.11, s * 0.32, s * 0.68, f);
    },
  ],
  [
    'Chevron pattern',
    'Alternating diagonals meet at sharp points.',
    'Repeat continuous zigzags in horizontal bands.',
    (g, s, f) =>
      g.p(
        [
          [-s / 2, 0],
          [0, -s * 0.36],
          [s / 2, 0],
        ],
        f,
        s * 0.19,
      ),
  ],
  [
    'Polka dots',
    'Evenly spaced circles create a regular spotted field.',
    'Offset alternate rows by half a spacing.',
    (g, s, f, i, j) => g.d(j % 2 ? s / 2 : 0, 0, s * 0.29, f),
  ],
  [
    'Checkerboard',
    'Two values alternate across rows and columns.',
    'Swap foreground and ground on every neighboring square.',
    (g, s, f, i, j) => g.r(0, 0, s + 0.25, s + 0.25, (i + j) % 2 ? f : '#262a46'),
  ],
  [
    'Gingham',
    'Translucent perpendicular bands darken or brighten where they cross.',
    'Layer equal-width stripes in both directions.',
    (g, s, f) => {
      g.r(0, 0, s, s * 0.5, f + '99');
      g.r(0, 0, s * 0.5, s, f + '99');
    },
  ],
  [
    'Basket weave',
    'Alternating bundles suggest strips passing above and below.',
    'Turn every neighboring bundle by ninety degrees.',
    (g, s, f, i, j) => {
      if ((i + j) % 2) g.ctx.rotate(tau / 4);
      for (let k = -1; k <= 1; k++) g.r(-s * 0.48, k * s * 0.28 - s * 0.1, s * 0.96, s * 0.22, f, 2);
    },
  ],
  [
    'Argyle',
    'Diamond blocks sit beneath a crossing diagonal lattice.',
    'Offset the thin lattice relative to the colored diamonds.',
    (g, s, f) => {
      g.p(
        [
          [0, -s * 0.5],
          [s * 0.47, 0],
          [0, s * 0.5],
          [-s * 0.47, 0],
        ],
        f,
        0,
      );
      g.p(
        [
          [-s / 2, -s / 2],
          [s / 2, s / 2],
        ],
        gold,
        1,
      );
      g.p(
        [
          [-s / 2, s / 2],
          [s / 2, -s / 2],
        ],
        gold,
        1,
      );
    },
  ],
  [
    'Quatrefoil',
    'Four round lobes meet around a symmetric center.',
    'Build each unit from overlapping circles.',
    (g, s, f) => {
      for (let i = 0; i < 4; i++) g.d(...polar((i * tau) / 4, s * 0.22), s * 0.21, f);
    },
  ],
  [
    'Fish scale pattern',
    'Offset scallops overlap like scales.',
    'Nest smaller arcs inside each staggered semicircle.',
    (g, s, f, i, j) => {
      for (const r of [0.45, 0.31, 0.17])
        g.plot((u) => [(j % 2 ? s / 2 : 0) + r * s * cos(u * Math.PI), r * s * sin(u * Math.PI)], f, 2, 20);
    },
  ],
  [
    'Pinwheel tiling',
    'Rotated wedges imply a shared direction of spin.',
    'Repeat four triangular blades at quarter turns.',
    (g, s, f) => {
      for (let k = 0; k < 4; k++) {
        g.p(
          [
            [0, 0],
            [s * 0.48, 0],
            [s * 0.48, s * 0.4],
          ],
          f,
          0,
        );
        g.ctx.rotate(tau / 4);
      }
    },
  ],
  [
    'Brick bond',
    'A half-unit offset prevents vertical joints from lining up.',
    'Shift alternating courses by half a brick.',
    (g, s, f, i, j) => g.r(j % 2 ? s / 2 : 0, 0, s - 3, s * 0.55 - 3, f, 2),
  ],
  [
    'Greek key',
    'A continuous right-angled path folds back on itself.',
    'Link square spirals into a continuous border.',
    (g, s, f) =>
      g.p(
        [
          [0, 0.84],
          [0.76, 0.84],
          [0.76, 0.31],
          [0.42, 0.31],
          [0.42, 0.55],
          [0.2, 0.55],
          [0.2, 0.08],
          [1, 0.08],
          [1, 0.84],
        ].map(([x, y]) => [x * s, y * s]),
        f,
        s * 0.1,
      ),
  ],
]) {
  ornament(name, def, act, [R('Palette shift', 0, 4, 2), px('Repeat size', 24, 72, 44)], (g, h, s) => {
    const height = s * (name === 'Brick bond' ? 0.55 : name === 'Fish scale pattern' ? 0.48 : 1);
    for (let j = -1; j < 190 / height + 2; j++)
      for (let i = -1; i < 420 / s + 2; i++) {
        g.ctx.save();
        g.ctx.translate(i * s, j * height);
        const f = [mint, lilac, pink, gold, blue][(Math.abs(j) + h) % 5];
        paint(g, s, f, i, j);
        g.ctx.restore();
      }
    return act + ' Repeat width is ' + s + ' px.';
  });
}
