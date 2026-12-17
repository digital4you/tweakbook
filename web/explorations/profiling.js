import { collection, R, white, mint, ink, gold, muted, blue, pink, lilac, clamp } from './kit.js';
const add = collection('code', 'Performance profiles');
const heat = ['#ee9668', '#ffbe77', '#ef7777', '#ec6465', '#fbc278'];
function frame(g, x, y, w, name, c) {
  if (w < 1) return;
  g.r(x + 1, y, w - 1, 25, c, 3);
  if (w > 22) g.txt(name, x + w / 2, y + 13, ink, 13, 'center', w - 5);
}
function stack(g, branches, root, colors = heat) {
  const total = branches.reduce((s, [v]) => s + v, 0);
  frame(g, 18, 124, 384, root, '#ead4a5');
  let x = 18;
  for (const [i, [count, branch, leaves]] of branches.entries()) {
    const w = (count / total) * 384,
      c = colors[i];
    frame(g, x, 97, w, branch, c);
    let u = x;
    for (const [leaf, portion, child] of leaves) {
      const v = portion * w;
      frame(g, u, 70, v, leaf, c);
      if (child) frame(g, u, 43, v * 0.78, child, c);
      u += v;
    }
    if (w > 24) g.txt(count, x + w / 2, 21, c, 15);
    x += w;
  }
  return total;
}
add(
  'Flame graph|CPU flame graph',
  'See which function consumes the most processor time',
  'Find the widest stack when my code runs slowly',
  'A flame graph groups sampled call stacks. Wider frames occur in more samples, and higher frames are deeper function calls. Horizontal position does not represent time.',
  'Does the parent include the width of all its children? Group identical stacks, scale width by CPU sample count and label the hottest branch.',
  [R('Paint samples', 1, 90, 42), R('Parse samples', 1, 90, 23)],
  (g, a, b) => {
    const n = stack(
      g,
      [
        [
          a,
          'paint',
          [
            ['fill', 0.37],
            ['text', 0.63, 'glyph'],
          ],
        ],
        [b, 'parse', [['tokens', 0.88]]],
        [14, 'update', [['sort', 0.64]]],
      ],
      'main',
    );
    return n + ' samples · paint accounts for ' + Math.round((100 * a) / n) + '%';
  },
  {
    actions: [
      ['Sample paint', (a) => [a + 5]],
      ['Sample parse', (a, b) => [a, b + 5]],
    ],
    links: 'profiling',
  },
);
add(
  'Flame chart|Call timeline',
  'See which calls ran first and where the UI paused',
  'Show slow nested functions in the order they ran',
  'A flame chart puts time on the horizontal axis and draws each call under its caller. A repeated function appears once for each invocation, revealing when work happened.',
  'Can you find the long invocation and the idle gap? Draw the nested calls in time order with empty space between frames.',
  [R('Middle draw', 2, 26, 17, 'ms'), R('Idle time', 0, 14, 6, 'ms')],
  (g, a, b) => {
    const scale = 376 / (a + b + 27);
    let x = 22;
    for (const [i, d] of [6, a, 6].entries()) {
      const w = (d + 5) * scale;
      frame(g, x, 25, w, 'tick', gold);
      frame(g, x, 52, scale * 5, 'style', blue);
      frame(g, x + 5 * scale, 52, scale * d, 'draw', mint);
      frame(g, x + 5 * scale, 79, scale * d * 0.71, 'layer', lilac);
      x += w + (i === 1 ? b * scale : 0);
    }
    g.arrow(22, 123, 398, 123, muted);
    g.txt('elapsed time', 210, 140, muted, 13);
    return 'Three ticks · ' + (27 + a) + ' ms active · ' + b + ' ms idle';
  },
);
add(
  'Differential flame graph|Diff flame graph',
  'Find which function got slower after a code change',
  'Color a profile by how much each call grew or shrank',
  'A differential flame graph compares two profiles. Width shows current cost and color shows the change from a baseline, so a large stable function can stay neutral.',
  'Do equal counts turn neutral? Compare current samples with a baseline of 40 per branch. Color increases red and reductions blue.',
  [R('Draw samples', 10, 80, 68), R('Fetch samples', 10, 80, 25)],
  (g, a, b) => {
    stack(
      g,
      [
        [a, 'draw', [['tiles', 0.7]]],
        [b, 'fetch', [['decode', 0.9]]],
        [40, 'events', [['dispatch', 0.5]]],
      ],
      'after',
      [a, b, 40].map((v) => (v === 40 ? muted : v > 40 ? pink : blue)),
    );
    return (
      'Change from 40 · draw ' + (a > 40 ? '+' : '') + (a - 40) + ' / fetch ' + (b > 40 ? '+' : '') + (b - 40)
    );
  },
  { actions: [['Show baseline', [40, 40]]] },
);
add(
  'Off-CPU profiling|Off-CPU flame graph',
  'Find out what a slow program is waiting for',
  'My app feels stuck even though the processor is idle',
  'Off-CPU profiling attributes time when a thread is off the processor to its call stacks. Long waits for a lock or disk can dominate while CPU use stays low.',
  'Which wait accounts for more wall time? Draw off-CPU stacks by wait duration and keep running time out of their width.',
  [R('Disk wait', 1, 150, 90, 'ms'), R('Lock wait', 1, 150, 35, 'ms')],
  (g, a, b) => {
    const total = stack(
      g,
      [
        [a, 'read', [['disk', 1, 'wait']]],
        [b, 'acquire', [['mutex', 1]]],
      ],
      'blocked time',
      [blue, lilac],
    );
    return total + ' ms off CPU · ' + (a > b ? 'disk dominates' : a < b ? 'lock dominates' : 'equal waits');
  },
);
add(
  'Allocation flame graph|Memory flame graph',
  'See which code path allocates the most memory',
  'Where are all these temporary buffers created',
  'An allocation flame graph sizes call stacks by bytes allocated. Many small objects can account for more traffic than a few large buffers, even if both are freed.',
  'Does doubling the object count double allocated bytes? Compare cumulative allocations for temporary objects and a fixed image buffer.',
  [R('Objects', 1, 64, 38), R('Object size', 1, 24, 12, 'KiB')],
  (g, n, s) => {
    const t = stack(
      g,
      [
        [n * s, 'row', [['allocate', 1]]],
        [256, 'image', [['decode', 0.75, 'buffer']]],
      ],
      'allocated KiB',
      [mint, gold],
    );
    return n + ' × ' + s + ' KiB + 256 KiB = ' + t + ' KiB allocated';
  },
);
add(
  'Sampling profiler|Statistical profiling',
  'Inspect what code is running at regular intervals',
  'Why does a quick function disappear from my profile',
  'A sampling profiler periodically records the active call stack. A short burst between two observations can go unrecorded even when it runs repeatedly.',
  'Can a different interval reveal a missed burst? Overlay evenly spaced sample marks on repeating work and count how often a mark lands inside a burst.',
  [R('Interval', 2, 25, 10, 'ms'), R('First sample', 0, 15, 4, 'ms')],
  (g, a, b) => {
    let n = 0,
      h = 0;
    for (let i = 0; i < 10; i++) g.r(20 + i * 38, 46, 11.4, 55, pink + 'a0', 2);
    for (let t = b; t < 100; t += a) {
      const x = 20 + 3.8 * t,
        hit = t % 10 < 3;
      n++;
      h += +hit;
      g.r(x - 1, 32, 2, 87, hit ? gold : blue);
      g.d(x, 120, 3, hit ? gold : blue);
    }
    g.txt('3 ms of work every 10 ms', 210, 15, white, 13);
    return h + ' of ' + n + ' samples see the task · actual duty 30%';
  },
);
add(
  'Self time|Exclusive time',
  'Separate a function’s own work from time spent in its children',
  'My slow parent call just delegates the expensive part',
  'Self time counts only work inside a function. Inclusive time also includes the functions it calls, so a wrapper can look expensive while doing very little.',
  'Do the child spans and self time sum to 100 ms? Subtract both nonoverlapping child calls from the total time of the parent.',
  [R('Read time', 1, 45, 38, 'ms'), R('Draw time', 1, 45, 33, 'ms')],
  (g, a, b) => {
    frame(g, 25, 37, 370, '100 ms total', muted);
    frame(g, 25, 75, 370, '', mint);
    frame(g, 36, 75, a * 3.7, 'read', gold);
    frame(g, 384 - b * 3.7, 75, b * 3.7, 'draw', blue);
    g.txt('Green = parent only', 210, 125, mint, 14);
    return 100 - a - b + ' ms self time · ' + (a + b) + ' ms in callees';
  },
);
add(
  'USE method|Utilization saturation errors',
  'Tell a busy server from a server with work waiting',
  'Find a bottleneck by checking busy time queues and failures',
  'The USE method checks each resource for utilization, saturation and errors. A busy worker becomes a bottleneck when work starts waiting or fails.',
  'Can the workers be fully busy with no queue? Draw active workers, queued tasks and rejected arrivals for a four-slot waiting area.',
  [R('Workers', 1, 8, 4), R('Arrivals', 1, 16, 10)],
  (g, a, b) => {
    for (let i = 0; i < a; i++) {
      g.r(23 + i * 26, 57, 20, 61, i < b ? mint : ink, 5, mint);
      g.d(33 + i * 26, 72, 4, ink);
    }
    for (let j = 0; j < 4; j++) g.r(252 + j * 23, 77, 16, 23, b > a + j ? gold : ink, 4, gold);
    for (let j = 0; j < b - a - 4; j++) g.d(367 + (j % 3) * 13, 69 + Math.floor(j / 3) * 14, 5, pink);
    g.txt('Workers', 109, 32, mint);
    g.txt('Queue', 294, 32, gold);
    g.txt('Lost', 380, 32, pink);
    return (
      Math.round(clamp(b / a) * 100) +
      '% busy · ' +
      clamp(b - a, 0, 4) +
      ' waiting · ' +
      Math.max(0, b - a - 4) +
      ' rejected'
    );
  },
);
