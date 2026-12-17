import { white, muted, mint, blue, lilac, pink, gold } from '../../labs/core.js';
import {
  palette,
  each,
  pane,
  tag,
  lines,
  tiles,
  ring,
  hand,
  chip,
  photo,
  signal,
  head,
  lock,
  code,
  span,
  key,
  box,
  device,
} from './kit.js';

export default {
  'rust-ffi'(g, a, n) {
    head(g, 'Caller', 'Rust');
    g.r(209, 36, 2, 112, muted);
    const x = a ? (n === 1 || n === 4 ? 304 : 108) : n === 2 ? 304 : 108;
    if (n < 4) g.box(x, 88, a ? 'Handle' : 'Buffer', a ? mint : blue, 142);
    if (n === 4) tag(g, x, 91, a ? 'Rust freed' : 'Caller freed', muted);
    if (n === 2) g.arrow(a ? 285 : 133, 47, a ? 133 : 285, 47, gold);
    if (n === 4 && a) g.arrow(133, 47, 285, 47, gold);
  },
  scstream(g, n, f) {
    head(g, f + ' fps', n * 4 + ' MB in queue');
    each(n, (i) => photo(g, 34 + i * 35, 44 + i * 3, 113, 82));
  },
  scscreenshotmanager(g, a, b) {
    device(g, 24, 23, 185, 108);
    photo(g, 39, 36, 117, 81);
    g.r(a ? 21 : 36, a ? 20 : 33, a ? 191 : 123, a ? 114 : 87, null, a ? 8 : 5, a ? mint : gold, 2);
    g.ctx.globalAlpha = b ? 0.25 : 1;
    if (a) {
      device(g, 257, 44, 135, 77);
      photo(g, 268, 52, 82, 59);
    } else photo(g, 261, 31, 134, 98);
    g.ctx.globalAlpha = 1;
    if (b) lock(g, 325, 78);
    tag(g, 325, 143, g.a, b ? muted : white);
  },
  'core-ml'(g, a, b) {
    head(g, g.a, g.b);
    ['CPU', 'GPU', 'ANE'].forEach((s, i) => chip(g, 78 + i * 132, 94, s, !i || (a && !b) ? mint : muted, 66));
  },
  metal(g, n, k) {
    head(g, n + ' elements', k + ' per group');
    const count = Math.ceil(n / k);
    tiles(
      g,
      27,
      45,
      369,
      97,
      Math.min(count, 8),
      Math.ceil(count / 8),
      (i) => (i >= count ? null : i === count - 1 && n % k ? gold : blue),
      4,
    );
  },
  'metal-performance-shaders'(g, a, b) {
    if (a) tiles(g, 33, 26, 108, 108, 5, 5, (i) => palette[i % 4]);
    else photo(g, 23, 22, 132, 117);
    g.arrow(168, 84, 237, 84, white);
    if (b) {
      ring(g, 315, 82, 42, 0.75, gold);
      tag(g, 315, 82, a ? 'Sum' : 'Mean');
    } else if (a) tiles(g, 265, 26, 108, 108, 5, 5, (i) => palette[(i * 7) % 5]);
    else {
      g.ctx.filter = 'blur(6px)';
      photo(g, 256, 25, 131, 111);
      g.ctx.filter = 'none';
    }
  },
  'apple-neural-engine'(g, a, b) {
    chip(g, 111, 81, 'ANE', a ? muted : mint, 102);
    each(4, (i) => {
      g.d(310, 32 + i * 34, 11, b && i === 2 ? pink : blue);
      if (!a && !b)
        g.p(
          [
            [175, 81],
            [299, 32 + i * 34],
          ],
          blue,
        );
    });
  },
  avaudioengine(g, a, n) {
    head(g, 'Audio engine', g.a);
    signal(g, 30, 87, 102, 36, (t) => Math.exp(-3 * t), blue);
    if (n > 1 && a) signal(g, 141, 87, 112, 40, (t) => 0.8 * Math.exp(-3 * t) * Math.cos(9 * t), gold);
    if (n > 2) g.r(270, 39, 6, 93, lilac);
    if (n > 3) signal(g, 284, 87, 110, 40, (t) => Math.exp(-3 * t) * (a ? Math.cos(7 * t) : 1));
  },
  audiotoolbox(g, a, b) {
    head(g, a + ' frames', 2 * a * b + ' B');
    each(b, (i) =>
      signal(
        g,
        27,
        39 + (110 * (i + 0.5)) / b,
        363,
        49 / b,
        (t) => Math.sin((i + 1) * t * 10),
        palette[i],
        a / 16,
      ),
    );
  },
  'accelerate-framework'(g, n, x) {
    head(g, 'Vector of ' + n + ' entries', 'Sum of squares ' + n * x * x);
    each(n, (i) => {
      const k = x * 6;
      g.r(26 + (i % 8) * 47, 49 + Math.floor(i / 8) * 53, k, k, palette[i % 5], 3);
    });
  },
  iosurface(g, a, n) {
    head(g, 'Producer', 'Reader');
    photo(g, 21, 47, 119, 87);
    tiles(g, 166, 44, 89, 89, 6, 6, (i, x, y) => (n === 1 || (a && y > 2) ? muted : palette[x % 3]));
    if (a || n < 4) lock(g, 336, 84);
    else photo(g, 283, 47, 119, 87);
  },
  cvpixelbuffer(g, w, k) {
    head(g, w + ' BGRA pixels', g.rows[1][1] + ' B row stride');
    const a = (352 * w * 4) / g.rows[1][1];
    each(4, (i) => {
      span(g, 32, 44 + i * 27, a, '', blue, 23);
      span(g, 32 + a, 44 + i * 27, 352 - a, '', gold, 23);
    });
  },
  'global-event-monitors'(g, a, b) {
    ['Other app', 'Own app'].forEach((s, i) => {
      pane(g, 20 + 201 * i, 17, 179, 94, s);
      if (i === a) {
        if (b) key(g, 108 + i * 201, 72, 'K', true);
        else hand(g, 109 + i * 201, 56);
      }
    });
    g.box(a ? 309 : 108, 137, a ? 'Local monitor' : 'Global monitor', mint, 148, 27);
  },
  'event-taps'(g, a, b) {
    head(g, 'Pointer filter · ' + g.a, g.b);
    each(6, (i) => {
      if (i % 2) key(g, 46 + i * 65, 74, 'Key', Boolean(a), 48, b ? muted : gold);
      else hand(g, 36 + i * 65, 60, a ? muted : b ? gold : mint);
    });
    if (!b && !a) each(3, (i) => g.arrow(48 + i * 130, 91, 48 + i * 130, 132, mint));
    if (b) lock(g, 209, 124);
  },
  nsworkspace(g, a, n) {
    ['Editor', 'Mail', 'Notes'].forEach((s, i) => {
      const on = n === 1 ? !i : i === a + 1;
      pane(g, 19 + 131 * i, on ? 16 : 43, 119, 89, s, on ? mint : muted);
      lines(g, 32 + i * 131, on ? 54 : 80, 85, 3);
      if (on) g.d(79 + i * 131, 143, 6, mint);
    });
  },
  'xpc-services'(g, b, n) {
    pane(g, 19, 27, 135, 104, 'App');
    pane(g, 268, 27, 135, 104, 'Service');
    if (n >= 2) g.arrow(122, 69, 283, 69, blue);
    if (n >= 3) g.arrow(283, 107, b ? 211 : 122, 107, b ? pink : mint);
    if (n >= 3 && b) tag(g, 207, 106, '×', pink, 43, 24);
    if (n >= 4) tag(g, 72, 91, b ? 'Error' : 'Reply', b ? pink : mint);
  },
  'keychain-services'(g, a, b) {
    head(g, 'Protected storage', g.b);
    ring(g, 105, 92, 42, 1, b ? pink : gold, 5);
    if (b || !a) lock(g, 105, 91);
    code(g, 211, 72, b ? 'Withheld' : a ? 'No item' : '••••••••', b ? muted : white);
    code(g, 211, 111, b ? 'Access denied' : a ? 'No match' : 'Authorized', b ? pink : mint);
  },
  'accessibility-permissions'(g, a, b) {
    pane(g, 39, 17, 163, 122, 'Own UI', a ? mint : muted);
    pane(g, 225, 17, 163, 122, 'Other app', !a ? (b ? pink : mint) : muted);
    if (b) lock(g, 306, 89);
    if (a || !b) box(g, a ? 120 : 306, 91, 104, 'Inspect');
  },
  'tcc-permissions'(g, a, b) {
    pane(g, 36, 11, 349, 138, 'System permissions');
    ['Screen capture', 'Microphone'].forEach((s, i) => {
      const y = 69 + i * 50,
        on = i === a && !b;
      g.txt(s, 55, y, i === a ? white : muted, 16, 'left');
      g.r(303, y - 13, 52, 26, on ? mint : muted, 14);
      g.d(on ? 342 : 316, y, 10, white);
    });
  },
};
