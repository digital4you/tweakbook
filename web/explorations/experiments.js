import {
  collection,
  R,
  seq,
  white,
  mint,
  ink,
  gold,
  muted,
  blue,
  pink,
  lilac,
  clamp,
  round,
  cos,
  sin,
  tau,
  sqrt,
  percent,
  clip,
} from './kit.js';
const fit = collection('data', 'Statistical inference');
const mean = (a) => a.reduce((s, v) => s + v, 0) / a.length;
const squares = (a) => a.reduce((s, v) => s + v * v, 0);
fit(
  'Ordinary least squares|OLS|Linear regression',
  'Fit a straight line by shrinking the squared prediction errors',
  'Find the best trend line through a noisy scatter of points',
  'Ordinary least squares chooses a line that minimizes the sum of squared vertical differences between observed and predicted values. Large misses count more than small ones.',
  'Can a manual slope beat the fitted one? Center the data, compare a trial line against the least-squares solution and draw the vertical residuals.',
  [R('Trial slope', -0.5, 1.5, 0.2, '', 0.05), R('Last observation', -2, 2, 1.3, '', 0.1)],
  (g, a, last) => {
    const xs = seq(15, (i) => (i - 7) / 5),
      ys = xs.map((x, i) => (i === 14 ? last : 0.7 * x + g.rand() - 0.5)),
      m = mean(ys),
      b = xs.reduce((s, x, i) => s + x * (ys[i] - m), 0) / squares(xs);
    const pt = (x, y) => [210 + x * 127, 80 - 30 * y];
    clip(g, 10, 6, 400, 147, () => {
      xs.forEach((x, i) => {
        const p = pt(x, ys[i]);
        g.p([p, pt(x, x * a + m)], pink, 1.6);
        g.d(...p, 4, white);
      });
      for (const [k, c] of [
        [a, gold],
        [b, mint],
      ])
        g.p([pt(-1.45, -1.45 * k + m), pt(1.45, 1.45 * k + m)], c, 2);
    });
    return (
      'Gold error ' + round(squares(xs.map((x, i) => a * x + m - ys[i]))) + ' · optimal slope ' + round(b)
    );
  },
);
fit(
  'Pearson correlation|Correlation coefficient',
  'Measure how closely two quantities move together',
  'See a scatterplot change from a tight diagonal to a cloud',
  'Pearson correlation measures linear association from −1 to 1. Tilting a trend changes its direction and adding unrelated variation weakens the association.',
  'Does adding scatter reduce the strength of a clear trend? Center both variables and divide their cross product by the product of their lengths.',
  [R('Trend', -1, 1, 0.7, '', 0.05), R('Scatter', 0, 1, 0.5, '', 0.05)],
  (g, a, b) => {
    const x = seq(75, () => g.rand() * 2 - 1),
      y = x.map((v) => v * a + b * (g.rand() * 2 - 1)),
      u = mean(x),
      v = mean(y);
    x.forEach((p, i) => g.d(210 + 180 * p, 80 - 36 * y[i], 3.5, blue));
    g.r(210 + 180 * u, 10, 1, 140, muted);
    g.r(24, 80 - 36 * v, 372, 1, muted);
    const s = sqrt(squares(x.map((p) => p - u)) * squares(y.map((p) => p - v)));
    return s
      ? 'Correlation ' + round(x.reduce((r, p, i) => r + (p - u) * (y[i] - v), 0) / s)
      : 'Undefined · one variable is constant';
  },
);
fit(
  'Analysis of variance|ANOVA',
  'Compare group averages against the variation inside each group',
  'Do groups differ more than the scatter within them',
  'One-way analysis of variance compares variation between group means with variation inside groups. A large F ratio means group separation is large relative to within-group spread.',
  'Can wider groups lower the ratio even when their centers stay fixed? Show three samples, their means and the ratio of between-group to within-group mean squares.',
  [R('Mean spacing', 0, 30, 17), R('Spread', 1, 28, 14)],
  (g, a, b) => {
    let within = 0;
    for (let j = 0; j < 3; j++) {
      const y = 80 + (j - 1) * a;
      for (let i = 0; i < 11; i++) {
        const e = ((i - 5) * b) / 5;
        within += e * e;
        g.d(51 + j * 125 + ((i * 31) % 66), y - e, 4, [mint, lilac, blue][j]);
      }
      g.r(38 + j * 125, y - 1, 91, 3, gold);
    }
    return 'F = ' + round((11 * a * a) / (within / 30)) + ' · three groups of eleven';
  },
);
const math = collection('data', 'Signals and decisions');
math(
  'Fourier transform|DFT|Discrete Fourier transform',
  'Find the separate frequencies inside a complex wave',
  'Break a wavy signal into the tones that made it',
  'A Fourier transform measures how much of each frequency is present in a signal. A repeating waveform on the left becomes peaks at its component frequencies on the right.',
  'Can you identify both tones from the peaks? Sum a three-cycle wave with a second sinusoid. Project 128 samples onto sine and cosine bases and plot their magnitudes.',
  [R('Second frequency', 4, 17, 9, 'Hz'), percent('Second amplitude', 64)],
  (g, f, a) => {
    const v = seq(128, (i) => sin((tau * 3 * i) / 128) + (sin((tau * f * i) / 128) * a) / 100);
    g.p(
      v.map((p, i) => [16 + i * 1.48, 76 - p * 31]),
      mint,
      2,
    );
    g.arrow(212, 77, 233, 77, white);
    for (let k = 1; k <= 17; k++) {
      let x = 0,
        y = 0;
      v.forEach((s, i) => {
        x += s * cos((tau * i * k) / 128);
        y += s * sin((tau * i * k) / 128);
      });
      const h = (Math.hypot(x, y) / 64) * 110;
      g.r(234 + k * 9, 133 - h, 6, Math.max(h, 2), k === 3 ? gold : blue, 2);
      if (h > 3) g.txt(k, 237 + k * 9, 121 - h, white, 11);
    }
    return 'One second · 3 Hz' + (a ? ' and ' + f + ' Hz' : '');
  },
);
math(
  'Tit for tat|Iterated prisoner’s dilemma',
  'See how one selfish move can trigger repeated retaliation',
  'Let two players decide whether to cooperate on the next turn',
  'Tit for tat begins with cooperation and copies the other player’s previous move. In a repeated game a single mistake can echo back and forth until someone forgives it.',
  'Can forgiveness end a chain of retaliation? Run twelve rounds. Give the first player one mistaken refusal and let the other player occasionally forgive a refusal.',
  [R('Mistake at round', 1, 11, 3), R('Forgive every', 0, 6, 2, 'refusals')],
  (g, m, k) => {
    let a = true,
      b = true,
      n = 0,
      h = 0;
    for (let i = 1; i <= 12; i++) {
      if (!a) n++;
      [a, b] = [i !== m && b, a || (k > 0 && n % k === 0)];
      if (a && b) h++;
      [a, b].forEach((v, j) => {
        const x = 29 + i * 29,
          y = 57 + j * 43;
        g.r(x - 12, y - 14, 24, 28, v ? mint : pink, 5);
        g.txt(v ? '✓' : '×', x, y, ink);
      });
      g.txt(i, 29 + i * 29, 24, muted, 12);
    }
    g.txt('A', 25, 57, white);
    g.txt('B', 25, 100, white);
    return h + ' rounds of mutual cooperation · red means refuse';
  },
);
const game = collection('game', 'Chance and movement');
game(
  'Damage rolls|Dice convolution',
  'Keep average damage fixed while making hits more consistent',
  'Compare one large die with several smaller dice',
  'Damage rolls sample a range of outcomes on each hit. Adding several independent dice concentrates results near the middle. A flat modifier shifts the average without changing the shape.',
  'Can the same average hide different chances of a weak hit? Compare a uniform roll to a sum of fair dice across equal minimum and maximum damage.',
  [R('Dice', 1, 6, 3), R('Faces', 2, 10, 6)],
  (g, n, f) => {
    let a = [1];
    for (let j = 0; j < n; j++) {
      const b = a;
      a = seq(a.length + f - 1, (i) => seq(f, (k) => (b[i - k] || 0) / f).reduce((s, v) => s + v));
    }
    const w = 366 / a.length;
    g.r(27, 146 - 110 / (a.length * Math.max(...a)), 366, 2, gold);
    a.forEach((p, i) => {
      const h = (p / Math.max(...a)) * 110;
      g.r(27 + w * i, 146 - h, w - 2, h, blue + 'b3', 3);
    });
    return n + 'd' + f + ' · mean ' + round((n * (f + 1)) / 2) + ' · gold is uniform';
  },
  { links: 'central-limit-theorem' },
);
game(
  'Conveyor belt spacing',
  'Carry evenly spaced items around a corner',
  'Move packages along a track without clumping on turns',
  'A conveyor belt tracks items by distance along a route. Advancing that distance uniformly preserves gaps even when the belt turns.',
  'Do successive packages stay the same distance apart along the belt? Parameterize two straight runs and a semicircle by arc length and sample centers at a fixed spacing.',
  [R('Travel', 0, 480, 115, 'px'), R('Spacing', 25, 90, 43, 'px')],
  (g, d, s) => {
    const len = 560 + 40 * Math.PI;
    const pt = (t) =>
      t <= 280
        ? [37 + t, 40]
        : t <= 280 + 40 * Math.PI
          ? [317 + 40 * sin((t - 280) / 40), 80 - 40 * cos((t - 280) / 40)]
          : [37 + len - t, 120];
    const p = seq(201, (i) => pt((i / 200) * len));
    g.p(p, muted, 31);
    g.p(p, ink, 26);
    for (let i = d % s; i < len; i += s) {
      const [x, y] = pt(i);
      g.r(x - 9, y - 9, 18, 18, i === d ? gold : mint, 4);
    }
    return 'Gap along track ' + s + ' px · gold marks a package';
  },
);
game(
  'Flocking|Boids',
  'Steer a swarm that travels together without piling up',
  'Make a group follow a target while leaving space between neighbors',
  'Flocking combines separation from close neighbors, alignment with nearby velocities and attraction toward the local group. These rules produce coordinated motion without a fixed formation.',
  'Does the flock still move together when separation increases? Simulate local steering with a shared goal. Draw each trail and heading.',
  [R('Separation', 1, 30, 16, 'px'), R('Elapsed steps', 1, 85, 48)],
  (g, s, n) => {
    let a = seq(23, () => [34 + g.rand() * 120, 27 + g.rand() * 100, 1 + g.rand(), g.rand() - 0.5]);
    const trails = a.map(() => []);
    for (let j = 0; j < n; j++) {
      a = a.map(([x, y, u, v], i) => {
        trails[i].push([x, y]);
        let dx = 0.04 * (2 - u),
          dy = 0.002 * (80 - y);
        for (const [h, k, r, t] of a) {
          const d = Math.hypot(x - h, y - k);
          if (!d || d > 52) continue;
          const p = 0.002 - 0.075 * clamp(1 - d / s);
          dx += p * (h - x) + 0.022 * (r - u);
          dy += p * (k - y) + 0.022 * (t - v);
        }
        const size = Math.max(1, Math.hypot(u + dx, v + dy) / 2.7);
        return [x + (u + dx) / size, y + (v + dy) / size, (u + dx) / size, (v + dy) / size];
      });
    }
    clip(g, 0, 0, 420, 154, () =>
      a.forEach(([x, y, u, v], i) => {
        g.p(trails[i], blue + '65', 1);
        g.arrow(x - 3 * u, y - 3 * v, x + 2 * u, y + 2 * v, mint);
      }),
    );
    return '23 agents · separation inside ' + s + ' px';
  },
);
