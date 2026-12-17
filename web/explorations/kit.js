import { experiment, section, footer } from '../computer/lesson.js';
import { clamp, mix, seq, tau, white } from '../labs/core.js';
export * from '../field/lesson.js';

// One pair of controls drives the canvas, keyboard sliders, prompt and search preview.
// Use a scene-specific mapping when the picture contains a handle or selectable target.
export function collection(area, topic) {
  const add = section(area, topic);
  return (names, description, query, definition, brief, fields, draw, options = {}) => {
    const [title, ...aliases] = names.split('|');
    const [check, apply] = brief.split('? ');
    const [a, b] = fields;
    const tip =
      options.tip ||
      'Drag sideways to change ' +
        a.name.toLowerCase() +
        ' and vertically to change ' +
        b.name.toLowerCase() +
        '.';
    const point =
      options.point ||
      ((x, y) => [mix(a.min, a.max, clamp((x - 25) / 370)), mix(b.min, b.max, clamp((149 - y) / 136))]);
    const model = experiment(
      fields,
      check + '?',
      tip,
      (g, ...values) => {
        let text;
        clip(g, 0, 0, 420, 155, () => {
          text = draw(g, ...values);
        });
        if (!g.hideFooter) footer(g, text);
        return text;
      },
      point,
      options.actions,
      options.custom,
    );
    model.collection = true;
    model.dense = ['web', 'security', 'seo', 'growth', 'gamedev', 'aesthetics'].includes(area);
    model.compact = options.compact;
    model.prompt = options.prompt;
    const study = add(title, description, definition, apply, model, options.links);
    study.query = query;
    if (aliases.length) study.aliases = aliases;
  };
}
export function circle(x, y, r, n = 48, start = 0, span = tau) {
  return seq(n + 1, (i) => [
    x + r * Math.cos(start + (span * i) / n),
    y + r * Math.sin(start + (span * i) / n),
  ]);
}
export function handle(g, x, y, c = white) {
  g.d(x, y, 7, '#101628');
  g.d(x, y, 5, c);
  g.d(x, y, 2, '#101628');
}
export function clip(g, x, y, w, h, draw, r = 0) {
  const ctx = g.ctx;
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.clip();
  draw();
  ctx.restore();
}
export const percent = (name, v) => ({ name, min: 0, max: 100, start: v, step: 1, unit: '%' });
