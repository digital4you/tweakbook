import {
  lab,
  range as R,
  pick as P,
  seq,
  clamp,
  white,
  muted,
  mint,
  gold,
  blue,
  pink,
  palette,
} from './core.js';
const angle = Math.sin;
lab(
  'small-multiples',
  [R('Panels', 2, 6, 4), R('Trend difference', -10, 10, 5)],
  ({ r, plot, txt }, a, b) => {
    seq(a, (i) => {
      const w = 394 / a,
        x = 14 + w * i;
      r(x, 28, w - 4, 122, '#ffffff0d', 4);
      plot(
        (u) => [x + 4 + (w - 12) * u, 88 - 10 * angle(u * 14) - 4 * b * u * ((2 * i) / (a - 1) - 1)],
        palette[i % 5],
      );
      txt('Set ' + (i + 1), x + w / 2, 166);
    });
    return 'Every panel uses the same scale. Compare the slopes at the right edge.';
  },
);
for (const view of ['zero-baseline', 'logarithmic-scale', 'position-encoding'])
  lab(
    view,
    [
      R('First value', 20, 100, 80),
      R('Second value', 10, 100, 67),
      P('Scale', 'Zero baseline|Crop near minimum|Logarithmic', view === 'logarithmic-scale' ? 2 : 0),
    ],
    ({ r, txt, p, d }, a, b, c, t, id) => {
      let low = c === 1 ? Math.min(a, b) - 5 : c === 2 ? 1 : 0,
        scale = (x) => (c === 2 ? Math.log10(x) / 2 : (x - low) / (100 - low));
      p(
        [
          [60, 145],
          [370, 145],
        ],
        muted,
      );
      txt(low, 40, 145);
      txt(100, 40, 25);
      if (c === 2) {
        txt(10, 40, 85);
        for (const y of [25, 85])
          p(
            [
              [60, y],
              [370, y],
            ],
            muted + '80',
            1,
            [4, 3],
          );
      }
      [a, b].forEach((v, i) => {
        const y = 145 - 120 * scale(v),
          x = 150 + i * 125;
        if (id === 'position-encoding' || c === 2) d(x, y, 7, palette[i]);
        else r(x - 30, y, 60, 145 - y, palette[i], 2);
        txt(v, x, y - 15);
        txt(i ? 'B' : 'A', x, 167, muted);
      });
      return (
        'A is ' +
        (a / b).toFixed(2) +
        '× B. ' +
        [
          id === 'position-encoding'
            ? 'Position from a zero baseline preserves ratios.'
            : 'Bar length from zero preserves ratios.',
          'A cropped scale magnifies differences.',
          'Equal vertical gaps represent equal ratios.',
        ][c]
      );
    },
  );
