import { series, R, choice, blue, mint, gold, pink, muted, white } from './series.js';
const inputs = [
  [6, 2, 8, 3, 5, 2],
  [1, 3, 5, 7, 9, 11],
  [8, 8, 4, 4, 2, 2],
];
const source = choice(
  'Input list',
  inputs.map((a) => a.join('  ')),
);
function row(g, a, y, label, f) {
  g.txt(label, 19, y - 29, muted, 13, 'left');
  const step = Math.min(56, 360 / Math.max(1, a.length));
  a.forEach((v, i) => g.box(210 + (i - (a.length - 1) / 2) * step, y, String(v), f, step - 5, 33));
  if (!a.length) g.txt('Empty list', 210, y, pink);
}
const list = series(
  'code',
  'Sequence operations',
  'What does the operation return on an empty list or a repeated value?',
);
for (const [name, def, action, field, fn] of [
  [
    'Array map',
    'Map applies a function to each item and returns the results in the original order. For example, it can double every price in a list.',
    'Multiply every value by the factor and return a fresh list.',
    'Factor',
    (a, k) => a.map((x) => x * k),
  ],
  [
    'Array filter',
    'Filter keeps the items that pass a condition and preserves their order. A price filter can remove every listing above a budget.',
    'Keep values strictly above the cutoff. Include an equality case.',
    'Cutoff',
    (a, k) => a.filter((x) => x > k),
  ],
  [
    'Left fold',
    'An accumulator combines elements from left to right into one value.',
    'Add the values to an explicit starting total.',
    'Starting total',
    (a, k) => [a.reduce((x, y) => x + y, k)],
  ],
  [
    'Prefix sum',
    'A prefix sum stores the running total at every position. Subtracting two running totals gives the sum of the interval between them.',
    'Compute running totals starting with the opening balance.',
    'Opening balance',
    (a, k) => a.map((x) => (k += x)),
  ],
  [
    'Array rotation',
    'Array rotation shifts items by a fixed number of positions and wraps the displaced items around to the other end.',
    'Move the leading group to the tail without changing its internal order.',
    'Left shift',
    (a, k) => a.slice(k).concat(a.slice(0, k)),
  ],
  [
    'Array slicing',
    'Slicing selects a consecutive section of a list using start and end positions. It can extract one page of items from a longer result.',
    'Return everything from the zero-based start index to the end.',
    'Start index',
    (a, k) => a.slice(k),
  ],
  [
    'Flat map',
    'Each item produces a sequence and the outputs join into one list.',
    'Expand each value into itself followed by its incremented copy.',
    'Increment',
    (a, k) => a.flatMap((x) => [x, x + k]),
  ],
  [
    'Zip operation',
    'Zip forms pairs from matching positions in two lists. It can pair a list of names with a list of scores.',
    'Pair values with consecutive identifiers beginning at the chosen ID.',
    'First ID',
    (a, k) => a.map((x, i) => [i + k, x].join('·')),
  ],
  [
    'Linear search',
    'Linear search checks items in order until it finds a match or reaches the end. It works even if the list is unsorted.',
    'Inspect values from the left and stop at the first value at least as large as the target.',
    'Target',
    (a, k) => {
      const i = a.findIndex((x) => x >= k);
      return i < 0 ? a : a.slice(0, i + 1);
    },
  ],
  [
    'Adjacent differences',
    'Adjacent differences subtract each previous value from the next. They turn a sequence of readings into the change at each step.',
    'Subtract each previous reading, using the supplied reference for the first change.',
    'Reference',
    (a, k) => a.map((x, i) => x - (i ? a[i - 1] : k)),
  ],
  [
    'Stride sampling',
    'Stride sampling selects every nth item from an ordered collection, creating a smaller sample with regular gaps.',
    'Read every nth value beginning at index zero. Document any skipped tail.',
    'Stride',
    (a, k) => a.filter((_, i) => !(i % k)),
  ],
  [
    'Array splice',
    'Splicing removes a run at a selected position and can insert replacements.',
    'Replace the chosen number of elements at index one with a single zero.',
    'Delete count',
    (a, k) => {
      a.splice(1, k, 0);
      return a;
    },
  ],
]) {
  const max = field === 'Target' ? 10 : 5;
  list(name, def, action, [R(field, 1, max, 3), source], (g, k, i) => {
    const a = inputs[i],
      out = fn([...a], k);
    row(g, a, 55, 'Input', blue);
    row(g, out, 144, field === 'Target' ? 'Inspected' : 'Output', mint);
    g.txt(field + ' · ' + k, 398, 26, gold, 13, 'right');
    return field === 'Target'
      ? out.at(-1) >= k
        ? 'First match at index ' + (out.length - 1) + '.'
        : 'No value reached the target.'
      : out.length
        ? 'The operation returns [' + out.join(', ') + '].'
        : 'No values survive this cutoff.';
  });
}
const memory = series(
  'code',
  'Data structures',
  'Which item is returned next and what changes when capacity is reached?',
);
for (const [name, def, action, operation] of [
  [
    'Stack',
    'A stack stores items in last-in, first-out order. Pushing adds an item to the top and popping removes the latest one, as in an undo history.',
    'Push each arrival and pop once. Mark the new top.',
    (a) => a.pop(),
  ],
  [
    'Queue',
    'A queue processes items in arrival order. New jobs join at the back while the worker takes the oldest job from the front.',
    'Enqueue arrivals and serve the head, preserving arrival order.',
    (a) => a.shift(),
  ],
  [
    'Max priority queue',
    'Removal selects a highest-priority item regardless of arrival time.',
    'Serve the largest value, breaking ties by arrival order.',
    (a) => a.splice(a.indexOf(Math.max(...a)), 1)[0],
  ],
  [
    'Min heap',
    'A min-heap is a tree where each parent is no larger than its children. The smallest item stays at the top, ready to be removed first.',
    'Insert values one by one, moving smaller children upward. Show the heap in array order.',
    (a) => {
      for (let i = 1; i < a.length; i++) {
        let j = i;
        while (j) {
          const p = (j - 1) >> 1;
          if (a[p] <= a[j]) break;
          [a[p], a[j]] = [a[j], a[p]];
          j = p;
        }
      }
      return 'Min ' + a[0];
    },
  ],
  [
    'Ordered set',
    'An ordered set stores each distinct value once and keeps a predictable order, making it possible to remove duplicates while preserving order.',
    'Deduplicate in first-seen order and report the unique count.',
    (a) => {
      a.splice(0, a.length, ...new Set(a));
      return a.length + ' unique';
    },
  ],
  [
    'Ring buffer',
    'A ring buffer stores a sequence in a fixed amount of space. Its write position wraps to the beginning, allowing new samples to replace old ones.',
    'Use three circular slots. Overwrite the oldest value once full.',
    (a) => {
      const n = a.length;
      const slots = [];
      a.forEach((v, i) => (slots[i % 3] = v));
      a.splice(0, n, ...slots);
      return 'Next slot ' + (n % 3);
    },
  ],
]) {
  memory(name, def, action, [R('Items received', 2, 6, 5), source], (g, k, i) => {
    const input = inputs[i].slice(0, k),
      a = [...input],
      v = operation(a);
    row(g, input, 53, 'Arrivals', blue);
    row(g, a, 141, 'Stored', mint);
    g.txt(name, 398, 24, gold, 13, 'right');
    g.txt(typeof v === 'number' ? 'Removed ' + v : v, 392, 111, gold, 14, 'right');
    return action + ' The structure now holds ' + a.length + ' item' + (a.length === 1 ? '' : 's') + '.';
  });
}
const sort = series(
  'code',
  'Sorting algorithms',
  'Which region is guaranteed to be ordered after this pass?',
);
for (const [title, def, action, pass] of [
  [
    'Insertion sort',
    'Insertion sort builds a sorted list one item at a time, sliding each new value into its place among the values already ordered.',
    'Shift larger predecessors right until the key fits.',
    (a, k) => {
      for (let i = k + 1; i > 0 && a[i - 1] > a[i]; i--) [a[i - 1], a[i]] = [a[i], a[i - 1]];
    },
  ],
  [
    'Bubble sort',
    'Bubble sort compares neighboring values and swaps pairs that are out of order. Each pass moves the largest remaining value to the end.',
    'Sweep left to right, swapping out-of-order pairs.',
    (a, k) => {
      for (let j = 0; j < a.length - k - 1; j++) if (a[j] > a[j + 1]) [a[j], a[j + 1]] = [a[j + 1], a[j]];
    },
  ],
  [
    'Selection sort',
    'Selection sort repeatedly finds the smallest unsorted value and moves it into the next open position in the sorted part of the list.',
    'Swap the suffix minimum into the next fixed position.',
    (a, k) => {
      const j = a.indexOf(Math.min(...a.slice(k)), k);
      [a[k], a[j]] = [a[j], a[k]];
    },
  ],
  [
    'Merge sort',
    'Merge sort splits a list into smaller lists, sorts them and merges the results by taking the smallest available value from either side.',
    'Merge adjacent runs and double run width after each pass.',
    (a, k) => {
      const w = 2 ** k;
      for (let i = 0; i < a.length; i += 2 * w) {
        let l = a.slice(i, i + w),
          r = a.slice(i + w, i + 2 * w);
        for (let j = i; l.length || r.length; j++) a[j] = !r.length || l[0] <= r[0] ? l.shift() : r.shift();
      }
    },
  ],
  [
    'Odd-even sort',
    'Odd-even sort alternates between pairs starting at odd and even positions. Independent pairs can swap at the same time until the list is sorted.',
    'Compare even pairs on one phase and odd pairs on the next.',
    (a, k) => {
      for (let i = k % 2; i < a.length - 1; i += 2) if (a[i] > a[i + 1]) [a[i], a[i + 1]] = [a[i + 1], a[i]];
    },
  ],
  [
    'Shellsort',
    'Gapped insertion passes move distant elements before final cleanup.',
    'Halve the gap from four to one, sorting each strided subsequence.',
    (a, k) => {
      const gap = 4 >> k;
      for (let i = gap; i < a.length; i++)
        for (let j = i; j >= gap && a[j - gap] > a[j]; j -= gap) [a[j - gap], a[j]] = [a[j], a[j - gap]];
    },
  ],
]) {
  const passes = ['Shellsort', 'Merge sort'].includes(title) ? 3 : title === 'Odd-even sort' ? 8 : 7;
  sort(
    title,
    def,
    action,
    [R('Completed passes', 0, passes, 1), choice('Input order', ['Mixed', 'Descending', 'Paired'])],
    (g, n, b) => {
      const a = [
          [7, 3, 8, 1, 5, 2, 6, 4],
          [8, 7, 6, 5, 4, 3, 2, 1],
          [2, 1, 4, 3, 6, 5, 8, 7],
        ][b].slice(),
        initial = a.slice();
      for (let j = 0; j < n; j++) pass(a, j);
      a.forEach((v, i) => {
        const x = 44 + i * 47,
          f = v === initial[i] ? blue : mint;
        g.r(x - 16, 154 - v * 15, 32, v * 15, g.grad(0, 42, 0, 154, f, f + '55'), 4);
        g.txt(v, x, 169, white);
        g.r(x - 16, 153 - initial[i] * 15, 32, 2, gold);
      });
      g.txt(title + ' · Pass ' + n, 210, 16, muted, 13);
      return (
        'Pass ' +
        n +
        ' of ' +
        passes +
        '. Gold ticks show the original heights. ' +
        a.filter((v, i) => v === i + 1).length +
        ' of eight values occupy their final slots.'
      );
    },
  );
}
