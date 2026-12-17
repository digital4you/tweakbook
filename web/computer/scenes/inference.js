import { white, muted, mint, blue, lilac, pink, gold, ink } from '../../labs/core.js';
import {
  night,
  palette,
  each,
  round,
  pane,
  tag,
  doc,
  tiles,
  ring,
  chip,
  cloud,
  signal,
  head,
  lock,
  code,
  span,
  slots,
  box,
  device,
} from './kit.js';

function allocate(g, left, right, labels = ['CPU', 'GPU']) {
  const k = 352 / Math.max(1, left + right);
  span(g, 33, 55, k * left, '', blue, 54);
  span(g, 33 + k * left, 55, k * right, '', lilac, 54);
  labels.forEach((s, i) =>
    tag(g, 105 + i * 203, 134, s + ' ' + round(i ? right : left) + ' ' + g.unit, palette[i * 2], 180),
  );
}
function ops(g, device, start, count) {
  each(5, (i) => {
    const x = 43 + i * 82,
      on = i >= start && i < start + count;
    if (i) g.arrow(x - 55, 90, x - 32, 90, muted);
    chip(g, x, 90, on ? device : 'CPU', on ? mint : blue, 49);
  });
}
export default {
  'llama-cpp'(g, b, n) {
    head(g, 'Weights · GGUF', g.a);
    doc(g, 23, 44, 74, 95, 'Model');
    if (n >= 2) tiles(g, 123, 47, 114, 86, 5, 6, (i, x, y) => (b && y > 1 ? mint : blue));
    if (n >= 3) chip(g, 304, 88, b ? 'GPU' : 'CPU', b ? mint : blue);
    if (n >= 4) tag(g, 379, 86, 'Hi', white, 52, 18);
  },
  'whisper-cpp'(g, b, n) {
    signal(g, 24, 45, 365, 37, (t) => Math.sin(t * 13), blue);
    if (n >= 2) chip(g, 81, 119, b ? '?' : 'ASR', b ? pink : mint, 52);
    if (n > 2)
      code(
        g,
        151,
        114,
        b ? 'Missing weights' : n === 3 ? 'Turn…' : 'Turn on the lights',
        b ? pink : mint,
        233,
      );
  },
  'transcribe-cpp'(g, b, n) {
    head(g, 'song.wav', g.a);
    signal(g, 34, 86, 134, 52, (t) => Math.cos(t * 7), lilac);
    if (n >= 2) g.box(252, 81, g.a, blue, 117);
    if (n >= 3) code(g, 176, 134, n === 4 ? 'Hello world' : 'Hello…', mint);
  },
  ggml(g, a, b) {
    head(g, a + ' × ' + b + ' float32', 4 * a * b + ' B');
    tiles(g, 74, 41, b * 8.4, a * 3.45, b, a, (i, x, y) => (!y ? gold : blue), 1);
  },
  gguf(g, b, n) {
    pane(g, 30, 10, 360, 138, 'model.gguf');
    code(g, 51, 53, 'GGUF  ·  v3', white);
    if (n > 1) code(g, 51, 79, 'architecture = ' + (b ? '?' : 'llama'), b ? pink : mint, 270);
    if (n > 2 && !b) tiles(g, 52, 96, 316, 36, 25, 3, (i) => palette[i % 3]);
    if (n === 4 && b) tag(g, 211, 116, 'Unsupported', pink, 219);
  },
  mlx(g, b, n) {
    head(g, 'expression · x + y', g.a);
    [2, 3].forEach((v, i) => {
      box(g, 68, 59 + i * 61, 63, v, blue);
      if (n >= 2) g.arrow(105, 59 + i * 61, 189, 89, lilac);
    });
    if (n > 1) g.d(210, 89, 22, lilac);
    if (n > 1) tag(g, 210, 89, '+', night, 45, 22);
    if (n > 2) g.box(330, 89, b ? 'Lazy' : n === 3 ? 'Evaluate' : '5', b ? gold : mint);
  },
  'onnx-runtime'(g, a, b) {
    head(g, 'Provider · ' + g.a, g.b);
    ops(g, 'EP', 1, a ? 0 : b ? 1 : 4);
  },
  'core-ml-tools'(g, b, n) {
    doc(g, 39, 23, 105, 116, 'Source');
    g.arrow(164, 79, 254, 79, n > 1 && b ? pink : blue);
    if (n >= 2) doc(g, 267, 23, 113, 118, b ? 'Error' : '.mlmodel', b ? pink : mint);
    if (n >= 3) tag(g, 205, 124, b ? 'Fix op' : 'Check', gold, 87);
  },
  tensorrt(g, b, n) {
    head(g, 'Shape profile', g.a);
    each(5, (i) => {
      const x = 29 + 75 * i,
        h = 23 + 15 * i;
      g.r(x, 138 - h, 54, h, n > 1 && (b || i === 2) ? blue : '#384464', 4);
      if (n >= 3 && ((!b && i === 2) || b)) tag(g, x + 27, 125, '✓', ink);
    });
  },
  'hardware-aware-inference'(g, a, b) {
    chip(g, 96, 80, 'GPU', a ? muted : mint, 81);
    tag(g, 279, 32, 'Available memory', white, 186);
    tiles(g, 188, 53, 193, 72, 8, 4, (i) => (b && i >= 22 ? pink : blue), 4);
    tag(g, 276, 144, b ? 'Over capacity' : 'Fits', b ? pink : mint);
  },
  'mixed-precision-inference'(g, n, p) {
    head(g, n + ' M weights', g.b + ' FP32');
    tiles(g, 31, 43, 357, 89, 20, 5, (i) => (i < p ? blue : lilac), 3);
    tag(g, 108, 145, 'FP32', blue);
    tag(g, 311, 145, 'FP16', lilac);
  },
  'fp16-bf16-int8-int4'(g, a, b) {
    g.rows.forEach(([name, v], i) => {
      const y = 14 + i * 36;
      tag(g, 48, y + 12, name);
      tiles(g, 93, y, 221, 24, 16, 1, (k) =>
        k >= [16, 16, 8, 4][i] ? null : i > 1 ? mint : k === 0 ? pink : k <= (i ? 8 : 5) ? gold : blue,
      );
      tag(g, 360, y + 12, v + ' MB', white, 80);
    });
  },
  'knowledge-distillation'(g, a, b) {
    head(g, 'Teacher', 'Student');
    [a, b].forEach((v, i) => {
      ring(g, 88 + 240 * i, 92, 49, v / 100, palette[i], 14);
      tag(g, 88 + i * 240, 92, v + '%', white, 76, 20);
    });
    g.arrow(152, 92, 266, 92, gold);
    tag(g, 210, 70, 'Imitate', gold);
  },
  'lora-qlora'(g, r, b) {
    head(g, b ? '4-bit base' : '16-bit base', 'Rank ' + r);
    tiles(g, 36, 41, 108, 108, 12, 12, () => (b ? lilac : blue));
    tag(g, 177, 95, '+', white, 28, 25);
    const h = 5 + r * 0.75;
    g.r(211, 41, h, 108, mint, 3);
    tag(g, 277, 95, '×', white, 24, 23);
    g.r(294, 41, 107, h, mint, 3);
  },
  'cpu-offloading'(g, n, p) {
    head(g, 'Split weights', g.a);
    allocate(g, (n * p) / 100, n * (1 - p / 100));
  },
  'unified-memory'(g, a, b) {
    chip(g, 69, 82, 'CPU');
    chip(g, 349, 82, 'GPU', lilac);
    box(g, 210, 69, 129, a + ' GB shared', blue);
    g.arrow(102, 69, 143, 69, white);
    g.arrow(316, 69, 277, 69, white);
    box(g, 210, 117, 129, b + ' GB private', gold);
  },
  'lazy-model-loading'(g, b, n) {
    head(g, 'Resident models', g.a);
    g.r(42, 43, 334, 91, null, 6, muted);
    if (n >= 3 && !b) tiles(g, 50, 52, 320, 76, 15, 4, () => mint);
    else tag(g, 210, 85, 'Memory free', muted, 190);
  },
  'model-eviction'(g, a, b) {
    head(g, 'Memory pressure · ' + g.b, g.a);
    slots(g, 25, 65, 371, ['OS', 'Model', 'Cache'], 1);
    g.arrow(207, 83, 207, 107, gold);
    span(g, 25, 111, 116, 'OS', blue);
    span(g, 149, 111, 117, a || b ? 'Model' : 'Free', a || b ? mint : muted);
    span(g, 273, 111, 117, 'Cache', lilac);
  },
  'local-first-architecture'(g, a, b) {
    device(g, 34, 31, 152, 96);
    if (!a) chip(g, 110, 78, 'Local', mint, 50);
    else tag(g, 110, 76, 'Not installed', muted);
    cloud(g, 331, 83, b ? blue : muted);
    if (a && b) g.arrow(193, 80, 274, 80, gold);
    else lock(g, 240, 80);
  },
};
