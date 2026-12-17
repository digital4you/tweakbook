import { series, R, P, seq, blue, mint, white, muted, ink, gold, palette } from './series.js';
const routes = series(
  'systems',
  'Request distribution',
  'Which destination handled the last request, and what rule selected it?',
);
for (const [title, def, apply, key, labels, route, targets] of [
  [
    'Round robin',
    'Round robin distributes consecutive jobs to available workers in rotation, giving each one a turn before starting the next cycle.',
    'Cycle through three servers in order.',
    'First server',
    'A|B|C',
    (i, k) => (i + k) % 3,
  ],
  [
    'Weighted round robin',
    'Weighted round robin gives each worker a number of turns proportional to its weight so faster workers can handle more requests.',
    'Allocate consecutive slots in proportion to weights.',
    'Weights A/B/C',
    '2/1/1|1/2/1|1/1/3',
    (i, k) => {
      const s = [
        [0, 0, 1, 2],
        [0, 1, 1, 2],
        [0, 1, 2, 2, 2],
      ][k];
      return s[i % s.length];
    },
  ],
  [
    'Least connections',
    'Least connections routes each new request to the server with the fewest active connections, helping distribute long-running work.',
    'Account for existing connections and use server order to break ties.',
    'Initial load A/B/C',
    '0/2/4|3/0/1|4/3/0',
    (i, k, counts) => {
      const load = [
        [0, 2, 4],
        [3, 0, 1],
        [4, 3, 0],
      ][k].map((n, j) => n + counts[j]);
      return load.indexOf(Math.min(...load));
    },
  ],
  [
    'Session affinity',
    'Session affinity sends repeat requests from a user to the same server so the server can reuse local session state.',
    'Pin repeated requests from one session to its assigned server.',
    'Session',
    'Ada|Mika|Noor',
    (i, k) => k,
  ],
  [
    'Active-passive failover',
    'A standby serves new requests when the primary becomes unavailable.',
    'Route to the first healthy server in priority order.',
    'Availability',
    'All up|A down|A and B down',
    (i, k) => k,
  ],
  [
    'Canary release',
    'A small share of traffic exercises a new version before full rollout.',
    'Route a fixed portion of a repeating sample to the canary.',
    'Canary share',
    '10%|30%|50%',
    (i, k) => (i % 10 < 1 + k * 2 ? 1 : 0),
    ['Stable', 'Canary'],
  ],
  [
    'Blue-green deployment',
    'Two complete environments allow traffic to switch in one operation.',
    'Show the traffic cutover from blue to green and a rollback option.',
    'Switch',
    'Stay blue|Go green|Rollback at 5',
    (i, k) => (k === 2 ? Number(i < 4) : k),
    ['Blue', 'Green'],
  ],
  [
    'Read replica',
    'Read-only copies take queries while writes go to a primary.',
    'Send writes to the primary and rotate reads between replicas.',
    'Operation mix',
    'Reads|Alternating|Writes',
    (i, k) => (k === 2 || (k && i % 2) ? 0 : 1 + ((k ? i / 2 : i) % 2)),
    ['Primary', 'Copy A', 'Copy B'],
  ],
  [
    'Geographic routing',
    'A region hint routes a client to a nearby serving location.',
    'Use an explicit regional map and show the selected region.',
    'Client city',
    'Zurich|Osaka|Boston',
    (i, k) => k,
    ['Europe', 'Asia', 'America'],
  ],
  [
    'Priority queue',
    'Higher priority pending work can leave before older routine items.',
    'Drain the urgent queue first, then normal and background jobs.',
    'Urgent jobs',
    'One|Three|Five',
    (i, k) => (i < 1 + 2 * k ? 0 : i < 5 + 2 * k ? 1 : 2),
    ['Urgent', 'Normal', 'Low'],
  ],
  [
    'Competing consumers',
    'Independent workers claim the next item as they finish earlier jobs.',
    'Assign each waiting job to the worker with the earliest free time.',
    'Service times',
    '1/2/3|3/2/1|2/1/2',
    (i, k, c) => {
      const times = [
        [1, 2, 3],
        [3, 2, 1],
        [2, 1, 2],
      ][k].map((t, j) => t * c[j]);
      return times.indexOf(Math.min(...times));
    },
  ],
  [
    'Content-based routing',
    'Message attributes determine which handler receives each item.',
    'Use the message type as the routing key.',
    'Content',
    'Photo|Movie|Song',
    (i, k) => k,
    ['Images', 'Video', 'Audio'],
  ],
]) {
  const names = targets || ['A', 'B', 'C'];
  routes(title, def, apply, [R('Requests', 1, 12, 9), P(key, labels, 1)], (g, a, b) => {
    const counts = names.map(() => 0);
    const jobs = seq(a, (i) => {
      const j = route(i, b, counts);
      counts[j]++;
      return j;
    });
    const active = jobs.at(-1);
    g.txt(labels.split('|')[b], 24, 18, white, 13, 'left');
    g.txt(a + ' requests', 396, 18, muted, 13, 'right');
    const colors = title === 'Blue-green deployment' ? [blue, mint] : palette;
    const y = (i) => (names.length === 2 ? 57 + 50 * i : 48 + 38 * i);
    names.forEach((name, i) => {
      const down = title === 'Active-passive failover' && i < b,
        col = i === active ? colors[i] : muted;
      g.p(
        [
          [112, 86],
          [156, 86],
          [216, y(i)],
          [247, y(i)],
        ],
        down ? muted + '55' : col,
        i === active ? 3 : 1,
        down ? [4, 4] : [],
      );
      g.box(316, y(i), name + '   ' + (down ? 'down' : counts[i]), down ? muted : colors[i], 138, 30);
    });
    g.box(74, 86, '#' + a, colors[active], 81, 42);
    jobs.forEach((j, i) => {
      g.r(32 + i * 30, 150, 25, 24, colors[j], 5);
      g.txt(j === 0 ? '1' : j === 1 ? '2' : '3', 45 + i * 30, 162, ink, 12);
    });
    return (
      'Request ' +
      a +
      ' uses ' +
      names[active] +
      '. ' +
      names.map((n, i) => n + ' received ' + counts[i]).join(', ') +
      '.'
    );
  });
}
const capacity = series(
  'systems',
  'Capacity planning',
  'Which resource limits the result when you double one input?',
);
for (const [title, def, apply, key, unit, rule, output] of [
  [
    'Queue backlog',
    'A queue backlog is the work waiting to be processed. It grows when jobs arrive faster than workers can finish them.',
    'Model a queue starting empty with six completions per second.',
    'Arrival rate',
    'jobs/s',
    (i, k) => Math.max(0, i * (k - 6)),
    'jobs waiting',
  ],
  [
    'Queue drain time',
    'With no new arrivals the remaining work falls at the service rate.',
    'Start with 80 waiting jobs and retire up to the service rate each second.',
    'Service rate',
    'jobs/s',
    (i, k) => Math.max(0, 80 - i * k),
    'jobs left',
  ],
  [
    'Bounded buffer',
    'A finite queue limits outstanding work and can overflow.',
    'Use a buffer of 40 with no consumer and count rejected arrivals.',
    'Input rate',
    'items/s',
    (i, k) => Math.max(0, i * k - 40),
    'dropped items',
  ],
  [
    'Request batching',
    'Accumulating work into groups trades per-request overhead for waiting.',
    'At ten inputs per second, count full batches sent and hold the remainder.',
    'Batch size',
    'items',
    (i, k) => Math.floor((10 * i) / k),
    'full batches',
  ],
  [
    'Fixed window rate limiting',
    'A counter renews its allowance at a fixed interval boundary.',
    'Limit requests in four-second windows with four arrivals at each tick.',
    'Window quota',
    'calls',
    (i, k) => Math.max(0, k - (i % 4) * 4),
    'calls left',
  ],
  [
    'Leaky bucket',
    'A leaky bucket accepts bursts into a limited queue and releases work at a steady rate. New arrivals can overflow the queue when it fills.',
    'Add twenty units every four seconds before draining a fixed amount each tick.',
    'Drain',
    'units/s',
    (i, k) => {
      let n = 0;
      for (let j = 0; j <= i; j++) n = Math.max(0, n + (j % 4 ? 0 : 20) - k);
      return n;
    },
    'units buffered',
  ],
  [
    'Replication lag',
    'A copy falls behind when writes arrive faster than it can replay them.',
    'Measure how far each replica trails the primary. Route reads that must reflect a recent write to the primary until the replica catches up.',
    'Replay rate',
    'writes/s',
    (i, k) => Math.max(0, 30 + i * (5 - k)),
    'writes behind',
  ],
  [
    'Time to live',
    'Time to live is the period a stored value remains valid. When it expires, the next request may need a fresh copy.',
    'Show the remaining lifetime of an entry inserted at time zero.',
    'Lifetime',
    's',
    (i, k) => Math.max(0, k - i),
    'seconds left',
  ],
  [
    'Connection pooling',
    'Reusable connections cap the number of concurrent client sessions.',
    'Open two sessions each second without releasing any and track leased connections.',
    'Pool size',
    'slots',
    (i, k) => Math.min(k, 2 * i),
    'connections in use',
  ],
  [
    'Retry budget',
    'A shared retry allowance bounds the extra work caused by failures.',
    'Consume one retry token per second until the shared allowance is empty.',
    'Retry tokens',
    'tokens',
    (i, k) => Math.min(i, k),
    'retries issued',
  ],
  [
    'Cold start',
    'A new worker needs initialization time before it can process requests.',
    'Measure first-request latency separately from warm requests. Preload critical dependencies or keep a worker ready when startup would exceed the latency budget.',
    'Startup',
    's',
    (i, k) => Math.max(0, i - k) * 5,
    'jobs completed',
  ],
  [
    'Horizontal scaling',
    'Adding workers can increase throughput when tasks are independent.',
    'Estimate ideal throughput for workers that each finish three requests a second.',
    'Workers',
    'workers',
    (i, k) => k * i * 3,
    'requests served',
  ],
]) {
  capacity(title, def, apply, [R(key, 2, 14, 8, unit), R('Elapsed', 1, 12, 7, 's')], (g, a, b) => {
    const values = seq(13, (i) => rule(i, a)),
      top = Math.max(1, ...values),
      y = (v) => 145 - (88 * v) / top;
    g.txt(a + ' ' + unit, 30, 25, muted, 14, 'left');
    g.txt(values[b] + ' ' + output, 392, 25, mint, 17, 'right');
    seq(4, (i) =>
      g.p(
        [
          [30, 55 + i * 30],
          [390, 55 + i * 30],
        ],
        '#334154',
        1,
      ),
    );
    const points = values.map((v, i) => [30 + i * 30, y(v)]);
    g.p(points, blue, 2.6);
    g.p(
      [
        [30 + b * 30, 46],
        [30 + b * 30, 148],
      ],
      gold,
      1,
      [4, 3],
    );
    points.forEach(([x, y], i) => {
      g.d(x, y, b === i ? 6 : 3, b === i ? gold : blue);
      g.txt(i + 's', x, 165, i === b ? gold : muted, 10);
    });
    return 'At ' + b + ' seconds the model shows ' + values[b] + ' ' + output + '. ' + apply;
  });
}
