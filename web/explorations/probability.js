import {
  collection,
  R,
  P,
  seq,
  grid,
  white,
  mint,
  ink,
  gold,
  muted,
  blue,
  pink,
  lilac,
  palette,
  round,
  handle,
  cos,
  tau,
  abs,
  exp,
  sqrt,
  circle,
  percent,
} from './kit.js';
const add = collection('data', 'Probability experiments');
const average = (v) => v.reduce((s, a) => s + a, 0) / v.length;
const sum = (v) => v.reduce((s, a) => s + a, 0);
const choose = (n, r) => seq(r, (i) => (n - i) / (i + 1)).reduce((a, b) => a * b, 1);
function bars(g, values, select = -1, col = blue, y = 142, h = 118) {
  const max = Math.max(...values),
    w = 370 / values.length;
  values.forEach((v, i) => {
    const z = (h * v) / (max || 1);
    if (z > 0) g.r(25 + i * w, y - z, Math.max(1, w - 1), z, i === select ? gold : col, Math.min(w / 6, 3));
  });
}
add(
  'Law of large numbers|Chance events',
  'Watch a coin’s running heads rate settle down',
  'Why ten flips can look much less fair than a thousand',
  'The law of large numbers says the average of independent trials with the same distribution and finite mean approaches its expected value as the sample grows. Short runs can still wander.',
  'Do early swings loom larger than late ones? Plot a running heads fraction and draw the underlying probability as a fixed reference.',
  [percent('Heads chance', 52), R('Tosses', 10, 1500, 620, '', 10)],
  (g, p, n) => {
    let hits = 0;
    g.r(24, 142 - p * 1.26, 370, 2, gold);
    const path = seq(n, (i) => {
      hits += +(g.rand() * 100 < p);
      return [24 + (i * 370) / (n - 1), 142 - (126 * hits) / (i + 1)];
    });
    g.p(path, mint, 2);
    handle(g, ...path.at(-1));
    return hits + ' heads · observed ' + round((hits * 100) / n) + '% vs ' + p + '% expected';
  },
);
add(
  'Expected value|Mathematical expectation',
  'Calculate average points from a rare reward',
  'Balance a loot drop by changing its chance and payout',
  'Expected value is the sum of each possible result times its probability. A rare large prize can have the same long-run average as a frequent small prize.',
  'Can two different reward schedules give the same average? Multiply the prize by its probability, treating all other outcomes as zero.',
  [percent('Drop chance', 15), R('Reward', 1, 80, 36, 'pts')],
  (g, p, n) => {
    grid(20, 5, (x, y) => g.d(39 + 18 * x, 27 + 18 * y, 6, y * 20 + x < p ? gold : '#3d4662'));
    g.r(31, 118, 358, 16, ink, 5);
    g.r(31, 118, (358 * p * n) / 8000, 16, mint, 5);
    return p * n + ' expected points per 100 plays · ' + round((p * n) / 100) + ' per play';
  },
);
add(
  'Set operations|Venn diagram',
  'Find items shared by two groups or unique to one',
  'Compare union intersection and difference on overlapping circles',
  'Set operations combine memberships. A union keeps items in either set, an intersection requires both, and a difference removes the second set from the first.',
  'Which members survive as the groups separate? Color the points accepted by the selected rule and count them.',
  [R('Center distance', 0, 145, 64, 'px'), P('Operation', 'Union|Intersection|A minus B|XOR', 1)],
  (g, d, o) => {
    let n = 0;
    grid(37, 15, (i, j) => {
      const x = 30 + i * 10,
        y = 10 + j * 10,
        a = Math.hypot(210 - d / 2 - x, y - 80) < 67,
        b = Math.hypot(210 + d / 2 - x, y - 80) < 67,
        hit = [a || b, a && b, a && !b, a !== b][o];
      n += +hit;
      g.d(x, y, hit ? 3.7 : 2, hit ? mint : '#394569');
    });
    g.p(circle(210 - d / 2, 80, 67), blue, 2);
    g.p(circle(210 + d / 2, 80, 67), pink, 2);
    return n + ' selected points';
  },
);
add(
  'Combinations and permutations|Counting principle',
  'Count ways to pick a team versus assign positions',
  'How many selections change when order matters',
  'Combinations count groups regardless of order. Permutations count ordered selections, so swapping two selected members creates another result.',
  'Does each group of three correspond to six orderings? Choose distinct members without replacement and compare ordered and unordered counts.',
  [R('Pool size', 4, 9, 6), R('Selected', 1, 4, 3)],
  (g, n, k) => {
    for (let i = 0; i < n; i++) {
      const x = 210 + (i - (n - 1) / 2) * 39;
      g.d(x, 31, 16, i < k ? gold : muted);
      g.txt(String.fromCharCode(65 + i), x, 31, ink);
    }
    let f = 1;
    for (let j = 0; j < k; j++) {
      const w = 354 / (n - j);
      f *= j + 1;
      for (let i = 0; i < n - j; i++) g.r(33 + i * w, 61 + 22 * j, w - 4, 14, palette[j], 4);
    }
    const c = Math.round(choose(n, k));
    return c + ' groups · ' + c * f + ' ordered selections';
  },
);
add(
  'Conditional probability',
  'Count successes only among cases meeting a condition',
  'How likely is a hit once I know which group it belongs to',
  'Conditional probability changes the reference group. To find the chance of success given eligibility, divide eligible successes by all eligible cases.',
  'Is the denominator only the highlighted subset? Highlight eligible columns and calculate the fraction with a successful outcome inside them.',
  [R('Eligible columns', 1, 20, 8), R('Successful cases', 1, 100, 27)],
  (g, n, k) => {
    grid(20, 5, (i, j) =>
      g.r(30 + i * 18, 32 + 18 * j, 14, 14, i * 5 + j < k ? (i < n ? mint : muted) : '#343f59', 3),
    );
    g.r(26, 27, 18 * n + 4, 97, null, 4, gold, 2);
    const m = Math.min(n * 5, k);
    return m + ' / ' + 5 * n + ' eligible · ' + round((20 * m) / n) + '% conditional vs ' + k + '% overall';
  },
);
add(
  'Discrete random variable|Random variables',
  'Assign points to each possible dice outcome',
  'Turn a die roll into a score that doubles above a threshold',
  'A discrete random variable maps each outcome of an experiment to a numerical value. Several different outcomes can contribute probability to the same value.',
  'Do faces with the same score share one probability? Award a fixed prize for rolls at or above the target and group all six faces by result.',
  [R('Minimum roll', 2, 6, 5), R('Prize', 1, 12, 8)],
  (g, n, p) => {
    seq(6, (i) => {
      const x = 52 + i * 63,
        win = i + 1 >= n;
      g.r(x - 19, 18, 38, 38, white, 7);
      g.txt(i + 1, x, 37, ink, 20);
      const u = win ? 300 : 118;
      g.arrow(x, 60, u, 115, win ? gold : muted);
    });
    g.box(118, 132, '0 pts', muted, 75, 25);
    g.box(300, 132, p + ' pts', gold, 75, 25);
    return 'Prize probability ' + (7 - n) + ' / 6';
  },
);
add(
  'Probability density|Continuous distribution',
  'Find the chance of a value landing inside a range',
  'Shade the area of a bell curve between two bounds',
  'A probability density describes a continuous variable. Probability comes from area over an interval, so a tall peak alone does not tell you the chance of falling in a range.',
  'Does widening the interval increase the shaded area? Integrate a standard normal density numerically between the selected bounds.',
  [R('Center', -2, 2, 0.5, 'σ', 0.1), R('Half width', 0, 2, 0.8, 'σ', 0.1)],
  (g, c, w) => {
    const f = (t) => exp(-0.5 * t * t) / sqrt(tau);
    let a = 0;
    for (let i = 0; i < 380; i++) {
      const t = ((i + 0.5) * 8) / 380 - 4,
        h = f(t) * 305,
        hit = w > 0 && abs(t - c) <= w;
      if (hit) a += (f(t) * 8) / 380;
      g.r(20 + i, 142 - h, 1.15, h, hit ? mint : '#43526f');
    }
    return round(100 * a) + '% between ' + round(c - w) + ' and ' + round(c + w) + ' standard deviations';
  },
);
add(
  'Binomial distribution',
  'Find the chance of exactly three wins in a fixed number of attempts',
  'Count successes across repeated independent trials',
  'A binomial distribution assigns a probability to each possible number of successes when independent trials share a fixed chance of success.',
  'Does the most likely count move with the success rate? Calculate the probability of every success count and highlight the most likely one.',
  [R('Attempts', 2, 26, 12), percent('Success chance', 60)],
  (g, n, p) => {
    const a = seq(n + 1, (k) => choose(n, k) * (p / 100) ** k * (1 - p / 100) ** (n - k)),
      i = a.indexOf(Math.max(...a));
    bars(g, a, i);
    return 'Most likely · ' + i + ' successes at ' + round(100 * a[i]) + '%';
  },
);
add(
  'Central limit theorem|CLT',
  'See an average become bell shaped as more dice are rolled',
  'Why adding dice makes extreme results less common',
  'The central limit theorem explains why standardized sums of many independent identically distributed values with finite variance approach a normal distribution. Dice show the emerging bell shape.',
  'Are the middle averages increasingly common? Convolve identical fair dice and plot the exact distribution of their average on a fixed scale.',
  [R('Dice', 1, 14, 5), R('Sides', 2, 12, 6)],
  (g, n, d) => {
    let a = [1];
    for (let j = 0; j < n; j++) {
      const prev = a;
      a = seq(prev.length + d - 1, (k) => sum(seq(d, (i) => (prev[k - i] || 0) / d)));
    }
    bars(g, a, -1, mint);
    g.p(
      [
        [210, 15],
        [210, 148],
      ],
      white,
      1,
      [3, 4],
    );
    return 'Mean ' + (d + 1) / 2 + ' · spread of average ' + round(sqrt((d * d - 1) / (12 * n)));
  },
);
add(
  'Markov chain|Transition matrix',
  'Let tomorrow’s weather depend on today’s weather',
  'Pick the next state based only on the present state',
  'A Markov chain chooses the next state using only the current state and transition probabilities. A high chance of staying put creates long runs of the same state.',
  'Do longer runs appear when the stay probability increases? Simulate two weather states from fixed random draws and plot the sequence.',
  [percent('Stay sunny', 76), percent('Stay rainy', 61)],
  (g, a, b) => {
    g.d(94, 55, 33, gold);
    g.d(326, 55, 33, blue);
    g.txt(a + '%', 94, 55, ink, 17);
    g.txt(b + '%', 326, 55, ink, 17);
    g.arrow(134, 44, 286, 44, blue);
    g.arrow(286, 70, 134, 70, gold);
    g.txt(100 - a + '%', 210, 28, blue);
    g.txt(100 - b + '%', 210, 86, gold);
    let wet = false,
      n = 0;
    seq(60, (i) => {
      if (g.rand() * 100 >= (wet ? b : a)) wet = !wet;
      n += +wet;
      g.r(30 + 6 * i, 113, 5, 28, wet ? blue : gold, 1);
    });
    return n + ' rainy days in a 60-day example';
  },
);
const stats = collection('data', 'Statistical inference');
stats(
  'Point estimation',
  'Estimate a population from a small handful of observations',
  'Use one number to guess an unknown average',
  'A point estimate uses sample data to produce one value for a population quantity. Drawing a different sample can change the estimate even when the population stays fixed.',
  'Does the sample mean change across draws? Sample uniform positions on a scale from zero to one hundred. Compare their mean against the known midpoint.',
  [R('Sample size', 3, 70, 16), R('Draw', 1, 45, 4)],
  (g, n, s) => {
    seq(s, () => g.rand());
    const a = seq(n, () => g.rand() * 100),
      m = average(a);
    a.forEach((v, i) => g.d(31 + v * 3.58, 39 + 12 * (i % 7), 4, blue));
    g.r(209, 13, 2, 130, white);
    g.r(30 + m * 3.58, 17, 3, 127, gold);
    return 'Gold estimate ' + round(m) + ' · true mean 50';
  },
);
stats(
  'Confidence interval|Interval estimation',
  'Show uncertainty around a sample average',
  'How often does an estimated range cover the true value',
  'A confidence interval is a range from a procedure designed to capture a fixed parameter at a chosen rate across repeated samples. Some samples still miss the true value.',
  'Which intervals miss the true mean? Draw repeated normal samples with known spread and mark intervals that cross the population mean.',
  [R('Sample size', 4, 100, 19), P('Confidence', '90%|95%|99%', 1)],
  (g, n, k) => {
    const z = [1.645, 1.96, 2.576][k],
      s = 62 / sqrt(n);
    let hit = 0;
    seq(22, (i) => {
      const u = sqrt(-2 * Math.log(g.rand())) * cos(tau * g.rand()),
        x = 210 + s * u,
        y = 11 + 6.4 * i;
      const ok = abs(u) <= z;
      hit += +ok;
      g.r(x - s * z, y, 2 * s * z, 2, ok ? mint : pink);
      g.d(x, y, 2, white);
    });
    g.r(209, 6, 2, 144, gold);
    return hit + ' of 22 include the true mean · half width ' + round(z / sqrt(n)) + ' σ';
  },
);
stats(
  'Bootstrap resampling|The bootstrap',
  'Reuse a sample to estimate how noisy its average is',
  'Draw observations again with replacement',
  'Bootstrap resampling repeatedly draws from the observed data with replacement. The spread of the resulting estimates approximates sampling variability.',
  'Can the same observation appear several times? Draw samples of the original size with replacement and plot the distribution of their means.',
  [R('Resamples', 20, 600, 220, '', 10), R('Last value', 5, 30, 16)],
  (g, n, v) => {
    const sample = [2, 4, 6, 7, 9, v],
      counts = Array(31).fill(0);
    let last;
    for (let i = 0; i < n; i++) {
      last = seq(6, () => sample[Math.floor(g.rand() * 6)]);
      counts[Math.round(average(last))]++;
    }
    g.txt('Last draw   ' + last.join('   '), 210, 22, white, 15);
    bars(g, counts, -1, lilac, 143, 93);
    return 'Original mean ' + round(average(sample)) + ' · ' + n + ' draws';
  },
);
stats(
  'Bayes’ theorem|Bayes rule',
  'Update the chance of a cause after seeing a clue',
  'How often does a flagged message really belong in spam',
  'Bayes’ theorem updates an initial probability using evidence. Even a strong filter can flag mostly ordinary messages if the target is rare.',
  'Does reducing prevalence lower the true share of flags? Flag 90% of spam and vary the false alarm rate on ordinary mail. Compare the two sources of alerts.',
  [R('Spam share', 1, 85, 9, '%'), R('False alarm rate', 1, 40, 12, '%')],
  (g, p, f) => {
    const a = p * 0.9,
      b = ((100 - p) * f) / 100;
    g.r(24, 22, 372, 36, blue, 5);
    g.r(24, 22, 3.72 * p, 36, gold, 4);
    g.p(
      [
        [24, 58],
        [24 + 3.72 * a, 58],
        [24 + (372 * a) / (a + b), 112],
        [24, 112],
      ],
      gold + '55',
      0,
    );
    g.p(
      [
        [24 + 3.72 * p, 58],
        [24 + 3.72 * (p + b), 58],
        [396, 112],
        [24 + (372 * a) / (a + b), 112],
      ],
      blue + '55',
      0,
    );
    g.r(24, 112, 372, 33, blue, 5);
    g.r(24, 112, (372 * a) / (a + b), 33, gold, 4);
    return 'Gold spam · ' + p + '% of mail → ' + round((100 * a) / (a + b)) + '% of flags';
  },
  { links: 'base-rate conditional-probability' },
);
stats(
  'Likelihood function',
  'Find which coin bias best explains the heads I saw',
  'Compare possible explanations for a fixed observation',
  'A likelihood function holds the observed data fixed and compares how well different parameter values explain it. The peak is the maximum likelihood estimate.',
  'Does the peak match the observed heads fraction? Compare candidate heads probabilities for a fixed count of heads and tails.',
  [R('Heads', 1, 30, 12), R('Tails', 1, 30, 6)],
  (g, a, b) => {
    const f = (x) => x ** a * (1 - x) ** b,
      m = a / (a + b);
    g.plot((t) => [22 + t * 376, 142 - (112 * f(t)) / f(m)], lilac, 3);
    handle(g, 22 + 376 * m, 30, gold);
    return 'Best fitting heads probability · ' + round(m * 100) + '%';
  },
);
stats(
  'Bayesian updating|Prior to posterior|Beta-binomial update',
  'Combine an initial guess with a run of successful trials',
  'Why a strong prior moves less after a few observations',
  'Bayesian updating combines prior belief with the likelihood of observed data to produce a posterior distribution. Stronger prior evidence gives each new result less influence.',
  'Can identical observations give different posteriors? Start with an even beta prior and update it with eight wins and two losses per batch.',
  [R('Prior count per side', 1, 20, 3), R('Batches', 0, 8, 2)],
  (g, p, n) => {
    const curve = (a, b, c) => {
      const f = (t) => t ** (a - 1) * (1 - t) ** (b - 1);
      const v = seq(161, (i) => f(i / 160)),
        s = sum(v);
      g.p(
        v.map((q, i) => [22 + i * 2.35, 146 - (1780 * q) / s]),
        c,
        2,
      );
    };
    curve(p, p, muted);
    curve(p + 8 * n, p + 2 * n, mint);
    return 'Prior mean 50% · posterior ' + round((100 * (p + 8 * n)) / (2 * p + 10 * n)) + '%';
  },
);
