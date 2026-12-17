import {
  experiment as demo,
  cases,
  R,
  P,
  white,
  muted,
  mint,
  blue,
  lilac,
  gold,
  pink,
  ink,
  banner,
  footer,
  round,
  line,
} from './lesson.js';
import { fmt } from '../labs/core.js';
// Follow either trace at the same point in time, with direct access to every step.
export function trace(label, choice, pathA, pathB, check) {
  const [name, ...options] = choice.split('|');
  const paths = [pathA, pathB].map((s) => s.split('|'));
  const n = paths[0].length;
  if (n !== paths[1].length || n < 2) throw Error(label);
  const model = demo(
    [P(name, options.join('|')), R('Inspect step', 1, n, 2)],
    check,
    'Choose a step on the path. Change the scenario to compare what happens next.',
    (g, a, b) => {
      const steps = paths[a];
      const at = (i) => 210 + (i - (n - 1) / 2) * (336 / (n - 1));
      banner(g, label, options[a], lilac);
      g.p(
        [
          [at(0), 69],
          [at(n - 1), 69],
        ],
        '#374768',
        5,
      );
      g.p(
        [
          [at(0), 69],
          [at(b - 1), 69],
        ],
        mint,
        4,
      );
      steps.forEach((s, i) => {
        const on = i === b - 1;
        g.d(at(i), 69, on ? 20 : 14, on ? gold : i < b ? mint : '#334564');
        g.txt(i + 1, at(i), 69, i < b ? ink : white, 15);
      });
      g.box(210, 122, steps[b - 1], gold, 358, 39);
      footer(g, b === n ? 'End of example' : 'Next · ' + steps[b], muted);
      return options[a] + ' · ' + steps.slice(0, b).join(' → ') + '.';
    },
    (x) => [null, 1 + ((x - 42) / 336) * (n - 1)],
    [
      ['Back', (a, b) => [a, Math.max(1, b - 1)]],
      ['Next step', (a, b) => [a, (b % n) + 1]],
      ['Switch ' + name.toLowerCase(), (a) => [1 - a]],
    ],
  );
  model.outcome = (a, b) => paths[a].slice(0, b).join(' → ');
  return model;
}
export function compare(label, fields, calculate, check) {
  const f = fields[0];
  const model = demo(
    fields,
    check,
    'Drag across the chart to change ' + f.name.toLowerCase() + '. Compare the results below.',
    (g, ...args) => {
      const [rows, out, unit = ''] = calculate(...args);
      const max = Math.max(0.00001, ...rows.map((r) => Math.abs(r[1])));
      banner(g, label, fmt(f, args[0]), lilac);
      rows.forEach(([name, v], i) => {
        const y = 41 + (109 * (i + 0.5)) / rows.length;
        const col = [blue, mint, gold, pink][i];
        g.txt(name, 110, y, white, 13, 'right', 99);
        line(g, 121, y - 5, 194, Math.abs(v) / max, col);
        g.txt(round(v) + unit, 326, y, col, 14, 'left', 83);
      });
      footer(g, out);
      return rows.map(([s, v]) => s + ' ' + round(v) + unit).join(' · ') + '. ' + out + '.';
    },
    (x) => [f.min + ((x - 121) / 194) * (f.max - f.min)],
    [
      ['Minimum', [f.min]],
      ['Maximum', [f.max]],
    ],
  );
  model.outcome = (...args) => calculate(...args)[1];
  return model;
}
export function branch(add) {
  return (t, d, f, a, l, r, o, q, connections) => add(t, d, f, a, cases(t, l, r, o, q), connections);
}
export function journey(add) {
  return (t, d, f, a, l, r, o, q, connections) => add(t, d, f, a, trace(t, l, r, o, q), connections);
}
