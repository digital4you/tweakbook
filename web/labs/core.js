export const labs = new Map();
export const slug = (text) =>
  text
    .toLowerCase()
    .replace(/['’]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/-$/, '');
export const range = (name, min, max, start, unit = '', step = 1) => ({ name, min, max, start, unit, step });
export function pick(name, choices, start = 0) {
  const options = choices.split('|');
  return { ...range(name, 0, options.length - 1, start), options };
}
export function fmt(f, v) {
  if (f.options) return f.options[v];
  if (f.unit === 'f/') return 'f/' + v;
  if (f.unit === '1/s') return '1/' + v + ' s';
  if (f.unit === 'powers of two') return 2 ** v + ' × ' + 2 ** v;
  return v + (f.unit && !['%', '°', '×'].includes(f.unit) ? ' ' : '') + f.unit;
}
export function lab(ids, fields, draw, duration = 0) {
  for (const id of ids.split(' ')) {
    if (labs.has(id)) throw Error('Duplicate interactive example for ' + id);
    labs.set(id, { fields, draw, duration });
  }
}
export const initial = (id) => labs.get(id).fields.map((f) => f.start);
export const clamp = (x, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, x));
export const seq = (n, fn) => Array.from({ length: n }, (_, i) => fn(i));
export const mix = (a, b, t) => a + (b - a) * t;
export const tau = Math.PI * 2;
export const white = '#f3f5ff',
  muted = '#a7b1cc',
  mint = '#64ecc7',
  gold = '#ffc273',
  blue = '#80caff',
  pink = '#ff879c',
  lilac = '#be9dff',
  ink = '#111725';
export const palette = [blue, lilac, mint, gold, pink];
export function stage(canvas, accent, seed = 127) {
  const ctx = canvas.getContext('2d'),
    scale = canvas.width / 420;
  ctx.setTransform(scale, 0, 0, scale, 0, 0);
  const rand = () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296;
  function r(x, y, w, h, f, round = 0, stroke = null, lw = 1) {
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, round);
    if (f) {
      ctx.fillStyle = f;
      ctx.fill();
    }
    if (stroke) {
      ctx.lineWidth = lw;
      ctx.strokeStyle = stroke;
      ctx.stroke();
    }
  }
  function d(x, y, radius, f, ry = radius) {
    ctx.beginPath();
    ctx.ellipse(x, y, Math.abs(radius), Math.abs(ry), 0, 0, tau);
    ctx.fillStyle = f;
    ctx.fill();
  }
  function p(points, f = accent, w = 2, dash = []) {
    ctx.beginPath();
    points.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
    if (!w) {
      ctx.fillStyle = f;
      ctx.fill();
      return;
    }
    ctx.setLineDash(dash);
    ctx.lineWidth = w;
    ctx.strokeStyle = f;
    ctx.stroke();
    ctx.setLineDash([]);
  }
  function txt(s, x, y, f = white, size = 14, align = 'center', width = 394, font = 'DM') {
    ctx.fillStyle = f;
    ctx.textAlign = align;
    ctx.textBaseline = 'middle';
    ctx.font = '600 ' + size + 'px ' + font;
    ctx.fillText(String(s), x, y, width);
  }
  function wrap(s, x, y, w, f = white, size = 15, leading = size * 1.34) {
    ctx.font = '600 ' + size + 'px DM';
    let line = '';
    for (const word of s.split(' ')) {
      if (line && ctx.measureText(line + ' ' + word).width > w) {
        txt(line, x, y, f, size, 'left', w);
        line = '';
        y += leading;
      }
      line += (line ? ' ' : '') + word;
    }
    txt(line, x, y, f, size, 'left', w);
    return y;
  }
  function grad(x, y, X, Y, ...cols) {
    const g = ctx.createLinearGradient(x, y, X, Y);
    cols.forEach((v, i) => g.addColorStop(i / (cols.length - 1), v));
    return g;
  }
  function glow(x, y, radius, f) {
    const g = ctx.createRadialGradient(x, y, 0, x, y, radius);
    g.addColorStop(0, f);
    g.addColorStop(1, f[0] === '#' && f.length >= 7 ? f.slice(0, 7) + '00' : 'transparent');
    d(x, y, radius, g);
  }
  function arrow(x, y, X, Y, f = accent) {
    const a = Math.atan2(Y - y, X - x);
    p(
      [
        [x, y],
        [X, Y],
      ],
      f,
      1.7,
    );
    p([[X, Y], ...[a + 0.5, a - 0.5].map((b) => [X - 8 * Math.cos(b), Y - 8 * Math.sin(b)])], f, 0);
  }
  function box(x, y, s, f = accent, w = 106, h = 34) {
    const panel = grad(x, y - h / 2, x, y + h / 2, f + '32', f + '0f');
    r(x - w / 2, y - h / 2, w, h, ink, 7);
    r(x - w / 2, y - h / 2, w, h, panel, 7, f + 'bb', 1.2);
    txt(s, x, y, f, w < 32 ? 12 : 14, 'center', Math.max(w - 11, w * 0.78));
  }
  function plot(fn, f = accent, w = 2, n = 120, dash = []) {
    p(
      seq(n + 1, (i) => fn(i / n)),
      f,
      w,
      dash,
    );
  }
  function flow(labels, active = -1, y = 92) {
    const step = 390 / labels.length;
    labels.forEach((s, i) => {
      const x = 15 + (i + 0.5) * step;
      if (i) arrow(x - step / 2 - 11, y, x - step / 2 + 10, y, muted);
      box(x, y, s, active < 0 ? palette[i % 5] : i === active ? gold : muted, step - 28, 42);
    });
  }
  function bars(labels, values, max = Math.max(...values, 1), unit = '') {
    const step = 154 / labels.length;
    values.forEach((v, i) => {
      const y = 18 + (i + 0.5) * step,
        f = palette[i % 5];
      txt(labels[i], 106, y, white, 13, 'right', 96);
      r(120, y - 7, 214, 14, '#273043', 4);
      r(120, y - 7, 214 * clamp(v / max), 14, grad(120, y, 334, y, f + 'a6', f), 4);
      txt(Math.round(v * 100) / 100 + unit, 345, y, f, 13, 'left', 67);
    });
  }
  r(0, 0, 420, 190, grad(0, 0, 420, 190, '#151b2d', '#0b1120'));
  glow(158, 32, 260, accent + '26');
  for (let x = 0; x <= 420; x += 24) r(x, 0, 0.6, 190, '#b8ceff0d');
  for (let y = 0; y <= 190; y += 24) r(0, y, 420, 0.6, '#b8ceff0d');
  ctx.lineJoin = 'round';
  return { canvas, ctx, accent, rand, r, d, p, txt, wrap, grad, glow, arrow, box, plot, flow, bars };
}
export function render(canvas, c, color, values, t = 0.6, layout) {
  const ctx = canvas.getContext('2d');
  ctx.save();
  try {
    const g = stage(canvas, color);
    if (layout) Object.assign(g, layout);
    return labs.get(c.id).draw(g, ...values, t, c.id);
  } finally {
    ctx.restore();
  }
}
