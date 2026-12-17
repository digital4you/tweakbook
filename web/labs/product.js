import { lab, labs, range as R, pick as P, seq, muted, mint, gold, pink } from './core.js';
const context = P('Service', 'Meal delivery|Bike hire|Study group');
const paths = [
  ['Order', 'Prepare', 'Deliver'],
  ['Reserve', 'Unlock', 'Ride'],
  ['Join', 'Match', 'Meet'],
];
const cases = {
  'jobs-to-be-done': [
    'Situation|Workaround|Desired progress',
    'Late shift|Snack machine|Eat before bed',
    'Missed bus|Walk 4 km|Reach the station',
    'Exam next week|Read alone|Speak aloud',
  ],
  'problem-statement': [
    'Who|Obstacle|Impact',
    'Night staff|Closed shops|Skip a meal',
    'Commuters|Empty docks|Miss a train',
    'New students|No contacts|No feedback',
  ],
  'contextual-inquiry': [
    'Reported|Observed|Ask about',
    'Order online|Calls to confirm|Allergy notes',
    'Tap to hire|Photographs bike|Existing dents',
    'Join by invite|DMs a friend|Host trust',
  ],
  'usability-testing': [
    'Task|Hesitation|Measure',
    'Reschedule|Edit or cancel?|Wrong turns',
    'End the ride|Lock or finish?|Time to receipt',
    'Find a partner|Time zone?|First match',
  ],
  'minimum-viable-product': [
    'Hypothesis|Smallest trial|Evidence',
    'Late demand|One night menu|Repeat orders',
    'Station demand|One staffed dock|Paid hires',
    'Peer demand|One group call|Second meeting',
  ],
  'pre-mortem': [
    'Failure|Warning|Owner',
    'Cold meals|Long pickups|Dispatch',
    'Flat tires|Repair backlog|Fleet manager',
    'No shows|No replies|Group host',
  ],
};
for (const [id, [stages, ...rows]] of Object.entries(cases)) {
  lab(id, [context, P('Focus', stages, 1)], ({ txt, flow }, a, b) => {
    const labels = stages.split('|'),
      row = rows[a].split('|');
    labels.forEach((s, i) => txt(s, 80 + 130 * i, 48, b === i ? gold : muted, 13, 'center', 128));
    flow(row, b);
    txt(row[b], 210, 153, gold, 21);
    return (
      labels[b] +
      ' in this example is “' +
      row[b] +
      '”. Change the service to compare the same step in a different setting.'
    );
  });
  labs.get(id).journey = { rows: rows.map((s) => s.split('|')) };
}
lab(
  'journey-mapping service-blueprint',
  [context, R('Middle step wait', 1, 45, 12, 'min')],
  ({ flow, r, txt }, a, b, t, id) => {
    const service = id === 'service-blueprint';
    flow(paths[a], 1, 45);
    const work = service
      ? ['Kitchen queue', 'Verify pass', 'Check schedules'][a]
      : ['No ETA', 'Lock unresponsive', 'No confirmation'][a];
    txt(service ? 'Behind the scenes' : 'Customer obstacle', 210, 95, muted);
    txt(work, 210, 119, gold, 20);
    r(60, 151, b * 6.6, 6, pink, 3);
    txt(b + ' min', 385, 153, pink, 13);
    return (
      work +
      ' adds ' +
      b +
      ' minutes between ' +
      paths[a][0].toLowerCase() +
      ' and ' +
      paths[a][2].toLowerCase() +
      '.'
    );
  },
);
lab(
  'assumption-mapping',
  [R('Evidence', 0, 100, 25, '%'), R('Impact', 0, 100, 75, '%')],
  ({ p, d, txt, r }, a, b) => {
    r(70, 16, 155, 70, pink + '24');
    p(
      [
        [70, 16],
        [70, 156],
        [380, 156],
      ],
      muted,
    );
    p(
      [
        [225, 16],
        [225, 156],
      ],
      muted,
      1,
    );
    p(
      [
        [70, 86],
        [380, 86],
      ],
      muted,
      1,
    );
    txt('Test first', 150, 31, pink);
    txt('Impact', 36, 85);
    txt('Evidence →', 225, 174);
    d(70 + 3.1 * a, 156 - 1.4 * b, 7, gold);
    return b > 50
      ? a < 50
        ? 'High stakes with little evidence. Run a small trial first.'
        : 'High impact. Check that the evidence still applies.'
      : 'The cost of a wrong assumption is limited in this scenario.';
  },
);
lab(
  'concierge-prototype',
  [R('Bookings', 5, 50, 22), R('Manual effort', 1, 25, 8, 'min each')],
  ({ bars }, a, b) => {
    bars(['Intake', 'Fulfillment', 'Follow-up'], [a * 2, a * b, a], a * 25, ' min');
    return (
      'The team needs ' +
      ((a * (b + 3)) / 60).toFixed(1) +
      ' hours including three minutes of administration per booking.'
    );
  },
);
lab('time-to-value', [R('Setup', 1, 15, 6, 'min'), R('Queue', 0, 30, 10, 'min')], ({ bars }, a, b) => {
  bars(['Setup', 'Waiting', 'First result'], [a, b, 2], 30, ' min');
  return (
    'First useful result at minute ' +
    (a + b + 2) +
    '. Waiting takes ' +
    Math.round((100 * b) / (a + b + 2)) +
    '% of that time.'
  );
});
lab(
  'guardrail-metric',
  [R('Checkout errors', 0, 15, 6, '%'), R('Error limit', 1, 12, 4, '%')],
  ({ bars, p }, a, b) => {
    bars(['Baseline', 'New flow'], [2, a], 15, '%');
    let x = 120 + (214 * b) / 15;
    p(
      [
        [x, 24],
        [x, 164],
      ],
      gold,
    );
    return a > b
      ? 'The new flow crosses the limit. Review failures before expanding it.'
      : 'The error rate stays within the agreed limit.';
  },
);
lab('retention', [R('Weekly return', 10, 99, 77, '%'), R('Weeks', 2, 10, 6)], ({ p, d, txt }, a, b) => {
  const pts = seq(b + 1, (i) => [35 + (350 * i) / b, 147 - 116 * (a / 100) ** i]);
  p(pts, mint);
  pts.forEach(([x, y], i) => {
    d(x, y, 4, mint);
    txt('W' + i, x, 167, muted, 12);
  });
  return (
    'With constant conditional return, ' +
    (100 * (a / 100) ** b).toFixed(1) +
    '% of the original cohort stayed active every week.'
  );
});
for (const [id, first, last] of [
  ['funnel-analysis', 'Add to cart', 'Purchase'],
  ['north-star-metric', 'Active teams', 'Publish weekly'],
  ['activation', 'Start setup', 'First export'],
]) {
  lab(
    id,
    [R(first, 10, 100, 75, '%'), R(last + ' among previous step', 5, 100, 65, '%')],
    ({ bars }, a, b) => {
      const result = Math.round((a * b) / 10);
      bars(['Eligible', first, last], [1000, 10 * a, result], 1000);
      return (
        result +
        ' of 1,000 reach “' +
        last +
        '”. Largest loss at “' +
        (1000 - 10 * a > 10 * a - result ? first : last) +
        '”.'
      );
    },
  );
}
