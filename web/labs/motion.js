import {
  lab,
  range as R,
  pick as P,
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
const { cos, sin, exp, PI } = Math;
const ease = (u) => 0.5 - 0.5 * cos(PI * clamp(u)),
  pc = (n, v) => R(n, 0, 100, v, '%');
const px = (n, m, M, v) => R(n, m, M, v, 'px');
function orb(g, x, y, r = 16, w = r) {
  g.glow(x, y, 1.9 * r, mint + '54');
  g.d(x, y, r, g.grad(x - r, y - w, x + r, y + w, white, mint, '#0f948a'), w);
}
lab(
  'squash-and-stretch anticipation follow-through',
  [px('Jump height', 20, 108, 86), pc('Elasticity', 74)],
  (g, h, b, t, id) => {
    const u = clamp((t - 0.2) / 0.6),
      x = 65 + 274 * u - (id === 'anticipation' ? b * 0.4 * sin(PI * clamp(t / 0.2)) : 0),
      y = 145 - 4 * h * u * (1 - u);
    g.glow(210, 125, 178, '#9a3d5042');
    g.r(0, 167, 420, 23, g.grad(0, 167, 0, 190, '#4a2b43', '#1c2035'));
    g.p(
      [
        [20, 167],
        [400, 167],
      ],
      '#ffbf946b',
    );
    g.plot((q) => [65 + 274 * q, 145 - 4 * h * q * (1 - q)], gold + 'b6', 1.6, 80, [4, 5]);
    if (id === 'squash-and-stretch') {
      for (const q of [0, 0.2, 0.5, 0.8, 1]) {
        const squeeze = q === 0 || q === 1 ? 1 + b * 0.006 : q === 0.5 ? 1 : 1 - b * 0.003;
        const X = 65 + 274 * q,
          Y = 167 - 4 * h * q * (1 - q) - 22 / squeeze;
        g.ctx.save();
        g.ctx.translate(X, Y);
        g.ctx.rotate((0.5 - q) * 1.5 * (q === 0 || q === 1 ? 0 : 1));
        g.d(
          0,
          0,
          22 * squeeze,
          g.grad(-17, -17, 17, 17, '#ffe2a880', '#ff79413d', '#ff5b550c'),
          22 / squeeze,
        );
        g.ctx.restore();
      }
    }
    const contact = Math.max(0, 1 - Math.min(Math.abs(t - 0.17), Math.abs(t - 0.82)) * 11);
    const stretch = Math.abs(2 * u - 1) * sin(PI * u) * 2;
    let s = 1 + b * 0.006 * contact - b * 0.003 * stretch;
    if (id === 'follow-through') {
      const tail =
        u < 1 ? ((-52 * b) / 100) * sin(PI * u * 0.7) : b * 0.42 * -cos(48 * (t - 0.8)) * exp(-8 * (t - 0.8));
      g.plot((q) => [x + tail * q, y - 34 * q + tail * 0.28 * sin(q * 4)], gold, 6);
    }
    g.d(x, 172, 34 - 15 * sin(PI * u), '#130d1caa', 4);
    g.ctx.translate(x, y + 22 - 22 / s);
    g.ctx.rotate((0.5 - u) * stretch * 1.7);
    g.glow(0, 0, 42, '#ff934386');
    g.d(0, 0, 22 * s, g.grad(-9, -20, 12, 18, '#fffdd4', '#ffbf6b', '#f35745', '#b43157'), 22 / s);
    g.d(-7, -10, 5, '#fff9e5ae', 3);
    return id === 'anticipation'
      ? 'Watch the backward shift before takeoff.'
      : id === 'follow-through'
        ? 'The ribbon keeps swinging after the ball lands.'
        : 'The width and height change reciprocally, preserving the area of the silhouette.';
  },
  2100,
);
const curves = {
  'spring-motion': [
    R('Natural frequency', 1, 5, 2, 'Hz'),
    R('Damping ratio', 0.1, 0.9, 0.33, '', 0.01),
    (u, a, b) => {
      const f = tau * a,
        q = Math.sqrt(1 - b * b);
      return 1 - exp(-f * u * b) * (cos(f * u * q) + (b / q) * sin(f * u * q));
    },
  ],
  overshoot: [
    R('Overshoot', 0, 56, 24, '%'),
    R('Time to peak', 5, 94, 67, '%'),
    (u, a, b) => {
      const k = b / 100;
      return u < k ? ease(u / k) * (1 + a / 100) : 1 + (a / 100) * (1 - ease((u - k) / (1 - k)));
    },
  ],
  'ease-in-and-out': [pc('Ease amount', 82), R('Poses', 4, 16, 10), (u, a) => mix(u, ease(u), a / 100)],
  'easing-curve': [
    P('Curve', 'Linear|Ease in|Ease out|Ease in and out', 2),
    R('Power', 2, 6, 3),
    (u, a, b) => [u, u ** b, 1 - (1 - u) ** b, u < 0.5 ? 0.5 * (2 * u) ** b : 1 - 0.5 * (2 - 2 * u) ** b][a],
  ],
  'timing-and-spacing': [
    R('Frames', 4, 30, 13),
    R('Acceleration power', 1, 5, 2, '', 0.1),
    (u, a, b) => u ** b,
  ],
  tweening: [pc('Starting opacity', 27), pc('Target position', 91), (u, a, b) => (b * u) / 100],
  'continuous-interpolation': [
    R('Smoothing time', 25, 600, 140, 'ms'),
    R('New target', 5, 95, 43),
    (u, a, b) => {
      let k = 2000 / a;
      return 1 - exp(-u * k) + (b / 100 - 1) * (1 - exp(-Math.max(0, u - 0.37) * k));
    },
  ],
};
for (const [id, [A, B, fn]] of Object.entries(curves)) {
  lab(
    id,
    [A, B],
    (g, a, b, t) => {
      const y = (u) => 116 - fn(u, a, b) * 62,
        x = (u) => 34 + 352 * u,
        poses = id === 'timing-and-spacing' ? a : id === 'ease-in-and-out' ? b : 12;
      g.p(
        [
          [34, 18],
          [34, 116],
          [386, 116],
        ],
        muted,
        1,
      );
      const ty = id === 'tweening' ? 116 - b * 0.62 : 54;
      g.p(
        id === 'continuous-interpolation'
          ? [
              [34, 54],
              [164, 54],
              [164, 116 - b * 0.62],
              [386, 116 - b * 0.62],
            ]
          : [
              [34, ty],
              [386, ty],
            ],
        gold,
        1,
        [4, 3],
      );
      g.plot((u) => [x(u), y(u)], mint, 2.5);
      g.p(
        [
          [x(t), y(t)],
          [x(t), 116],
        ],
        white,
        1,
      );
      g.d(x(t), y(t), 5, white);
      const pos = (u) => 45 + 165 * fn(u, a, b);
      seq(poses + 1, (i) => g.d(pos(i / poses), 152, 4, blue + '9a'));
      if (id === 'tweening') g.ctx.globalAlpha = mix(a / 100, 1, t);
      orb(g, pos(t), 152, 12);
      g.ctx.globalAlpha = 1;
      g.txt(
        Math.round(fn(t, a, b) * 100) + (id === 'continuous-interpolation' ? '' : '%'),
        373,
        152,
        white,
        14,
      );
      return id === 'continuous-interpolation'
        ? 'The dashed target changes mid-flight. The counter catches up from its current value.'
        : 'The curve maps elapsed time to progress. Dots below show equal time steps along the movement.';
    },
    2000,
  );
}
lab(
  'arcs path-animation',
  [px('Bend', 10, 78, 60), R('Turns', 1, 4, 2)],
  (g, h, n, t, id) => {
    const pt = (u) => [35 + 350 * u, 95 + h * cos(n * PI * u)],
      samples = seq(401, (i) => pt(i / 400));
    let len = [0];
    for (let i = 1; i <= 400; i++)
      len.push(len.at(-1) + Math.hypot(0.875, samples[i][1] - samples[i - 1][1]));
    const pos = (u) => samples[len.findIndex((v) => v >= u * len.at(-1))];
    g.p(samples, muted, 2);
    seq(15, (i) => g.d(...pos(i / 14), 3, gold));
    const [x, y] = pos(t);
    orb(g, x, y, 11);
    if (id === 'arcs')
      g.p(
        [
          [x - 30, 95],
          [x, y],
        ],
        mint,
        4,
      );
    else {
      let [X, Y] = pos(Math.min(1, t + 0.035));
      g.arrow(x, y, X, Y, white);
    }
    return (
      'The marker covers ' +
      Math.round(len.at(-1)) +
      ' px along the curve. Dots mark equal traveled distances.'
    );
  },
  3000,
);
lab(
  'staggered-motion animation-timeline programmatic-animation',
  [R('Start offset', 0, 310, 145, 'ms'), R('Clip length', 120, 720, 500, 'ms')],
  (g, a, b, t, id) => {
    const time = t * 1800;
    seq(4, (i) => {
      let x = 36 + a * i * 0.19,
        Y = 36 + i * 39,
        k = ease((time - a * i) / b);
      if (id === 'staggered-motion') {
        const left = 32 + i * 91;
        const y = 37 + (1 - k) * 33;
        g.txt(a * i + ' ms', left + 40, 18, palette[i], 13);
        g.r(left, 37, 80, 98, null, 9, muted + '50');
        g.ctx.globalAlpha = 0.18 + 0.82 * k;
        g.r(left, y, 80, 98, ink, 9, palette[i]);
        g.r(left + 7, y + 7, 66, 48, g.grad(left, y, left + 50, y + 48, palette[i], palette[i] + '40'), 5);
        g.d(left + 40, y + 31, 13, ink);
        g.txt(i + 1, left + 40, y + 31, palette[i]);
        g.r(left + 10, y + 66, 58, 5, white, 3);
        g.r(left + 10, y + 78, 37, 5, muted, 3);
        g.ctx.globalAlpha = 1;
        g.r(left, 177, 80, 3, muted + '60');
        g.r(left, 177, 80 * k, 3, palette[i]);
        return;
      }
      g.r(x, Y - 10, b * 0.19, 20, palette[i] + '52', 4, palette[i]);
      g.txt(
        id === 'programmatic-animation' ? ['Cue', 'Line', 'Data', 'Sum'][i] : String(i + 1),
        x + b * 0.095,
        Y,
        white,
        12,
        'center',
        b * 0.18,
      );
      g.d(362 + 30 * k, Y, 3 + k * 10, palette[i]);
    });
    if (id !== 'staggered-motion')
      g.p(
        [
          [36 + time * 0.19, 13],
          [36 + time * 0.19, 174],
        ],
        white,
      );
    return (
      'The last clip ends at ' +
      (a * 3 + b) +
      ' ms. ' +
      (a < b ? 'Adjacent clips overlap by ' + (b - a) + ' ms.' : 'The clips run separately.')
    );
  },
  1800,
);
function limb(g, pts, color = blue, width = 7) {
  g.p(pts, color, width);
  pts.forEach(([x, y]) => g.d(x, y, width * 0.64, white));
}
function pose(g, x, y, s, phase, lean = 0, swing = 35, lift = 0, arms = 2) {
  g.ctx.save();
  g.ctx.translate(x, y);
  g.ctx.scale(s, s);
  const hip = [0, -55],
    neck = [lean, -99 - lift];
  limb(g, [hip, neck], lilac, 13);
  g.d(lean, -115 - lift, 11, gold);
  for (let k of [-1, 1]) {
    const d = k * sin(phase) * swing,
      f = k === 1 ? mint : blue;
    limb(g, [hip, [d * 0.55 + 6, -28], [d, -Math.max(0, k * 11 * cos(phase))]], f);
    if (k === -1 || arms > 1)
      limb(g, [neck, [lean - d * 0.65, -76 - lift], [lean - d, -61 - lift]], f, 6);
  }
  g.ctx.restore();
}
const rig = {
  'skeletal-animation': ['Upper arm', 'Elbow flexion'],
  'control-rig': ['Heel roll', 'Toe flexion'],
  'inverse-kinematics': ['Target X', 'Target height'],
  'full-body-ik': ['Reach', 'Pelvis shift'],
  'motion-matching': ['Desired turn', 'Stride'],
  'blend-space': ['Run weight', 'Cadence'],
  'root-motion': ['Travel distance', 'Stride'],
  'motion-warping': ['Vault position', 'Lift'],
  retargeting: ['Target height', 'Leg swing'],
  'procedural-animation': ['Turn rate', 'Lean response'],
  'additive-animation': ['Breathing weight', 'Walk speed'],
  'ragdoll-physics': ['Fall rotation', 'Knee bend'],
  'secondary-motion': ['Pack lag', 'Turn speed'],
  staging: ['Hand separation', 'Background contrast'],
  'pose-to-pose': ['Key pose spacing', 'Stride length'],
};
for (const [id, [A, B]] of Object.entries(rig)) {
  lab(
    id,
    [pc(A, 67), pc(B, 55)],
    (g, a, b, t) => {
      let phase = t * tau * Math.max(1, Math.round(1 + b / 40)),
        x = 210,
        y = 156,
        s = 1,
        lean = 0,
        swing = 20 + b / 5,
        lift = 0;
      g.p(
        [
          [23, y],
          [397, y],
        ],
        muted,
        1,
      );
      if (id === 'skeletal-animation' || id === 'control-rig') {
        const foot = id === 'control-rig',
          angle = -a * 0.014 * (0.55 + 0.45 * sin(tau * t)),
          u = foot ? [-1, 0] : [1, 0];
        let X = foot ? 298 : 102,
          Y = foot ? 151 : 128,
          l1 = foot ? 92 : 68,
          l2 = foot ? 66 : 48,
          M = X + u[0] * l1 * cos(angle),
          N = Y + l1 * sin(angle),
          last = angle + b * 0.026;
        if (foot) {
          g.p(
            [
              [X, Y],
              [X + 54, Y],
            ],
            mint,
            9,
          );
          last = angle - PI / 2 + b * 0.01;
        }
        limb(
          g,
          [
            [X, Y],
            [M, N],
            [M + u[0] * l2 * cos(last), N + l2 * sin(last)],
          ],
          mint,
          15,
        );
        g.d(M, N, 6, gold);
        return foot
          ? 'The toe stays planted while heel rotation lifts the ankle.'
          : 'The second segment inherits the rotation of its parent. The gold pivot controls the local bend.';
      }
      if (id === 'inverse-kinematics' || id === 'full-body-ik') {
        const full = id === 'full-body-ik',
          X = full ? 155 + b * 0.5 : 135,
          Y = full ? 98 : 43,
          T = full ? 241 + a * 0.95 : 120 + a * 1.7,
          H = full ? 41 + 10 * sin(t * tau) : 155 - b * 0.78 + 8 * sin(t * tau);
        if (full) {
          limb(
            g,
            [
              [118, 156],
              [X, Y],
              [227, 156],
            ],
            blue,
          );
          g.d(X, Y - 26, 13, gold);
        }
        let angle = Math.atan2(H - Y, T - X),
          dist = Math.hypot(T - X, H - Y),
          h = Math.acos(clamp(dist / 156));
        limb(
          g,
          [
            [X, Y],
            [X + 78 * cos(angle + h), Y + 78 * sin(angle + h)],
            [X + Math.min(156, dist) * cos(angle), Y + Math.min(156, dist) * sin(angle)],
          ],
          mint,
        );
        g.r(T - 8, H - 8, 16, 16, null, 3, pink, 2);
        return dist > 156
          ? 'The target is outside the chain’s reach. The limb straightens toward it.'
          : 'The endpoint meets the pink target while the two bone lengths stay fixed.';
      }
      switch (id) {
        case 'retargeting':
          pose(g, 114, y, 1, t * tau, 0, swing);
          x = 303;
          s = 0.58 + a * 0.0055;
          phase = t * tau;
          break;
        case 'motion-matching': {
          let best = Math.round(a / 25);
          seq(5, (i) => {
            g.r(
              20 + i * 78,
              18,
              69,
              146,
              i === best ? mint + '22' : '#ffffff07',
              6,
              i === best ? mint : null,
            );
            pose(g, 54 + i * 78, 144, 0.7, phase + i * 0.7, (i - 2) * 10, swing);
            g.txt((i - 2) * 30 + '°', 54 + i * 78, 35);
          });
          return (
            'Of five clips the closest heading is ' +
            (best - 2) * 30 +
            '°. Compare foot phases across the candidates.'
          );
        }
        case 'blend-space':
          swing = 9 + a * 0.34;
          lean = a * 0.14;
          y -= a * 0.08 * Math.abs(cos(phase));
          g.r(65, 174, 290, 4, muted);
          g.d(65 + 2.9 * a, 176, 6, gold);
          break;
        case 'root-motion':
          x = 55 + t * (80 + a * 2.2);
          g.arrow(55, 174, 135 + a * 2.2, 174, mint);
          phase = t * tau * 2;
          break;
        case 'motion-warping': {
          let at = 140 + a * 1.42;
          x = mix(48, at, t / 0.6);
          if (t > 0.6) x = mix(at, 380, (t - 0.6) / 0.4);
          y -= b * 0.55 * Math.max(0, 1 - Math.abs(t - 0.6) * 4);
          g.r(at - 23, 130, 46, 26, gold + '89');
          s = 0.74;
          phase = t * tau * 2;
          swing = 30;
          break;
        }
        case 'procedural-animation':
          lean = (sin(t * tau - 1 + b * 0.01) * (a - 50) * 0.65 * b) / 100;
          phase = t * tau * 2;
          swing = 30;
          break;
        case 'additive-animation':
          lift = sin(t * tau) * a * 0.11;
          break;
        case 'ragdoll-physics':
          g.ctx.translate(x, y);
          g.ctx.rotate(ease(t) * a * 0.015);
          g.ctx.translate(-x, -y);
          phase = -PI / 2;
          swing = b * 0.38;
          break;
        case 'secondary-motion':
          x = 210 + 95 * sin(phase);
          swing = 30;
          g.r(196 + 95 * sin(phase - a * 0.018), 66, 26, 40, gold, 7);
          break;
        case 'staging':
          seq(24, (i) =>
            g.d(g.rand() * 420, g.rand() * 190, 6 + g.rand() * 15, 'rgba(180,205,255,' + b / 220 + ')'),
          );
          phase = 0.5;
          swing = 30;
          lean = 8;
          limb(
            g,
            [
              [218, 57],
              [228 + a * 0.35, 80],
              [226 + a * 0.58, 51 + 12 * sin(t * tau)],
            ],
            gold,
            9,
          );
          break;
        case 'pose-to-pose': {
          let steps = 11 - Math.round(a / 12);
          phase = (tau * Math.floor(t * steps)) / steps;
          x = 60 + t * 300;
          seq(steps, (i) => g.d(60 + (300 * i) / steps, 172, 3, gold));
          break;
        }
      }
      pose(g, x, y, s, phase, lean, swing, lift, id === 'staging' ? 1 : 2);
      return {
        retargeting:
          'Both skeletons share joint angles. Compare the reach and stride of the scaled character.',
        'root-motion': 'The arrow shows how much displacement comes from one clip.',
        'motion-warping': 'The trajectory meets the block at 60% of the clip.',
        'blend-space': 'The marker shows the mix between a walk and run. Match the footfalls as you blend.',
        'procedural-animation': 'The torso reacts to the turn while the feet keep cycling.',
        'additive-animation': 'Breathing offsets the chest while the legs retain the base cycle.',
        'ragdoll-physics': 'This pose study isolates fall angle and joint limits during a collapse.',
        'secondary-motion': 'The gold pack trails the body. Compare the turning points.',
        staging: 'The extended arm competes with the spots behind it.',
        'pose-to-pose':
          'The gold marks show the sampled key poses. The figure holds each pose until the next mark.',
      }[id];
    },
    2600,
  );
}
lab('blend-shapes', [pc('Smile', 72), pc('Blink', 30)], (g, a, b) => {
  g.d(210, 94, 77, lilac);
  for (const i of [-1, 1]) {
    g.d(210 + i * 28, 76, 9, ink, 13 - b * 0.12);
    g.d(210 + i * 44, 106, 14, pink + 'aa', 6);
  }
  g.plot((u) => [172 + 76 * u, 116 + a * 0.21 * (1 - 2 * (2 * u - 1) ** 2)], ink, 5);
  return 'Smile moves the mouth corners and blink compresses the eyelids independently.';
});
lab(
  'cloth-simulation hair-grooming',
  [pc('Wind', 55), R('Guide strands', 3, 22, 12)],
  (g, a, b, t, id) => {
    let hair = id === 'hair-grooming';
    for (let j = 0; j <= (hair ? 0 : 18); j++)
      g.plot(
        (u) => [
          97 + 196 * u + j * a * 0.015 * sin(j * 0.22 + t * tau + u * 4),
          25 + j * 7 + (10 * sin(u * 5) * j) / 18,
        ],
        blue + '70',
        1,
      );
    seq(b, (i) => {
      let k = i / (b - 1);
      seq(hair ? 7 : 1, (j) =>
        g.plot(
          (u) => [
            97 + 196 * k + u * a * 0.27 * sin(u * 4 + t * tau + k * 4) + u * j * 2,
            25 + 126 * u + 10 * sin(k * 5) * u,
          ],
          hair ? palette[i % 5] + '9e' : mint,
          hair ? 1.2 : 2,
        ),
      );
    });
    return hair
      ? 'Neighboring strands follow a shared guide. Compare the silhouette at low and high guide counts.'
      : 'The upper edge is pinned. Wind offsets increase toward the free hem.';
  },
  3400,
);
