import { white, muted, mint, blue, lilac, pink, gold, ink, clamp, tau } from '../../labs/core.js';
// Small canvas primitives. All positions are in gallery coordinates (420 × 190).
export const paper = '#e7ecff',
  night = '#10172a',
  palette = [blue, mint, lilac, gold, pink];
export const each = (n, fn) => {
  for (let i = 0; i < n; i++) fn(i);
};
export const round = (n) => Math.round(n * 100) / 100;
export function pane(g, x, y, w, h, title = '', color = blue) {
  g.r(x + 2, y + 4, w, h, '#070e2077', 8);
  g.r(x, y, w, h, '#17223b', 8, color + '66');
  if (title) {
    g.r(x + 1, y + 1, w - 2, 22, '#303d59', 7);
    [pink, gold, mint].forEach((c, i) => g.d(x + 10 + i * 9, y + 12, 2.5, c));
    g.txt(title, x + w - 9, y + 12, white, 12, 'right', w - 50);
  }
}
export function tag(g, x, y, s, c = white, w = 116, size = 13) {
  g.txt(s, x, y, c, size, 'center', w);
}
export function code(g, x, y, s, c = mint, w = 185, size = 14) {
  g.txt(s, x, y, c, size, 'left', w, 'monospace');
}
export function head(g, s, t, col = mint) {
  g.txt(s, 18, 19, white, 14, 'left', 210);
  g.txt(t, 402, 19, col, 14, 'right', 170);
}
export function box(g, x, y, w, text, c = mint, h = 29) {
  g.r(x - w / 2, y - h / 2, w, h, c, 6);
  tag(g, x, y, text, night, w - 10, 14);
}
export function slots(g, x, y, w, labels, active, col = mint) {
  const step = w / labels.length;
  labels.forEach((s, i) => {
    const X = x + (i + 0.5) * step;
    if (i === active) box(g, X, y, step - 5, s, col);
    else g.box(X, y, s, muted, step - 5, 29);
  });
}
export function rail(g, x, y, w, p, c = mint) {
  g.r(x, y, w, 7, '#394965', 4);
  if (p > 0) g.r(x, y, w * clamp(p), 7, c, 4);
  g.d(x + clamp(p) * w, y + 3, 5, white);
}
export function lines(g, x, y, w, n = 4, c = muted, step = 10) {
  each(n, (i) => g.r(x, y + i * step, w * [1, 0.72, 0.86, 0.53, 0.95][i % 5], 3, c + '99', 2));
}
export function doc(g, x, y, w, h, name, c = paper) {
  const d = Math.min(13, w * 0.22);
  g.p(
    [
      [x, y],
      [x + w - d, y],
      [x + w, y + d],
      [x + w, y + h],
      [x, y + h],
    ],
    c,
    0,
  );
  g.p(
    [
      [x + w - d, y],
      [x + w - d, y + d],
      [x + w, y + d],
    ],
    '#27385e66',
    0,
  );
  if (name) g.txt(name, x + w / 2, y + h * 0.33, night, 14, 'center', w - 10);
  lines(g, x + 7, y + h * 0.57, w - 14, Math.max(1, Math.floor((h * 0.37) / 9)), night, 8);
}
export function folder(g, x, y, w, name, c = gold) {
  g.r(x, y, w * 0.48, 18, c, 4);
  g.r(x, y + 8, w, w * 0.5, c, 6);
  g.r(x, y + 14, w, w * 0.5, g.grad(x, y, x, y + w * 0.7, white, c), 5);
  tag(g, x + w / 2, y + 14 + w * 0.25, name, night, w - 6, 14);
}
export function hand(g, x, y, c = white, k = 1) {
  const points = [
    [0, 0],
    [1, 25],
    [8, 19],
    [14, 30],
    [19, 27],
    [13, 17],
    [23, 16],
    [0, 0],
  ].map(([a, b]) => [x + a * k, y + b * k]);
  g.p(points, night, 3);
  g.p(points, c, 0);
}
export function tiles(g, x, y, w, h, n, m, color, gap = 2) {
  const dx = w / n,
    dy = h / m;
  each(n * m, (i) => {
    const c = color(i, i % n, Math.floor(i / n));
    if (c)
      g.r(
        x + (i % n) * dx,
        y + Math.floor(i / n) * dy,
        Math.max(0.5, dx - gap),
        Math.max(0.5, dy - gap),
        c,
        Math.min(2, dx * 0.2),
      );
  });
}
export function ring(g, x, y, r, f, c = mint, w = 8, base = '#334464') {
  const arc = (p, t) =>
    g.plot((s) => [x + r * Math.sin(s * p * tau), y - r * Math.cos(s * p * tau)], t, w, 72);
  if (base) arc(1, base);
  if (f > 0) arc(clamp(f), c);
}
export function chip(g, x, y, s, c = mint, size = 62) {
  each(6, (i) => {
    const at = ((i - 2.5) * size) / 7;
    g.r(x + at - 1, y - size * 0.6, 3, size * 1.2, c + '99', 1);
    g.r(x - size * 0.6, y + at - 1, size * 1.2, 3, c + '99', 1);
  });
  g.r(x - size / 2, y - size / 2, size, size, night, 6, c);
  g.r(
    x - size * 0.39,
    y - size * 0.39,
    size * 0.78,
    size * 0.78,
    g.grad(x, y - size / 2, x, y + size / 2, c + '66', c + '11'),
    5,
  );
  tag(g, x, y, s, c, size * 0.78, 15);
}
export function photo(g, x, y, w, h, invert = false) {
  const cols = invert
    ? ['#f9ad6f', '#7a3a4a', '#236dae', '#eab28c', '#fbefcd']
    : ['#394a9c', '#fcaa95', '#fff4ae', '#644c88', '#213350'];
  g.r(x, y, w, h, g.grad(x, y, x, y + h, cols[0], cols[1]), 4);
  g.d(x + w * 0.71, y + h * 0.36, Math.min(w, h) * 0.15, cols[2]);
  for (const i of [0, 1]) {
    g.p(
      [
        [x, y + h],
        [x, y + h * (0.6 + i * 0.18)],
        [x + w * 0.32, y + h * (0.3 + i * 0.4)],
        [x + w * 0.58, y + h * (0.75 + i * 0.13)],
        [x + w * 0.83, y + h * (0.53 + i * 0.02)],
        [x + w, y + h * 0.7],
        [x + w, y + h],
      ],
      cols[i + 3],
      0,
    );
  }
}
export function cloud(g, x, y, c = blue) {
  g.d(x - 18, y, 16, c);
  g.d(x + 3, y - 11, 21, c);
  g.d(x + 25, y, 16, c);
  g.r(x - 18, y, 43, 16, c);
}
export function signal(g, x, y, w, h, amp, c = mint, n = 50) {
  each(n, (i) => {
    const t = (i + 0.5) / n;
    const k = Math.max(1, h * Math.abs(amp(t, i)) * Math.abs(0.6 + 0.4 * Math.sin(128 * t)));
    g.r(x + t * w, y - k, (w / n) * 0.64, 2 * k, typeof c === 'function' ? c(t) : c, 2);
  });
}
export function lock(g, x, y, open = false) {
  const c = open ? mint : gold;
  g.plot((t) => [x + (open ? 23 : 0) + 12 * Math.cos(t * Math.PI), y - 4 - 17 * Math.sin(t * Math.PI)], c, 4);
  g.r(x - 18, y - 5, 36, 28, c, 5);
  g.d(x, y + 6, 4, ink);
  g.r(x - 1, y + 6, 2, 9, ink);
}
export function span(g, x, y, w, name, c, h = 26) {
  if (w > 0) g.r(x, y, w, h, c, 4);
  if (w > 28) tag(g, x + w / 2, y + h / 2, name, night, w - 6);
}
export function key(g, x, y, s, on, w = 48, c = mint) {
  g.r(x - w / 2, y - 16, w, 37, '#101626', 5);
  g.r(x - w / 2, y - 16 + (on ? 4 : 0), w, 31, on ? c : '#394967', 5, on ? white : '#58658a');
  tag(g, x, y + (on ? 4 : 0), s, on ? night : white, w - 6);
}
export function device(g, x, y, w, h, c = blue) {
  g.r(x, y, w, h, night, 7, c, 2);
  g.r(x + 5, y + 5, w - 10, h - 10, '#243555', 4);
  g.r(x + w * 0.45, y + h, w * 0.1, 8, c);
  g.r(x + w * 0.26, y + h + 7, w * 0.48, 4, c, 2);
}
