import { fmt, white } from '../../labs/core.js';
import { round } from './kit.js';
import { direct } from './tasks.js';
import speech from './speech.js';
import native from './native.js';
import inference from './inference.js';
import performance from './performance.js';
import interaction from './interaction.js';
import context from './context.js';
import decisions from './decisions.js';
import safety from './safety.js';
import reliability from './reliability.js';
import desktop from './desktop.js';
import evaluation from './evaluation.js';
import planning from './planning.js';
const scenes = {
  ...speech,
  ...native,
  ...inference,
  ...performance,
  ...interaction,
  ...context,
  ...decisions,
  ...safety,
  ...reliability,
  ...desktop,
  ...evaluation,
  ...planning,
};
// Render the gallery and the open example from the same inputs and calculation.
// The textual readout stays available to assistive technology and to the prompt.
export function illustrate(id, model) {
  const scene = scenes[id];
  if (!scene) throw Error('Missing illustration for ' + id);
  direct(id, model);
  const { fields, paths, calculate, outcome } = model;
  model.paint = (g, ...values) => {
    const [i, j] = values;
    const [a, b] = fields.map((field, k) => fmt(field, values[k]));
    const [rows, result, unit = ''] = calculate ? calculate(...values) : [[], outcome(...values)];
    const step = paths?.[i][j - 1];
    Object.assign(g, { a, b, rows, unit, result, step });
    scene(g, ...values);
    const status = step || result;
    g.txt(status, 210, 171, white, 15, 'center', 390);
    if (paths) return a + ' · ' + result + '.';
    const details = rows.map(([name, v]) => name + ' ' + round(v) + unit);
    return [a, b, ...details, result].join(' · ') + '.';
  };
}
