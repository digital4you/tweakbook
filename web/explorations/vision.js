import {
  collection,
  R,
  P,
  seq,
  percent,
  grid,
  white,
  mint,
  ink,
  gold,
  muted,
  blue,
  pink,
  clamp,
  round,
  shade,
  mix,
  cos,
  sin,
  tau,
  abs,
} from './kit.js';
const add = collection('vision', 'Interpreting image models');
// A small, explicit filter bank with linear feature scores. Optimizing the input
// for one such score amounts to stepping along its pixel weights.
const bank = P('Detector', 'Edge|Bands|Corner|Ring', 2);
const weight = (k, x, y) =>
  [Math.tanh(x * 5), sin(3 * tau * x), Math.tanh(x * 7) * Math.tanh(y * 7), cos(Math.hypot(x, y) * 14)][k];
const noise = (x, y) => sin(sin(x * 57 + y * 17) * 389);
function patch(g, x, y, n, s, value, color = false) {
  grid(n, n, (i, j) => {
    const v = clamp(value(i, j), -1, 1);
    g.r(
      x + i * s,
      y + j * s,
      s + 0.12,
      s + 0.12,
      color
        ? shade(28 + Math.max(0, -v) * 211, 37 + Math.max(0, v) * 188, 66 + abs(v) * 71)
        : shade(128 + 127 * v),
    );
  });
}
const shape = (i, j) => (Math.hypot(i - 7, j - 8) < 5 || (i >= 12 && j > 3 && j < 14) ? 1 : -1);
const masks = [
  [-1, 0, 1, -2, 0, 2, -1, 0, 1],
  [-1, -2, -1, 0, 0, 0, 1, 2, 1],
  [0, 1, 0, 1, -4, 1, 0, 1, 0],
];
function conv(i, j, k) {
  return masks[k].reduce((s, w, l) => s + w * shape(i + (l % 3) - 1, j + Math.floor(l / 3) - 1), 0) / 8;
}
const kernel = P('Kernel', 'Vertical|Horizontal|Edges');
add(
  'Feature visualization|Activation maximization',
  'See what image pattern excites a detector in a neural network',
  'Show what features a model looks for in a picture',
  'Feature visualization changes input pixels to increase a chosen neuron’s response. Here a simple linear detector turns a noisy image into its preferred edge, texture or shape.',
  'Does the score rise when the pixels follow the selected detector? Begin with fixed noise and take clipped gradient steps toward a chosen feature. Compare the score and image at each step.',
  [bank, R('Optimization steps', 0, 36, 14)],
  (g, k, n) => {
    let score = 0;
    const result = (i, j) => {
      const w = weight(k, i / 23 - 0.5, j / 23 - 0.5),
        v = clamp(noise(i, j) + w * n * 0.09, -1, 1);
      score += (v * w) / 576;
      return v;
    };
    patch(g, 32, 10, 24, 5, noise);
    g.arrow(174, 70, 246, 70, gold);
    patch(g, 268, 10, 24, 5, result);
    g.txt('Seed noise', 92, 144, muted, 13);
    g.txt('Optimized input', 328, 144, mint, 13);
    return 'Step ' + n + ' · mean detector response ' + round(score);
  },
  {
    tip: 'Pick a detector, reset the noise and step toward its preferred input.',
    point: (x, y) => [null, (x - 28) / 10],
    actions: [
      ['Reset noise', [null, 0]],
      ['Take a step', (k, n) => [k, n + 1]],
      ['Optimize', [null, 36]],
    ],
  },
);
add(
  'Feature map|Activation map',
  'Highlight where an image detector finds an edge',
  'Show the parts of a picture that match a filter',
  'A feature map keeps the response of one detector at every image location. Bright areas show where a local patch matches the chosen filter strongly.',
  'Do different edges light up when the filter rotates? Slide a filter over the image and display response magnitude above the chosen threshold.',
  [kernel, percent('Threshold', 25)],
  (g, k, t) => {
    patch(g, 40, 11, 18, 7, shape);
    g.arrow(185, 74, 235, 74, mint);
    let n = 0;
    patch(
      g,
      256,
      11,
      18,
      7,
      (i, j) => {
        const v = abs(conv(i, j, k));
        if (v > t / 100) {
          n++;
          return v;
        }
        return 0;
      },
      true,
    );
    return n + ' locations exceed the response threshold';
  },
);
add(
  'Receptive field',
  'Find which input pixels one neuron can see',
  'Show how a deeper layer uses more of a photo',
  'A receptive field is the region of the input that can affect one output. Every stacked convolution adds neighboring pixels and enlarges that region.',
  'Does another stride-one layer enlarge the region by the kernel width minus one? Trace the center output back through odd square filters without pooling.',
  [R('Layers', 1, 5, 3), P('Kernel width', '3 px|5 px')],
  (g, n, k) => {
    const s = 1 + n * (2 + 2 * k);
    patch(g, 27, 6, 21, 7, shape);
    const box = (x, size, c) => {
      const r = size * 3.5;
      g.r(x - r, 79.5 - r, 2 * r, 2 * r, c + '44', 1, c, 2);
    };
    box(100.5, s, gold);
    g.p(
      [
        [100.5 + s * 3.5, 79.5 - s * 3.5],
        [373, 79.5],
        [100.5 + s * 3.5, 79.5 + s * 3.5],
      ],
      gold + '45',
      0,
    );
    for (let i = 1; i <= n; i++) {
      const x = 189 + (i * 184) / n;
      box(x, s - (2 + 2 * k) * i, blue);
      g.txt(i, x, 144, white, 12);
    }
    return s + ' × ' + s + ' input pixels can influence one output';
  },
);
add(
  'Convolution kernel|Sliding filter',
  'Slide a tiny matrix over an image to find outlines',
  'How do nine weights turn pixels into edges',
  'A convolution filter multiplies nearby pixels by a small grid of weights and adds the products. Opposite signs on either side respond to a brightness change.',
  'Does the score drop inside a uniform patch? Inspect one three-by-three neighborhood, multiply it by the selected edge filter and show the signed sum.',
  [R('Sample column', 1, 16, 12), kernel],
  (g, x, k) => {
    patch(g, 25, 14, 18, 7, shape);
    g.r(25 + 7 * (x - 1), 63, 21, 21, null, 1, pink, 2);
    grid(3, 3, (i, j) => {
      const a = 178 + i * 32,
        b = 32 + j * 32,
        w = masks[k][3 * j + i];
      g.r(a, b, 30, 30, shape(x + i - 1, 7 + j) > 0 ? white : '#26304a', 3);
      g.txt(w, a + 15, b + 15, shape(x + i - 1, 7 + j) > 0 ? ink : white, 15);
    });
    g.arrow(287, 79, 326, 79, gold);
    g.txt(round(8 * conv(x, 8, k)), 363, 79, gold, 25);
    return 'Signed sum at column ' + x + ' · white +1, dark −1';
  },
  { point: (x) => [(x - 28) / 7], tip: 'Drag across the source image to move the outlined window.' },
);
add(
  'Max pooling|Spatial pooling',
  'Shrink a feature map but keep strong signals',
  'Keep the brightest pixel from each little block',
  'Max pooling reduces resolution by keeping the strongest response in each region. Small bright features survive even when their exact position is lost.',
  'Does one bright pixel survive in max mode? Divide the map into nonoverlapping blocks and compare each maximum with its block average.',
  [P('Block width', '2 px|3 px|4 px'), P('Reduction', 'Maximum|Average')],
  (g, k, mean) => {
    const n = k + 2,
      source = (i, j) => cos(i * 0.7) * sin(j * 0.48) * 0.45 + (i === j ? 0.8 : 0);
    patch(g, 38, 8, 24, 6, source, true);
    grid(24 / n, 24 / n, (x, y) => g.r(38 + x * n * 6, 8 + y * n * 6, n * 6, n * 6, null, 0, white + '66'));
    g.arrow(196, 80, 238, 80, white);
    patch(
      g,
      250,
      8,
      24 / n,
      6 * n,
      (x, y) => {
        const values = seq(n * n, (i) => source(x * n + (i % n), y * n + Math.floor(i / n)));
        return mean ? values.reduce((a, b) => a + b) / n / n : Math.max(...values);
      },
      true,
    );
    return '24 × 24 → ' + 24 / n + ' × ' + 24 / n + ' activations';
  },
);
add(
  'Feature attribution|Saliency map',
  'See which pixels helped or hurt an image prediction',
  'Why did the classifier pick this picture',
  'Feature attribution estimates how each input affects a particular score. For this linear example each pixel contributes its intensity times its detector weight. Green raises the score and red lowers it.',
  'Do signed contributions add up to the detector score? Compare one image with a pixel-by-pixel map of supporting and opposing evidence.',
  [bank, R('Image shift', -6, 6, 1, 'px')],
  (g, k, s) => {
    const pixel = (i, j) => shape(i - s, j);
    patch(g, 33, 12, 18, 7, pixel);
    let sum = 0;
    patch(
      g,
      262,
      12,
      18,
      7,
      (i, j) => {
        const v = weight(k, i / 17 - 0.5, j / 17 - 0.5) * pixel(i, j);
        sum += v;
        return v;
      },
      true,
    );
    g.txt('× weights', 210, 72, white, 13);
    return 'Total signed evidence ' + round(sum) + ' · red opposes';
  },
  { links: 'feature-visualization' },
);
add(
  'Channel ablation|Feature ablation',
  'Turn off a detector and see what disappears',
  'Which visual feature matters to the prediction',
  'Channel ablation removes one feature response and measures the change in an output. It tests how strongly this particular result depends on that channel.',
  'Does removing a different channel alter a different part of the reconstruction? Combine a ring, stripes and a corner pattern. Turn one channel down while leaving the others fixed.',
  [P('Channel', 'Bands|Corner|Ring', 2), percent('Suppression', 100)],
  (g, k, p) => {
    [0, 1].forEach((side) =>
      patch(
        g,
        35 + side * 216,
        11,
        22,
        6,
        (i, j) =>
          [1, 2, 3].reduce(
            (s, c) => s + weight(c, i / 21 - 0.5, j / 21 - 0.5) * (side && k === c - 1 ? 1 - p / 100 : 1),
            0,
          ) / 2,
        true,
      ),
    );
    g.arrow(183, 77, 237, 77, white);
    return 'Original mixture → selected channel at ' + (100 - p) + '%';
  },
);
add(
  'Feature interpolation',
  'Blend what two image detectors prefer',
  'See the midway pattern between stripes and circles',
  'Feature interpolation varies the relative weight of two detector objectives. In this linear model the preferred pattern changes continuously as the balance shifts.',
  'Does either end isolate one detector? Combine the stripe and ring weights before optimizing the pixel intensities.',
  [percent('Ring weight', 54), R('Contrast', 1, 8, 3, '×')],
  (g, p, k) => {
    [0, p / 100, 1].forEach((a, i) => {
      const n = i === 1 ? 6 : 4;
      patch(g, [19, 144, 313][i], 78 - 11 * n, 22, n, (x, y) =>
        Math.tanh(k * mix(weight(1, x / 21 - 0.5, y / 21 - 0.5), weight(3, x / 21 - 0.5, y / 21 - 0.5), a)),
      );
    });
    return 100 - p + '% bands + ' + p + '% ring';
  },
);
add(
  'Total variation regularization|TV penalty',
  'Smooth out noisy pixels while keeping a recognizable pattern',
  'Stop the optimized image filling up with speckles',
  'A total variation penalty discourages large differences between neighboring pixels. Stronger smoothing can suppress speckles but also erase fine structure.',
  'How far can you reduce roughness before details disappear? Penalize neighboring intensity jumps with a smoothed absolute difference and compare variation before and after.',
  [R('Smoothing steps', 0, 28, 9), percent('Noise', 55)],
  (g, n, p) => {
    const input = seq(
      24 * 24,
      (i) =>
        0.54 * shape((i % 24) - 3, Math.floor(i / 24) - 3) + (noise(i % 24, Math.floor(i / 24)) * p) / 160,
    );
    const adj = (i) =>
      [i + 24, i - 24, i - 1, i + 1].filter((j) => j >= 0 && j < 576 && abs((j % 24) - (i % 24)) <= 1);
    let v = input;
    for (let k = 0; k < n; k++)
      v = v.map(
        (a, i) => a + 0.021 * adj(i).reduce((s, j) => s + (v[j] - a) / Math.hypot(0.09, v[j] - a), 0),
      );
    const variation = (a) =>
      Math.round(a.reduce((s, u, i) => s + adj(i).reduce((t, j) => t + abs(a[j] - u), 0), 0) / 2);
    patch(g, 30, 7, 24, 6, (x, y) => input[y * 24 + x]);
    patch(g, 246, 7, 24, 6, (x, y) => v[y * 24 + x]);
    return 'Total variation ' + variation(input) + ' → ' + variation(v);
  },
);
