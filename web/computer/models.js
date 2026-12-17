import { experiment, cases, R, P } from './lesson.js';
export function trace(label, choice, pathA, pathB, check) {
  const [name, ...options] = choice.split('|');
  const paths = [pathA, pathB].map((s) => s.split('|'));
  const n = paths[0].length;
  if (n !== paths[1].length || n < 2) throw Error(label);
  // Begin where the choice becomes observable. Back still exposes the shared setup.
  const divergence = paths[0].findIndex((step, i) => step !== paths[1][i]) + 1;
  const model = experiment(
    [P(name, options.join('|')), R('Inspect step', 1, n, Math.max(2, divergence))],
    check,
    'Act on the example to advance. Change ' + name.toLowerCase() + ' to try the other scenario.',
    null,
    (x, y, a, b) => [a, (b % n) + 1],
    [
      ['Back', (a, b) => [a, Math.max(1, b - 1)]],
      [(a, b) => (b === n ? 'Restart' : paths[a][b]), (a, b) => [a, (b % n) + 1]],
      [(a) => options[1 - a], (a) => [1 - a]],
    ],
  );
  model.paths = paths;
  model.outcome = (a, b) => paths[a].slice(0, b).join(' → ');
  return model;
}
export function compare(label, fields, calculate, check) {
  const f = fields[0];
  const model = experiment(
    fields,
    check,
    'Drag horizontally to change ' +
      f.name.toLowerCase() +
      '. Adjust ' +
      fields[1].name.toLowerCase() +
      ' below.',
    null,
    (x) => [f.min + ((x - 20) / 380) * (f.max - f.min)],
  );
  model.calculate = calculate;
  model.outcome = (...args) => calculate(...args)[1];
  return model;
}
export function branch(add) {
  return (t, d, f, a, l, r, o, q, connections) => add(t, d, f, a, cases(t, l, r, o, q), connections);
}
export function journey(add) {
  return (t, d, f, a, l, r, o, q, connections) => add(t, d, f, a, trace(t, l, r, o, q), connections);
}