lab(
  'direct-labeling annotation slope-chart',
  [R('Series A end', 10, 100, 80), R('Series B end', 10, 100, 32)],
  ({ p, d, txt, arrow }, a, b, t, id) => {
    [a, b].forEach((v, i) => {
      let y = 154 - v * 1.25,
        x = 60,
        Y = 105 - 60 * i,
        f = palette[i],
        end =
          id === 'slope-chart'
            ? [
                [x, Y],
                [308, y],
              ]
            : [
                [x, Y],
                [132, Y - 12],
                [218, y + 15],
                [308, y],
              ];
      p(end, f, 3);
      end.forEach((pt) => d(...pt, 4, f));
      txt(i ? 'B' : 'A', 35, Y, f);
      const nudge = Math.max(0, 21 - Math.abs(a - b) * 1.25) / 2;
      const labelY = y + (a >= b === Boolean(i) ? nudge : -nudge);
      txt((i ? 'Beta ' : 'Alpha ') + v, 322, labelY, f, 14, 'left');
    });
    if (id === 'annotation') {
      arrow(240, 22, 302, 154 - a * 1.25, gold);
      txt('A closes at ' + a, 173, 21, gold);
    }
    txt('Start', 60, 171, muted);
    txt('End', 308, 171, muted);
    return (
      'A began below B and finishes ' +
      (a > b ? 'ahead by ' + (a - b) : a === b ? 'level' : 'behind by ' + (b - a)) +
      '.'
    );
  },
);
lab('diverging-bars', [R('Reference', 10, 90, 55), R('Last score', 0, 100, 39)], ({ r, p, txt }, a, b) => {
  p(
    [
      [210, 10],
      [210, 178],
    ],
    muted,
  );
  [70, 33, 57, b].forEach((v, i) => {
    let w = (v - a) * 1.65,
      y = 32 + i * 42;
    r(210, y - 10, w, 20, w < 0 ? pink : mint, 3);
    txt((w > 0 ? '+' : '') + (v - a), 210 + w + (w < 0 ? -20 : 20), y);
  });
  return 'Each bar is a difference from ' + a + '. Rose bars fall below the reference.';
});
lab('heatmap', [R('Peak hour', 0, 23, 16), R('Spread', 1, 9, 4, 'hours')], ({ r, txt }, a, b) => {
  seq(7, (j) => {
    txt('MTWTFSS'[j], 22, 32 + 19 * j);
    seq(24, (i) => {
      let v = Math.exp(-(((i - a) / b) ** 2) / 2) * (0.5 + 0.5 * Math.cos(j * 0.67 - 1) ** 2);
      r(40 + 15 * i, 24 + 19 * j, 13, 16, 'hsl(' + (230 - v * 84) + ' 75% ' + (18 + 52 * v) + '%)', 2);
    });
  });
  seq(6, (i) => txt(i * 4 + 'h', 47 + 60 * i, 171, muted, 12));
  return 'The brightest cells cluster around ' + a + ':00. Wider spread makes the daily peak less distinct.';
});
lab('histogram', [R('Bins', 4, 32, 14), R('Spread', 5, 30, 16)], ({ r, rand, txt }, a, b) => {
  let bins = Array(a).fill(0);
  seq(600, () => {
    let v;
    do v = 0.5 + (b / 100) * (rand() + rand() + rand() - 1.5) * 2;
    while (v < 0 || v >= 1);
    bins[Math.floor(a * v)]++;
  });
  const peak = Math.max(...bins);
  bins.forEach((n, i) => r(32 + (360 * i) / a, 150, 360 / a - 1, (-122 * n) / peak, blue, 2));
  txt('0', 32, 168);
  txt('100', 392, 168);
  return (
    'The busiest interval contains ' + peak + ' of 600 observations. Narrow bins expose local variation.'
  );
});
lab(
  'scatterplot regression-to-the-mean uncertainty-band',
  [R('Trend', -100, 100, 61, '%'), R('Noise', 2, 40, 18)],
  ({ plot, p, d, rand, txt }, a, b, t, id) => {
    const curve = (u) => 95 - a * (u - 0.5),
      band = id === 'uncertainty-band';
    if (band)
      p(
        [
          ...seq(101, (i) => [40 + i * 3.4, curve(i / 100) - b]),
          ...seq(101, (i) => [380 - i * 3.4, curve(1 - i / 100) + b]),
        ],
        mint + '45',
        0,
      );
    else
      seq(130, () => {
        let u = rand();
        d(40 + 340 * u, curve(u) + b * (rand() * 2 - 1), 3, blue + 'aa');
      });
    if (id === 'regression-to-the-mean')
      p(
        [
          [40, 145],
          [380, 45],
        ],
        muted,
        1,
        [4, 4],
      );
    plot((u) => [40 + 340 * u, curve(u)], gold);
    txt(id === 'regression-to-the-mean' ? 'First score →' : 'Predictor →', 210, 174, muted);
    return band
      ? 'The shaded range spans ±' + b + ' units around the estimate.'
      : id === 'regression-to-the-mean'
        ? 'The dashed line marks unchanged scores. Compare extreme first scores with the estimated second scores.'
        : 'Individual observations vary by up to ' + b + ' units around the trend.';
  },
);
lab(
  'selection-bias survivorship-bias',
  [R('Successful cases retained', 1, 100, 92, '%'), R('Failed cases retained', 1, 100, 27, '%')],
  ({ bars, d, txt }, a, b, t, id) => {
    if (id === 'survivorship-bias') {
      [a, b].forEach((count, i) => {
        const x = 115 + 190 * i,
          color = i ? pink : mint;
        txt((i ? 'Failures' : 'Successes') + ' kept · ' + count, x, 21, color);
        seq(100, (j) =>
          d(x - 63 + 14 * (j % 10), 43 + 12 * Math.floor(j / 10), 4.6, j < count ? color : '#374156'),
        );
      });
      txt('Dim dots dropped out of the records', 210, 174, muted, 13);
    } else bars(['Successes', 'Failures'], [a, b], 100, '%');
    return (
      'Starting from 100 of each, the ' +
      (id === 'survivorship-bias' ? 'surviving' : 'selected') +
      ' sample now looks ' +
      ((100 * a) / (a + b)).toFixed(1) +
      '% successful.'
    );
  },
);
lab(
  'confounding simpsons-paradox',
  [R('Easy cases in A', 0, 100, 24, '%'), R('Easy cases in B', 0, 100, 83, '%')],
  ({ txt, r }, a, b, t, id) => {
    const A = 40 + 0.5 * a,
      B = 30 + 0.5 * b;
    if (id === 'confounding') {
      txt('Easy cases', 114, 29, mint);
      txt('Hard cases', 226, 29, gold);
      txt('Success', 350, 29, white);
      [a, b].forEach((share, i) => {
        const y = 72 + 54 * i;
        txt(i ? 'B' : 'A', 36, y, white, 18);
        r(62, y - 13, 230, 26, gold, 4);
        if (share) r(62, y - 13, share * 2.3, 26, mint, 4);
        txt((i ? B : A) + '%', 350, y, white, 18);
      });
      txt('The case mix influences both success rates', 210, 167, muted);
    } else {
      [90, 80, 40, 30, A, B].forEach((v, i) => {
        const x = 49 + 132 * Math.floor(i / 2) + (i % 2) * 44,
          y = 142 - v * 1.23;
        r(x - 19, y, 38, 142 - y, i % 2 ? gold : blue, 3);
        txt(i % 2 ? 'B' : 'A', x, 130, '#141b29', 12);
        txt(v + '%', x, y - 12, white, 12);
      });
      ['Easy', 'Hard', 'Overall'].forEach((s, i) => txt(s, 71 + i * 132, 164, white));
    }
    return (
      'A leads by 10 points in each group. ' +
      (A < B
        ? 'B leads overall because it has more easy cases.'
        : 'The mix of cases shifts the overall gap to ' + (A - B).toFixed(1) + ' points.')
    );
  },
);
lab('base-rate', [R('Rare events', 1, 25, 4, '%'), R('False alarms', 1, 30, 8, '%')], ({ bars }, a, b) => {
  let n = (100 - a) * b;
  bars(['Correct flags', 'False flags'], [a * 100, n]);
  return (
    'If all rare events are flagged, ' +
    ((100 * a * 100) / (100 * a + n)).toFixed(1) +
    '% of flags are correct in this group of 10,000.'
  );
});
lab(
  'median interquartile-range',
  [R('Middle value', 30, 60, 43), R('High outlier', 75, 160, 134)],
  ({ r, d, txt, p }, a, b, t, id) => {
    const rows = [10, 19, 23, 28, a, 61, 66, 70, b],
      x = (n) => 35 + 2.2 * n;
    if (id === 'median') {
      const mean = rows.reduce((s, v) => s + v) / rows.length;
      txt('Mean ' + mean.toFixed(1), x(mean), 30, mint);
      p(
        [
          [x(mean), 45],
          [x(mean), 134],
        ],
        mint,
        2,
        [4, 4],
      );
      p(
        [
          [x(10), 92],
          [x(b), 92],
        ],
        muted,
        1,
      );
    } else {
      r(x(23), 60, x(66) - x(23), 60, blue + '33', 4, blue);
      txt('Q1 = 23', x(23), 35, blue);
      txt('Q3 = 66', x(66) + 20, 35, blue);
    }
    p(
      [
        [x(a), 45],
        [x(a), 133],
      ],
      gold,
    );
    rows.forEach((v, i) => {
      d(x(v), 92, 4, i === 4 ? gold : blue);
      txt(v, x(v), i % 2 ? 71 : 112, white, 12);
    });
    txt(id === 'median' ? 'Median ' + a : 'Middle 50% · 43 units wide', 210, 158, gold, 18);
    return id === 'median'
      ? 'The middle value stays at ' +
          a +
          ' as the highest value moves. The mean is ' +
          (rows.reduce((s, v) => s + v) / 9).toFixed(1) +
          '.'
      : 'The central half spans 66 − 23 = 43 using inclusive quartiles. Moving the outlier leaves this range unchanged.';
  },
);
lab(
  'random-assignment holdout-data data-leakage',
  [R('Group B share', 10, 90, 30, '%'), R('Shuffle seed', 1, 99, 12)],
  ({ r, txt, rand }, a, b, t, id) => {
    seq(9 * b, rand);
    const order = seq(100, (i) => i);
    for (let j = 99; j; j--) {
      let k = Math.floor(rand() * (j + 1));
      [order[j], order[k]] = [order[k], order[j]];
    }
    const leak = id === 'data-leakage',
      exp = id === 'random-assignment';
    order.forEach((v, i) => {
      const j = exp ? i : v < a ? v : v - a;
      const x = exp ? 34 + (i % 20) * 18 : (v < a ? 236 : 28) + (j % 10) * 16;
      const y = exp ? 33 + Math.floor(i / 20) * 23 : 24 + Math.floor(j / 10) * 14;
      r(x, y, exp ? 14 : 12, exp ? 18 : 10, v < a ? (leak && v % 4 === 0 ? pink : gold) : blue, exp ? 4 : 2);
      if (!exp) txt(i, x + 6, y + 5, '#192542', 8, 'center', 11);
    });
    if (!exp) r(209, 18, 2, 133, muted);
    txt(exp ? 'Control' : 'Training', 90, 165, blue);
    txt(exp ? 'Treatment' : 'Holdout', exp ? 210 : leak ? 251 : 315, 165, gold);
    if (leak) txt('Also in train', 334, 165, pink);
    return leak
      ? Math.ceil(a / 4) +
          ' evaluation records also appear during training. Remove duplicates before scoring.'
      : a +
          ' of 100 observations are assigned to ' +
          (exp
            ? 'treatment. Randomization reduces systematic differences.'
            : 'evaluation. Keep them out of model selection.');
  },
);
lab(
  'cohort-analysis',
  [R('Initial retention', 10, 95, 67, '%'), R('Monthly improvement', 0, 8, 5, 'points')],
  ({ r, txt }, a, b) => {
    seq(5, (j) => {
      txt(['Jan', 'Feb', 'Mar', 'Apr', 'May'][j], 40, 32 + 31 * j);
      seq(6 - j, (i) => {
        let v = clamp((a + b * j) / 100) ** i,
          x = 70 + i * 54,
          y = 20 + j * 31;
        r(x, y, 50, 26, 'rgba(76,224,191,' + v * 0.6 + ')', 3);
        txt(Math.round(v * 100) + '%', x + 25, y + 13, white, 13);
      });
    });
    return 'Each row begins at signup. Compare cells in the same column to hold age constant.';
  },
);
