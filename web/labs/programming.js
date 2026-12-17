import {
  labs,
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
  ink,
} from './core.js';
const delay = (name, start) => R(name, 20, 600, start, 'ms', 10);
for (const id of ['debouncing', 'throttling'])
  lab(
    id,
    [
      delay(id === 'debouncing' ? 'Quiet period' : 'Throttle interval', 300),
      delay('Keystroke spacing', 80),
      R('Keystrokes', 2, 10, 6),
    ],
    ({ r, d, txt, p, glow }, a, b, n, t) => {
      const events = seq(n, (i) => i * b),
        end = events.at(-1) + a;
      const output = [];
      if (id === 'debouncing')
        events.forEach((v, i) => {
          if (i === n - 1 || b >= a) output.push(v + a);
        });
      else {
        let next = 0,
          pending = false;
        for (const e of events) {
          if (e >= next && pending) {
            output.push(next);
            next += a;
            pending = false;
          }
          if (e >= next) {
            output.push(e);
            next = e + a;
          } else pending = true;
        }
        if (pending) output.push(next);
      }
      const x = (v) => 34 + (350 * v) / end;
      // Hold the final request on screen before the loop restarts.
      const now = clamp(t / 0.87) * end;
      const last = x(events.at(-1));
      r(last, 39, 384 - last, 118, mint + '18');
      for (const [k, arr] of [events, output].entries()) {
        const y = 74 + 82 * k,
          col = k ? mint : blue;
        txt(k ? 'Requests' : 'Keystrokes', 28, y - 47, col, 15, 'left');
        p(
          [
            [28, y],
            [396, y],
          ],
          col,
          1,
        );
        arr.forEach((e) => {
          const elapsed = now >= e;
          if (elapsed) glow(x(e), y - 22, 20, col + '68');
          r(x(e) - 4, y - 31, 8, 31, col + (elapsed ? 'a8' : '35'));
          p(
            [
              [x(e) - 4, y],
              [x(e) - 4, y - 31],
              [x(e) + 4, y - 31],
              [x(e) + 4, y],
            ],
            col,
            2,
          );
        });
      }
      txt(a + ' ms', (384 + last) / 2, 104, mint, 15);
      for (const [from, to] of [
        [39, 86],
        [122, 170],
      ]) {
        p(
          [
            [x(now), from],
            [x(now), to],
          ],
          gold,
          1,
          [4, 3],
        );
      }
      d(x(now), 171, 3, gold);
      return (
        n +
        ' keystrokes produce ' +
        output.length +
        ' request' +
        (output.length === 1 ? '' : 's') +
        '. The final request fires at ' +
        output.at(-1) +
        ' ms.'
      );
    },
    2900,
  );
lab(
  'finite-state-machine',
  [P('Network result', 'Success|Error|Cancel'), P('Event', 'Start|Resolve|Late reply', 1)],
  ({ flow, txt }, a, b) => {
    const path = ['Idle', 'Loading', ['Ready', 'Failed', 'Canceled'][a]];
    flow(path, b ? 2 : 1);
    txt(b === 2 ? 'Late reply ignored' : 'Request #7', 210, 147, muted);
    return 'Current state is ' + path[b ? 2 : 1] + '. Only pending requests can resolve.';
  },
);
for (const id of ['race-condition', 'cancellation'])
  lab(
    id,
    [
      delay('First response', 490),
      delay('Second response', 160),
      P('Old requests', 'Allow|Ignore|Abort', id === 'cancellation' ? 2 : 1),
    ],
    ({ r, txt }, a, b, f) => {
      const lag = a > b + 80,
        aborted = f === 2 && a > 80;
      [
        [0, aborted ? 80 : a, 'A'],
        [80, b, 'B'],
      ].forEach(([x, w, s], i) => {
        txt(s, 30, 58 + i * 65);
        r(48 + x * 0.44, 45 + i * 65, w * 0.44, 26, i ? mint : aborted ? muted : lag ? pink : blue, 5);
        txt(
          !i && aborted ? 'Stopped' : x + w + ' ms',
          55 + (x + w) * 0.44,
          58 + i * 65,
          white,
          12,
          'left',
          53,
        );
      });
      return aborted
        ? 'A was aborted when B started.'
        : lag && !f
          ? 'A finishes last and overwrites B.'
          : 'B stays visible because ' + (lag ? 'A is obsolete.' : 'it finishes last.');
    },
  );
