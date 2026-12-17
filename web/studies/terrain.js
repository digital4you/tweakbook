import { series, R, percent, tau, clamp, mint, gold, white } from './series.js';
const { sin, cos, abs, floor, hypot, exp, pow } = Math;
const terrain = series(
  'world',
  'Height fields',
  'How does the pattern change when the waterline crosses a narrow land bridge?',
);
function noise(x, y) {
  return (
    0.4 * sin(4 * x + sin(6 * y)) +
    0.32 * cos(y * 7 + 3 * x) +
    0.18 * sin(x * 16 - y * 13) +
    0.1 * cos(x * 28 + y * 37)
  );
}
for (const [title, def, act, label, fn] of [
  [
    'Island falloff',
    'Distance from the center lowers elevations toward the map edge.',
    'Fade the outer terrain below the ocean while preserving an interior peak.',
    'Shore steepness',
    (x, y, k, n) => 1.04 - pow(hypot(x, y), 0.6 + 2 * k) + 0.28 * n,
  ],
  [
    'Archipelago',
    'Separated height peaks break the coastline into many small islands.',
    'Distribute isolated peaks and keep navigable channels between them.',
    'Island frequency',
    (x, y, k, n) => 0.28 + 0.43 * sin((k * 9 + 6) * x) * cos(9 * y) + 0.33 * n,
  ],
  [
    'Ridged noise',
    'Folding a height signal around zero turns valleys into sharp crests.',
    'Sharpen ridges by increasing the power of a folded noise field.',
    'Ridge sharpness',
    (x, y, k, n) => pow(1 - abs(n), 1 + 5 * k),
  ],
  [
    'Terrain terracing',
    'Terrain terracing groups nearby elevations into steps, turning a smooth slope into a series of flat shelves.',
    'Quantize elevation into visible steps before shading.',
    'Step density',
    (x, y, k, n) => {
      const levels = 3 + floor(k * 12);
      return floor((0.55 + n * 0.49) * levels) / levels;
    },
  ],
  [
    'Domain warping',
    'Domain warping bends the coordinates used to sample a pattern. A second pattern pushes those coordinates around, turning straight bands into swirls.',
    'Bend straight strata using a low-frequency displacement field.',
    'Distortion',
    (x, y, k, n) => 0.5 + 0.47 * sin(15 * x + 8 * k * n),
  ],
  [
    'Fractal Brownian motion',
    'Several noise octaves combine large forms with diminishing detail.',
    'Double frequency at each octave and tune amplitude persistence.',
    'Persistence',
    (x, y, k, n) => 0.5 + 0.39 * (n + k * noise(x * 2, y * 2) + k * k * noise(x * 4, y * 4)),
  ],
  [
    'Atoll',
    'An atoll is a ring-shaped reef or island around a shallow lagoon. A circular ridge with a submerged center recreates its outline in a terrain model.',
    'Vary reef width while keeping a submerged center.',
    'Reef width',
    (x, y, k, n) => 0.2 + 0.62 * exp(-((hypot(x, y) - 0.58) ** 2) / (0.004 + 0.062 * k)) + 0.23 * n,
  ],
  [
    'Volcanic caldera',
    'A caldera is a large depression formed when part of a volcano collapses. Lowering the center of a volcanic cone gives it a broad, raised rim.',
    'Carve a central basin while leaving an elevated rim.',
    'Depression radius',
    (x, y, k, n) => 1.16 - hypot(x, y) - 0.84 * exp(-(x * x + y * y) / (0.009 + k * 0.135)) + 0.18 * n,
  ],
  [
    'River meander',
    'A wandering low channel can divide otherwise continuous terrain.',
    'Cut a winding channel through the height field.',
    'Bend amplitude',
    (x, y, k, n) => 0.73 + 0.24 * n - 0.74 * exp(-((y - 0.64 * k * sin(x * 6)) ** 2) / 0.014),
  ],
  [
    'Mountain pass',
    'A mountain pass is a low crossing between higher peaks. It provides a natural route through a ridge and can guide a player through terrain.',
    'Lower one section of a continuous ridge and inspect the route.',
    'Pass depth',
    (x, y, k, n) => 0.33 + 0.65 * exp(-x * x * 8) - 0.58 * k * exp(-y * y * 25) + 0.18 * n,
  ],
  [
    'Coastal plain',
    'A gentle coastal slope exposes a broad area to changes in water level.',
    'Transition from deep water to a shallow shelf, then inland hills.',
    'Inland rise',
    (x, y, k, n) => 0.39 + x * (0.28 + 0.45 * k) + (0.26 * n * (x + 1)) / 2,
  ],
  [
    'Sand dunes',
    'Repeating asymmetric slopes suggest wind-shaped ridges.',
    'Warp a sawtooth profile across the prevailing wind.',
    'Dune spacing',
    (x, y, k, n) => {
      const u = ((x + 1) * 1.9) / (0.24 + k) + n * 0.24;
      return 0.24 + 0.61 * (u - floor(u));
    },
  ],
]) {
  terrain(title, def, act, [percent(label, 64), R('Waterline', 10, 70, 36, '%')], (g, a, b) => {
    const colors = [
      '#10334e',
      '#174969',
      '#227294',
      '#49a59e',
      '#ffe0a3',
      '#a0bf78',
      '#558e67',
      '#3c7060',
      '#796a68',
      '#9d8b81',
      '#d8c9b8',
      '#fff4df',
    ];
    let land = 0;
    for (let j = 0; j < 48; j++)
      for (let i = 0; i < 105; i++) {
        const x = i / 52 - 1,
          y = j / 23.5 - 1,
          h = fn(x, y, a / 100, noise(x, y)),
          d = h - b / 100;
        const idx = d < 0 ? Math.min(3, floor(clamp(1 + d * 2.8) * 4)) : 4 + floor(clamp(d * 1.45) * 7);
        g.ctx.fillStyle = colors[idx];
        g.ctx.fillRect(i * 4, j * 4, 4.3, 4.3);
        if (d >= 0) land++;
      }
    g.r(14, 148, 116, 28, '#0d1829dd', 6);
    g.txt(Math.round(land / 50.4) + '% land', 72, 162, white, 14);
    return (
      'The waterline covers ' + (100 - land / 50.4).toFixed(1) + '% of this illustrative height field. ' + act
    );
  });
}
const flora = series(
  'world',
  'Plant structure',
  'Does the silhouette still read at the distance used in the environment?',
);
for (const [title, def, act, kind] of [
  [
    'Phyllotaxis',
    'Phyllotaxis describes how leaves or seeds are arranged around a growing plant. Repeating an angle between them can create interlocking spirals.',
    'Offset each leaf by roughly a golden angle to reduce stacking.',
    137.5,
  ],
  [
    'Opposite branching',
    'Two shoots emerge on opposite sides at one node.',
    'Place matched pairs at each stem node.',
    180,
  ],
  [
    'Whorled leaves',
    'Several leaves radiate from the same height on a stem.',
    'Build radial sets of five leaves at each node.',
    72,
  ],
  [
    'Alternate branching',
    'Single shoots alternate along a stem.',
    'Stagger left and right leaves vertically.',
    0,
  ],
  [
    'Pinnate leaf',
    'Rows of smaller leaflets share a central stalk.',
    'Reduce leaflet length toward the tapered tip.',
    1,
  ],
  [
    'Palmate leaf',
    'Several lobes radiate from one attachment point.',
    'Fan long tapered blades around a common base.',
    2,
  ],
  [
    'Fern frond',
    'A tapering central stem carries repeated divided pinnae.',
    'Add secondary leaflets along each side branch.',
    3,
  ],
  [
    'Needle cluster',
    'Slender leaves collect in dense short bundles.',
    'Group narrow needles around repeated branch tips.',
    4,
  ],
  [
    'Rosette growth',
    'Leaves spread close to the ground around a short central stem.',
    'Build a low radial arrangement with smaller inner leaves.',
    5,
  ],
  [
    'Grass tussock',
    'A tussock is a tuft of grass with many blades growing from a shared base. Varying blade length and bend gives it a natural outline.',
    'Vary blade height and bend from a shared root.',
    6,
  ],
  [
    'Umbel',
    'Several flower stalks radiate from the same point.',
    'Place a small bloom at the end of each spoke.',
    7,
  ],
  [
    'Raceme',
    'Flowers attach along a central axis on individual stalks.',
    'Shorten lateral stalks toward the growing tip.',
    8,
  ],
]) {
  flora(title, def, act, [R('Repetitions', 5, 20, 12), R('Spread', 30, 100, 78, '%')], (g, n, a) => {
    const spread = a / 100;
    g.glow(207, 89, 166, '#20866355');
    const stem = (x, y, X, Y, w = 2) =>
      g.p(
        [
          [x, y],
          [X, Y],
        ],
        '#68b38d',
        w,
      );
    function leaf(x, y, dx, dy, w, j) {
      g.ctx.save();
      g.ctx.translate(x, y);
      g.ctx.rotate(Math.atan2(dy, dx));
      const len = hypot(dx, dy);
      g.p(
        [
          [0, 0],
          [len * 0.42, -w],
          [len, 0],
          [len * 0.53, w],
        ],
        g.grad(0, 0, len, 0, '#277660', j % 2 ? mint : '#a5e275'),
        0,
      );
      g.p(
        [
          [0, 0],
          [len * 0.86, 0],
        ],
        '#18433988',
        0.9,
      );
      g.ctx.restore();
    }
    const radial = [137.5, 72, 5].includes(kind);
    if (!radial && kind !== 6) stem(210, 170, 210, kind === 2 || kind === 7 ? 110 : 24, 3);
    for (let i = 0; i < n; i++) {
      const u = i / (n - 1),
        side = i % 2 ? 1 : -1,
        y = 157 - u * 128;
      if (radial) {
        const angle = i * (kind === 5 ? 2.4 : (kind * tau) / 360),
          r = kind === 72 ? 76 - 14 * floor(i / 5) : 76 - 49 * u;
        leaf(210, 95, r * spread * cos(angle), r * spread * sin(angle), kind === 5 ? 21 : 11, i);
      } else if (kind === 2 || kind === 7) {
        const x = (u - 0.5) * 230 * spread,
          h = 82 - abs(u - 0.5) * 74;
        if (kind === 2) leaf(210, 110, x, -h, 13, i);
        else {
          stem(210, 110, 210 + x, 110 - h);
          g.d(210 + x, 110 - h, 6, gold);
          g.d(210 + x, 110 - h, 2, white);
        }
      } else if (kind === 6) {
        const x = 210 + 110 * (u - 0.5) * spread,
          h = 51 + g.rand() * 95;
        g.p(
          [
            [x, 173],
            [x + (u - 0.5) * 106 * spread, 173 - h],
            [x + 6, 173],
          ],
          i % 2 ? mint : '#60ac6d',
          0,
        );
      } else {
        const w =
          spread * (kind === 180 ? 68 : kind === 1 ? 84 * (0.25 + sin(Math.PI * u) * 0.75) : 83 - 51 * u);
        for (const s of kind === 0 || kind === 8 ? [side] : [-1, 1]) {
          if (kind === 8) {
            stem(210, y, 210 + s * w, y - 14);
            g.d(210 + s * w, y - 14, 8, '#ec8aa6');
            g.d(210 + s * w, y - 14, 3, gold);
          } else if (kind === 3) {
            stem(210, y, 210 + s * w, y - 14);
            for (let z = 1; z <= 7; z++)
              leaf(210 + (s * w * z) / 7, y - 2 * z, s * 7, (z % 2 ? -1 : 1) * 8, 3, z);
          } else if (kind === 4) {
            const tx = 210 + s * w,
              ty = y - 14,
              base = Math.atan2(-14, s * w),
              len = 18 - 5 * u;
            stem(210, y, tx, ty);
            for (let z = 0; z < 7; z++) {
              const ang = base + (z - 3) * 0.23;
              leaf(tx, ty, len * cos(ang), len * sin(ang), 1.4, z);
            }
          } else leaf(210, y, s * w, -14, kind === 1 ? 6 : 9, i);
        }
      }
    }
    return act + ' The model uses ' + n + ' repeated growth units.';
  });
}
