import {
  subject,
  R,
  P,
  pct,
  seq,
  round,
  tau,
  white,
  muted,
  mint,
  gold,
  blue,
  pink,
  ink,
  shade,
  fade,
  sin,
  cos,
  abs,
  pow,
} from './lesson.js';

const add = subject('motion', 'Character movement');
add(
  'Foot IK / Foot Placement',
  'keep feet planted on uneven steps',
  'Foot inverse kinematics moves the ankles to terrain contacts and solves the knees so a character stands on uneven ground without floating.',
  R('Step height', 0, 48, 34),
  pct('Correction', 100),
  'Is the foot resting on the step? Solve ankle contact and bend each knee to match.',
  (g, h, b) => {
    g.r(60, 143, 310, 9, muted);
    g.r(210, 143 - h, 160, h, blue);
    for (const d of [-1, 1]) {
      let y = 138 - (d > 0 ? (h * b) / 100 : 0),
        x = 210 + 44 * d;
      g.p(
        [
          [210, 42],
          [x + (d * (138 - y)) / 2, 60 + y * 0.26],
          [x, y],
          [x + 20, y],
        ],
        mint,
        9,
      );
      g.d(x, y, 5, white);
    }
    return 'Foot penetration · ' + round(h * (1 - b / 100)) + ' px';
  },
);
add(
  'Animation Blending',
  'crossfade between walking and running',
  'Animation blending combines joint poses from multiple clips using weights so movement can transition smoothly between actions.',
  pct('Run weight', 65),
  R('Stride phase', 0, 360, 50, '°'),
  'Does stride change smoothly between clips? Match the walk and run cycles by foot phase.',
  (g, b, a) => {
    for (const d of [-1, 1]) {
      let v = d * sin((a * tau) / 360) * (15 + b * 0.35);
      g.p(
        [
          [210, 81],
          [210 + v, 135 - abs(v) * 0.3],
        ],
        mint,
        8,
      );
      g.p(
        [
          [210 + b * 0.1, 44],
          [210 - v, 78],
        ],
        blue,
        7,
      );
    }
    g.p(
      [
        [210, 81],
        [210 + b * 0.1, 43],
      ],
      white,
      12,
    );
    g.d(210 + b * 0.1, 24, 13, gold);
    return 100 - b + '% walk · ' + b + '% run';
  },
);
add(
  'Physical Animation',
  'let a hit knock a limb away from its animated pose',
  'Physical animation drives simulated joints toward a target pose while allowing collisions and forces to push them temporarily away.',
  R('Impulse', 0, 100, 76),
  pct('Joint drive', 45),
  'How far does the limb yield? Tune the joint drive to recover the target pose.',
  (g, a, b) => {
    const angle = (a * (1 - b / 100) * tau) / 360;
    g.p(
      [
        [168, 141],
        [168, 62],
        [292, 62],
      ],
      muted,
      3,
      [6, 5],
    );
    g.d(168, 34, 17, white);
    g.p(
      [
        [168, 62],
        [218, 62],
        [218 + 74 * cos(angle), 62 + 74 * sin(angle)],
      ],
      mint,
      9,
    );
    g.arrow(268, 16, 268, 53, pink);
    return round((angle * 360) / tau) + '° deflection from the target pose';
  },
);
const look = subject('graphics', 'Character surfaces');
look(
  'Strand Hair',
  'draw individual hairs that bend toward the tips',
  'Strand hair represents a groom as individual curves anchored at the scalp so fibers can bend, fan out and catch separate highlights.',
  R('Strands', 12, 220, 130),
  R('Tip bend', -95, 95, 51),
  'Do roots stay attached as tips bend? Anchor strands and vary the tip curves.',
  (g, n, b) => {
    seq(n, (i) => {
      let x = 145 + 130 * g.rand(),
        f = g.rand();
      g.plot(
        (t) => [x + b * t * t + 9 * sin(t * 5) * f, 21 + t * (93 + 32 * f)],
        i % 5 ? gold + '85' : white,
        1.1,
        23,
      );
    });
    return n + ' curves pinned at the roots';
  },
);
look(
  'Facial Animation',
  'shape a facial expression from a smile and raised brows',
  'Facial animation changes features such as the mouth and brows over time to convey emotion or synchronize speech.',
  R('Smile', -24, 24, 15),
  R('Brow lift', -9, 15, 6),
  'Which expression does the pose communicate? Control mouth curvature and brow height independently.',
  (g, a, b) => {
    g.d(210, 82, 71, gold);
    for (const x of [183, 237]) {
      g.d(x, 76, 5, ink, 9);
      g.p(
        [
          [x - 12, 56 - b],
          [x + 12, 56 - b],
        ],
        ink,
        4,
      );
    }
    g.plot((t) => [177 + 66 * t, 115 + a * (0.5 - (t - 0.5) ** 2 * 4)], ink, 4);
    return a > 4 ? 'Raised mouth corners' : a < -4 ? 'Lowered mouth corners' : 'Relaxed mouth';
  },
);
look(
  'Eye Shading',
  'give the eye a wet glint above a colored iris',
  'Eye shading separates the iris and pupil from a transparent cornea so a crisp reflection can move over deeper color.',
  R('Gaze', -42, 42, 12),
  R('Pupil size', 4, 27, 16),
  'Is the glint separate from the iris? Layer a corneal highlight over a textured iris.',
  (g, x, r) => {
    g.d(210, 81, 107, white, 54);
    g.d(210 + x, 81, 44, '#247879');
    seq(75, (i) =>
      g.p(
        [
          [210 + x, 81],
          [210 + x + 41 * cos(i), 81 + 41 * sin(i)],
        ],
        mint + '88',
        1,
      ),
    );
    g.d(210 + x, 81, r, ink);
    g.d(205 + x * 0.4, 61, 10, white);
    return 'Pupil diameter · ' + 2 * r + ' px';
  },
);
look(
  'Skin Shading',
  'let red light soften the shadow edge on a face',
  'Skin shading combines surface reflections with light scattered beneath the skin. Red light travels farther and warms the edges of shadows.',
  pct('Scatter', 55),
  pct('Oiliness', 30),
  'Can you distinguish soft tissue from surface shine? Separate subsurface color from the specular layer.',
  (g, a, b) => {
    g.d(210, 81, 64, g.grad(148, 0, 272, 0, '#ffccab', '#cf7b69', shade(85 + a, 43, 66)), 70);
    g.glow(185, 51, 28, fade(white, b / 100));
    g.glow(226, 116, 35, fade(pink, a / 100));
    return a + '% scattering · ' + b + '% surface shine';
  },
);
const fx = subject('effects', 'Particle systems');
fx(
  'Niagara-style VFX',
  'build an explosion from sparks smoke and glow',
  'A modular particle effect combines emitters with separate spawn and update rules so sparks, smoke and light can share one event.',
  R('Effect age', 0, 1000, 320, 'ms', 10),
  R('Sparks', 3, 80, 30),
  'Do the layers evolve at different rates? Coordinate separate smoke, spark and glow emitters.',
  (g, t, n) => {
    let u = t / 1000;
    seq(9, (_i) =>
      g.d(210 + (g.rand() - 0.5) * u * 180, 93 - u * g.rand() * 90, 13 + u * 22, fade(muted, u * 0.36)),
    );
    g.glow(210, 94, 100 - u * 79, gold);
    seq(n, (i) => {
      let k = (0.3 + g.rand()) * u;
      g.p(
        [
          [210 + 180 * k * cos(i), 94 + 100 * k * sin(i) + 52 * u * u],
          [210 + 158 * k * cos(i), 94 + 87 * k * sin(i) + 52 * u * u],
        ],
        gold,
        2,
      );
    });
    return t + ' ms · smoke, glow and ' + n + ' sparks';
  },
);
const play = subject('game', 'Game feel');
play(
  'Camera Lag / Smoothing',
  'let the view catch up smoothly behind the player',
  'Camera smoothing moves the view partway toward its target on each update. Strong smoothing reduces jitter but increases follow delay.',
  pct('Catch-up per frame', 25),
  R('Frames', 1, 20, 4),
  'How far behind is the camera? Ease the view toward the player each update.',
  (g, a, t) => {
    let d = 210 * pow(1 - a / 100, t);
    g.r(214 - d, 29, 180, 108, null, 6, blue, 3);
    g.d(304, 84, 15, gold);
    g.p(
      [
        [94, 85],
        [304 - d, 85],
      ],
      mint,
      3,
    );
    return round(d) + ' px behind after ' + t + ' frames';
  },
);
play(
  'Juice',
  'make collecting a coin feel satisfying',
  'Game juice is extra feedback such as a burst, score pop or flash that makes an action feel rewarding without changing its rules.',
  R('Burst size', 0, 38, 22),
  R('Score pop', 0, 50, 35, 'px'),
  'Is the reward clear without covering play? Pair pickup feedback with the scoring event.',
  (g, n, b) => {
    g.d(210, 99, 23, gold);
    g.txt('$', 210, 99, ink, 26);
    seq(n, (i) => g.d(210 + cos(i) * 86, 99 + sin(i) * 48, 2 + g.rand() * 3, i % 2 ? gold : pink));
    g.txt('+100', 210, 64 - b, mint, 21);
    return 'One pickup · score always increases by 100';
  },
);
play(
  'Haptics / Rumble',
  'feel a short buzz when a controller hits something',
  'Haptic feedback drives vibration motors with pulses of varying strength and duration to signal contact or direction through touch.',
  R('Pulse length', 10, 250, 85, 'ms', 5),
  pct('Motor strength', 70),
  'Can a short pulse signal contact? Match the vibration envelope to the hit.',
  (g, t, b) => {
    g.plot((x) => [30 + 360 * x, 84 + (x * 300 < t ? sin(x * 120) * b * 0.54 : 0)], pink, 3, 500);
    return 'Vibration envelope · ' + t + ' ms at ' + b + '% strength';
  },
);
play(
  'Responsive Controls',
  'reduce the wait between pressing a key and seeing action',
  'Control responsiveness depends on the delay between input and visible feedback. Waiting for another frame adds latency even when the action is simple.',
  R('Input delay', 0, 120, 25, 'ms'),
  P('Refresh rate', '30 Hz|60 Hz|120 Hz', 1),
  'Which frame first shows the action? Process input before rendering the next frame.',
  (g, d, r) => {
    const dt = 1000 / [30, 60, 120][r],
      n = Math.max(1, Math.ceil(d / dt));
    seq(Math.ceil(155 / dt), (i) =>
      g.r(35 + i * dt * 2.2, 64, dt * 2.2 - 2, 45, i + 1 >= n ? mint : muted, 4),
    );
    g.arrow(35 + 2.2 * d, 22, 35 + 2.2 * d, 61, gold);
    return 'First visible response · ' + round(n * dt) + ' ms';
  },
);