lab(
  'backpressure',
  [R('Produced per tick', 1, 10, 7), R('Consumed per tick', 1, 8, 3), R('Buffer slots', 2, 16, 10)],
  ({ r, txt }, a, b, n) => {
    const fill = clamp((a - b) * 3, 0, n);
    seq(n, (i) => r(25 + (i * 370) / n, 72, 350 / n, 50, i < fill ? mint : ink, 4, muted));
    txt(a + ' in   →   ' + fill + ' buffered   →   ' + b + ' capacity', 210, 42);
    return 'After three ticks, ' + Math.max(0, 3 * (a - b) - n) + ' items are held upstream.';
  },
);
// Each diagram compares two concrete ways to route one change through code.
const designs = [
  [
    'derived-state',
    'Count source',
    'Copy|Compute',
    'Items / Total|Items → count',
    'Two writes|One derivation',
    'Change a selection',
  ],
  [
    'single-source-of-truth',
    'Route owner',
    'Each view|Router',
    'Tab / Menu / URL|URL → Views',
    '3 owners|1 owner',
    'Use browser Back',
  ],
  [
    'event-delegation',
    'Listen on',
    'Each row|Parent',
    'Row → Handler|List → Handler',
    'Per-row listener|One shared listener',
    'Insert a row',
  ],
  [
    'separation-of-concerns',
    'Module layout',
    'Combined|Split',
    'Parse + Price + UI|Parse → Price → UI',
    'Price is exposed|Only UI changes',
    'Reformat invoice',
  ],
  [
    'dependency-inversion',
    'Dependency',
    'Concrete|Contract',
    'Report → SQL|Report → Store ← SQL',
    'Edit report|Swap adapter',
    'Replace database',
  ],
  [
    'dependency-injection',
    'Clock',
    'Global|Injected',
    'Expiry → System|Clock → Expiry',
    'Wait for time|Set test time',
    'Check expiry',
  ],
  [
    'single-responsibility',
    'Ownership',
    'Combined|Separate',
    'Price + Format|Price / Format',
    'Shared module|One module',
    'Revise the price',
  ],
  [
    'open-closed-principle',
    'Export logic',
    'Switch|Registry',
    'Core → Switch|Core → Registry → PDF',
    'Edit core|Register PDF',
    'Add export type',
  ],
  [
    'interface-segregation',
    'Contract',
    'Full|Reader only',
    'View → Read + Write|View → Read',
    'Stub writes|Reads suffice',
    'Use read-only data',
  ],
  [
    'liskov-substitution',
    'Replacement',
    'Stricter|Compatible',
    'Valid → Reject|Valid → Accept',
    'Caller fails|Guarantee kept',
    'Pass zero',
  ],
  [
    'encapsulation',
    'Stock update',
    'Direct|Validated',
    'Count → −1|Count → Reject',
    'Invalid stock|Value preserved',
    'Sell last item twice',
  ],
  [
    'composition-over-inheritance',
    'Reuse',
    'Subclass|Compose',
    'FlyRed / FlyBlue|Fly + Paint',
    'More subclasses|One behavior',
    'Add flying',
  ],
  [
    'pure-functions',
    'Input source',
    'Hidden state|Arguments',
    'Total ← Config|Tax → Total',
    'May drift|Repeatable',
    'Recalculate tax',
  ],
  [
    'immutability',
    'Write policy',
    'In place|Copy',
    'Past = New|Past → New',
    'Undo lost|Undo available',
    'Edit a record',
  ],
  [
    'guard-clauses',
    'Invalid data',
    'Nest branches|Early return',
    'If → If → Work|Check → Return',
    'Deep nesting|Flat main path',
    'Omit email',
  ],
  [
    'dry',
    'Rule definition',
    'Duplicate|Share',
    'Tax A / Tax B|A → Tax ← B',
    'Two edits|One edit',
    'Change tax rate',
  ],
  [
    'yagni',
    'Scope',
    'Speculative|Current',
    'CSV / PDF / XML|CSV',
    'Two unused paths|One needed path',
    'Export CSV',
  ],
  [
    'law-of-demeter',
    'Address lookup',
    'Traverse|Ask owner',
    'Order → User → City|Order.city()',
    'Three objects|One contract',
    'Replace address model',
  ],
  [
    'functional-core-imperative-shell',
    'Effects',
    'Interleaved|At edges',
    'Write + Decide|Read → Plan → Write',
    'Changes storage|Dry run possible',
    'Preview import',
  ],
  [
    'minimal-reproduction',
    'Reproduction',
    'Whole app|Isolated',
    'UI + Cache + Parse|Parse',
    'Three suspects|One failing input',
    'Parse empty file',
  ],
  [
    'invariant',
    'Transfer',
    'Debit only|Balanced',
    '10 → 7 + 0|10 → 7 + 3',
    'Sum changes|Sum stays 10',
    'Move three units',
  ],
  [
    'contract-testing',
    'Provider response',
    'Missing field|Compatible',
    'ID → ?|ID → Name',
    'Contract fails|Client works',
    'Request name',
  ],
  [
    'strangler-pattern',
    'Migration path',
    'Legacy|Route one feature',
    'Router → Old|Router → New search',
    'All on legacy|Search migrated',
    'Issue search',
  ],
  [
    'feature-flags',
    'Release flag',
    'Off|On',
    'Request → V1|Request → V2',
    'Original behavior|New behavior',
    'Visit checkout',
  ],
  [
    'resource-lifetime',
    'Cleanup',
    'Success only|Always',
    'Open → Error|Open → Error → Close',
    'Handle leaks|Handle released',
    'Cancel download',
  ],
];
for (const [id, name, choice, route, status, task] of designs) {
  lab(id, [P(name, choice, 1), P('Walkthrough', 'Single path|Compare both paths', 1)], ({ txt, r }, a, n) => {
    const path = (index, y) => {
      const parts = route.split('|')[index].split(/ (→|←|\/|\+) /),
        nodes = parts.filter((_, i) => i % 2 === 0);
      const step = 390 / nodes.length;
      nodes.forEach((s, i) => {
        const x = 15 + step * (i + 0.5),
          col = i === 0 ? blue : index ? mint : gold;
        r(x - Math.min(66, step / 2 - 19), y - 17, Math.min(132, step - 38), 34, ink, 7, col);
        txt(s, x, y, col, 15, 'center', Math.min(step - 45, 120), 'monospace');
        if (i) txt(parts[i * 2 - 1], x - step / 2, y, white, 20);
      });
      txt(status.split('|')[index], 210, y + 34, index ? mint : gold, 14);
    };
    txt(task, 210, n ? 17 : 32, white, 16);
    path(a, n ? 53 : 91);
    if (n) path(1 - a, 130);
    const outcome = status.split('|')[a];
    return (
      task +
      '. ' +
      choice.split('|')[a] +
      ' → ' +
      outcome.toLowerCase() +
      '. ' +
      (n ? 'The lower path shows the alternative.' : 'Change the route to compare the outcome.')
    );
  });
  labs.get(id).paths = { task, routes: route.split('|'), outcomes: status.split('|') };
  labs.get(id).prompt = (a, n) =>
    'Walk through this task in a small code example. ' +
    task +
    '. Trace ' +
    route.split('|')[a] +
    '. Explain the consequence “' +
    status.split('|')[a] +
    '”. ' +
    (n ? 'Compare it with ' + route.split('|')[1 - a] + '.' : 'Show the resulting behavior.');
}
const size = R('Input size', 4, 16, 10);
lab('binary-search', [R('Target', 1, 15, 11), R('Probe', 1, 4, 2)], ({ r, txt }, a, b) => {
  let lo = 1,
    hi = 15,
    m;
  for (let i = 1; i <= b; i++) {
    m = Math.floor((lo + hi) / 2);
    if (m === a || i === b) break;
    if (m < a) lo = m + 1;
    else hi = m - 1;
  }
  for (let i = 1; i <= 15; i++) {
    const x = 20 + (i - 1) * 25;
    r(x, 66, 22, 50, i === m ? gold : i < lo || i > hi ? '#262d3d' : '#376079', 4);
    txt(i, x + 11, 91, i === m ? ink : white, 13);
  }
  txt('Find ' + a, 210, 32);
  txt('↑', 31 + (m - 1) * 25, 133, gold, 22);
  return m === a
    ? 'Found ' + a + '.'
    : m + ' is ' + (m < a ? 'smaller. Keep the right half.' : 'larger. Keep the left half.');
});
lab('big-o-notation', [size, P('Growth', 'Linear|Quadratic|Logarithmic', 1)], ({ bars }, n, k) => {
  const f = (x) => [x, x * x, Math.log2(x)][k];
  bars(['n = ' + n, '2n = ' + 2 * n], [f(n), f(2 * n)]);
  return 'Doubling the input multiplies modeled work by ' + (f(2 * n) / f(n)).toFixed(2) + '×.';
});
lab('hash-table', [R('Key', 1, 40, 17), R('Buckets', 3, 10, 6)], ({ box, r, txt, arrow }, a, n) => {
  const x = 25 + (((a % n) + 0.5) * 370) / n;
  box(210, 32, a + ' mod ' + n, gold);
  seq(n, (i) => {
    r(25 + (i * 370) / n, 112, 350 / n, 44, i === a % n ? mint : ink, 6, blue);
    txt(i, 25 + ((i + 0.5) * 370) / n, 134, i === a % n ? ink : white);
  });
  arrow(210, 53, x, 109, gold);
  return 'The remainder selects bucket ' + (a % n) + '. Key ' + (a + n) + ' would collide with it.';
});
for (const id of ['breadth-first-search', 'depth-first-search', 'topological-sort'])
  lab(
    id,
    [R('Visit number', 1, 7, 4), P('Sibling order', 'Left first|Right first')],
    ({ p, d, txt }, a, b) => {
      const order = (
        id === 'depth-first-search'
          ? [1, 2, 4, 5, 3, 6, 7]
          : id === 'topological-sort'
            ? [1, 2, 4, 3, 6, 5, 7]
            : [1, 2, 3, 4, 5, 6, 7]
      ).map((i) => (b ? [0, 1, 3, 2, 7, 6, 5, 4][i] : i));
      const pos = (i) => {
        const h = Math.floor(Math.log2(i));
        return [((i - 2 ** h + 0.5) * 420) / 2 ** h, 27 + h * 51];
      };
      for (let i = 2; i <= 7; i++) p([pos(i >> 1), pos(i)], muted);
      order.forEach((i, j) => {
        d(...pos(i), 16, j < a ? (j === a - 1 ? gold : mint) : '#344059');
        txt(i, ...pos(i), j < a ? ink : white);
      });
      txt(order.slice(0, a).join(' → '), 210, 170);
      return id === 'topological-sort'
        ? 'Every parent precedes both dependents.'
        : 'The highlighted path records the order nodes are visited.';
    },
  );
