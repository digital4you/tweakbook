import {
  collection,
  R,
  P,
  seq,
  handle,
  white,
  mint,
  ink,
  gold,
  muted,
  blue,
  pink,
  tau,
  cos,
  sin,
  round,
  circle,
  clip,
} from './kit.js';
const watch = collection('effects', 'Clockwork');
const gears = collection('effects', 'Gear trains');
const polar = (x, y, r, a) => [x + r * cos(a), y + r * sin(a)];
function ax(g, x, y, r = 8) {
  g.d(x, y, r + 2, '#111420');
  g.d(x, y, r, g.grad(x - r, y - r, x + r, y + r, white, muted, '#465076'));
  g.d(x, y, r * 0.55, '#682846');
  g.d(x - 1, y - 1, r * 0.26, pink);
}
function wheel(g, x, y, r, n, a, c = gold, ratchet = false, reverse = false) {
  const step = tau / n;
  const pts = seq(n, (i) =>
    (ratchet
      ? reverse
        ? [
            [0, -4],
            [0.02, 4],
            [0.66, -4],
          ]
        : [
            [0, -4],
            [0.64, 4],
            [0.66, -4],
          ]
      : [
          [-0.5, -3],
          [-0.27, -3],
          [-0.18, 3],
          [0.18, 3],
          [0.27, -3],
        ]
    ).map(([d, h]) => polar(x, y, r + h, a + (i + d) * step)),
  ).flat();
  g.p(pts, g.grad(x - r, y - r, x + r, y + r, c, white, c, c + '88'), 0);
  g.d(x, y, r - 7, ink);
  for (let k = 0; k < 5; k++) g.p([[x, y], polar(x, y, r - 5, a + (k * tau) / 5)], c, Math.max(2, r / 10));
  g.d(...polar(x, y, r - 5, a), 3, white);
  ax(g, x, y, Math.min(7, r / 4));
}
const turn = R('Input turns', 0, 2, 0.25, '×', 0.01);
gears(
  'Gear ratio|Speed ratio',
  'Make a small gear spin faster than the large wheel driving it',
  'How many turns does the other gear make',
  'Gear ratio compares tooth counts. A driver with twice as many teeth turns its partner twice as fast in the opposite direction.',
  'Do equal tooth counts give equal speeds? Mesh a 24-tooth driver with the selected output gear and mark a spoke on each.',
  [turn, R('Output teeth', 10, 32, 16)],
  (g, t, n) => {
    const a = t * tau,
      b = Math.PI + (tau * (0.5 - 24 * t)) / n;
    wheel(g, 210 - 48, 78, 48, 24, a);
    wheel(g, 210 + n * 2, 78, n * 2, n, b, blue);
    g.txt(24, 57, 78, gold, 22);
    g.txt(n, 369, 78, blue, 22);
    return round(24 / n) + '× speed · ' + round((24 * t) / n) + ' turns in reverse';
  },
);
gears(
  'Idler gear',
  'Reverse the direction of a gear train without changing the ratio',
  'Put a third wheel between the input and output',
  'An idler transfers motion between two gears. Adding one more mesh reverses the final direction while its tooth count cancels out of the speed ratio.',
  'Does the final wheel keep its speed as the middle wheel changes size? Place a free idler between a driver and an equal output gear.',
  [turn, R('Idler teeth', 10, 28, 18)],
  (g, t, n) => {
    const d = 50 + n * 2.5;
    wheel(g, 210 - d, 80, 50, 20, t * tau);
    wheel(g, 210, 80, n * 2.5, n, Math.PI + (tau * (0.5 - 20 * t)) / n, mint);
    wheel(g, 210 + d, 80, 50, 20, Math.PI + (tau * (20 * t - n / 2)) / 20, blue);
    return 'Ends turn together · idler spins at ' + round(20 / n) + '×';
  },
);
gears(
  'Compound gear train',
  'Multiply two gear reductions using wheels on a common shaft',
  'Slow an output shaft down in two stages',
  'A compound gear train fixes two differently sized gears to one shaft. Both turn together, so the speed ratios of the two stages multiply.',
  'Do the two center gears share one angle? Drive a 24-tooth wheel with 12 teeth, then transfer its rotation through a smaller pinion to another 24 teeth.',
  [R('Driver turns', 0, 8, 3, '×', 0.05), R('Pinion teeth', 8, 16, 12)],
  (g, t, n) => {
    const a = Math.PI + (tau * (0.5 - t * 12)) / 24;
    wheel(g, 120, 80, 30, 12, t * tau);
    wheel(g, 210, 80, 60, 24, a, muted);
    wheel(g, 210, 80, n * 2.5, n, a, gold);
    wheel(g, 270 + n * 2.5, 80, 60, 24, Math.PI + (tau / 2 - a * n) / 24, blue);
    return 'Output ' + round((t * n) / 48) + ' turns · ' + round(48 / n) + ' to 1 reduction';
  },
);
gears(
  'Rack and pinion',
  'Turn rotary motion into straight travel along a toothed rail',
  'Slide a rack by turning a cog',
  'A pinion rolls along a straight row of teeth called a rack. Every tooth that passes the contact point advances the rack by one pitch.',
  'Does one tooth advance move the rail by one spacing? Match the pinion circumference to the tooth pitch and mark a point on the moving rack.',
  [R('Turn', -160, 160, 80, '°'), R('Pitch', 7, 14, 10, 'px')],
  (g, a, p) => {
    const r = (20 * p) / tau,
      dx = (-20 * p * a) / 360;
    wheel(g, 210, 112 - r, r, 20, (a * tau) / 360);
    g.r(10, 115, 400, 18, '#415d81', 3);
    clip(g, 10, 108, 400, 26, () => {
      for (let i = -42; i <= 42; i++) g.r(210 + dx + (i + 0.3) * p, 109, p * 0.4, 7, blue);
    });
    g.p(
      [
        [210, 145],
        [210 + dx, 145],
      ],
      gold,
      2,
    );
    handle(g, 210 + dx, 145);
    return round(dx) + ' px of rack travel · 20 teeth';
  },
);
watch(
  'Mechanical escapement|Lever escapement|Escape wheel',
  'Let a watch wheel advance one tick at a time',
  'Stop wound gears from spinning freely',
  'A lever escapement alternates two locking stones called pallets. Each swing releases the escape wheel briefly, passes a push to the balance and catches the next tooth.',
  'Does the lock alternate with each beat? Step a lever escapement by half a tooth pitch per beat. Highlight the stone holding the wheel.',
  [R('Beats', 0, 48, 5), R('Escape teeth', 14, 22, 16)],
  (g, t, n) => {
    const a = tau / n,
      side = t % 2 ? 1 : -1;
    wheel(g, 115, 79, 59, n, a * (t * 0.5 - 2.25 - 0.64), gold, true);
    for (const s of [-1, 1]) {
      const active = s === side,
        c = active ? pink : muted;
      const point = polar(115, 79, active ? 64 : 76, s * 2.25 * a);
      g.p([point, [218, 79 + 36 * s], [251, 79], [306, 79 - side * 16]], '#b4bbd5', 8);
      g.d(...point, 6, c);
      g.txt(active ? 'Locked' : 'Free', 260, 79 + s * 53, c, 13);
    }
    ax(g, 251, 79);
    g.p(circle(349, 79, 41), blue, 5);
    g.p(
      [
        [349, 79],
        [306, 79 - side * 16],
      ],
      blue,
      5,
    );
    ax(g, 349, 79);
    return 'Beat ' + t + ' · wheel advances ' + round((180 * t) / n) + '° total';
  },
  {
    actions: [
      ['Previous beat', (t) => [t - 1]],
      ['Tick', (t) => [(t + 1) % 49]],
      ['Reset wheel', [0]],
    ],
  },
);
watch(
  'Mainspring|Watch barrel',
  'Wind a strip of metal to store energy for a watch',
  'Why a clock keeps running after you turn the crown',
  'A mainspring is a coiled strip that stores energy as it bends. As the coil unwinds it turns the barrel and drives the gears.',
  'Does unwinding return energy to the train? Coil the spring toward the central arbor and compare stored energy in an ideal linear spring model.',
  [R('Wind', 0, 100, 70, '%'), R('Spring stiffness', 1, 5, 3)],
  (g, w, k) => {
    g.d(135, 79, 70, gold);
    g.d(135, 79, 65, ink);
    g.plot(
      (t) => polar(135, 79, 9 + 54 * t ** (0.55 + w * 0.012), tau * (5 + w / 20) * (t - 1)),
      white,
      1 + k * 0.33,
      580,
    );
    ax(g, 135, 79);
    g.r(260, 24, 48, 112, null, 9, white, 2);
    g.r(272, 18, 24, 6, white, 2);
    const e = (k / 5) * (w / 100) ** 2;
    if (e) g.r(265, 131 - 102 * e, 38, 102 * e, mint, 4);
    g.txt(Math.round(e * 100) + '%', 351, 80, mint, 17);
    return 'Relative energy follows stiffness × winding²';
  },
  {
    actions: [
      ['Wind', (w) => [w + 10]],
      ['Run down', (w) => [w - 10]],
    ],
  },
);
watch(
  'Balance wheel|Hairspring oscillator',
  'Regulate watch ticks with a twisting spring',
  'How does a watch keep a steady beat',
  'A balance wheel oscillates against a fine hairspring. More rotational inertia slows each swing, while a stiffer spring brings the wheel back faster.',
  'Does quadrupling inertia halve the rate? Show one second of angular displacement and mark the position after a quarter second.',
  [R('Relative inertia', 1, 9, 4), R('Relative stiffness', 1, 9, 5)],
  (g, i, k) => {
    const f = 2 * Math.sqrt(k / i),
      a = 1.3 * cos(tau * f * 0.25);
    g.p(circle(99, 80, 59), gold, 4 + i);
    g.plot((t) => polar(99, 80, t * 51, (8 * t - 1) * tau + a * t), muted, 1, 280);
    g.p([polar(99, 80, 59, a + Math.PI), polar(99, 80, 59, a)], gold, 5);
    handle(g, ...polar(99, 80, 59, a));
    ax(g, 99, 80);
    g.r(187, 80, 214, 1, muted);
    g.plot((t) => [187 + t * 214, 80 - 45 * cos(t * tau * f)], blue, 2);
    handle(g, 240.5, 80 - 45 * cos(tau * f * 0.25));
    return round(f) + ' cycles per second · ' + round(1000 / f) + ' ms per cycle';
  },
);
watch(
  'Ratchet and pawl|Click spring',
  'Allow winding in one direction and stop the wheel rolling back',
  'Catch a tooth to keep the spring wound',
  'A ratchet has sloped teeth that lift a pivoting catch called a pawl as the wheel turns. The steep face catches the pawl and blocks reverse rotation.',
  'Can the wheel turn backward only with the catch raised? Keep the last wound position while the pawl is engaged and release it on demand.',
  [R('Attempted turn', -120, 120, -80, '°'), P('Pawl', 'Engaged|Lifted')],
  (g, a, p) => {
    const angle = p ? a : Math.max(0, a);
    wheel(g, 155, 80, 58, 18, (angle / 360) * tau, gold, true, true);
    const y = p ? 23 : 80;
    g.p(
      [
        [218, y],
        [263, y - 9],
        [308, 67],
      ],
      blue,
      11,
    );
    ax(g, 308, 67);
    g.txt(a < 0 && !p ? 'Blocked' : 'Free', 304, 120, a < 0 && !p ? pink : mint, 17);
    return 'Requested ' + a + '° · actual ' + angle + '°';
  },
  {
    actions: [
      ['Reverse', (a) => [-a]],
      ['Toggle catch', (a, p) => [a, 1 - p]],
    ],
  },
);
watch(
  'Motion works|Watch hand reduction',
  'Move the hour hand a little each time the minute hand turns',
  'Keep clock hands in a twelve to one ratio',
  'The motion works are the gears that slow the hour hand to one turn for every twelve minute-hand turns. The hour hand moves continuously between numerals.',
  'Is the hour hand halfway to the next number at half past? Couple the hands through a twelve-to-one reduction and mark each five-minute division.',
  [R('Hour', 1, 12, 10), R('Minute', 0, 59, 8)],
  (g, h, m) => {
    const face = g.grad(80, 5, 215, 144, '#3d465e', ink);
    g.d(160, 80, 71, gold);
    g.d(160, 80, 67, face);
    seq(60, (i) =>
      g.p(
        [polar(160, 80, i % 5 ? 59 : 51, (i * tau) / 60), polar(160, 80, 63, (i * tau) / 60)],
        i % 5 ? muted : white,
        i % 5 ? 1 : 3,
      ),
    );
    g.p([[160, 80], polar(160, 80, 38, tau * ((h + m / 60) / 12 - 0.25))], gold, 6);
    g.p([[160, 80], polar(160, 80, 55, tau * (m / 60 - 0.25))], white, 3);
    ax(g, 160, 80, 6);
    g.txt(h + ':' + String(m).padStart(2, '0'), 312, 80, white, 32);
    return 'Hour hand · ' + ((h % 12) * 30 + 0.5 * m) + '° clockwise from noon';
  },
  {
    actions: [['Add 15 minutes', (h, m) => [((h - 1 + Math.floor((m + 15) / 60)) % 12) + 1, (m + 15) % 60]]],
  },
);
