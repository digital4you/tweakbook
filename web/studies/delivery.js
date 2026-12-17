import { series, R, seq, blue, mint, gold, lilac, pink, ink, muted, white, palette } from './series.js';
const { min, max, round, floor } = Math;
const planning = series(
  'product',
  'Delivery flow',
  'Which event starts the measurement and which event ends it?',
);
const days = R('Elapsed', 1, 14, 8, 'days');
const delay = R('Delay', 1, 7, 4, 'days');
const tasks = R('Items', 1, 12, 7);
const card = (g, x, y, i, color = blue) => {
  g.r(x, y, 23, 24, color, 5);
  g.txt(i, x + 11.5, y + 12, ink, 11);
};
function timeline(g, parts) {
  const total = parts.reduce((v, p) => v + p[1], 0);
  let x = 26;
  parts.forEach(([s, n, c]) => {
    const w = (368 * n) / total;
    g.r(x, 65, w - 2, 56, c, 6);
    g.txt(s, x + w / 2, 81, ink, 12, 'center', w - 6);
    g.txt(n + 'd', x + w / 2, 102, ink, 14, 'center', w - 6);
    x += w;
  });
  g.txt('Day 0', 26, 143, muted, 12, 'left');
  g.txt('Day ' + total, 394, 143, muted, 12, 'right');
}
for (const [title, def, act, fields, render] of [
  [
    'Lead time',
    'The time from request to delivery includes the queue before work starts.',
    'Measure the entire interval from request through completion.',
    [delay, R('Active work', 1, 8, 3, 'days')],
    (g, a, b) => {
      timeline(g, [
        ['Queue', a, gold],
        ['Work', b, mint],
      ]);
      return a + b + ' days from request to delivery';
    },
  ],
  [
    'Cycle time',
    'Cycle time measures how long one item takes from the start of active work to completion, including time spent waiting between steps.',
    'Include waiting inside the active workflow and exclude the initial queue.',
    [R('Build', 1, 8, 4, 'days'), R('Review', 1, 7, 2, 'days')],
    (g, a, b) => {
      timeline(g, [
        ['Queue', 3, muted],
        ['Build', a, blue],
        ['Review', b, mint],
      ]);
      return a + b + ' days after work starts';
    },
  ],
  [
    'Work item age',
    'Work item age is the time since work began on an unfinished item. An unusually old item can reveal a blockage.',
    'Display the age of a still-open task against its expected completion window.',
    [days, R('Target', 2, 12, 6, 'days')],
    (g, a, b) => {
      g.r(36, 100, 350, 12, '#354362', 6);
      g.r(36, 100, a * 25, 12, a > b ? pink : mint, 6);
      g.r(35 + b * 25, 75, 2, 63, gold);
      g.txt('Day ' + b, 35 + b * 25, 156, gold, 13);
      return a + ' days open · ' + (a > b ? 'over target' : 'within target');
    },
  ],
  [
    'Throughput',
    'The rate of completed items depends on the measurement interval.',
    'Count finished items per day across a named window.',
    [tasks, R('Window', 1, 6, 4, 'days')],
    (g, a, b) => {
      seq(b, (j) => {
        g.r(34 + j * 60, 65, 51, 88, ink, 6);
        g.txt('Day ' + (j + 1), 59 + j * 60, 169, muted, 11);
      });
      seq(a, (i) => g.r(38 + (i % b) * 60, 144 - floor(i / b) * 7, 43, 5, mint, 2));
      return (a / b).toFixed(2) + ' items per day';
    },
  ],
  [
    'Work in progress limit',
    'A work-in-progress limit caps the number of unfinished tasks. When the limit is reached, the team must free capacity before starting more work.',
    'Mark every active item beyond the agreed limit.',
    [tasks, R('Limit', 1, 10, 5)],
    (g, a, b) => {
      seq(12, (i) => card(g, 37 + i * 29, 86, i + 1, i >= a ? '#32415c' : i < b ? mint : pink));
      g.r(33 + b * 29, 64, 2, 73, gold);
      return a > b ? a - b + ' items over the limit' : b - a + ' open slots';
    },
  ],
  [
    'Pull system',
    'Available downstream capacity signals when new work can start.',
    'Pull waiting cards into the next stage only when slots open.',
    [R('Waiting', 1, 6, 5), R('Open slots', 1, 6, 3)],
    (g, a, b) => {
      const n = min(a, b);
      seq(b, (i) => g.r(41 + i * 55, 115, 34, 37, ink, 6, lilac));
      seq(a, (i) => card(g, 46 + i * 55, i < n ? 121 : 60, i + 1, i < n ? mint : gold));
      return n + ' pulled · ' + (a - n) + ' waiting · ' + (b - n) + ' slots left';
    },
  ],
  [
    'Blocked time',
    'External dependencies can consume part of an active delivery interval.',
    'Expose blocked days separately from days spent making progress.',
    [R('Blocked', 1, 7, 3, 'days'), R('Working', 2, 9, 5, 'days')],
    (g, a, b) => {
      timeline(g, [
        ['Start', 1, mint],
        ['Blocked', a, pink],
        ['Finish', b - 1, mint],
      ]);
      return round((a / (a + b)) * 100) + '% of the interval was blocked';
    },
  ],
  [
    'Flow efficiency',
    'Active work divided by total elapsed time reveals how much time goes to waiting.',
    'Separate active work from waiting before computing their ratio.',
    [R('Active', 1, 10, 3, 'days'), delay],
    (g, a, b) => {
      seq(a + b, (i) => g.r(32 + (i * 356) / (a + b), 68, 346 / (a + b), 65, i < a ? mint : muted, 4));
      g.txt(a + ' active    /    ' + (a + b) + ' total', 210, 159, white, 14);
      return ((100 * a) / (a + b)).toFixed(1) + '% flow efficiency';
    },
  ],
  [
    'Sprint burndown',
    'A sprint burndown chart tracks remaining work against time so a team can see whether it is likely to finish the planned work.',
    'Compare the remaining task count to a linear plan for a 40-item sprint.',
    [R('Daily completions', 1, 8, 3), R('Day', 1, 10, 7)],
    (g, a, b) => {
      g.p(
        [
          [35, 60],
          [385, 156],
        ],
        muted,
        2,
        [5, 5],
      );
      const p = seq(b + 1, (i) => [35 + 35 * i, 60 + 2.4 * min(40, a * i)]);
      g.p(p, blue, 3);
      g.d(...p.at(-1), 6, gold);
      return max(0, 40 - a * b) + ' items left at day ' + b;
    },
  ],
  [
    'Release burnup',
    'A release burnup chart plots completed work and total scope separately, revealing progress even when the amount of planned work changes.',
    'Show a scope increase on day five independently from the delivery pace.',
    [R('Daily completions', 1, 4, 3), R('Scope added', 2, 20, 10)],
    (g, a, b) => {
      g.p(
        [
          [35, 90],
          [210, 90],
          [210, 90 - 2 * b],
          [385, 90 - 2 * b],
        ],
        gold,
        3,
      );
      const done = min(35 + b, 10 * a);
      g.p(
        [
          [35, 160],
          [385, 160 - 2 * done],
        ],
        mint,
        3,
      );
      return done + ' delivered · ' + (35 + b) + ' in scope';
    },
  ],
  [
    'Little’s law',
    'In a stable system average work in progress equals throughput times average time in the system.',
    'Estimate average elapsed time from long-run averages over the same boundary.',
    [tasks, R('Daily throughput', 1, 6, 2)],
    (g, a, b) => {
      seq(a, (i) => card(g, 36 + i * 29, 76, i + 1, palette[(i % b) % 5]));
      g.txt(a + ' items  ÷  ' + b + ' per day', 210, 137, muted, 16);
      return (a / b).toFixed(2) + ' days on average';
    },
  ],
  [
    'Cumulative flow diagram',
    'Accumulated arrivals and completions form a band of unfinished work.',
    'Plot cumulative totals and label their vertical separation.',
    [R('Daily arrivals', 4, 9, 6), R('Daily completions', 1, 4, 3)],
    (g, a, b) => {
      g.p(
        [
          [26, 164],
          [394, 164 - 12 * a],
          [394, 164 - 12 * b],
        ],
        lilac,
        0,
      );
      g.p(
        [
          [26, 164],
          [394, 164 - 12 * b],
          [394, 164],
        ],
        blue,
        0,
      );
      g.txt('10 days', 210, 176, muted, 12);
      return (a - b) * 10 + ' unfinished after ten days';
    },
  ],
]) {
  planning(title, def, act, fields, (g, a, b) => {
    const result = render(g, a, b);
    g.txt(result, 210, 26, white, 16);
    return result + '. ' + act;
  });
}
const score = series(
  'product',
  'Product decisions',
  'Does the result still support the same decision when you change one assumption?',
);
const ten = (name) => R(name, 1, 10, 6);
const rate = (name, start = 65) => R(name, 5, 100, start, '%', 5);
for (const [title, def, act, f1, f2, formula, unit, note] of [
  [
    'RICE scoring',
    'Reach, impact and confidence contribute to a score per unit of effort.',
    'Compare ideas using the same reach window and effort unit.',
    R('Reach', 100, 1000, 500, 'people', 50),
    ten('Person months'),
    (a, b) => (a * 2 * 0.8) / b,
    'points',
    'Impact 2 × confidence 80% × reach ÷ effort',
  ],
  [
    'ICE scoring',
    'Impact, confidence and ease ratings can be multiplied for a quick ranking.',
    'Define a consistent rating scale and expose the three component scores.',
    ten('Impact'),
    ten('Ease'),
    (a, b) => a * b * 7,
    'points',
    'Impact × ease × confidence rating of 7',
  ],
  [
    'Weighted shortest job first',
    'Relative delay cost divided by job size favors fast, valuable work.',
    'Compare the delay cost per relative unit of job size.',
    ten('Delay cost'),
    ten('Size'),
    (a, b) => a / b,
    'ratio',
    'Delay cost ÷ size',
  ],
  [
    'Opportunity scoring',
    'An important need with low satisfaction can reveal an underserved opportunity.',
    'Compare importance and satisfaction ratings on the same scale.',
    ten('Importance'),
    ten('Satisfaction'),
    (a, b) => a + max(0, a - b),
    'points',
    'Importance + positive satisfaction gap',
  ],
  [
    'Conversion rate',
    'A defined action count is evaluated against the eligible population.',
    'Use unique eligible visitors and one conversion at most per visitor.',
    R('Conversions', 1, 100, 47),
    R('Visitors', 100, 500, 200, '', 10),
    (a, b) => (100 * a) / b,
    '%',
    'Conversions ÷ visitors × 100',
  ],
  [
    'Churn rate',
    'Customer losses over a period are compared to the starting base.',
    'Track cancellations from the original customer cohort over one month.',
    R('Lost', 1, 50, 12),
    R('Starting users', 50, 400, 160, '', 10),
    (a, b) => (100 * a) / b,
    '%',
    'Lost customers ÷ starting customers × 100',
  ],
  [
    'Feature adoption',
    'The share of eligible users trying a feature reveals its reach.',
    'Count unique first uses among users with access during the same window.',
    R('First uses', 1, 80, 53),
    R('Eligible', 80, 200, 110, '', 5),
    (a, b) => (100 * a) / b,
    '%',
    'First users ÷ eligible users × 100',
  ],
  [
    'Task success rate',
    'Completed tasks divided by attempts makes a usability goal measurable.',
    'Define the completion criterion before counting successes.',
    ten('Successes'),
    R('Attempts', 10, 20, 12),
    (a, b) => (100 * a) / b,
    '%',
    'Successful attempts ÷ all attempts × 100',
  ],
  [
    'Net promoter score',
    'Promoter percentage minus detractor percentage yields a survey score.',
    'In 100 responses, group ratings of 9 to 10 as promoters and 0 to 6 as detractors.',
    R('Promoters', 0, 50, 42),
    R('Detractors', 0, 50, 17),
    (a, b) => a - b,
    'points',
    '100 responses · the remainder are passive',
  ],
  [
    'Customer satisfaction score',
    'A defined set of positive responses contributes to a satisfaction percentage.',
    'Count ratings of four and five out of five as positive in 100 responses.',
    R('Four stars', 0, 50, 33),
    R('Five stars', 0, 50, 37),
    (a, b) => a + b,
    '%',
    'Positive ratings in 100 responses',
  ],
  [
    'Viral coefficient',
    'Invites per user multiplied by acceptance rate estimates new users per inviter.',
    'Separate invite volume from the probability of joining.',
    ten('Invites'),
    rate('Acceptance'),
    (a, b) => (a * b) / 100,
    'users',
    'Invites × acceptance fraction',
  ],
  [
    'Experiment lift',
    'Experiment lift measures the relative improvement or decline from a baseline. Going from 10% to 12% conversion is a lift of 20%.',
    'Report the baseline and distinguish relative lift from a percentage point difference.',
    rate('Control', 40),
    rate('Variant', 50),
    (a, b) => (100 * (b - a)) / a,
    '%',
    '(Variant − control) ÷ control × 100',
  ],
]) {
  score(title, def, act, [f1, f2], (g, a, b) => {
    const value = round(100 * formula(a, b)) / 100;
    [f1, f2].forEach((f, i) => {
      const v = i ? b : a;
      g.txt(f.name, 27, 47 + 61 * i, muted, 13, 'left');
      g.txt(v, 225, 47 + 61 * i, white, 15, 'right');
      g.r(27, 65 + 61 * i, 198, 11, '#33405d', 5);
      g.r(27, 65 + 61 * i, (198 * v) / f.max, 11, i ? lilac : blue, 5);
    });
    g.r(249, 32, 146, 105, ink, 12, '#394668');
    g.txt(value, 322, 73, value < 0 ? pink : mint, 27, 'center', 131);
    g.txt(unit, 322, 109, white, 14);
    g.txt(note, 210, 164, muted, 13);
    return note + '. Result = ' + value + ' ' + unit + '.';
  });
}
