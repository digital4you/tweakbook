import {
  lab,
  range as R,
  pick as P,
  seq,
  mix,
  tau,
  white,
  muted,
  mint,
  gold,
  blue,
  lilac,
  ink,
  palette,
} from './core.js';
const { cos, sin, round, floor } = Math,
  pc = (n, v) => R(n, 0, 100, v, '%');
const sampling = {
  'multisample-anti-aliasing': [
    'Samples per axis',
    'Edge slope',
    'Each enlarged pixel stores the fraction of its covered subsamples.',
  ],
  'fast-approximate-anti-aliasing': [
    'Filter strength',
    'Edge slope',
    'The filter softens changes between neighboring pixels after the first pass.',
  ],
  'temporal-anti-aliasing': [
    'History weight',
    'Object shift',
    'More weight on the prior image smooths the edge but may leave a trail.',
  ],
  'subpixel-jitter': [
    'Frames',
    'Offset spread',
    'Successive offsets sample different positions within each pixel.',
  ],
  'temporal-upscaling': [
    'Internal resolution',
    'History weight',
    'Combining a shifted previous sample with current coarse samples restores some intermediate tones.',
  ],
  'dynamic-resolution': [
    'Target frame time',
    'GPU load',
    'As demand rises, the simulated renderer reduces the number of internal pixels.',
  ],
};
for (const [id, [A, B, note]] of Object.entries(sampling)) {
  const ms = id.startsWith('multi'),
    jitter = id === 'subpixel-jitter',
    dyn = id === 'dynamic-resolution',
    up = id === 'temporal-upscaling',
    taa = id === 'temporal-anti-aliasing';
  lab(id, [ms || jitter ? R(A, 1, 6, 3) : dyn ? R(A, 8, 34, 17, 'ms') : pc(A, 58), pc(B, 66)], (g, a, b) => {
    let n = dyn ? round(68 * Math.min(1, Math.sqrt(a / (12 + b * 0.57)))) : up ? 10 + round(a * 0.36) : 22;
    const w = 352 / n,
      m = floor(n * 0.43),
      slope = ms || id.startsWith('fast') ? b / 105 : 0.64;
    function inside(x, y) {
      return Number(y > m * 0.5 + (x - n / 2) * slope);
    }
    seq(n, (i) =>
      seq(m, (j) => {
        let value = inside(i + 0.5, j + 0.5);
        if (ms || jitter) {
          let sum = 0;
          seq(a, (k) =>
            seq(ms ? a : 1, (h) => {
              let x = i + (k + 0.5) / a,
                y = j + (h + 0.5) / a;
              if (jitter) {
                x = i + 0.5 + ((g.rand() - 0.5) * b) / 100;
                y = j + 0.5 + ((g.rand() - 0.5) * b) / 100;
              }
              sum += inside(x, y);
            }),
          );
          value = sum / (ms ? a * a : a);
        } else if (taa || up)
          value = mix(value, inside(i + 0.5 + (taa ? b * 0.04 : 0.65), j + 0.2), (up ? b : a) / 100);
        else if (!dyn)
          value = mix(
            value,
            (inside(i + 0.5, j - 0.5) +
              inside(i + 0.5, j + 1.5) +
              inside(i - 0.5, j + 0.5) +
              inside(i + 1.5, j + 0.5)) /
              4,
            a / 100,
          );
        g.r(34 + w * i, 18 + w * j, w - 0.42, w - 0.42, 'hsl(192 65% ' + (17 + 54 * value) + '%)');
      }),
    );
    if (jitter)
      seq(a, (i) =>
        g.d(202 + (16 * (g.rand() - 0.5) * b) / 100, 90 + (16 * (g.rand() - 0.5) * b) / 100, 2, gold),
      );
    return (dyn || up ? n + ' × ' + m + ' internal grid. ' : '') + note;
  });
}
for (const [id, note] of Object.entries({
  'motion-vectors': 'Arrows encode screen-space displacement from the last pose to this one.',
  'temporal-reprojection': 'Backwards arrows point from current samples to the previous frame.',
  'frame-generation':
    'Amber frames interpolate the two known poses. The simulation still produced two frames.',
})) {
  const gen = id === 'frame-generation';
  lab(
    id,
    [
      R('Displacement', 30, 250, 176, 'px'),
      gen ? R('Intermediate frames', 1, 8, 3) : R('Vertical shift', -55, 55, -33, 'px'),
    ],
    (g, a, b) => {
      const y = gen ? 0 : b;
      g.r(53, 67, 56, 56, blue + '62', 7, blue);
      g.r(53 + a, 67 + y, 56, 56, mint + '96', 7, mint);
      if (gen) seq(b, (i) => g.r(53 + (a * (i + 1)) / (b + 1), 67, 56, 56, gold + '29', 7, gold));
      else
        for (let i of [-18, 0, 18]) {
          let start = [81, 95 + i],
            end = [81 + a, 95 + y + i];
          if (id === 'motion-vectors') g.arrow(...start, ...end, gold);
          else g.arrow(...end, ...start, gold);
        }
      return note;
    },
  );
}
function rock(g, x, y, s, n, f) {
  const pts = seq(n, (i) => [
    x + cos((i * tau) / n) * s,
    y + sin((i * tau) / n) * s * (0.86 + 0.13 * sin(i * 4)),
  ]);
  seq(n, (i) => g.p([[x - s * 0.2, y - s * 0.23], pts[i], pts[(i + 1) % n]], f + (i % 2 ? 'b9' : '69'), 0));
  g.p([...pts, pts[0]], f, 1);
}
lab(
  'level-of-detail hierarchical-lod virtual-geometry meshlets',
  [pc('Camera distance', 42), R('Triangle budget', 8, 64, 31)],
  (g, a, b, t, id) => {
    const n = Math.max(3, round(b * (1 - a / 116))),
      hier = id === 'hierarchical-lod';
    if (id === 'meshlets' || id === 'virtual-geometry') {
      let total = 0;
      seq(12, (i) => {
        let x = 61 + (i % 6) * 59,
          y = i < 6 ? 62 : 128,
          k = id === 'meshlets' ? n : Math.max(3, floor(n / (1 + (i % 6))));
        total += k;
        rock(g, x, y, 26, k, palette[i % 5]);
        g.r(x - 28, y - 28, 56, 56, null, 5, muted + '68');
      });
      return (
        total +
        ' triangles across 12 bounded groups. ' +
        (id === 'meshlets'
          ? 'Each group can be rejected independently.'
          : 'Farther groups use fewer triangles.')
      );
    }
    if (hier) {
      let count = a > 65 ? 1 : a > 30 ? 3 : 9;
      seq(count, (i) =>
        rock(
          g,
          210 + (i - (count - 1) / 2) * Math.min(95, 342 / count),
          94,
          Math.min(68, 175 / count),
          n,
          blue,
        ),
      );
      return count + ' visible proxies with ' + n + ' triangles each.';
    }
    rock(g, 112, 95, 71, b, muted);
    rock(g, 302, 95, 71 - a * 0.49, n, mint);
    return 'Reference mesh on the left uses ' + b + ' triangles. The distant version uses ' + n + '.';
  },
);
for (const [id, A, note] of [
  ['instancing', 'Instances', 'A shared mesh appears at different positions and scales.'],
  ['indirect-drawing', 'Draw count', 'The argument buffer controls how many groups reach the drawing stage.'],
  ['kitbashing', 'Assemblies', 'Each model reuses combinations of the same base, roof and antenna.'],
]) {
  lab(id, [R(A, 2, 14, 7), R('Variation seed', 1, 36, 14)], (g, a, b) => {
    seq(b * 4, g.rand);
    seq(a, (i) => {
      let x = 24 + (372 * (i + 0.5)) / a,
        h = 24 + g.rand() * 60,
        w = Math.min(44, 312 / a);
      if (id === 'indirect-drawing') g.box(x, 38, round(h), palette[i % 5], w, 23);
      if (id === 'kitbashing') {
        g.r(x - w / 2, 148 - h, w, h, blue);
        if (g.rand() > 0.4)
          g.p(
            [
              [x - w * 0.6, 148 - h],
              [x, 121 - h],
              [x + w * 0.6, 148 - h],
            ],
            gold,
            0,
          );
        if (g.rand() > 0.4) g.r(x, 94 - h, 2, 54, mint);
      } else rock(g, x, 135 - h * 0.32, w * (0.3 + h * 0.004), 7, palette[i % 5]);
    });
    return note;
  });
}
lab(
  'billboards impostors',
  [R('View angle', -70, 70, 37, '°'), P('Sprite', 'Tree|Rock|Tower')],
  (g, a, b, t, id) => {
    let ang = (a * tau) / 360,
      k = id === 'impostors' ? (round(a / 30) * tau) / 12 : 0;
    g.d(114, 90, 64, blue + '24');
    g.arrow(114 + 72 * sin(ang), 90 + 72 * cos(ang), 114, 90, gold);
    g.p(
      [
        [114 - 42 * cos(ang), 90 + 42 * sin(ang)],
        [114 + 42 * cos(ang), 90 - 42 * sin(ang)],
      ],
      mint,
      5,
    );
    g.r(252, 30, 104, 132, blue + '10', 2, muted);
    g.ctx.translate(304, 92);
    g.ctx.scale(1 - 0.34 * Math.abs(sin(k)), 1);
    if (!b) {
      g.r(-5, 0, 10, 54, gold);
      g.d(0, -14, 38, mint);
      g.d(14 * sin(k), -22, 19, '#4dafa0');
    } else if (b === 1) rock(g, 0, 0, 44, 9, lilac);
    else {
      g.r(-31, -45, 62, 100, blue);
      g.r(-7 + 17 * sin(k), 12, 17, 43, ink);
    }
    return id === 'impostors'
      ? 'The sprite switches to the nearest 30° view. The active view is ' + round((k * 360) / tau) + '°.'
      : 'The flat card rotates to face the camera while its image stays the same.';
  },
);
lab('weighted-normals', [R('Face angle', 10, 85, 55, '°'), pc('Large face weight', 83)], (g, a, b) => {
  const u = (a * tau) / 360;
  g.p(
    [
      [43, 128],
      [235, 128],
      [235 + 94 * cos(u), 128 - 94 * sin(u)],
    ],
    white,
    5,
  );
  g.arrow(235, 128, 235, 65, muted);
  g.arrow(235, 128, 235 - 63 * sin(u), 128 - 63 * cos(u), muted);
  let h = Math.atan2((1 - b / 100) * sin(u), b / 100 + (1 - b / 100) * cos(u));
  g.arrow(235, 128, 235 - 107 * sin(h), 128 - 107 * cos(h), gold);
  return 'The combined normal tilts ' + ((h * 360) / tau).toFixed(1) + '° away from the large face normal.';
});
lab(
  'frustum-culling occlusion-culling',
  [R('View width', 30, 120, 72, '°'), R('Camera X', 20, 80, 56, '%')],
  (g, a, b, t, id) => {
    const x = b * 4.2,
      w = Math.tan((a * tau) / 720),
      occ = id === 'occlusion-culling';
    g.p(
      [
        [x, 173],
        [x - 160 * w, 13],
        [x + 160 * w, 13],
      ],
      blue + '40',
      0,
    );
    g.d(x, 173, 7, white);
    if (occ) g.r(174, 98, 85, 7, gold, 2);
    let count = 0;
    seq(86, (i) => {
      let X = 30 + 360 * g.rand(),
        Y = 17 + 140 * g.rand(),
        ray = x + ((X - x) * 71) / (173 - Y);
      let visible = Math.abs(X - x) < w * (173 - Y) && !(occ && Y < 101 && ray > 174 && ray < 259);
      if (visible) count++;
      g.d(X, Y, 3.5, visible ? mint : muted + '63');
    });
    return (
      count +
      ' of 86 points remain visible after ' +
      (occ ? 'view and wall checks.' : 'checking the camera cone.')
    );
  },
);
lab(
  'mipmapping virtual-texturing',
  [R('Texture resolution', 2, 5, 4, 'powers of two'), pc('Viewport X', 47)],
  (g, a, b, t, id) => {
    const n = 2 ** a,
      w = 156 / n,
      mip = id === 'mipmapping';
    seq(n, (i) =>
      seq(n, (j) => {
        let inView =
          Math.abs((i + 0.5) / n - b / 100) <= 0.25 && (j + 0.5) / n >= 0.25 && (j + 0.5) / n <= 0.75;
        g.r(
          35 + i * w,
          17 + j * w,
          w - 0.48,
          w - 0.48,
          inView ? mint : (i + j) % 2 ? blue + '8a' : lilac + '65',
        );
      }),
    );
    g.arrow(201, 95, 241, 95, gold);
    let m = mip ? n / 2 : n;
    seq(m, (i) =>
      seq(m, (j) => {
        let u = 125 / m;
        g.r(
          253 + i * u,
          32 + j * u,
          u - 0.38,
          u - 0.38,
          Math.abs((i + 0.5) / m - b / 100) <= 0.25 && (j + 0.5) / m >= 0.25 && (j + 0.5) / m <= 0.75
            ? mint
            : mip
              ? '#897abf'
              : '#252a3d',
        );
      }),
    );
    return mip
      ? 'A ' +
          n +
          ' × ' +
          n +
          ' texture shrinks to ' +
          m +
          ' × ' +
          m +
          '. Fine alternating detail averages into a single color.'
      : 'Only tiles covering the highlighted region are resident in the cache on the right.';
  },
);
