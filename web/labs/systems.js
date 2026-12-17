import {
  lab,
  labs,
  range as R,
  pick as P,
  seq,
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
const count = R('Concurrent requests', 2, 12, 6);
for (const id of ['idempotency', 'cache-stampede', 'n-1-queries', 'publish-subscribe'])
  lab(
    id,
    [
      count,
      P(
        'Delivery model',
        {
          idempotency: 'Reuse key|Distinct keys',
          'cache-stampede': 'Coalesce|Independent',
          'n-1-queries': 'Batched|Per row',
          'publish-subscribe': 'Fan out|Shared queue',
        }[id],
      ),
    ],
    ({ d, p, txt, box }, n, b) => {
      const fan = id === 'publish-subscribe',
        single = fan ? b : !b;
      seq(n, (i) => {
        const y = 22 + (146 * i) / (n - 1),
          a = fan ? 270 : 112,
          z = single ? 95 : y;
        p(
          [
            [a, y],
            [210, z],
          ],
          blue,
          1.5,
        );
        d(a, y, 5, blue);
        d(210, z, 5, mint);
        p(
          [
            [210, z],
            [fan ? 147 : 286, 95],
          ],
          mint,
          1,
        );
      });
      box(fan ? 100 : 329, 95, fan ? 'Publisher' : id === 'idempotency' ? 'Orders' : 'Database', gold, 95);
      const calls = (single ? 1 : n) + (id === 'n-1-queries' ? 1 : 0);
      txt(calls, fan ? 338 : 45, 95, white, 27);
      return (
        calls +
        ' ' +
        (fan
          ? 'message deliveries.'
          : id === 'idempotency'
            ? 'records created from submissions.'
            : 'database calls for this batch.')
      );
    },
  );
for (const id of ['exponential-backoff', 'jitter'])
  lab(
    id,
    [
      R('Initial delay', 25, 250, 100, 'ms', 25),
      R('Retries', 2, 6, 4),
      R('Jitter', 0, 100, id === 'jitter' ? 85 : 0, '%'),
    ],
    ({ d, p, rand, txt }, a, n, j) => {
      const end = a * (2 ** n - 1);
      const scale = 250 * (2 ** n - 1);
      for (let k = 0; k < 5; k++) {
        let y = 27 + k * 31,
          x = 0;
        p(
          [
            [24, y],
            [393, y],
          ],
          muted + '77',
          1,
        );
        d(24, y, 4, white);
        seq(n, (i) => {
          x += a * 2 ** i * (1 - (rand() * j) / 100);
          d(24 + (x / scale) * 369, y, 5, palette[k]);
        });
      }
      txt('0', 24, 176);
      txt(scale + ' ms', 364, 176);
      return 'Five clients double their retry interval. The latest possible retry is at ' + end + ' ms.';
    },
  );
lab('circuit-breaker', [R('Errors to open', 1, 7, 3), R('Failed calls', 0, 9, 5)], ({ r, txt }, a, b) => {
  seq(10, (i) => {
    const f = i >= a && b >= a ? gold : i < b ? pink : mint;
    r(21 + i * 38, 63, 33, 54, f, 6);
    txt(i >= a && b >= a ? '–' : i < b ? '×' : '✓', 37 + i * 38, 90, ink, 21);
  });
  return b >= a
    ? 'Circuit open. ' + (10 - a) + ' calls are skipped until a probe is allowed.'
    : 'The error threshold has not been reached. Green calls succeed.';
});
for (const id of ['bulkhead-isolation', 'load-shedding', 'token-bucket', 'dead-letter-queue'])
  lab(
    id,
    [
      R(
        id === 'dead-letter-queue'
          ? 'Attempt limit'
          : id === 'token-bucket'
            ? 'Available tokens'
            : id === 'bulkhead-isolation'
              ? 'Background slots'
              : 'Queue limit',
        1,
        10,
        5,
      ),
      R(id === 'dead-letter-queue' ? 'Attempts before success' : 'Incoming jobs', 1, 16, 9),
    ],
    ({ r, txt, d, arrow, box }, a, b) => {
      const used = Math.min(a, b),
        extra = b - used;
      if (id === 'dead-letter-queue') {
        txt('Attempts · limit ' + a, 210, 25);
        seq(a, (i) => {
          const x = 210 + (i - (a - 1) / 2) * 34;
          const f = i >= used ? muted : i + 1 === b ? mint : pink;
          r(x - 14, 45, 28, 32, ink, 6, f);
          txt(i >= used ? '·' : i + 1 === b ? '✓' : '×', x, 61, f, 18);
        });
        arrow(210, 84, extra ? 300 : 120, 115, extra ? pink : mint);
        box(120, 140, 'Delivered', extra ? muted : mint, 140);
        box(300, 140, 'Dead letter', extra ? pink : muted, 140);
        return extra
          ? 'Attempts exhausted. Isolate the failed job.'
          : 'Job succeeds within the attempt limit.';
      }
      if (id === 'token-bucket') {
        r(39, 24, 106, 142, ink, 12, blue);
        seq(a, (i) => r(51, 150 - 11 * i, 82, 8, i >= a - used ? gold + '63' : gold, 4));
        arrow(150, 93, 193, 93, gold);
        seq(b, (i) => d(218 + (i % 4) * 47, 62 + Math.floor(i / 4) * 28, 10, i < a ? mint : pink));
        txt(a - used + ' left', 92, 37, gold);
        txt('One token per job', 289, 31);
        return used + ' tokens spent. ' + extra + ' jobs must wait for a refill or be rejected.';
      }
      const split = id === 'bulkhead-isolation';
      const row = (y, count, busy, color) => {
        seq(count, (i) =>
          r(210 + (i - (count - 1) / 2) * 22 - 9, y, 18, 26, i < busy ? color : ink, 4, color),
        );
      };
      txt(split ? 'Background workers' : 'Queue capacity · ' + a, 210, 26);
      row(43, a, used, blue);
      if (split) {
        r(25, 92, 370, 2, muted);
        txt('Reserved for interactive work', 210, 115, mint);
        row(135, 4, 2, mint);
        return used + ' background workers busy. ' + extra + ' jobs wait without taking interactive slots.';
      }
      txt('Rejected · ' + extra, 210, 113, pink);
      row(131, extra, extra, pink);
      return used + ' jobs admitted, ' + extra + ' rejected before the queue can overflow.';
    },
  );
const ms = (n, v) => R(n, 10, 500, v, 'ms', 10);
lab(
  'timeout-budget',
  [ms('Deadline', 350), ms('First service', 130), ms('Second service', 180)],
  ({ r, txt }, a, b, c) => {
    r(25, 75, b * 0.37, 42, blue, 4);
    r(25 + b * 0.37, 75, c * 0.37, 42, lilac, 4);
    r(25 + a * 0.37, 43, 2, 105, gold);
    txt('Deadline', 25 + a * 0.37, 26, gold);
    return b + c <= a
      ? a - b - c + ' ms remain.'
      : b > a
        ? 'First call hits the deadline. The second cannot start.'
        : 'Second call runs out of budget after ' + (a - b) + ' ms.';
  },
);
for (const id of [
  'optimistic-concurrency',
  'linearizability',
  'eventual-consistency',
  'read-your-writes',
  'liveness',
])
  lab(
    id,
    [
      ms(id === 'optimistic-concurrency' ? 'First write' : 'Propagation delay', 250),
      ms(id === 'optimistic-concurrency' ? 'Second write' : 'Observe at', 170),
    ],
    ({ r, txt, p, d }, a, b) => {
      const x = (v) => 113 + v * 0.54,
        write = id === 'optimistic-concurrency';
      const ok = b >= a;
      if (id === 'liveness') {
        txt('Progress toward completion', 210, 39);
        r(34, 73, 352, 22, ink, 6, muted);
        r(34, 73, 352 * Math.min(1, b / a), 22, ok ? mint : gold, 6);
        txt(ok ? 'Completed in ' + a + ' ms' : a - b + ' ms remaining', 210, 126, ok ? mint : gold, 18);
        return (
          'Completion occurs after ' +
          a +
          ' ms. ' +
          (ok ? 'The observer sees progress.' : 'The observer is still waiting.')
        );
      }
      [write ? 'Editor A' : 'Primary', write ? 'Editor B' : 'Replica'].forEach((s, i) => {
        const y = 60 + i * 69;
        txt(s, 98, y, white, 13, 'right');
        p(
          [
            [110, y],
            [391, y],
          ],
          muted,
        );
        d(x(write ? (i ? b : a) : i ? a : 0), y, 6, mint);
      });
      r(x(b) - 1, 30, 2, 129, gold);
      if (!write) r(110, 85, a * 0.54, 14, blue + '66');
      txt(b + ' ms', x(b), 17, gold);
      if (write)
        return (
          'Both editors started at v1. ' + (ok ? 'A' : 'B') + ' commits v2 first. Reject the stale update.'
        );
      if (id === 'read-your-writes') {
        d(x(b), ok ? 129 : 60, 11, blue);
        txt('Read v2 from ' + (ok ? 'replica' : 'primary'), 210, 171, blue);
      } else if (id === 'linearizability') {
        d(x(b), 129, 11, ok ? mint : pink);
        txt(ok ? '✓' : '×', x(b), 129, ink, 16);
        txt(ok ? 'Read v2 · valid' : 'Read v1 · stale after commit', 210, 171, ok ? mint : pink);
      } else {
        txt(ok ? 'v2' : 'v1', 67, 153, ok ? mint : gold);
        txt('v2', 67, 36, mint);
      }
      return id === 'read-your-writes'
        ? ok
          ? 'Replica has caught up.'
          : 'Read from the primary to see your update.'
        : id === 'linearizability'
          ? ok
            ? 'A current read agrees with the completed write.'
            : 'Returning the old replica value here would violate real-time ordering.'
          : ok
            ? 'The replica now agrees.'
            : 'A replica read can still return the old value.';
    },
  );
lab('sharding', [R('Records', 4, 64, 31), R('Shards', 2, 6, 4)], ({ d, r }, n, k) => {
  seq(k, (i) => r(14 + (i * 394) / k, 19, 384 / k, 151, ink, 7, palette[i % 5]));
  seq(n, (i) =>
    d(
      21 + (((i % k) + 0.5) * 394) / k - 12 + (Math.floor(i / k) % 2 ? 11 : -11),
      29 + Math.floor(i / (k * 2)) * 8.5,
      3.8,
      palette[i % 5],
    ),
  );
  return 'Modulo partitioning puts at most ' + Math.ceil(n / k) + ' records on a shard.';
});
lab(
  'consistent-hashing',
  [R('Servers', 2, 9, 5), R('Key position', 0, 359, 124, '°')],
  ({ d, plot, txt, p }, n, k) => {
    const pt = (t) => [210 + 128 * Math.sin(t * tau), 94 - 74 * Math.cos(t * tau)];
    plot(pt, muted);
    seq(n, (i) => {
      d(...pt(i / n), 12, blue);
      txt(i, ...pt(i / n), ink, 12);
    });
    const node = Math.ceil((k * n) / 360) % n;
    d(...pt(k / 360), 7, gold);
    p([pt(k / 360), pt(node / n)], gold);
    return 'The next clockwise server is ' + node + '.';
  },
);
lab(
  'service-level-objective',
  [R('Target', 95, 100, 99, '%', 0.1), R('Failures per 1,000', 0, 60, 7)],
  ({ bars }, a, b) => {
    const budget = Math.round((100 - a) * 10);
    bars(['Allowed', 'Actual'], [budget, b], 60);
    return (
      'Out of 1,000 requests, ' +
      (budget - b >= 0
        ? budget - b + ' more failures fit the target.'
        : b - budget + ' failures exceed the budget.')
    );
  },
);
lab('tail-latency', [R('Slow requests per 100', 1, 20, 7), ms('Slow response', 360)], ({ r, txt }, n, b) => {
  seq(100, (i) => {
    const slow = i >= 100 - n,
      h = (slow ? b : 10) * 0.25;
    r(30 + i * 3.6, 150 - h, 3, h, slow ? pink : mint);
  });
  r(30 + 94 * 3.6, 18, 1, 142, gold);
  txt('p95', 342, 22, gold);
  return (
    'Mean ' +
    ((10 * (100 - n) + n * b) / 100).toFixed(1) +
    ' ms. Nearest-rank p95 is ' +
    (n > 5 ? b : 10) +
    ' ms.'
  );
});
const scenarios = [
  [
    'health-checks',
    'Failure',
    'Dependency|Process',
    'DB offline/Not ready/Drain|Stalled/Not live/Restart',
    'Stay running|Restart instance',
  ],
  [
    'observability',
    'Slow hop',
    'Database|Network',
    'Client/API/SQL|Client/Proxy/API',
    'Check query span|Check proxy time',
  ],
  [
    'graceful-degradation',
    'Connection',
    'Full|Offline',
    'Fetch HD/Play/Sync|Cache/Play/Queue',
    'Full playback|Cached playback',
  ],
  [
    'deadlock-freedom',
    'Lock order',
    'Opposite|Shared',
    'A holds X/B holds Y/Wait cycle|A takes X/A takes Y/Release',
    'No progress|B can proceed',
  ],
  [
    'atomic-transaction',
    'Second write',
    'Fail|Commit',
    'Debit/Error/Rollback|Debit/Credit/Commit',
    'Both unchanged|Transfer saved',
  ],
  [
    'database-normalization',
    'Storage',
    'Repeated|Reference',
    'Order A/Name A/Name B|Order IDs/User ID/One name',
    'Two edits|One edit',
  ],
  [
    'composite-index',
    'Column order',
    'Account first|Time first',
    'Account/Date range/Rows|Time range/All users/Filter',
    'Narrow scan|Broader scan',
  ],
  [
    'cursor-pagination',
    'Resume after',
    'Time|Time and ID',
    '10:00 /Skip tie/10:01|10:00 A/10:00 B/10:01',
    'Row B lost|Tie preserved',
  ],
  [
    'cache-aside',
    'Cache state',
    'Hit|Miss',
    'Read/Cache/Return|Read/Origin/Fill cache',
    'Skip database|Fetch once',
  ],
  [
    'write-ahead-logging',
    'Crash point',
    'Before commit|After commit',
    'Log/Crash/Undo|Flush/Crash/Redo',
    'Discard update|Restore commit',
  ],
  [
    'transactional-outbox',
    'Relay',
    'Available|Crashed',
    'Commit/Send/Mark sent|Commit/Restart/Retry',
    'Published|Deduplicate replay',
  ],
  [
    'saga',
    'Booking',
    'Available|Rejected',
    'Reserve/Book/Confirm|Reserve/Reject/Release',
    'Complete|Compensate',
  ],
  [
    'event-sourcing',
    'Replay through',
    'Deposit|Withdrawal',
    'Start 0/Add 9/Total 9|Add 9/Spend 4/Total 5',
    'Balance 9|Balance 5',
  ],
  [
    'backward-compatibility',
    'New field',
    'Optional|Required',
    'Old input/Default/Accepted|Old input/Missing/Rejected',
    'Compatible|Breaking change',
  ],
];
for (const [id, label, opts, routes, outcomes] of scenarios) {
  lab(id, [P(label, opts), R('Inspect step', 1, 3, 2)], ({ flow, txt, p, d }, a, b) => {
    const row = routes.split('|')[a].split('/');
    flow(row, b - 1);
    p(
      [
        [80, 137],
        [340, 137],
      ],
      muted,
      1,
    );
    seq(3, (i) => d(80 + 130 * i, 137, 5, i < b ? mint : muted));
    txt(row[b - 1], 210, 40, gold, 17);
    return 'Step ' + b + ' shows “' + row[b - 1] + '”. The outcome is “' + outcomes.split('|')[a] + '”.';
  });
  labs.get(id).journey = { rows: routes.split('|').map((s) => s.split('/')), outcomes: outcomes.split('|') };
}
