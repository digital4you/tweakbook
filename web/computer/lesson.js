import {
  labs,
  slug,
  fmt,
  render,
  range,
  pick,
  seq,
  clamp,
  white,
  muted,
  mint,
  gold,
  pink,
  blue,
  lilac,
  ink,
} from '../labs/core.js';
import { btn, drag } from '../live/kit.js';
export { range as R, pick as P, seq, clamp, white, muted, mint, gold, pink, blue, lilac, ink };
export const pct = (name, start = 60) => range(name, 0, 100, start, '%', 5);
export const ms = (name, start = 100, max = 500, step = 10) => range(name, 0, max, start, 'ms', step);
export const round = (n) => Math.round(n * 100) / 100;

// The same scene and numeric state drive the gallery, direct manipulation,
// keyboard controls and copyable prompt. No native services are called.
export function experiment(fields, check, tip, paint, point, actions = [], custom) {
  return { fields, check, tip, paint, point, actions, custom };
}
function mount(u, model) {
  const { one, values, set, view, act, say, c, esc } = u;
  const { point, actions, custom } = model;
  const buttons = actions.map(([label], i) => btn(i, esc(label))).join('');
  view(
    model.tip,
    '<canvas width="1050" height="475" role="img" aria-label="' +
      esc(c.title) +
      '" aria-describedby="reading"></canvas>' +
      (buttons ? '<div class="row">' + buttons + '</div>' : '') +
      '<div class="practice-space"></div>',
  );
  const el = one('canvas');
  const draw = () => say(render(el, c, window.tweakbook.disciplines[c.area][2], values));
  function change(next) {
    next?.forEach((v, i) => {
      if (v != null) set(i, v);
    });
    draw();
  }
  if (point) {
    el.className = 'moveable';
    const move = (e) => {
      const b = el.getBoundingClientRect();
      change(
        point(
          clamp((e.clientX - b.left) / b.width) * 420,
          clamp((e.clientY - b.top) / b.height) * 190,
          ...origin,
        ),
      );
    };
    let origin;
    drag(
      el,
      (e) => {
        origin = [...values];
        move(e);
      },
      move,
    );
  }
  if (actions.length)
    act((key) => {
      const next = actions[key][1];
      change(typeof next === 'function' ? next(...values) : next);
    });
  draw();
  return custom?.({ ...u, space: one('.practice-space'), draw, change });
}
export function section(area, topic) {
  return (title, description, definition, apply, model, connections = '') => {
    const base = title.replace(/ \(([^)]+)\)$/, '');
    const aliases = base === title ? [] : [base, title.slice(base.length + 2, -1)];
    const id = slug(base.normalize('NFD').replace(/\p{M}/gu, ''));
    if (!id || labs.has(id)) throw Error('Invalid computer lesson ' + id);
    const { fields, check, paint } = model;
    labs.set(id, {
      fields,
      study: {
        title,
        area,
        topic,
        definition,
        apply,
        check,
        description,
        simulation: true,
        ...(connections ? { connections: connections.split(' ') } : {}),
        ...(aliases.length ? { shortNames: aliases } : {}),
      },
      draw: (g, ...args) => paint(g, ...args.slice(0, fields.length)),
      prompt: model.outcome
        ? (...values) => apply + '\nSample result · ' + model.outcome(...values)
        : undefined,
      interact: (u) => mount(u, model),
    });
  };
}
export function banner(g, label, value, tone = mint) {
  g.txt(label, 20, 21, muted, 14, 'left', 188);
  g.txt(value, 400, 21, tone, 16, 'right', 182);
}
export function footer(g, label, tone = white) {
  g.txt(label, 210, 170, tone, 15, 'center', 385);
}
export function line(g, x, y, w, frac, color) {
  g.r(x, y, w, 11, '#293552', 6);
  if (frac > 0) g.r(x, y, Math.max(1, w * clamp(frac)), 11, g.grad(x, y, x + w, y, color + '99', color), 6);
}
// Four explicit outcomes for independent switches. A learner can try either
// change directly on the diagram or via the named settings below it.
export function cases(name, left, right, outcomes, check) {
  const fields = [left, right].map((s) => {
    const [label, a, b] = s.split('|');
    return pick(label, a + '|' + b);
  });
  const labels = outcomes.split('|');
  if (labels.length !== 4) throw Error(name + ' needs four outcomes');
  const model = experiment(
    fields,
    check,
    'Select either input in the diagram to try its other value.',
    (g, a, b) => {
      const label = labels[a * 2 + b];
      banner(g, name, 'Local example', lilac);
      const cols = [blue, lilac];
      fields.forEach((f, i) => {
        const x = 109 + 202 * i;
        g.txt(f.name, x, 52, muted, 13);
        g.box(x, 83, fmt(f, i ? b : a), cols[i], 174, 36);
        g.p(
          [
            [x, 102],
            [x, 116],
            [210, 116],
            [210, 128],
          ],
          cols[i],
          1.6,
        );
        g.d(x, 116, 3.5, cols[i]);
      });
      g.box(210, 147, label, mint, 356, 38);
      return name + ' · ' + fmt(fields[0], a) + ' + ' + fmt(fields[1], b) + ' → ' + label + '.';
    },
    (x, y, a, b) => (x < 210 ? [1 - a, b] : [a, 1 - b]),
    [['Try opposite settings', (a, b) => [1 - a, 1 - b]]],
  );
  model.outcome = (a, b) => labels[a * 2 + b];
  return model;
}
