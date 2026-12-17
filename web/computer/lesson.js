import {
  labs,
  slug,
  fmt,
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
import { diagram, diagramControls } from './diagram.js';
import { illustrate } from './scenes/index.js';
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
  const buttons = actions.map((_, i) => btn(i, '')).join('');
  view(
    model.tip,
    '<div class="diagram-window"><canvas width="1050" height="475" role="img" aria-label="' +
      esc(c.title) +
      '" aria-describedby="reading"></canvas></div>' +
      diagramControls +
      (buttons ? '<div class="row">' + buttons + '</div>' : '') +
      '<div class="practice-space"></div>',
  );
  const el = one('canvas');
  const scene = diagram(u, model, el);
  const controls = actions.map((_, i) => one('[data-act="' + i + '"]'));
  const draw = () => {
    say(scene.draw());
    controls.forEach((button, i) => {
      const label = actions[i][0];
      button.textContent = typeof label === 'function' ? label(...values) : label;
    });
  };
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
  const cleanup = custom?.({ ...u, space: one('.practice-space'), draw, change });
  return () => {
    scene.dispose();
    cleanup?.();
  };
}
export function section(area, topic) {
  return (title, description, definition, apply, model, connections = '') => {
    const base = title.replace(/ \(([^)]+)\)$/, '');
    const aliases = base === title ? [] : [base, title.slice(base.length + 2, -1)];
    const id = slug(base.normalize('NFD').replace(/\p{M}/gu, ''));
    if (!id || labs.has(id)) throw Error('Invalid computer lesson ' + id);
    if (!model.paint) illustrate(id, model);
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
        : model.prompt,
      interact: (u) => mount(u, model),
    });
    return labs.get(id).study;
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
// Discrete scenarios share a state table, while each lesson draws its own subject.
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
    'Change ' +
      fields[0].name.toLowerCase() +
      ' or ' +
      fields[1].name.toLowerCase() +
      ' to see what changes.',
    null,
    null,
    switchActions(fields),
  );
  model.outcome = (a, b) => labels[a * 2 + b];
  return model;
}
export function switchActions(fields) {
  return fields.map((field, i) => [
    (...values) => field.name + ' → ' + fmt(field, 1 - values[i]),
    (...values) => values.map((v, j) => (j === i ? 1 - v : v)),
  ]);
}
