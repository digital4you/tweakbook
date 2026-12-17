import {
  collection,
  R,
  P,
  seq,
  grid,
  shade,
  white,
  mint,
  ink,
  gold,
  muted,
  blue,
  pink,
  round,
  cos,
  sin,
  tau,
  abs,
  exp,
} from './kit.js';
const add = collection('render', 'Sampling and reconstruction');
const count = R('Samples', 4, 256, 64);
function plane(g, points, pattern) {
  g.r(22, 8, 142, 142, ink, 5, muted);
  g.r(33, 19, 120, 120, null, 0, blue + '77');
  const counts = new Array(16).fill(0);
  for (let i = 0; i < points.length; i++) {
    const [x, y] = points[i];
    counts[Math.floor(4 * y) * 4 + Math.floor(x * 4)]++;
    g.d(33 + x * 120, 19 + y * 120, 1.9, i === points.length - 1 ? gold : mint);
  }
  if (pattern === 'halton') {
    const start = points.length - 1;
    for (let i = Math.max(0, start - 7); i <= start; i++) {
      const [x, y] = points[i];
      const row = 131 - (start - i) * 15;
      g.r(200, row, 88 * x, 6, blue, 2);
      g.r(305, row, 88 * y, 6, gold, 2);
    }
    g.txt('Base 2', 244, 14, blue, 13);
    g.txt('Base 3', 349, 14, gold, 13);
  } else if (pattern === 'sobol') {
    grid(4, 4, (i, j) => {
      g.r(33 + i * 30, 19 + j * 30, 30, 30, null, 0, muted);
    });
    const max = Math.max(...counts);
    counts.forEach((n, i) => {
      const h = (n * 98) / max;
      g.r(198 + i * 12, 135 - h, 9, h, n === max ? gold : mint, 2);
    });
    g.txt('Samples per cell', 296, 16, muted, 13);
  } else
    grid(4, 4, (i, j) => {
      const n = counts[j * 4 + i],
        x = 245 + i * 34,
        y = 24 + j * 28;
      g.r(x, y, 32, 26, n ? '#294466' : '#592c48', 3);
      g.txt(n, x + 16, y + 14, n ? white : pink, 12);
    });
  if (!pattern) g.txt('Hits per region', 312, 12, muted, 12);
  return points.length + ' samples · ' + counts.filter((x) => !x).length + ' empty regions';
}
const seed = R('Seed', 1, 99, 37);
function rng(s) {
  return () => (s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296;
}
add(
  'Independent sampling|Random pixel sampling',
  'Scatter random rays inside a pixel',
  'Why do random dots leave clumps and holes',
  'Independent sampling picks each location without looking at the others. Clusters and gaps appear by chance and make small sample sets noisy.',
  'Can a region be missed completely? Draw independent horizontal and vertical coordinates and count hits per region.',
  [count, seed],
  (g, n, s) => {
    const rand = rng(s);
    return plane(
      g,
      seq(n, () => [rand(), rand()]),
    );
  },
);
add(
  'Stratified sampling|Jittered grid',
  'Spread samples evenly without a rigid grid pattern',
  'Make sure every part of a pixel gets at least one ray',
  'Stratified sampling divides a region into smaller cells and takes a sample in each. Random offsets inside the cells break up regular patterns without leaving a cell empty.',
  'Does every cell retain one sample as jitter increases? Place one point per stratum and vary the allowed displacement from its center.',
  [R('Cells per side', 2, 16, 8), R('Jitter', 0, 100, 92, '%')],
  (g, n, j) => {
    const rand = rng(11);
    const msg = plane(
      g,
      seq(n * n, (i) => [
        ((i % n) + 0.5 + ((rand() - 0.5) * j) / 100) / n,
        (Math.floor(i / n) + 0.5 + ((rand() - 0.5) * j) / 100) / n,
      ]),
    );
    grid(n, n, (x, y) =>
      g.r(33 + (x * 120) / n, 19 + (y * 120) / n, 120 / n, 120 / n, null, 0, white + '38'),
    );
    return msg;
  },
);
function inverse(n, b) {
  let v = 0,
    w = 1 / b;
  while (n) {
    v += (n % b) * w;
    n = Math.floor(n / b);
    w /= b;
  }
  return v;
}
add(
  'Halton sequence|Radical inverse',
  'Fill gaps in a square by reversing digits of successive numbers',
  'Add more render samples without restarting a grid',
  'A Halton sequence reverses the base digits of a running index across the decimal point. Using different prime bases for each axis spreads successive samples across a square.',
  'Can you add points without changing the earlier ones? Reverse base-two digits on the horizontal axis and base-three digits on the vertical axis.',
  [count, R('Skip', 0, 128, 0)],
  (g, n, s) =>
    plane(
      g,
      seq(n, (i) => [inverse(i + s + 1, 2), inverse(i + s + 1, 3)]),
      'halton',
    ),
);
function sobol(k) {
  let u = 0,
    v = 0,
    a = 0.5,
    b = 1 << 15;
  for (let i = k ^ (k >> 1); i; i >>= 1) {
    if (i & 1) {
      u += a;
      v ^= b;
    }
    b ^= b >> 1;
    a /= 2;
  }
  return [u, v / 65536];
}
add(
  'Sobol sequence|Digital net',
  'Cover a square evenly as the sample count doubles',
  'Make a low discrepancy point pattern using binary digits',
  'A Sobol sequence combines binary direction numbers to place new points. Power-of-two batches balance their counts across many rectangular subdivisions.',
  'Do 16 points hit each of the 16 cells once? Use a two-dimensional Sobol sequence and compare balanced blocks with an arbitrary prefix.',
  [R('Power of two', 2, 8, 6), R('Extra points', 0, 15, 3)],
  (g, n, k) => plane(g, seq(2 ** n + k, sobol), 'sobol'),
);
add(
  'Monte Carlo integration',
  'Estimate an area by counting random hits',
  'How can scattered dots measure the area under a curve',
  'Monte Carlo integration averages a function at random locations. For a shape inside a unit square, the fraction of points landing inside estimates its area.',
  'Does the estimate tend toward the known area over larger runs? Scatter uniform samples around a quarter circle and compare four times the hit fraction with pi.',
  [R('Samples', 10, 1200, 230, '', 10), seed],
  (g, n, s) => {
    const rand = rng(s);
    let k = 0;
    g.r(34, 12, 136, 136, ink, 0, muted);
    for (let i = 0; i < n; i++) {
      const x = rand(),
        y = rand(),
        hit = x * x + y * y <= 1;
      k += +hit;
      g.d(34 + 136 * x, 148 - 136 * y, 1.6, hit ? mint : pink);
    }
    g.plot((t) => [34 + 136 * cos((t * tau) / 4), 148 - 136 * sin((t * tau) / 4)], white, 1);
    g.txt('4 × ' + k + ' / ' + n, 293, 51, muted);
    g.txt(((4 * k) / n).toFixed(4), 293, 91, mint, 29);
    return 'Estimate of π · absolute error ' + abs((4 * k) / n - Math.PI).toFixed(4);
  },
);
add(
  'Inverse transform sampling|Inverse CDF',
  'Generate more random points in the brightest part of a gradient',
  'Turn uniform input into a weighted distribution',
  'Inverse transform sampling maps uniform fractions through an inverse cumulative distribution. Equal input steps then cover smaller distances where samples should be dense.',
  'Do more lines end on the dense side? Map each uniform fraction u to u raised to the reciprocal of the chosen exponent.',
  [R('Exponent', 1, 6, 3), R('Rays', 5, 60, 23)],
  (g, a, n) => {
    g.r(33, 22, 354, 12, muted, 3);
    g.r(33, 120, 354, 17, g.grad(33, 0, 387, 0, ink, mint), 3);
    seq(n, (i) => {
      const t = (i + 0.5) / n;
      g.p(
        [
          [33 + 354 * t, 34],
          [33 + 354 * t ** (1 / a), 120],
        ],
        blue,
        1.4,
      );
    });
    return Math.round(100 * (1 - 0.5 ** a)) + '% probability in the right half';
  },
);
add(
  'Multiple importance sampling|MIS',
  'Balance rays aimed at a lamp with rays following reflections',
  'Reduce bright noise when sampling a small light over a glossy floor',
  'Multiple importance sampling combines estimates from different sampling strategies. A strategy gets more weight where it is more likely to generate a useful sample.',
  'At the selected angle do the two weights sum to one? Compare light and surface densities using the balance heuristic with equal sample counts.',
  [R('Angle', 0, 100, 54, '%'), R('Lobe width', 4, 36, 17)],
  (g, x, b) => {
    const f = (t) => exp(-(((t - 65) / 15) ** 2)) / 15,
      h = (t) => exp(-(((t - 38) / b) ** 2)) / b;
    const w = f(x) / (f(x) + h(x)),
      m = Math.min(15, b);
    for (const [fn, c] of [
      [f, gold],
      [h, blue],
    ])
      g.plot((t) => [22 + t * 376, 112 - fn(t * 100) * m * 94], c, 3);
    g.r(22 + x * 3.76, 8, 2, 108, white);
    g.r(22, 130, 376, 14, blue, 4);
    g.r(22, 130, 376 * w, 14, gold, 4);
    return 'Light ' + Math.round(100 * w) + '% · surface ' + Math.round(100 * (1 - w)) + '%';
  },
);
add(
  'Russian roulette termination|Path survival',
  'Stop low-energy light paths early without dimming the render',
  'Spend fewer ray bounces on very weak reflections',
  'Russian roulette termination randomly stops paths. Dividing the weight of surviving paths by their survival probability keeps the expected contribution unchanged.',
  'Can a smaller survivor count increase individual weights? Test survival at each bounce and compensate every surviving contribution.',
  [R('Survival', 25, 100, 75, '%', 5), R('Bounces', 1, 8, 4)],
  (g, p, b) => {
    const rand = rng(84);
    let survivors = 0;
    seq(18, (j) => {
      const y = 11 + j * 7.7;
      let i = 0;
      while (i < b && rand() < p / 100) i++;
      if (i === b) survivors++;
      g.r(21, y, (375 * i) / b, 2, i === b ? mint : muted);
      g.d(21 + (375 * i) / b, y + 1, 2.8, i === b ? gold : pink);
    });
    return survivors + ' of 18 paths remain · ' + round((100 / p) ** b) + '× weight each';
  },
);
add(
  'Nyquist limit|Spatial aliasing',
  'See fine stripes turn into broad false bands',
  'Why thin repeating lines look wrong at low resolution',
  'The Nyquist limit is half the sampling rate. Higher frequencies can look like slower patterns when sampled, creating false bands or apparent reversals.',
  'Do the sampled stripes change direction beyond half the sample rate? Sample a sine wave at evenly spaced points and compare the reconstructed frequency.',
  [R('Cycles', 1, 32, 17), R('Sampling rate', 4, 42, 20)],
  (g, f, n) => {
    const alias = abs(f - Math.round(f / n) * n);
    g.plot((t) => [22 + 376 * t, 41 + 26 * cos(t * tau * f)], muted, 1.5, 500);
    g.plot((t) => [22 + 376 * t, 117 + 26 * cos(t * tau * alias)], mint, 2, 300);
    seq(n + 1, (i) => {
      const y = 26 * cos((i / n) * tau * f);
      [41, 117].forEach((v) => g.d(22 + (376 * i) / n, v + y, 3, gold));
    });
    return f + ' cycles sampled ' + n + ' times → ' + alias + ' apparent cycles';
  },
);
add(
  'Reconstruction filter|Pixel filter',
  'Choose how nearby samples blend into a pixel',
  'Compare box tent and Gaussian smoothing on a hard edge',
  'A reconstruction filter weights nearby samples to form a pixel value. A wide filter softens an edge while the weight shape determines how fast distant samples lose influence.',
  'Does a larger support blur the step? Normalize the weights of a box, triangular or Gaussian kernel and reconstruct a black-to-white boundary.',
  [P('Kernel', 'Box|Tent|Gaussian', 1), R('Radius', 1, 20, 10, 'px')],
  (g, k, r) => {
    const w = (x) => [1, 1 - abs(x / r), exp(-4 * (x / r) ** 2)][k],
      weights = seq(2 * r + 1, (i) => w(i - r)),
      total = weights.reduce((a, b) => a + b);
    seq(90, (i) => {
      const v = weights.reduce((s, c, j) => s + (i + j - r >= 45 ? c : 0), 0) / total;
      g.r(30 + i * 4, 12, 4.2, 62, shade(255 * v));
      g.r(30 + i * 4, 146 - v * 54, 4.2, 2 + 54 * v, blue);
    });
    return 2 * r + 1 + ' filter taps · normalized weight sum 1';
  },
);
add(
  'Gaussian splatting|3DGS|3D Gaussian splatting',
  'Build a view from overlapping soft colored dots',
  'Turn a point cloud into a fuzzy scene with depth',
  'Gaussian splatting projects colored, translucent ellipses into a view. Their centers and sizes depend on depth. Overlap fills gaps between samples as the camera moves.',
  'Do nearby points shift farther than distant ones? Project a layered cloud of samples and composite Gaussian footprints from back to front.',
  [R('View offset', -70, 70, 15, 'px'), R('Footprint', 2, 18, 9, 'px')],
  (g, v, r) => {
    const rand = rng(10);
    for (const [z, c, n] of [
      [4, '#9274ff', 280],
      [2, '#58cdda', 190],
      [1, '#ffad6b', 120],
    ]) {
      const scale = 1.3 / Math.sqrt(z);
      for (let i = 0; i < n; i++) {
        const t = rand() * 500 - 40,
          x = t - v / z,
          y = 18 + 118 / z ** 0.65 + 17 * sin(t * 0.022 + z) + rand() * 18;
        if (y > 151 || x < 0 || x > 420) continue;
        const size = r * scale;
        g.ctx.save();
        g.ctx.translate(x, y);
        g.ctx.scale(1, 0.63);
        const gradient = g.ctx.createRadialGradient(0, 0, 0, 0, 0, size * 2);
        gradient.addColorStop(0, c + 'ed');
        gradient.addColorStop(0.5, c + '47');
        gradient.addColorStop(1, c + '00');
        g.d(0, 0, size * 2, gradient);
        g.ctx.restore();
      }
    }
    return '590 colored samples · foreground shifts ' + v + ' px';
  },
);
