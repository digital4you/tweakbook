import {
  section,
  experiment,
  footer,
  clamp,
  white,
  muted,
  mint,
  gold,
  blue,
  seq,
} from '../computer/lesson.js';
import { fmt, mix } from '../labs/core.js';
export {
  R,
  P,
  pct,
  seq,
  clamp,
  round,
  white,
  muted,
  mint,
  gold,
  blue,
  lilac,
  pink,
  ink,
} from '../computer/lesson.js';
export { mix, tau, palette } from '../labs/core.js';
export const { sin, cos, exp, floor, abs, sqrt, pow } = Math;
// Each preview is a small explanatory model. Keep its output separate from the
// brief so example measurements cannot become promises about a target engine.
export function subject(area, topic) {
  const add = section(area, topic);
  return (title, phrase, definition, x, y, brief, draw, options = {}) => {
    const [check, apply] = brief.split('? ');
    const tip =
      'Drag horizontally to change ' +
      x.name.toLowerCase() +
      ' and vertically to change ' +
      y.name.toLowerCase() +
      '.';
    const model = experiment(
      [x, y],
      check + '?',
      options.tip || tip,
      (g, a, b) => {
        // Keep light, reflections and geometry out of the caption strip.
        g.ctx.save();
        g.ctx.beginPath();
        g.ctx.rect(0, 0, 420, 155);
        g.ctx.clip();
        const readout = draw(g, a, b);
        g.ctx.restore();
        footer(g, readout);
        return x.name + ' · ' + fmt(x, a) + ' / ' + y.name + ' · ' + fmt(y, b) + ' / ' + readout;
      },
      options.point ||
        ((u, v) => [mix(x.min, x.max, clamp((u - 28) / 364)), mix(y.min, y.max, clamp((148 - v) / 124))]),
      options.actions,
    );
    add(title, phrase[0].toUpperCase() + phrase.slice(1), definition, apply, model);
  };
}
export function grid(nx, ny, draw) {
  for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++) draw(x, y);
}
export const fade = (hex, f) =>
  hex +
  Math.round(255 * clamp(f))
    .toString(16)
    .padStart(2, '0');
export const shade = (r, g = r, b = r) =>
  '#' +
  [r, g, b]
    .map((v) =>
      Math.round(clamp(v, 0, 255))
        .toString(16)
        .padStart(2, '0'),
    )
    .join('');
export function glow(g, x, y, r, c = gold) {
  g.glow(x, y, r, c + 'b0');
  g.d(x, y, Math.min(6, r * 0.2), white);
}
export function label(g, x, y, s, c = muted, w = 118) {
  g.txt(s, x, y, c, 13, 'center', w);
}
export function sphere(g, x, y, r, c = blue, shine = 0.3, dx = -0.36) {
  const v = g.ctx.createRadialGradient(x + r * dx, y - r * 0.45, 0, x, y, r);
  let top = white;
  if (typeof c === 'string' && /^#[0-9a-f]{6}$/i.test(c)) {
    const k = clamp((shine - 0.1) * 1.1);
    top = shade(
      mix(243, parseInt(c.slice(1, 3), 16), k),
      mix(245, parseInt(c.slice(3, 5), 16), k),
      mix(255, parseInt(c.slice(5, 7), 16), k),
    );
  }
  v.addColorStop(0, top);
  v.addColorStop(clamp(shine, 0.01, 1), c);
  v.addColorStop(1, '#171b30');
  g.d(x, y, r, v);
}
export function tree(g, x, y, h, col = mint) {
  g.r(x - h * 0.036, y - h * 0.65, h * 0.072, h * 0.65, col);
  for (let i = 0; i < 3; i++) {
    const w = h * (0.27 - i * 0.055),
      b = y - h * (0.17 + i * 0.21);
    g.p(
      [
        [x - w, b],
        [x, b - h * 0.41],
        [x + w, b],
      ],
      col,
      0,
    );
  }
}
export function sun(g, x, y, r = 16, c = gold) {
  g.glow(x, y, r * 3, c + '90');
  g.d(x, y, r, c);
}
export function hills(g, y = 120, c = '#344765', amp = 20, phase = 0) {
  g.p(
    [
      [0, 154],
      ...seq(85, (i) => [i * 5, y - amp * (sin(i * 0.11 + phase) + 0.36 * cos(i * 0.37 - phase))]),
      [420, 154],
    ],
    c,
    0,
  );
}
