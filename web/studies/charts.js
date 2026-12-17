import {
  series,
  R,
  choice,
  seq,
  tau,
  mint,
  blue,
  gold,
  pink,
  lilac,
  white,
  muted,
  ink,
  palette,
} from './series.js';
const chart = series(
  'data',
  'Chart selection',
  'Can the reader recover the highlighted value without guessing its scale?',
);
const datasets = [
  [36, 61, 43, 72, 51],
  [74, 57, 39, 33, 19],
  [14, 22, 49, 64, 83],
];
const profile = choice('Series', ['Uneven', 'Falling', 'Rising']);
function sector(g, x, y, r, start, end, f) {
  const c = g.ctx;
  c.beginPath();
  c.moveTo(x, y);
  c.arc(x, y, r, start, end);
  c.fillStyle = f;
  c.fill();
}
const plots = [
  [
    'Line chart',
    'A line chart connects measurements in order, often over time, so the direction and pace of change are easy to follow.',
    'Connect successive observations in time order. Leave gaps for missing periods.',
    (g, a, p) => {
      g.p(p, blue, 3);
      p.forEach(([x, y], i) => g.d(x, y, 5, palette[i]));
    },
  ],
  [
    'Area chart',
    'The filled area emphasizes magnitude above a reference line.',
    'Fill down to zero and make the upper boundary easy to follow.',
    (g, a, p) => {
      g.p([[46, 152], ...p, [374, 152]], g.grad(0, 28, 0, 152, mint, mint + '16'), 0);
      g.p(p, mint, 2);
    },
  ],
  [
    'Lollipop chart',
    'A lollipop chart marks each value with a dot and connects it to a baseline with a thin line, making comparisons possible with less filled area.',
    'Compare categories using equal-sized heads on thin stems.',
    (g, a, p) =>
      p.forEach(([x, y], i) => {
        g.r(x - 1, y, 2, 152 - y, palette[i]);
        g.d(x, y, 9, palette[i]);
      }),
  ],
  [
    'Bubble chart',
    'Circle area carries a quantity while position can encode other variables.',
    'Scale radius by the square root of value so area stays proportional.',
    (g, a, p) => p.forEach(([x], i) => g.d(x, 90, Math.sqrt(a[i]) * 3.7, palette[i])),
  ],
  [
    'Radar chart',
    'Each spoke uses the same scale to compare dimensions of a profile.',
    'Keep the axis order fixed and label each spoke.',
    (g, a) => {
      const pt = (i, r) => [210 + r * Math.sin((i * tau) / 5), 95 - r * Math.cos((i * tau) / 5)];
      for (let r = 23; r <= 69; r += 23)
        g.p(
          seq(6, (i) => pt(i, r)),
          muted + '66',
          1,
        );
      const pts = a.map((v, i) => pt(i, v * 0.69));
      g.p(pts, lilac + '77', 0);
      g.p([...pts, pts[0]], lilac);
      a.forEach((v, i) => g.txt(v, ...pt(i, 82), palette[i], 12));
    },
  ],
  [
    'Pie chart',
    'Angles show the share each positive component contributes to a whole.',
    'Start at twelve o’clock and order slices consistently.',
    (g, a) => {
      let t = -tau / 4;
      const sum = a.reduce((u, v) => u + v);
      a.forEach((v, i) => sector(g, 210, 87, 66, t, (t += (tau * v) / sum), palette[i]));
    },
  ],
  [
    'Donut chart',
    'A donut chart divides a ring into slices that show shares of a whole. Its empty center can show the total.',
    'Show the total in the center with a consistent color for each part.',
    (g, a) => {
      plots[5][3](g, a);
      g.d(210, 87, 42, ink);
      g.txt(
        a.reduce((u, v) => u + v),
        210,
        87,
        white,
        24,
      );
    },
  ],
  [
    'Stacked bar',
    'Segments share a single baseline for the combined quantity.',
    'Size each segment by its contribution and show the whole on a fixed scale.',
    (g, a) => {
      let x = 24;
      for (const [i, v] of a.entries()) {
        g.r(x, 53, v, 71, palette[i], 2);
        x += v;
      }
    },
  ],
  [
    'Waffle chart',
    'A grid of equal cells can display a percentage as a count.',
    'Fill one cell per percentage point. Compare the highlighted share with a target.',
    (g, a) => {
      for (let i = 0; i < 100; i++)
        g.r(
          71 + (i % 20) * 14,
          42 + Math.floor(i / 20) * 19,
          11,
          15,
          i < a[2] ? mint : i < a[0] ? blue : '#333b56',
          2,
        );
      const t = Math.max(0, a[0] - 1);
      g.r(70.5 + (t % 20) * 14, 41.5 + Math.floor(t / 20) * 19, 12, 16, null, 2.5, gold, 2);
      g.txt('Target ' + a[0] + '%', 210, 22, gold);
    },
  ],
  [
    'Bullet chart',
    'A compact bar compares an actual measure against a target and ranges.',
    'Draw the target as a crossing mark and keep the performance bands behind the bar.',
    (g, a) => {
      for (const [i, w] of [100, 75, 50].entries()) g.r(35, 55, w * 3.5, 64, blue + ['56', '37', '29'][i]);
      g.r(35, 76, a[2] * 3.5, 22, mint);
      g.r(34 + a[3] * 3.5, 49, 3, 76, gold);
      g.txt('Goal ' + a[3], 35 + a[3] * 3.5, 32, gold, 13);
    },
  ],
  [
    'Waterfall chart',
    'A waterfall chart uses successive bars for gains and losses so readers can trace how an initial amount became the final total.',
    'Start every change at the previous total and distinguish losses by color.',
    (g, a, p) =>
      p.forEach(([x, y], i) => {
        const prev = i ? p[i - 1][1] : 152;
        g.r(x - 20, Math.min(y, prev), 40, Math.abs(prev - y), prev < y ? pink : mint, 2);
        if (i) g.r(x - 62, prev, 42, 1, muted);
      }),
  ],
  [
    'Step chart',
    'A horizontal run holds the latest value until a new observation arrives.',
    'Keep each level constant until its update time, then jump vertically.',
    (g, a, p) =>
      g.p(
        p.flatMap(([x, y], i) =>
          i
            ? [
                [x, p[i - 1][1]],
                [x, y],
              ]
            : [[x, y]],
        ),
        gold,
        3,
      ),
  ],
];
for (const [name, def, act, draw] of plots)
  chart(name, def, act, [R('Third value', 5, 95, 65), profile], (g, v, i) => {
    const a = datasets[i].slice();
    a[2] = v;
    draw(
      g,
      a,
      a.map((n, j) => [46 + j * 82, 152 - n * 1.3]),
    );
    if (name === 'Waffle chart') {
      g.txt('Actual ' + a[2] + '%', 150, 172, mint, 14);
      g.txt('Target ' + a[0] + '%', 270, 172, gold, 14);
      return 'Value is ' + a[2] + '% against a target of ' + a[0] + '%. ' + act;
    }
    if (name === 'Bullet chart') {
      g.txt('Actual ' + a[2], 150, 172, mint, 14);
      g.txt('Goal ' + a[3], 270, 172, gold, 14);
      return 'Value is ' + a[2] + ' against a goal of ' + a[3] + '. ' + act;
    }
    if (name !== 'Radar chart') a.forEach((n, j) => g.txt(n, 46 + j * 82, 172, palette[j], 14));
    return (
      'The values are ' +
      a.join(', ') +
      '. ' +
      (name === 'Pie chart' || name === 'Donut chart'
        ? 'The third slice represents ' +
          ((v * 100) / a.reduce((x, y) => x + y)).toFixed(1) +
          '% of the total.'
        : act)
    );
  });
