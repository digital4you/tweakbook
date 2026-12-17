export * from '../explorations/kit.js';
import { fade, ink, muted, white } from '../explorations/kit.js';

export function card(g, x, y, w, h, stroke = '#364463', fill = '#131b2e', r = 8) {
  g.r(x, y, w, h, fill, r, stroke, 1.1);
}

export function pill(g, x, y, w, h, text, bg, fg = ink, size = 9, stroke = null) {
  g.r(x, y, w, h, bg, h / 2, stroke, stroke ? 1 : 0);
  g.txt(text, x + w / 2, y + h / 2 + 0.3, fg, size, 'center', Math.max(8, w - 8));
}

export function segToggle(g, x, y, w, h, labels, active, tone, size = 9) {
  g.r(x, y, w, h, '#101728', h / 2, '#344260', 1);
  const sw = (w - 4) / labels.length;
  labels.forEach((label, i) => {
    const sx = x + 2 + i * sw;
    const on = i === active;
    if (on) g.r(sx, y + 2, sw, h - 4, tone, (h - 4) / 2);
    g.txt(label, sx + sw / 2, y + h / 2 + 0.3, on ? ink : muted, size, 'center', Math.max(8, sw - 6));
  });
}

export function meter(g, x, y, w, h, frac, color, bg = '#222c44') {
  const f = Math.max(0, Math.min(1, frac));
  g.r(x, y, w, h, bg, h / 2);
  if (f > 0) g.r(x, y, Math.max(h * 0.5, w * f), h, color, h / 2);
}

export function tag(g, x, y, text, color, align = 'left', maxW = 120) {
  g.txt(text, x, y, color, 8.5, align, maxW, 'monospace');
}

export function dashLine(g, x1, y1, x2, y2, color = fade(white, 0.45), w = 1, dash = [3, 3]) {
  g.p(
    [
      [x1, y1],
      [x2, y2],
    ],
    color,
    w,
    dash,
  );
}