for (const id of ['sliding-window', 'two-pointers', 'lazy-evaluation'])
  lab(
    id,
    [
      size,
      R(
        id === 'two-pointers' ? 'Target sum' : id === 'sliding-window' ? 'Window width' : 'Requested items',
        1,
        id === 'two-pointers' ? 22 : 4,
        3,
      ),
    ],
    ({ r, txt }, n, k) => {
      let l = 0,
        h = n - 1;
      while (l < h && l + h + 2 !== k) {
        if (l + h + 2 < k) l++;
        else h--;
      }
      const miss = id === 'two-pointers' && l === h;
      seq(n, (i) => {
        const hit = id === 'two-pointers' ? i === l || i === h : id === 'sliding-window' ? i >= n - k : i < k;
        r(20 + (380 * i) / n, 66, 360 / n, 50, hit ? (miss ? pink : mint) : '#273b54', 5);
        txt(i + 1, 20 + ((i + 0.48) * 380) / n, 91, hit ? ink : white);
      });
      return id === 'two-pointers'
        ? l < h
          ? 'Pair found. ' + (l + 1) + ' + ' + (h + 1) + ' = ' + k + '.'
          : 'The pointers meet without a distinct pair.'
        : id === 'sliding-window'
          ? 'Sum of the final window = ' + (k * (2 * n - k + 1)) / 2 + '.'
          : 'Only ' + k + ' of ' + n + ' elements are evaluated.';
    },
  );
