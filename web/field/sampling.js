import {
  subject,
  R,
  P,
  pct,
  seq,
  clamp,
  round,
  tau,
  white,
  muted,
  mint,
  gold,
  blue,
  lilac,
  pink,
  ink,
  fade,
  sun,
  tree,
  hills,
  label,
  glow,
  sin,
  cos,
  floor,
  abs,
} from './lesson.js';

const add = subject('render', 'Lighting performance');
add(
  'Clustered Forward / Deferred Lighting',
  'skip lights behind the visible surface',
  'Clustered lighting groups pixels by screen position and depth so a surface only evaluates lights in its region of 3D space.',
  R('Depth slices', 1, 6, 4),
  R('Surface depth', 1, 99, 52, '%'),
  'Which lights share the surface depth? Cull lights in three-dimensional clusters.',
  (g, n, d) => {
    const k = floor((d * n) / 100);
    for (let i = 0; i < n; i++)
      g.r(49 + (i * 324) / n, 35, 324 / n, 97, i === k ? mint + '2a' : ink, 3, muted);
    let hits = 0;
    seq(31, (_i) => {
      let f = g.rand(),
        on = floor(f * n) === k;
      if (on) hits++;
      g.d(49 + 324 * f, 44 + g.rand() * 76, 5, on ? gold : muted);
    });
    g.r(49 + 3.24 * d, 25, 3, 118, mint);
    return hits + ' of 31 lights in this depth slice';
  },
);
add(
  'Tiled Lighting',
  'only shade lights near this group of pixels',
  'Tiled lighting divides the image into squares and assigns each light to the tiles touched by its screen footprint.',
  R('Tile width', 12, 42, 22),
  R('Light radius', 12, 64, 46),
  'How many tiles overlap the light? Assign lights to intersecting tiles.',
  (g, s, r) => {
    let count = 0;
    for (let x = 30; x + s < 400; x += s)
      for (let y = 12; y + s < 158; y += s) {
        const on = Math.hypot(clamp(210, x, x + s) - 210, clamp(86, y, y + s) - 86) < r;
        if (on) count++;
        g.r(x, y, s - 1, s - 1, on ? gold + '89' : blue + '26');
      }
    glow(g, 210, 86, r);
    return count + ' tiles evaluate this lamp';
  },
);
const samples = R('Samples', 1, 16, 5);
add(
  'Many-Light Sampling',
  'light a street without checking every bulb',
  'Many-light sampling estimates the combined lighting of many emitters by evaluating a subset and accounting for its sampling probability.',
  samples,
  R('Seed', 1, 30, 7),
  'How noisy is the estimate? Weight sampled lights by their selection probability.',
  (g, n, s) => {
    let sum = 0;
    const a = seq(32, (i) => sin(i * 3) ** 2);
    a.forEach((v, i) => glow(g, 24 + i * 12, 35, 4 + v * 14));
    seq(n, (i) => {
      let k = floor(abs(sin(i + s) * 377) % 32);
      sum += a[k];
      g.arrow(24 + k * 12, 48, 210, 133, fade(gold, 0.2 + a[k] * 0.8));
    });
    return 'Estimated intensity ' + round((sum * 32) / n) + ' · exact ' + round(a.reduce((v, w) => v + w));
  },
);
add(
  'ReSTIR',
  'reuse a good light sample from the last frame',
  'Reservoir-based spatiotemporal importance resampling keeps a weighted light candidate and reconsiders samples from nearby pixels or earlier frames.',
  R('Candidates', 2, 12, 8),
  R('Seed', 1, 20, 4),
  'Can a weak light still win? Resample candidates in proportion to their importance.',
  (g, n, s) => {
    let w = 0,
      k = 0;
    seq(n, (i) => {
      let v = ((i * 7 + s) % 11) + 1;
      w += v;
      if (g.rand() < v / w) k = i;
      glow(g, 210 + (i - (n - 1) / 2) * 31, 38, 5 + v);
      label(g, 210 + (i - (n - 1) / 2) * 31, 69, v);
    });
    g.arrow(210 + (k - (n - 1) / 2) * 31, 82, 210, 108, gold);
    g.box(210, 129, 'Light ' + (k + 1), gold);
    return 'Winning weight ' + (((k * 7 + s) % 11) + 1) + ' / ' + w;
  },
);
add(
  'MegaLights-style Stochastic Lighting',
  'bound shadow work in a room full of lamps',
  'Stochastic direct lighting selects a few promising lights per pixel and traces their shadows to keep ray counts manageable in crowded scenes.',
  R('Lamps', 6, 55, 34),
  R('Ray budget', 1, 6, 3),
  'Does adding lamps change the number of rays? Limit direct shadow rays per pixel.',
  (g, n, k) => {
    seq(n, (i) => glow(g, 27 + (i * 360) / n, 23 + g.rand() * 36, 13, [lilac, gold, blue][i % 3]));
    seq(14, (i) => {
      const x = 40 + i * 26;
      seq(k, (_j) =>
        g.p(
          [
            [x, 135],
            [27 + (floor(clamp((x - 27) / 360 + (g.rand() - 0.5) * 0.3, 0, 0.99) * n) * 360) / n, 45],
          ],
          blue + '63',
          1,
        ),
      );
      g.r(x - 10, 136, 22, 9, mint, 3);
    });
    return 14 * k + ' rays for 14 pixels · ' + 14 * n + ' exhaustive checks';
  },
);
add(
  'Light Leaking Prevention',
  'stop light bleeding through a thin wall',
  'Indirect light can leak through walls when a surface interpolates samples from the other side. Visibility tests reject those hidden samples.',
  R('Wall width', 5, 80, 25),
  P('Visibility test', 'Off|On', 1),
  'Is the sealed room dark? Reject occluded probes before interpolation.',
  (g, w, b) => {
    const clip = (x, cw, fn) => {
      g.ctx.save();
      g.ctx.beginPath();
      g.ctx.rect(x, 24, cw, 114);
      g.ctx.clip();
      fn();
      g.ctx.restore();
    };
    g.r(30, 24, 360, 114, ink, 6, muted);
    clip(30, 150, () => glow(g, 160, 80, 124));
    if (!b) clip(180 + w, 210 - w, () => g.glow(220 + w, 87, 115 - w, gold));
    g.r(180, 24, w, 114, muted);
    g.p(
      [
        [160, 80],
        [b ? 180 : 220 + w, 87],
      ],
      b ? pink : gold,
      2,
      [4, 2],
    );
    return b ? 'Hidden sample excluded' : 'False illumination behind wall';
  },
);
const units = subject('render', 'Light sources');
units(
  'Physically Based Light Units (Lux, Lumens, Candela)',
  'how bright is a bulb at this distance',
  'Lumens measure total light output, candela measure intensity in a direction and lux measure light falling on a surface per square meter.',
  R('Isotropic output', 100, 2000, 800, 'lm', 50),
  R('Distance', 1, 9, 3, 'm'),
  'Does doubling distance quarter the lux? Calculate illumination for a point source at normal incidence.',
  (g, l, d) => {
    let x = 68 + 33 * d,
      I = l / (tau * 2);
    glow(g, 45, 82, l / 25);
    g.p(
      [
        [45, 82],
        [x, 82 - 6 * d],
        [x, 82 + 6 * d],
      ],
      gold + '41',
      0,
    );
    g.r(x, 23, 8, 120, fade(white, 0.25 + I / d ** 2 / 30));
    return round(I) + ' cd at source · ' + round(I / d ** 2) + ' lux on wall';
  },
);
units(
  'Kelvin Color Temperature',
  'choose warm candlelight or cool daylight',
  'Color temperature describes the warm or cool tint of near-white light on the Kelvin scale. Lower values look amber and higher ones look bluer.',
  R('Temperature', 2000, 10000, 3800, 'K', 100),
  pct('Intensity', 85),
  'Which surfaces pick up the tint? Set lamp color independently of brightness.',
  (g, k, b) => {
    const colors = [
      '#ff913b',
      '#ffc584',
      '#ffdebb',
      '#fff0db',
      '#fff9ef',
      '#edf5ff',
      '#dceaff',
      '#cfe3ff',
      '#c2daff',
    ];
    g.r(40, 123, 340, 13, g.grad(40, 0, 380, 0, ...colors), 5);
    g.d(40 + (k - 2000) * 0.0425, 129, 9, white);
    const c = colors[Math.round(k / 1000) - 2];
    g.glow(210, 53, 90, fade(c, b / 100));
    g.d(210, 63, 35, fade(c, b / 100));
    return k + ' K · ' + (k < 4400 ? 'warm' : k > 6600 ? 'cool' : 'near neutral');
  },
);
units(
  'Time-of-Day Lighting',
  'move the sun and shadows through the day',
  'Time-of-day lighting drives sky brightness, sunlight direction and shadow length from a shared clock so the world changes consistently.',
  R('Hour', 6, 18, 16, 'h'),
  R('Tree height', 20, 80, 55),
  'Do shadows change direction at noon? Tie sky and sun to one daylight cycle.',
  (g, h, b) => {
    const a = ((h - 6) * tau) / 24;
    g.r(0, 0, 420, 150, g.grad(0, 0, 0, 155, fade(blue, sin(a)), pink, gold));
    sun(g, 210 - 170 * cos(a), 132 - 106 * sin(a));
    hills(g, 138, ink, 7);
    g.r(0, 136, 420, 19, '#2b3b55');
    g.p(
      [
        [210, 138],
        [210 + 2 * b * cos(a), 138],
      ],
      ink,
      7,
    );
    tree(g, 210, 136, b, ink);
    return h + ' h · ' + (h < 12 ? 'morning' : h === 12 ? 'solar noon' : 'afternoon');
  },
);