const stats = series(
  'data',
  'Descriptive statistics',
  'What happens to the result if a single observation becomes extreme?',
);
const sum = (a) => a.reduce((u, v) => u + v, 0),
  mean = (a) => sum(a) / a.length,
  variance = (a) => mean(a.map((v) => (v - mean(a)) ** 2));
for (const [title, definition, action, fn] of [
  [
    'Arithmetic mean',
    'The arithmetic mean is the sum of the values divided by their count. It shows what each would receive if the total were shared equally.',
    'Add the readings and divide by their count.',
    mean,
  ],
  [
    'Geometric mean',
    'An equal multiplicative factor replaces a sequence of positive factors.',
    'Average the logarithms of positive factors, then exponentiate.',
    (a) => Math.exp(mean(a.map(Math.log))),
  ],
  [
    'Harmonic mean',
    'The reciprocal of the average reciprocal summarizes rates over equal distances.',
    'Use the harmonic mean to combine positive speeds on equal-length legs.',
    (a) => 1 / mean(a.map((x) => 1 / x)),
  ],
  [
    'Population variance',
    'Mean squared distance from the mean measures spread in squared units.',
    'Square each deviation and divide their sum by the population size.',
    variance,
  ],
  [
    'Standard deviation',
    'Standard deviation measures how spread out values are around their mean. A larger value means more variation, expressed in the same units as the data.',
    'Report population standard deviation beside the arithmetic mean.',
    (a) => Math.sqrt(variance(a)),
  ],
  [
    'Range statistic',
    'The largest observation minus the smallest measures the full span.',
    'Report both extrema next to the span.',
    (a) => Math.max(...a) - Math.min(...a),
  ],
  [
    'Root mean square',
    'The square root of mean squared magnitude gives large readings extra influence.',
    'Square the signal samples, average them and take the square root.',
    (a) => Math.sqrt(mean(a.map((v) => v * v))),
  ],
  [
    'Mean absolute deviation',
    'Average absolute distance from the mean measures dispersion linearly.',
    'Measure the absolute error of each reading relative to the mean.',
    (a) => mean(a.map((v) => Math.abs(v - mean(a)))),
  ],
  [
    'Coefficient of variation',
    'Standard deviation relative to a positive mean gives unitless dispersion.',
    'Compare positive ratio-scale series using population standard deviation divided by mean.',
    (a) => Math.sqrt(variance(a)) / mean(a),
  ],
  [
    'Z-score',
    'A standardized value counts standard deviations from the mean.',
    'Express the final reading in population standard deviations from the center.',
    (a) => (a.at(-1) - mean(a)) / Math.sqrt(variance(a)),
  ],
  [
    'Percentage change',
    'Relative change uses the starting amount as the denominator.',
    'Compare the final reading with the first and label the result as a percentage.',
    (a) => 100 * (a.at(-1) / a[0] - 1),
  ],
  [
    'Trimmed mean',
    'A trimmed mean removes an equal fraction of the highest and lowest values before averaging, reducing the influence of extremes.',
    'Drop one lowest and one highest observation before averaging.',
    (a) => mean([...a].sort((x, y) => x - y).slice(1, -1)),
  ],
]) {
  stats(title, definition, action, [R('Final reading', 1, 99, 86), profile], (g, last, i) => {
    const a = [...datasets[i], last],
      v = fn(a).toFixed(2) + (title === 'Percentage change' ? '%' : '');
    a.forEach((n, j) => {
      const x = 28 + j * 41,
        f = j === 5 ? gold : blue;
      g.r(x, 152 - n * 1.18, 24, n * 1.18, g.grad(0, 25, 0, 153, f, f + '66'), 4);
      g.txt(n, x + 12, 168, f, 13);
    });
    g.txt(title, 335, 69, muted, 13, 'center', 152);
    g.txt(v, 335, 108, white, 25, 'center', 146);
    return action + ' For these six observations the result is ' + v + '.';
  });
}