for (const [id, name] of [
  ['dynamic-programming', 'Fibonacci index'],
  ['memoization', 'Repeated calls'],
  ['amortized-analysis', 'Items appended'],
])
  lab(
    id,
    [
      R(name, 3, 15, 8),
      P('Strategy', id === 'amortized-analysis' ? 'Exact capacity|Double capacity' : 'Recompute|Reuse', 1),
    ],
    ({ bars }, n, b) => {
      const fib = [0, 1];
      for (let i = 2; i <= n + 1; i++) fib.push(fib[i - 1] + fib[i - 2]);
      const cost =
        id === 'memoization'
          ? [n, 1]
          : id === 'dynamic-programming'
            ? [2 * fib[n + 1] - 1, n + 1]
            : [(n * (n - 1)) / 2, 2 ** Math.ceil(Math.log2(n)) - 1];
      bars(['Recompute / grow', 'Optimized', 'Chosen work'], [...cost, cost[b]]);
      return (
        cost[b] +
        (id === 'amortized-analysis'
          ? ' existing items copied.'
          : id === 'memoization'
            ? ' evaluations for identical arguments.'
            : ' Fibonacci calls or stored states to calculate ' + fib[n] + '.')
      );
    },
  );
lab(
  'property-based-testing',
  [R('Generated cases', 4, 16, 10), P('Sorting function', 'Keeps duplicates|Drops duplicates', 1)],
  ({ r, txt, rand }, a, b) => {
    let bad = 0,
      example;
    seq(a, (i) => {
      const row = seq(4, () => Math.floor(rand() * 9)),
        fail = b && new Set(row).size < row.length;
      if (fail) {
        bad++;
        example ??= row;
      }
      r(26 + (i * 368) / a, 53, 354 / a, 28, fail ? pink : mint, 3);
    });
    txt('Property · sorting preserves length', 210, 27);
    txt(bad + ' of ' + a + ' cases failed', 210, 112, bad ? pink : mint, 18);
    txt(
      example ? '[' + example + '] → [' + [...new Set(example)].sort() + ']' : 'All arrays kept their length',
      210,
      151,
    );
    return example
      ? 'A duplicate exposes the bug. Shrink the failing example to two identical values.'
      : 'The property holds for every generated input in this sample.';
  },
);
lab(
  'boundary-value-analysis',
  [R('Upper limit', 4, 15, 8), P('Bound', 'Inclusive|Exclusive')],
  ({ box, txt }, a, b) => {
    [-1, 0, 1].forEach((v, i) => {
      const ok = v < 0 || (v === 0 && !b);
      box(87 + i * 123, 80, String(a + v), ok ? mint : pink);
      txt(ok ? 'Accepted' : 'Rejected', 87 + i * 123, 120);
    });
    return 'The boundary ' + a + ' is ' + (b ? 'outside' : 'inside') + ' the allowed range.';
  },
);
lab(
  'profiling',
  [R('Database time', 10, 400, 130, 'ms'), R('Rendering time', 10, 400, 85, 'ms')],
  ({ bars }, a, b) => {
    bars(['Database', 'Render', 'Other'], [a, b, 45], 400, ' ms');
    const top = Math.max(a, b, 45);
    const tied = [
      ['database access', a],
      ['rendering', b],
      ['other work', 45],
    ]
      .filter(([, v]) => v === top)
      .map(([label]) => label);
    return (
      (tied.length === 1
        ? 'The longest step is ' + tied[0]
        : 'Tied for longest: ' + tied.slice(0, -1).join(', ') + ' and ' + tied.at(-1)) +
      '. Total ' +
      (a + b + 45) +
      ' ms.'
    );
  },
);
