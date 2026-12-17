import {
  subject,
  R,
  P,
  pct,
  seq,
  clamp,
  round,
  mix,
  white,
  muted,
  mint,
  gold,
  blue,
  lilac,
  pink,
  ink,
  fade,
  grid,
  tree,
  sphere,
  label,
  glow,
  sin,
  cos,
  abs,
  sqrt,
} from './lesson.js';

const refl = subject('render', 'Reflective surfaces');
const rough = pct('Roughness', 35);
refl(
  'Hi-Z SSR',
  'skip empty pixels when tracing reflections',
  'Hierarchical depth speeds up screen-space reflections by checking large blocks for possible intersections and refining only near surfaces.',
  R('Blocker position', 75, 370, 255),
  R('Largest step', 1, 6, 5),
  'Where do steps get smaller? Traverse progressively finer depth blocks near a hit.',
  (g, x, n) => {
    let i = 30,
      k = 0;
    while (i < x) {
      let d = 2 ** n;
      while (i + d > x) d /= 2;
      g.r(i, 126 - i * 0.24 - d, d - 0.3, d, fade(blue, 0.4 + d / 130), 0, blue);
      i += d;
      k++;
    }
    g.r(x, 24, 13, 121, gold);
    g.p(
      [
        [30, 119],
        [x, 126 - 0.24 * x],
      ],
      mint,
    );
    return k + ' depth checks before intersection';
  },
);
refl(
  'Stochastic SSR',
  'make a reflection blur with scattered rays',
  'Stochastic screen-space reflections sample different reflected directions across pixels, trading smooth mirror images for noisy rough reflections.',
  rough,
  R('Rays', 1, 64, 22),
  'Where does the reflected light spread? Sample a wider cone for rougher materials.',
  (g, r, n) => {
    g.r(35, 140, 350, 8, blue);
    g.arrow(90, 26, 190, 137, white);
    seq(n, (_i) => {
      let x = clamp(290 + (g.rand() - 0.5) * r * 2, 40, 390);
      g.p(
        [
          [190, 137],
          [x, 26],
        ],
        gold + '60',
        1,
      );
      g.d(x, 26, 3, gold);
    });
    return n + ' directions · ' + 2 * r + ' px sample spread';
  },
);
refl(
  'Glossy Reflections',
  'turn a crisp mirror into brushed glass',
  'A glossy reflection scatters light into nearby directions so reflected shapes soften as the surface gets rougher.',
  rough,
  R('Stripe spacing', 14, 78, 53),
  'Can you distinguish the stripes in the reflection? Broaden reflections with surface roughness.',
  (g, r, s) => {
    for (let x = 55; x < 375; x += s) {
      g.r(x, 22, 9, 48, gold, 3);
      seq(40, (i) => g.r(x + ((i - 19.5) * r) / 64, 87, 9, 48, gold + '10', 2));
    }
    g.r(22, 77, 376, 2, blue);
    return 'Reflection blur · ' + round((r * 39) / 64) + ' px';
  },
);
refl(
  'Specular Highlights',
  'move a small bright spot across a sphere',
  'A specular highlight is the bright reflection of a light source on a surface. The viewing angle moves it and roughness spreads it out.',
  R('Light angle', -70, 70, -30, '°'),
  rough,
  'How sharp is the reflected lamp? Align the highlight with the reflected light direction.',
  (g, a, r) => {
    sphere(g, 210, 82, 64, blue, 0.08 + r * 0.008, a / 100);
    glow(g, 210 + a * 2.3, 20, 17);
    return a + '° lamp · ' + (r < 30 ? 'sharp glint' : 'soft highlight');
  },
);
const ray = subject('render', 'Ray transport');
ray(
  'Ray Queries / Inline Ray Tracing',
  'ask if a ray hits anything inside a shader',
  'An inline ray query lets a shader test the scene for intersections and use the result immediately, for example to decide whether a pixel is in shadow.',
  R('Ray height', 30, 140, 92),
  P('Hit mode', 'First blocker|Closest hit detail'),
  'Which surface did the ray find? Use an inline query for a local visibility decision.',
  (g, y, b) => {
    const sy = 170 - y;
    let x = 387;
    for (const [u, v, c] of [
      [145, 54, blue],
      [278, 98, lilac],
    ]) {
      g.d(u, v, 36, c);
      if (abs(sy - v) <= 36) x = Math.min(x, u - sqrt(1296 - (sy - v) ** 2));
    }
    g.arrow(29, sy, x, sy, gold);
    if (b && x < 387) g.d(x, sy, 6, white);
    return x === 387 ? 'Miss · light visible' : b ? 'Hit at distance ' + round(x - 29) : 'Blocked';
  },
);
ray(
  'TLAS / BLAS',
  'reuse the same mesh in a ray tracing scene',
  'A bottom-level acceleration structure indexes triangles in one mesh. A top-level structure indexes placed copies so a ray can skip whole instances.',
  R('Instances', 2, 6, 4),
  R('Test ray', 25, 138, 103),
  'Which copies need triangle tests? Share one bottom-level mesh between transformed instances.',
  (g, n, y) => {
    const ry = 163 - y;
    let k = 0;
    seq(n, (i) => {
      const x = 33 + (i * 360) / n,
        v = 25 + ((i * 41) % 76),
        hit = ry >= v && ry <= v + 46;
      if (hit) k++;
      g.r(x, v, 44, 46, ink, 2, hit ? gold : blue);
      tree(g, x + 22, v + 45, 44, mint);
    });
    g.arrow(16, ry, 403, ry, gold);
    return k + ' candidate instances · 1 shared mesh';
  },
);
ray(
  'RT Global Illumination (RTGI)',
  'trace light that bounces around a corner',
  'Ray-traced global illumination follows reflections from scene surfaces to estimate the indirect light reaching a shaded point.',
  R('Sample count', 2, 40, 15),
  pct('Red wall reflectance', 65),
  'How many paths carry red light? Gather indirect color from secondary ray hits.',
  (g, n, b) => {
    g.r(26, 20, 10, 115, pink);
    glow(g, 253, 24, 40);
    let hits = 0;
    seq(n, (_i) => {
      let y = 28 + g.rand() * 92;
      let x = g.rand() < 0.45 ? 36 : 378;
      if (x === 36) hits++;
      g.p(
        [
          [253, 24],
          [x, y],
          [200, 135],
        ],
        x === 36 ? fade(pink, b / 130) : blue + '35',
        1,
      );
    });
    g.d(200, 136, 38, fade(pink, ((b / 100) * hits) / n), 10);
    return hits + ' of ' + n + ' paths sample the red wall';
  },
);
ray(
  'RT Translucency',
  'see objects shift through a glass panel',
  'Ray-traced translucency follows rays through clear or tinted surfaces, bending them at boundaries so objects behind glass appear displaced.',
  R('Index of refraction', 1, 2.5, 1.5, '', 0.1),
  R('Thickness', 10, 136, 105),
  'How far does the glass displace the ray? Refract at both interfaces of the slab.',
  (g, n, w) => {
    const d = w * Math.tan(Math.asin(sin(Math.atan(0.36)) / n));
    g.r(138, 12, w, 138, blue + '40', 4, blue);
    g.p(
      [
        [38, 18],
        [390, 145],
      ],
      muted,
      1,
      [4, 4],
    );
    g.p(
      [
        [38, 18],
        [138, 54],
        [138 + w, 54 + d],
        [390, 54 + d + 0.36 * (252 - w)],
      ],
      gold,
      3,
    );
    return 'Vertical offset · ' + round(0.36 * w - d) + ' px';
  },
);
ray(
  'RT Caustics',
  'focus light under a curved lens',
  'Ray-traced caustics follow reflected or refracted light paths that concentrate on another surface and form bright patterns.',
  R('Focus distance', 25, 150, 85),
  R('Receiver depth', 37, 108, 80),
  'Where does the light concentrate? Accumulate refracted energy on the receiving surface.',
  (g, f, d) => {
    g.d(210, 33, 100, blue, 11);
    seq(41, (i) => {
      const x = (i - 20) * 4.5,
        u = 210 + x * (1 - d / f);
      g.p(
        [
          [210 + x, 7],
          [210 + x, 33],
          [u, 33 + d],
        ],
        gold + '65',
        1,
      );
      g.glow(u, 33 + d, 9, gold + '80');
    });
    return 'Light footprint · ' + round(180 * abs(1 - d / f)) + ' px';
  },
  { point: (u, v) => [mix(25, 150, clamp((u - 28) / 364)), v - 33] },
);
const noise = subject('render', 'Denoising');
noise(
  'SVGF / Temporal Denoiser',
  'smooth flickering light without erasing edges',
  'Spatiotemporal variance-guided filtering accumulates noisy samples over frames and smooths uncertain areas while respecting surface boundaries.',
  R('History frames', 1, 32, 6),
  pct('Spatial filter', 55),
  'Is the step edge preserved? Use variance to adjust filtering inside each surface.',
  (g, n, f) => {
    const values = seq(91, (i) => (i < 45 ? 101 : 55) + ((g.rand() - 0.5) * 68) / sqrt(n));
    g.p(
      values.map((y, i) => [28 + 4 * i, y]),
      muted,
      1,
    );
    g.p(
      values.map((v, i) => {
        const near = values.filter((_, j) => abs(i - j) <= 4 && i < 45 === j < 45);
        return [28 + 4 * i, mix(v, near.reduce((a, b) => a + b) / near.length, f / 100)];
      }),
      mint,
      3,
    );
    return 'Gray · accumulated samples     Mint · filtered';
  },
);
noise(
  'NRD-style Denoising',
  'clean noisy reflections separately from diffuse shading',
  'Real-time ray denoisers can filter diffuse and specular signals separately so soft bounce light smooths out while sharp reflections retain detail.',
  pct('Diffuse smoothing', 75),
  pct('Specular smoothing', 25),
  'Does the highlight stay narrow? Denoise diffuse and reflected light separately.',
  (g, a, b) => {
    grid(2, 1, (i) => {
      let x = 110 + 200 * i,
        f = i ? b : a;
      sphere(g, x, 73, 52, blue, i ? 0.05 + b / 130 : 0.7);
      seq(320, (j) => {
        let r = 52 * sqrt(g.rand());
        g.d(x + sin(j) * r, 73 + cos(j) * r, 1.7, fade(j % 2 ? white : ink, 0.7 - f * 0.007));
      });
      label(g, x, 143, i ? 'Specular' : 'Diffuse');
    });
    return 'Independent filtering · ' + a + '% and ' + b + '%';
  },
);
