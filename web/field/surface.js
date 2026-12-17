import {
  subject,
  R,
  pct,
  seq,
  clamp,
  mix,
  tau,
  white,
  muted,
  gold,
  blue,
  pink,
  ink,
  shade,
  fade,
  grid,
  sin,
  cos,
  exp,
  abs,
} from './lesson.js';

const add = subject('render', 'Surface textures');
const scale = R('Pattern scale', 2, 12, 6),
  amount = pct('Coverage', 55);
add(
  'Detail Textures',
  'keep surfaces sharp when the camera gets close',
  'Detail textures repeat small features over a broad base texture so a close view reveals grain or fibers without a huge source image.',
  scale,
  pct('Contrast', 70),
  'Can you see both scales of detail? Overlay a high-frequency texture at close range.',
  (g, s, b) => {
    for (let x = 30; x < 388; x += s)
      for (let y = 24; y < 144; y += s) {
        let f = 145 + 44 * cos(x * 0.047) + (g.rand() - 0.5) * b;
        g.r(x, y, s, s, shade(f, f * 0.77, f * 0.64));
      }
    return s + ' px grain on broad wood bands';
  },
);
add(
  'Tileable Textures',
  'repeat a texture without seams',
  'A tileable texture matches opposite edges so repeating it across a surface leaves no visible boundary.',
  R('Tiles', 2, 7, 4),
  pct('Edge mismatch', 0),
  'Can you spot the repeat boundary? Match the values and slopes on opposite edges.',
  (g, n, b) => {
    for (let x = 0; x < 350; x++) {
      let t = ((x * n) / 350) % 1;
      g.r(
        35 + x,
        26,
        1,
        112,
        shade(99 + 65 * sin(t * tau) + b * t, 140 + 55 * cos(t * tau), 176 + b * t * 0.78),
      );
    }
    seq(n + 1, (i) => g.d(35 + (i * 350) / n, 145, 3, gold));
    return n + ' repeats · ' + b + '% seam mismatch';
  },
);
add(
  'Texture Bombing / Anti-Tiling',
  'hide repeated stamps in a brick wall',
  'Texture bombing scatters randomly placed and rotated motifs over a base texture to disguise repeated tiles.',
  R('Stamps', 3, 45, 23),
  pct('Rotation variation', 80),
  'Are repeated marks still obvious? Vary stamp placement and orientation.',
  (g, n, b) => {
    grid(8, 5, (i, j) => g.r(22 + i * 45 + (j % 2) * 16, 24 + j * 24, 43, 22, '#754954', 3));
    seq(n, (_i) => {
      let x = 45 + g.rand() * 330,
        y = 39 + g.rand() * 88,
        a = (g.rand() * tau * b) / 100;
      g.p(
        [
          [x, y],
          [x + 7 * cos(a), y + 7 * sin(a)],
          [x + 13 * cos(a + 0.4), y + 13 * sin(a + 0.4)],
        ],
        gold + '98',
        4,
      );
    });
    return n + ' surface marks on repeating bricks';
  },
);
add(
  'Stochastic Texturing',
  'blend random texture patches without a visible grid',
  'Stochastic texturing blends offset samples of the same source texture with spatially varying weights to break obvious repetition.',
  R('Offset', 0, 88, 44),
  pct('Blend', 65),
  'Does the stripe pattern still repeat? Mix offset patches with smoothly changing weights.',
  (g, d, b) => {
    grid(90, 30, (x, y) => {
      let f = ((0.5 + 0.5 * sin(x * 0.16 + cos(y * 0.25))) * b) / 100,
        v = mix(sin(x * 0.56), sin((x + d) * 0.56 + y * 0.2), f);
      g.r(30 + x * 4, 22 + y * 4, 4, 4, shade(92 + 45 * v, 141 + 47 * v, 104 + 34 * v));
    });
    return 'Two samples offset by ' + d + ' texels';
  },
);
add(
  'Deferred Decals',
  'project paint across existing objects',
  'A deferred decal projects surface properties onto visible scene pixels inside a volume after geometry has been drawn.',
  R('Projector center', 50, 370, 197),
  R('Width', 15, 118, 86),
  'Can the projection cross object boundaries? Restrict the decal to surfaces in its volume.',
  (g, x, w) => {
    for (const u of [43, 158, 273]) {
      g.r(u, 35, 101, 93, muted, 5);
      const l = Math.max(x - w / 2, u),
        r = Math.min(x + w / 2, u + 101);
      if (l < r) g.r(l, 48, r - l, 65, pink);
    }
    g.r(x - w / 2, 17, w, 128, null, 3, gold);
    return w + ' px projection clipped to visible panels';
  },
);
add(
  'Mesh Decals',
  'wrap a painted stripe around a curved hull',
  'A mesh decal is a thin geometry patch fitted to a surface so a mark can wrap around curved shapes without projecting onto neighbors.',
  R('Arc', 10, 170, 102, '°'),
  R('Surface offset', 0, 19, 4),
  'Does the stripe hug the hull? Fit a narrow decal mesh to the underlying curve.',
  (g, a, d) => {
    g.d(210, 139, 125, blue, 93);
    g.plot(
      (t) => {
        let u = ((t - 0.5) * a * tau) / 360;
        return [210 + sin(u) * (125 + d), 139 - cos(u) * (93 + d)];
      },
      gold,
      9,
    );
    g.r(0, 143, 420, 53, ink);
    return a + '° wrap · ' + d + ' px clearance';
  },
);
const age = subject('world', 'Surface aging');
age(
  'Weathering',
  'fade paint and expose metal over time',
  'Weathering changes color and surface finish through exposure to sun, rain and wear. Exposed areas age faster than sheltered ones.',
  R('Exposure time', 0, 25, 14, 'years'),
  pct('Shelter', 35),
  'Which areas retain their paint? Accumulate weathering according to exposure.',
  (g, t, b) => {
    g.r(55, 26, 310, 110, blue, 5);
    g.r(38, 15, 3 * b, 15, muted);
    seq(680, (i) => {
      let x = 60 + g.rand() * 300,
        y = 31 + g.rand() * 98;
      if (g.rand() * 25 < t * (x < 38 + 3 * b ? 0.12 : 1))
        g.d(x, y, 1 + g.rand() * 4, i % 2 ? gold : '#ae6650');
    });
    return t + ' simulated years · awning shelters the left';
  },
);
age(
  'Grime / Dirt Masks',
  'collect dirt in grooves instead of everywhere',
  'A dirt mask assigns more grime to protected cavities and less to exposed surfaces that get rubbed clean.',
  amount,
  pct('Crevice bias', 85),
  'Where does the grime collect? Weight the dirt mask toward creases.',
  (g, a, b) => {
    grid(90, 28, (x, y) => {
      let edge = Math.min(x % 18, y % 14),
        f = clamp(a / 100 + (b / 100) * (exp(-edge) - 0.45));
      g.r(30 + x * 4, 26 + y * 4, 4, 4, g.rand() < f ? '#483c37' : edge ? gold : '#ad7958');
    });
    return b + '% bias toward seams';
  },
);
age(
  'Curvature Maps',
  'distinguish ridges from dents to place wear',
  'A curvature map encodes how a surface bends locally so convex ridges and concave grooves can receive different finishes.',
  R('Wave count', 1, 6, 3),
  pct('Sensitivity', 85),
  'Which faces bend outward? Separate convex wear from concave dirt with signed curvature.',
  (g, n, b) => {
    for (let i = 0; i < 360; i++) {
      let f = cos((i * n * tau) / 360);
      g.r(30 + i, 66 - 32 * f, 1, 13, white);
      g.r(30 + i, 123, 1, 19, fade(f > 0 ? pink : blue, (abs(f) * b) / 100));
    }
    return 'Pink · raised ridges     Blue · recessed grooves';
  },
);
age(
  'Wetness / Rain Puddles',
  'pool water in low spots first',
  'A wetness mask darkens damp material while puddles collect below the waterline and reflect the sky.',
  R('Waterline', 0, 80, 37),
  pct('Dampness', 65),
  'Where do puddles merge? Fill low terrain and darken exposed wet soil.',
  (g, h, b) => {
    for (let i = 0; i < 360; i++) {
      let y = 99 + 29 * sin(i * 0.048) + 9 * cos(i * 0.11);
      g.r(i + 30, y, 1, 145 - y, shade(170 - b, 122 - 0.6 * b, 86 - 0.3 * b));
      if (y > 144 - h) g.r(i + 30, 144 - h, 1, y + h - 144, blue);
    }
    return h + ' px water level · ' + b + '% damp soil';
  },
);
age(
  'Snow Accumulation',
  'let snow stick to flat surfaces first',
  'Snow accumulation weights coverage by surface slope so upward-facing ledges keep thicker snow than steep walls.',
  R('Maximum slope', 0, 90, 38, '°'),
  R('Depth', 1, 18, 9),
  'Which slopes shed snow? Restrict accumulation to upward-facing surfaces.',
  (g, a, b) => {
    const pts = [
      [25, 138],
      [93, 46],
      [161, 65],
      [201, 36],
      [284, 116],
      [348, 112],
      [398, 139],
    ];
    g.p(pts, blue, 0);
    pts.slice(1).forEach((p, i) => {
      let q = pts[i];
      if ((Math.atan2(abs(q[1] - p[1]), p[0] - q[0]) * 360) / tau < a) g.p([q, p], white, b);
    });
    return 'Snow holds below ' + a + '° slope';
  },
);
age(
  'Moss / Age Layers',
  'grow moss from shaded damp cracks',
  'An age layer blends a secondary material onto an older surface. Moss masks favor damp pockets and spread outward with time.',
  pct('Moisture', 75),
  R('Growth time', 0, 30, 18, 'months'),
  'Which areas remain bare? Spread moss outward from damp seams.',
  (g, b, t) => {
    grid(6, 3, (x, y) => g.r(28 + x * 61, 23 + y * 41, 59, 39, muted, 7));
    seq(1300, (i) => {
      let x = 30 + g.rand() * 360,
        d = g.rand() ** 2 * t;
      if (g.rand() < b / 100)
        g.d(x, 64 + (i % 2) * 41 + (g.rand() - 0.5) * 2 * d, 1 + g.rand() * 2, i % 2 ? '#41704d' : '#9ccd77');
    });
    return t + ' months of growth · ' + b + '% moisture';
  },
);
