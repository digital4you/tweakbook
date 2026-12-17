import { white, muted, mint, blue, lilac, pink, gold, ink, tau } from '../../labs/core.js';
import {
  palette,
  each,
  round,
  pane,
  tag,
  tiles,
  ring,
  hand,
  chip,
  photo,
  cloud,
  head,
  span,
  box,
  device,
} from './kit.js';

function dispatch(g, n, b, name) {
  const fast = n / 4 + b < n;
  chip(g, 67, 84, name, fast ? mint : gold, 65);
  tag(g, 247, 24, 'CPU ' + n + ' ms', blue, 221);
  span(g, 132, 46, n * 0.4, 'CPU', blue);
  span(g, 132, 91, b * 0.4, 'Setup', gold);
  span(g, 132 + b * 0.4, 91, n * 0.1, name, mint);
  tag(g, 253, 135, 'Setup + work · ' + (b + n / 4) + ' ms', white, 246);
}
function film(g, n, b, kind) {
  const rate = g.rows[1][1];
  head(g, 'Source ' + n + ' fps', round(rate) + ' fps delivered');
  const count = Math.min(n, 12);
  each(count, (i) => {
    const x = 23 + Math.floor(i % 6) * 63,
      y = 42 + Math.floor(i / 6) * 54;
    const on =
      kind === 2
        ? i % b === 0
        : kind === 1
          ? Math.floor(((i + 1) * rate) / n) > Math.floor((i * rate) / n)
          : i >= Math.round((b * count) / 100);
    g.r(x, y, 58, 46, on ? '#224660' : '#273349', 5);
    if (on) {
      g.d(x + 9 + i * 3.5, y + 23 + 11 * Math.sin(i * 0.64), 8, kind === 0 ? gold : mint);
      g.r(x + 3, y + 41, 51, 2, blue);
    } else tag(g, x + 29, y + 23, kind === 0 ? '×' : '·', pink, 25, 21);
  });
  tag(
    g,
    210,
    151,
    kind === 0
      ? 'Lost frames in pink'
      : kind === 1
        ? 'Frames within budget'
        : 'Every ' + b + ' frame' + (b === 1 ? '' : 's'),
    muted,
    295,
  );
}
export default {
  'p50-p95-p99-latency'(g, n, t) {
    head(g, '100 requests · sorted', n + ' slow');
    each(100, (i) => {
      const h = (i < 100 - n ? 100 : t) * 0.071;
      g.r(20 + i * 3.8, 126 - h, 3, h, i < 100 - n ? blue : pink);
    });
    g.rows.forEach(([name, v], i) => {
      const x = 66 + i * 144;
      tag(g, x, 144, name + ' ' + v + ' ms', v === 100 ? blue : pink, 121);
    });
  },
  'streaming-inference'(g, n, t) {
    head(g, 'First token ' + t + ' ms', 'Last ' + n * t + ' ms');
    tiles(g, 26, 42, 365, 62, 10, 4, (i) => (i < n ? (i ? blue : mint) : null), 3);
    g.r(26, 121, 365, 17, '#354562', 4);
    g.r(26, 121, 365 / n, 17, mint, 4);
  },
  'speculative-decoding'(g, n, b) {
    head(g, 'Draft ' + n, 'Verified ' + Math.min(n, b));
    each(n, (i) => {
      const x = 43 + (i % 8) * 47,
        y = i < 8 ? 63 : 115;
      g.box(x, y, String.fromCharCode(65 + i), i < b ? mint : pink, 39, 39);
      if (i >= b)
        g.p(
          [
            [x - 13, y + 13],
            [x + 13, y - 13],
          ],
          pink,
        );
    });
  },
  'speculative-prefetching'(g, a, b) {
    head(g, 'Load ' + g.b, 'Click at ' + g.a);
    span(g, 25, 55, b * 0.7, 'Prefetch', blue);
    g.r(25 + a * 0.7, 35, 2, 107, gold);
    if (a < b) span(g, 25 + a * 0.7, 99, (b - a) * 0.7, 'Wait', pink);
    hand(g, 25 + a * 0.7, 102);
  },
  'concurrent-screen-perception'(g, x, y) {
    pane(g, 16, 18, 146, 124, 'Input');
    tag(g, 89, 68, 'Travel log');
    photo(g, 36, 86, 109, 39);
    [x, y].forEach((t, i) => {
      const Y = 49 + i * 57;
      g.arrow(168, 79, 204, Y, blue);
      span(g, 211, Y - 14, (182 * t) / 500, '', palette[i]);
      tag(g, 283, Y + 24, (i ? 'Icons ' : 'OCR ') + t + ' ms');
    });
  },
  'model-prewarming'(g, a, b) {
    head(g, 'First request', g.a + ' warmup');
    chip(g, 92, 89, 'Cold', blue);
    chip(g, 326, 89, 'Warm', gold);
    g.glow(326, 89, 80, gold + '46');
    tag(g, 209, 74, a + b + ' ms', blue);
    tag(g, 209, 110, b + ' ms', gold);
  },
  'persistent-websocket-connections'(g, n, t) {
    head(g, 'Handshake ' + t + ' ms', n + ' messages');
    ['New', 'Reuse'].forEach((s, j) => {
      const y = 60 + 62 * j;
      tag(g, 51, y, s);
      g.p(
        [
          [93, y],
          [392, y],
        ],
        muted,
      );
      each(n, (i) => {
        const x = 94 + (i * 298) / n;
        if (!j || !i)
          g.p(
            [
              [x, y],
              [x + 4, y - 12 - t / 40],
              [x + 8, y],
            ],
            gold,
          );
        g.d(x + 11, y, 4, mint);
      });
    });
  },
  webrtc(g, b, n) {
    device(g, 23, 55, 102, 64);
    device(g, 292, 55, 102, 64);
    if (b) cloud(g, 209, 43, n >= 3 ? mint : muted);
    const points = b
      ? [
          [126, 84],
          [209, 49],
          [289, 84],
        ]
      : [
          [126, 84],
          [289, 84],
        ];
    g.p(points, n >= 3 ? mint : muted, 2, [5, 4]);
    tag(g, 210, 107, g.a);
    if (n === 4) {
      photo(g, 31, 63, 86, 48);
      photo(g, 300, 63, 86, 48);
    }
  },
  'bidirectional-streaming'(g, a, b) {
    span(g, 28, 35, 0.69 * a, 'Upload', blue, 31);
    span(g, 391 - 0.69 * b, 101, 0.69 * b, 'Download', mint, 31);
    g.arrow(25, 77, 393, 77, blue);
    g.arrow(393, 90, 25, 90, mint);
    tag(g, 89, 18, g.a, blue);
    tag(g, 336, 146, g.b, mint);
  },
  'continuous-video-streaming': (g, a, b) => film(g, a, b, 0),
  'adaptive-frame-rate': (g, a, b) => film(g, a, b, 1),
  'frame-skipping': (g, a, b) => film(g, a, b, 2),
  'zero-copy-buffers'(g, m, n) {
    head(g, m + ' MB payload', '0 MB copied');
    box(g, 210, 67, 215, 'Same backing buffer', blue);
    each(n, (i) => {
      const x = 210 + (i - (n - 1) / 2) * 43;
      g.arrow(x, 117, 210, 85, mint);
      tag(g, x, 135, '#' + (i + 1));
    });
  },
  'shared-memory'(g, m, n) {
    ring(g, 210, 82, 42, 1, lilac);
    tag(g, 210, 82, g.a, white, 72, 16);
    each(n, (i) => {
      const t = (i / n) * tau;
      g.d(210 + 149 * Math.cos(t), 82 + 63 * Math.sin(t), 10, mint);
      g.p(
        [
          [210 + 149 * Math.cos(t), 82 + 63 * Math.sin(t)],
          [210 + 47 * Math.cos(t), 82 + 47 * Math.sin(t)],
        ],
        mint,
      );
    });
  },
  'memory-mapped-model-weights'(g, m, p) {
    head(g, 'Mapped ' + m + ' MB', round((m * p) / 100) + ' MB touched');
    tiles(g, 30, 45, 360, 97, 20, 5, (i) => ((i * 17) % 100 < p ? mint : '#3b4762'), 3);
  },
  'kv-cache'(g, n, b) {
    head(g, n + ' tokens · ' + b + ' layers', round((n * b) / 2048) + ' MiB');
    ['Keys', 'Values'].forEach((s, j) => {
      tiles(
        g,
        22 + j * 193,
        44,
        181,
        80,
        32,
        24,
        (i, x, y) => (x < n / 128 && y < Math.ceil(b / 2) ? palette[j] : '#2b3950'),
        1,
      );
      tag(g, 111 + 193 * j, 141, s, palette[j]);
    });
  },
  'prefix-caching'(g, n, p) {
    head(g, n + ' tokens', p + '% identical');
    each(3, (j) => tiles(g, 23, 43 + j * 35, 376, 23, 20, 1, (i) => (i < p / 5 ? mint : palette[j + 2])));
  },
  'prompt-caching'(g, n, p) {
    head(g, n + ' tokens per call', p + '% cache hits');
    tiles(g, 27, 46, 366, 98, 10, 2, (i) => (i * 5 < p ? mint : gold), 5);
    each(20, (i) =>
      tag(g, 43 + (i % 10) * 36.6, 68 + 49 * Math.floor(i / 10), i * 5 < p ? '↺' : '+', ink, 20, 18),
    );
  },
  'dynamic-batching'(g, w, t) {
    const n = 1 + Math.floor(w / t);
    head(g, 'Arrivals every ' + t + ' ms', g.a + ' wait');
    g.r(27, 44, Math.min(354, (8 * 354) / n), 96, mint + '26', 5, mint);
    each(n, (i) => g.d(27 + ((i + 0.5) * 354) / n, 90, Math.min(12, 148 / n), i < 8 ? mint : gold));
    tag(g, 205, 126, Math.min(n, 8) + ' / 8 slots', white);
  },
  'request-coalescing'(g, n, k) {
    head(g, n + ' requests', Math.min(n, k) + ' unique');
    each(n, (i) => {
      const x = 24 + ((i + 0.5) * 370) / n,
        X = 24 + (((i % k) + 0.5) * 370) / Math.min(k, n);
      g.p(
        [
          [x, 53],
          [X, 117],
        ],
        palette[(i % k) % 5] + '88',
        1.4,
      );
      g.d(x, 53, 4, palette[(i % k) % 5]);
      g.d(X, 117, 9, palette[(i % k) % 5]);
    });
  },
  'gpu-acceleration': (g, n, b) => dispatch(g, n, b, 'GPU'),
  'neural-engine-acceleration': (g, n, b) => dispatch(g, n, b, 'ANE'),
  'model-quantization'(g, x, b) {
    head(g, 'Weight packing', g.a + ' baseline');
    [32, b].forEach((bits, i) => {
      const y = 45 + 56 * i;
      tag(g, 48, y + 15, bits + ' bit');
      tiles(g, 91, y, 304, 33, 32, 1, (k) => (k < bits ? palette[i] : '#253854'));
    });
  },
};
