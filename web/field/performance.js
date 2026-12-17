import {
  subject,
  R,
  P,
  seq,
  round,
  white,
  muted,
  mint,
  gold,
  blue,
  pink,
  ink,
  palette,
  grid,
  sphere,
  label,
  floor,
  abs,
} from './lesson.js';

const add = subject('render', 'Frame performance');
add(
  'Frame Budget',
  'how many milliseconds do I get to draw each frame',
  'A frame budget is the time available to prepare one frame at a target refresh rate. Exceeding it risks missing the next display update.',
  P('Target', '30 fps|60 fps|120 fps', 1),
  R('Render time', 1, 35, 18, 'ms'),
  'Which frames miss their deadline? Keep total work inside the target frame interval.',
  (g, i, t) => {
    const b = 1000 / [30, 60, 120][i];
    g.r(34, 51, 10 * t, 62, t > b ? pink : mint, 6);
    g.r(34 + b * 10, 28, 3, 109, white);
    label(g, 210, 24, 'Budget ' + round(b) + ' ms', white, 210);
    return round(abs(b - t)) + ' ms ' + (t > b ? 'over budget' : 'remaining');
  },
);
add(
  'GPU Profiling',
  'find which render pass is slow',
  'GPU profiling measures time spent executing graphics work so expensive passes can be identified and optimized.',
  R('Shadows', 1, 12, 6, 'ms'),
  R('Lighting', 1, 12, 8, 'ms'),
  'Which pass takes the most time? Record GPU timings by render pass.',
  (g, s, l) => {
    let x = 30;
    const times = [3, s, l, 2],
      names = ['Depth', 'Shadows', 'Lighting', 'Post'];
    times.forEach((t, i) => {
      g.r(x, 34 + i * 22, t * 12, 19, palette[i], 3);
      label(g, x + t * 6, 44 + i * 22, names[i], ink, 12 * t - 3);
      x += 12 * t;
    });
    return names[times.indexOf(Math.max(...times))] + ' is longest · ' + (s + l + 5) + ' ms total';
  },
);
add(
  'Draw Call Batching',
  'send several objects to the GPU at once',
  'Draw call batching combines compatible objects into fewer rendering commands, reducing the overhead of submitting work.',
  R('Objects', 4, 36, 27),
  R('Batch size', 1, 12, 6),
  'How many commands remain? Batch objects sharing material and state.',
  (g, n, b) => {
    seq(n, (i) => {
      const x = 37 + (i % 12) * 31,
        y = 32 + floor(i / 12) * 38;
      g.r(x - 11, y, 23, 24, palette[floor(i / b) % 5], 5);
      if (i % b === 0) g.r(x - 14, y - 4, 2, 32, white);
    });
    return Math.ceil(n / b) + ' draw calls for ' + n + ' objects';
  },
);
add(
  'Async Compute',
  'overlap graphics and compute work',
  'Asynchronous compute schedules independent GPU work alongside rendering so unused execution capacity can shorten the frame.',
  R('Graphics', 3, 14, 11, 'ms'),
  R('Independent compute', 1, 10, 6, 'ms'),
  'Where can work overlap? Schedule independent compute in parallel with graphics.',
  (g, a, b) => {
    for (let i = 0; i < 2; i++) {
      g.r(31, 32 + i * 61, a * 14, 20, blue, 4);
      g.r(31 + (1 - i) * 14 * a, 32 + i * 83, b * 14, 20, gold, 4);
    }
    return a + b + ' ms serial · ' + Math.max(a, b) + ' ms with ideal overlap';
  },
);
add(
  'Shader Caching',
  'stop a material from compiling every time it appears',
  'Shader caching saves compiled GPU programs so drawing the same material again can skip compilation and avoid a hitch.',
  R('Materials', 1, 8, 4),
  R('Warm entries', 0, 8, 2),
  'Which frames pay the compile cost? Reuse compiled shader variants by key.',
  (g, n, b) => {
    const seen = new Set(seq(b, (i) => i));
    let misses = 0;
    seq(14, (i) => {
      let k = i % n,
        hit = seen.has(k);
      if (!hit) misses++;
      seen.add(k);
      g.r(30 + i * 26, hit ? 102 : 34, 21, hit ? 18 : 86, hit ? mint : pink, 3);
      label(g, 40 + i * 26, 137, k + 1);
    });
    return misses + ' compiles · ' + (14 - misses) + ' cache hits';
  },
);
add(
  'PSO Precaching',
  'avoid a stutter the first time a new effect appears',
  'Pipeline state object precaching creates shader and render-state combinations before they are drawn, shifting compilation out of gameplay.',
  R('Required pipelines', 2, 14, 10),
  R('Prebuilt', 0, 14, 7),
  'Which pipelines still compile during play? Prepare expected pipeline states while loading.',
  (g, n, b) => {
    seq(n, (i) => g.r(34 + i * 25, i < b ? 35 : 94, 20, 29, i < b ? blue : pink, 4));
    g.p(
      [
        [30, 79],
        [390, 79],
      ],
      muted,
      1,
      [6, 4],
    );
    return Math.min(b, n) + ' at load · ' + Math.max(n - b, 0) + ' during play';
  },
);
add(
  'Variable Rate Shading',
  'spend more shading work near the center',
  'Variable rate shading lets one shading result serve several pixels in low-detail areas while keeping full detail where attention is focused.',
  R('Focus', 50, 370, 212),
  R('Full rate radius', 10, 112, 57),
  'Which areas share shading work? Concentrate full shading rate around the focus.',
  (g, x, r) => {
    let k = 0;
    grid(24, 8, (i, j) => {
      let u = 18 + i * 16,
        v = 18 + j * 16,
        n = Math.hypot(u + 8 - x, v - 64) < r ? 4 : 1;
      k += n * n;
      grid(n, n, (a, b) =>
        g.r(u + (a * 16) / n, v + (b * 16) / n, 16 / n - 0.8, 16 / n - 0.8, n === 1 ? blue : mint),
      );
    });
    return k + ' shading samples for 3,072 pixels';
  },
);
add(
  'Overdraw Reduction',
  'avoid shading the same hidden pixels again and again',
  'Overdraw happens when several fragments shade the same pixel. Drawing opaque surfaces front to back lets the depth test skip hidden work.',
  R('Layers', 2, 10, 6),
  P('Order', 'Back first|Front first', 1),
  'How much opaque work can depth testing skip? Draw opaque occluders first.',
  (g, n, b) => {
    seq(n, (i) => g.r(33 + i * 21, 32 + i * 3, 153, 80, b ? palette[i % 5] : pink + '49', 6, white));
    return (
      'Ideal shading saved · ' +
      round(b * (1 - (153 * 80 + (n - 1) * (21 * 80 + 132 * 3)) / (153 * 80 * n)) * 100) +
      '%'
    );
  },
);
add(
  'Memory Streaming',
  'load assets into a limited memory pool',
  'Memory streaming brings assets into a fixed-size pool as needed and evicts old assets when space runs out.',
  R('Pool slots', 2, 10, 6),
  R('Asset requests', 1, 16, 9),
  'Which assets were evicted? Release old resources as new ones arrive.',
  (g, n, b) => {
    seq(n, (i) => {
      let id = b - ((b - i - 1 + n) % n);
      g.box(210 + 34 * (i - (n - 1) / 2), 80, id > 0 ? id : '', id > 0 ? mint : muted, 30, 64);
    });
    return Math.max(0, b - n) + ' evictions · ' + Math.min(n, b) + ' resident assets';
  },
);
add(
  'Bindless Rendering',
  'let each object pick a texture by number',
  'Bindless rendering exposes many resources through an indexed table so a shader can select a texture without rebinding one for each draw.',
  R('Object', 1, 6, 3),
  R('Texture index', 0, 4, 1),
  'Which table entry supplies the object? Reference textures by descriptor index.',
  (g, n, b) => {
    seq(5, (i) => g.box(74 + i * 68, 36, i, palette[i], 46, 34));
    seq(6, (i) => sphere(g, 60 + i * 60, 121, 22, palette[i === n - 1 ? b : i % 5]));
    g.arrow(74 + b * 68, 58, 60 + (n - 1) * 60, 98, white);
    return 'Object ' + n + ' reads descriptor ' + b;
  },
);
add(
  'Render Graph',
  'schedule render passes by their dependencies',
  'A render graph records which passes read and write each resource so the engine can order work and skip unused outputs.',
  P('Shadows', 'Off|On', 1),
  P('Bloom', 'Off|On', 1),
  'Which passes are reachable from the output? Track read dependencies and cull unused passes.',
  (g, s, b) => {
    for (const i of [0, 1]) {
      let y = 40 + i * 81,
        c = i && !s ? muted : blue;
      g.box(70, y, i ? 'Shadows' : 'Geometry', c);
      if (!i || s) g.arrow(126, y, 166, 80, c);
    }
    g.box(214, 80, 'Lighting', mint, 90);
    g.arrow(262, 80, 298, 80, gold);
    g.box(351, 80, b ? 'Bloom' : 'Display', gold, 98);
    return 2 + s + b + ' active passes before display';
  },
);
