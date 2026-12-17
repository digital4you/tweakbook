import {
  lab,
  range as R,
  seq,
  clamp,
  mix,
  tau,
  white,
  muted,
  mint,
  gold,
  blue,
  pink,
  lilac,
  ink,
  palette,
} from './core.js';
const { sin, cos, exp } = Math,
  pc = (n, v) => R(n, 0, 100, v, '%');
const clouds = {
  'particle-systems': [
    'Particles',
    'Lifetime',
    88,
    73,
    'Longer lifetimes let more particles travel away from the nozzle.',
  ],
  'gpu-particles': [
    'Particles per group',
    'Groups',
    128,
    5,
    'Each color follows an independent stream. The diagram illustrates parallel work on a GPU.',
  ],
  'modular-emitters': [
    'Spawn count',
    'Fan angle',
    63,
    45,
    'A common spawn rule feeds a spread stage and then a fade stage.',
  ],
  'soft-particles': [
    'Sprites',
    'Depth fade',
    30,
    64,
    'Watch how the transparent sprites meet the floor as the fade zone changes.',
  ],
  'smoke-and-fire': [
    'Embers',
    'Wind',
    91,
    -16,
    'Hot sparks rise into cooler expanding puffs. Wind shifts the plume.',
  ],
  'impact-effects': [
    'Sparks',
    'Impact energy',
    67,
    61,
    'Sparks and a short flash share an origin. Energy changes their reach.',
  ],
  debris: [
    'Shards',
    'Launch speed',
    39,
    78,
    'Fragments lose height under gravity and land along the ground.',
  ],
};
for (const [id, [name, param, count, strength, note]] of Object.entries(clouds)) {
  const gpu = id === 'gpu-particles',
    soft = id === 'soft-particles',
    fire = id === 'smoke-and-fire',
    burst = id === 'impact-effects' || id === 'debris';
  lab(
    id,
    [
      R(name, 5, gpu ? 250 : 160, count),
      gpu ? R(param, 1, 9, strength) : fire ? R(param, -100, 100, strength, '%') : pc(param, strength),
    ],
    (g, a, b, t) => {
      const n = gpu ? b : 1;
      g.r(0, 155, 420, 35, '#233248');
      if (soft) {
        g.ctx.beginPath();
        g.ctx.rect(0, 0, 420, 155);
        g.ctx.clip();
      }
      if (burst) {
        const flash = exp(-9 * t);
        g.ctx.globalAlpha = flash;
        g.glow(210, 145, (24 + b) * flash, gold);
        g.ctx.globalAlpha = 1;
      }
      seq(n, (j) =>
        seq(a, (i) => {
          const u = burst ? t : (t + g.rand()) % 1,
            side = g.rand() - 0.5,
            v = g.rand(),
            f = palette[j % 5];
          let x = 210 + side * 173 * u,
            y = 151 - 136 * u * (0.6 + 0.4 * v);
          if (gpu) {
            x = (420 * (j + 0.5)) / n + side * 49 * u + sin(u * 7 + j) * 16;
            g.d(x, y, 1 + v, f);
            return;
          }
          if (soft) {
            x = 210 + side * 303;
            y = 83 + 95 * u;
            g.ctx.globalAlpha = 0.65 * clamp((155 - y + 12) / (1 + b * 0.58));
            g.glow(x, y, 26 + v * 19, blue);
            return;
          }
          if (burst) {
            const vx = side * (162 + 2 * b) * 1.22,
              vy0 = (142 + b * 3.1) * (0.24 + 0.76 * v),
              vy = -vy0 + 690 * u,
              rawY = 150 - u * vy0 + 345 * u * u;
            x = 210 + vx * u;
            y = Math.min(150, rawY);
            if (id === 'debris') {
              g.ctx.save();
              g.ctx.translate(x, y);
              g.ctx.rotate(v * 9 * u);
              g.r(-5, -4, 5 + 10 * v, 3 + 5 * v, palette[i % 5], 1);
              g.ctx.restore();
            } else {
              const dt = 0.05;
              g.ctx.globalAlpha = 1 - u;
              g.p(
                [
                  [x, y],
                  [x - vx * dt, Math.min(150, rawY - vy * dt)],
                ],
                v > 0.5 ? gold : pink,
                2,
              );
            }
            return;
          }
          if (fire) {
            x = 210 + side * (24 + 57 * u) + b * u;
            g.glow(x, y, 7 + u * 24, u < 0.3 ? gold : u < 0.58 ? '#ff663488' : '#b3b8cf62');
            return;
          }
          if (id === 'particle-systems') {
            x = mix(210, x, b / 80);
            y = mix(151, y, b / 80);
          } else x = 210 + side * 3.4 * b * u;
          g.ctx.globalAlpha = 1 - u * 0.8;
          g.d(x, y, 1 + v * 3, v > 0.5 ? mint : lilac);
        }),
      );
      return note;
    },
    1900,
  );
}
lab(
  'flipbook-textures',
  [R('Frames', 3, 10, 7), R('Playback rate', 1, 4, 2, '×')],
  (g, a, b, t) => {
    const frame = Math.floor(t * b * a) % a;
    function draw(i, x, y, size) {
      g.glow(x, y, size * (0.4 + (0.6 * i) / a), gold);
      seq(8, (k) => {
        const u = (tau * k) / 8;
        g.d(x + ((size * i) / a) * cos(u), y + ((size * i) / a) * sin(u), size * (1 - i / a) * 0.23, pink);
      });
    }
    seq(a, (i) => {
      let x = 210 + (i - (a - 1) / 2) * 38;
      g.r(x - 17, 136, 34, 34, ink, 5, i === frame ? gold : muted);
      draw(i, x, 153, 14);
    });
    draw(frame, 210, 69, 56);
    return 'Frame ' + (frame + 1) + ' of ' + a + ' is enlarged above the texture strip.';
  },
  3000,
);
lab(
  'fluid-simulation screen-space-effects',
  [pc('Distortion', 51), R('Flow frequency', 1, 7, 3)],
  (g, a, b, t, id) => {
    const fluid = id === 'fluid-simulation';
    for (let j = 0; j < 22; j++) {
      let fn = (u) => [420 * u, 7 + 8 * j + a * 0.31 * sin(tau * (u * b - t) + j * 0.16) * sin(PI * u)];
      g.plot(fn, palette[Math.floor(j / (fluid ? 5 : 3)) % 5], fluid ? 1 : 5);
      if (fluid) seq(9, (i) => g.d(...fn((t + i / 9) % 1), 2, white));
    }
    return fluid
      ? 'Tracer particles follow moving streamlines through the field.'
      : 'The image bends in screen coordinates without changing any scene geometry.';
  },
  3600,
);
const PI = Math.PI;
lab(
  'rigid-body-dynamics soft-body-dynamics',
  [R('Drop height', 25, 103, 85, 'px'), pc('Restitution', 62)],
  (g, h, b, t, id) => {
    const rigid = id === 'rigid-body-dynamics',
      base = rigid ? 140 : 132,
      u = t < 0.46 ? t / 0.46 : (t - 0.46) / 0.54;
    let y = base - h * (t < 0.46 ? 1 - u * u : ((b * b) / 10000) * 4 * u * (1 - u)),
      x = 84 + t * 252,
      k = exp(-Math.abs(t - 0.46) * 17) * (1 - b / 125);
    g.p(
      [
        [30, 160],
        [390, 160],
      ],
      muted,
    );
    g.plot(
      (q) => [
        84 + 252 * q,
        base -
          h * (q < 0.46 ? 1 - (q / 0.46) ** 2 : (((b * b) / 10000) * 4 * (q - 0.46) * (1 - q)) / 0.54 ** 2),
      ],
      muted,
      1,
      125,
      [3, 5],
    );
    if (rigid) {
      g.ctx.translate(x, y);
      g.ctx.rotate((t - 0.46) * PI);
      g.r(-20, -20, 40, 40, blue, 3, white);
    } else g.d(x, y + 28 * k * 0.55, 28 / (1 - k * 0.55), lilac, 28 * (1 - k * 0.55));
    return (
      'Rebound height is about ' +
      Math.round(h * (b / 100) ** 2) +
      ' px. ' +
      (rigid ? 'The rotating shape stays rigid.' : 'The elastic outline flattens at impact.')
    );
  },
  1700,
);
lab(
  'vehicle-suspension',
  [R('Bump height', 6, 50, 39, 'px'), pc('Damping', 70)],
  (g, a, b, t) => {
    const hill = (x) => 143 - a * exp(-(((x - 420 * t) / 36) ** 2)),
      bumpT = 129 / 420,
      u = Math.max(0, t - bumpT),
      osc = u
        ? sin(6 * tau * u) * exp(-u * (1 + b * 0.08)) * clamp((1 - t) * 10) * (100 - b) * 0.16 * (a / 39)
        : 0,
      Y = Math.max(55, 76 - 0.31 * (286 - hill(129) - hill(291)) + osc);
    g.plot((u) => [420 * u, hill(420 * u)], mint, 3);
    g.r(91, Y - 28, 238, 36, blue, 9);
    g.r(142, Y - 53, 114, 30, lilac, 12);
    for (const x of [129, 291]) {
      let y = hill(x) - 15;
      g.plot((q) => [x + 7 * sin(q * 38), mix(Y + 8, y, q)], gold, 3);
      g.d(x, y, 15, ink);
      g.d(x, y, 10, muted);
    }
    return 'The wheels follow the road independently. More damping reduces chassis oscillation.';
  },
  3000,
);
lab(
  'structural-destruction',
  [R('Missing supports', 1, 8, 4), R('Propagation delay', 20, 150, 70, 'ms')],
  (g, a, b, t) => {
    seq(9, (j) =>
      seq(6, (i) => {
        if (!i && j < a) return;
        let x = 57 + 34 * j,
          y = 151 - 24 * i,
          u = j < a ? clamp((t * 1300 - i * b) / 500) : 0;
        g.r(x + 0.8 * u * j, y + u * u * 23, 31, 21, u ? gold : blue, 3);
      }),
    );
    return 'The unsupported columns fall one row. Delay controls how soon each upper row moves.';
  },
  1600,
);
lab(
  'fracture',
  [R('Cracks', 4, 36, 14), R('Impact X', 20, 80, 41, '%')],
  (g, a, b, t) => {
    const x = 4.2 * b,
      angles = seq(a, (i) => (tau * i) / a);
    angles.forEach((u, i) => {
      let v = angles[i + 1] ?? tau,
        k = (u + v) * 0.5,
        off = 40 * t * t * (0.4 + g.rand()),
        z = x + off * cos(k),
        y = 95 + off * sin(k);
      g.p(
        [
          [z, y],
          [z + 136 * cos(u), y + 83 * sin(u)],
          [z + 136 * cos(v), y + 83 * sin(v)],
        ],
        palette[i % 5] + 'bb',
        0,
      );
    });
    g.d(x, 95, 4, white);
    return 'Cracks fan out from the white contact point. Each wedge keeps its shape as it separates.';
  },
  2100,
);
