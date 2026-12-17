import {
  subject,
  R,
  P,
  pct,
  seq,
  clamp,
  round,
  mix,
  tau,
  white,
  muted,
  mint,
  gold,
  blue,
  lilac,
  ink,
  shade,
  fade,
  grid,
  sun,
  tree,
  hills,
  label,
  sin,
  cos,
  exp,
  abs,
  pow,
} from './lesson.js';

const add = subject('photo', 'Exposure and tone');
const ev = R('Exposure', -3, 3, 0, 'EV'),
  contrast = pct('Contrast', 50);
function ramp(g, fn) {
  for (let i = 0; i < 18; i++) {
    let x = i / 17,
      v = fn(x);
    g.r(30 + i * 20, 121, 20, 22, shade(v * 255));
  }
  g.plot((t) => [30 + t * 360, 111 - 90 * clamp(fn(t))], gold, 3);
}
add(
  'HDR Rendering',
  'keep sun detail and shadow detail at once',
  'High dynamic range rendering keeps scene brightness values above display white so exposure adjustments can recover detail in intense highlights.',
  ev,
  R('Peak brightness', 2, 16, 8, '×'),
  'What survives a darker exposure? Retain scene values above white until display mapping.',
  (g, e, p) => {
    let clips = 0;
    seq(12, (i) => {
      let v = pow(i / 11, 3) * p * 2 ** e;
      if (v > 1) clips++;
      g.r(30 + i * 30, 24, 29, 47, shade(255 * v));
      g.r(30 + i * 30, 79, 29, 47, shade((255 * v) / (1 + v)));
    });
    return clips + ' clipped above · compressed highlights below';
  },
);
add(
  'ACES',
  'match a scene across cinema and computer displays',
  'The Academy Color Encoding System carries scene colors through a shared working space and applies an output transform for each display.',
  ev,
  P('Display', 'Standard|High peak'),
  'What changes with the display? Keep a common scene master and transform for each output.',
  (g, e, b) => {
    seq(10, (i) => {
      const v = ((i + 1) * 2 ** e) / 3;
      for (const row of [0, 1]) {
        let f = row ? v / (v + 1 + b) : v;
        g.r(36 + 35 * i, 26 + 58 * row, 34, 50, shade(f * 390, f * 165, f * 76));
      }
    });
    return 'Illustrative scene values above · display mapping below';
  },
);
add(
  'Filmic Tone Curve',
  'make highlights roll off softly',
  'A filmic tone curve bends the darkest and brightest tones while preserving contrast in the middle, easing highlights into white.',
  contrast,
  R('Midpoint', 20, 80, 47, '%'),
  'Do highlights approach white gradually? Use a smooth toe and shoulder.',
  (g, a, b) => {
    ramp(g, (t) => 1 / (1 + exp((b / 100 - t) * (4 + a / 8))));
    return 'Toe · midtones · shoulder';
  },
);
add(
  'AgX',
  'let very bright colors fade toward white',
  'AgX is a display transform that compresses a large range of scene brightness and lets saturated colors approach white in intense highlights.',
  ev,
  pct('Highlight desaturation', 85),
  'Do bright hues approach white smoothly? Use an AgX display transform for bright emissive colors.',
  (g, e, b) => {
    for (let i = 0; i < 300; i++) {
      let v = (i / 75) * 2 ** e,
        t = 1 - exp(-v),
        s = (b / 100) * clamp(v / 5);
      g.r(60 + i, 31, 1, 101, shade(255 * t, 255 * t * (0.18 + 0.82 * s), 255 * t * (0.03 + 0.97 * s)));
    }
    return 'Illustrative saturation rolloff toward white';
  },
);
add(
  'EV100 Exposure',
  'compare shutter and aperture at ISO 100',
  'EV100 describes the exposure setting at ISO 100. Increasing it by one stop halves the light captured for the same scene.',
  P('Aperture', 'f/2|f/4|f/8|f/16', 2),
  R('Shutter denominator', 10, 500, 100, '1/s', 10),
  'How many stops changed? Balance aperture and shutter duration at ISO 100.',
  (g, a, s) => {
    let n = 2 ** (a + 1),
      ev = Math.log2(n * n * s);
    g.d(119, 80, 62, ink);
    g.d(119, 80, 107 / n, blue);
    g.r(223, 28, 136, 108, fade(gold, 2 ** (11 - ev)), 5, muted);
    return 'EV100 · ' + round(ev);
  },
);
add(
  'Local Exposure',
  'bring back the dark side of a backlit scene',
  'Local exposure adapts brightness to nearby regions so shadow detail can be raised while the sky stays bright.',
  pct('Shadow lift', 60),
  pct('Highlight recovery', 40),
  'Can the foreground and sky both be read? Adjust exposure by region without halos.',
  (g, a, b) => {
    g.r(0, 0, 420, 152, shade(250 - 1.2 * b, 250 - b * 0.5, 255));
    sun(g, 300, 57, 29, white);
    hills(g, 109, shade(19 + a, 25 + 1.2 * a, 36 + a), 30);
    seq(8, (i) =>
      tree(g, 24 + i * 52, 148, 43 + g.rand() * 70, shade(11 + a * 0.4, 12 + a * 0.7, 19 + a * 0.4)),
    );
    return a + '% shadow lift · ' + b + '% highlight recovery';
  },
);
const cam = subject('photo', 'Lens and movement');
cam(
  'Lens Flare',
  'add a chain of light ghosts near the sun',
  'Lens flare is stray light reflected or scattered inside a lens, forming veils or ghost images that move as the source crosses the frame.',
  R('Source position', 40, 380, 324),
  R('Ghosts', 1, 8, 5),
  'Do ghosts line up across the optical center? Position internal reflections along the source axis.',
  (g, x, n) => {
    sun(g, x, 38, 16);
    seq(n, (i) => {
      let k = ((i + 1) * 1.9) / (n + 1);
      g.d(x + (210 - x) * k, 38 + 54 * k, 6 + g.rand() * 23, (i % 2 ? mint : lilac) + '50');
    });
    return n + ' internal reflections';
  },
);
const speed = R('Speed', 100, 1600, 900, 'px/s', 50),
  shutter = R('Shutter time', 1, 85, 44, 'ms');
cam(
  'Motion Blur',
  'leave streaks when panning quickly',
  'Motion blur averages an image over the shutter interval, turning motion during the exposure into streaks.',
  speed,
  shutter,
  'Are streaks proportional to exposure time? Integrate screen motion over the shutter interval.',
  (g, v, t) => {
    let d = (v * t) / 1000;
    for (let x = 32; x < 365; x += 61)
      seq(25, (i) => g.r(x + (i / 24 - 0.5) * d, 26, 15, 113, blue + '1b', 3));
    return 'Camera smear · ' + round(d) + ' px';
  },
);
cam(
  'Per-Object Motion Blur',
  'blur a speeding ball while the scene stays sharp',
  'Per-object motion blur follows the screen velocity of each moving object, preserving sharp detail on stationary surroundings.',
  speed,
  shutter,
  'Does the background stay sharp? Use separate motion vectors per object.',
  (g, v, t) => {
    seq(9, (i) => g.r(39 + i * 42, 25, 6, 109, muted));
    let d = (v * t) / 1000;
    seq(38, (i) => g.d(170 + (d * i) / 37, 82, 29, gold + '22'));
    return 'Ball travels ' + round(d) + ' px during exposure';
  },
);
cam(
  'Lens Distortion',
  'bow straight lines outward or inward',
  'Lens distortion changes magnification with distance from the optical center, making straight grid lines bow like a barrel or pinch inward.',
  R('Distortion', -36, 36, -21, '%'),
  R('Optical center', 125, 295, 210),
  'Do straight lines curve near the edge? Apply radial distortion around the lens center.',
  (g, d, c) => {
    function pt(x, y) {
      let k = 1 + (d / 100) * (((x - c) / 200) ** 2 + ((y - 82) / 110) ** 2);
      return [c + (x - c) * k, 82 + (y - 82) * k];
    }
    seq(13, (i) => g.plot((t) => pt(66 + 24 * i, 26 + t * 112), blue, 1.4));
    seq(7, (i) => g.plot((t) => pt(66 + 288 * t, 26 + (i * 112) / 6), mint, 1.4));
    g.d(c, 82, 4, gold);
    return d === 0 ? 'Straight grid' : d < 0 ? 'Barrel distortion' : 'Pincushion distortion';
  },
);
cam(
  'Sharpening',
  'bring out edges without adding halos',
  'Sharpening boosts differences between a pixel and its blurred neighborhood to increase edge contrast. Too much creates bright and dark halos.',
  pct('Amount', 60),
  R('Radius', 2, 42, 14, 'px'),
  'Are there halos along the boundary? Limit sharpening near strong edges.',
  (g, a, r) => {
    for (let x = 28; x < 392; x++) {
      let t = x - 210,
        v = 134 + Math.sign(t) * (48 + a * 0.7 * exp(-abs(t) / r));
      g.r(x, 19, 1, 79, shade(v));
      g.d(x, 150 - v * 0.17, 1.5, gold);
    }
    return 'Edge profile · ' + r + ' px radius';
  },
);
cam(
  'Cine Camera',
  'frame a cinematic shot with a virtual lens',
  'A cine camera models physical filmback, lens and focus settings so framing and depth of field can be planned before filming.',
  R('Lens', 20, 95, 50, 'mm'),
  R('Focus distance', 1, 10, 3, 'm'),
  'Which subject falls inside the focus plane? Set a physical lens and a focus mark.',
  (g, l, f) => {
    for (const i of [8, 3]) {
      const x = i === 3 ? 142 : 285;
      g.ctx.save();
      g.ctx.filter = 'blur(' + abs(i - f) * 1.3 + 'px)';
      tree(g, x, 137, 26 + (l * 3) / i, i === 3 ? mint : blue);
      g.ctx.restore();
      label(g, x, 148, i + ' m');
    }
    g.r(42, 14, 336, 136, null, 2, white);
    return l + ' mm · focus set to ' + f + ' m';
  },
);
cam(
  'Focal Length / Sensor Size',
  'see how sensor crop changes the field of view',
  'Focal length and sensor width determine horizontal field of view. A wider sensor captures more of the scene through the same lens.',
  R('Focal length', 15, 105, 35, 'mm'),
  R('Sensor width', 12, 48, 36, 'mm'),
  'How much fits into the frame? Compute framing from both lens and filmback.',
  (g, l, s) => {
    let f = Math.atan(s / (2 * l));
    g.p(
      [
        [210, 139],
        [210 - (56.5 * s) / l, 26],
        [210 + (56.5 * s) / l, 26],
      ],
      blue + '53',
      0,
    );
    g.r(210 - s, 142, s * 2, 6, white);
    seq(9, (i) => tree(g, 50 + i * 40, 40, 26));
    return round((720 * f) / tau) + '° horizontal field of view';
  },
);
cam(
  'Camera Shake',
  'jolt the screen briefly on impact',
  'Camera shake adds a temporary offset to the view to convey force. Letting the amplitude decay returns the camera to its original framing.',
  R('Amplitude', 0, 31, 22, 'px'),
  R('Elapsed', 0, 500, 55, 'ms', 5),
  'Does the view settle after the hit? Decay the camera offset and respect reduced motion.',
  (g, a, t) => {
    let v = a * exp(-t / 146);
    sun(g, 263, 58);
    hills(g, 116, blue, 19);
    g.r(90, 25, 240, 106, null, 3, muted);
    g.r(90 + v * sin(t * 0.15), 25 + v * cos(t * 0.24), 240, 106, null, 3, gold, 3);
    return 'Remaining amplitude · ' + round(v) + ' px';
  },
);
const up = subject('render', 'Image reconstruction');
function edge(g, x, n, fn) {
  const w = 126 / n;
  grid(n, n, (i, j) => {
    let f = fn(i, j, n);
    g.r(x + i * w, 17 + j * w, w + 0.15, w + 0.15, shade(30 + 160 * f, 45 + 184 * f, 77 + 172 * f));
  });
}
const frames = R('Frames', 1, 12, 6),
  size = R('Source resolution', 6, 20, 10, 'px');
up(
  'TSR (Temporal Super Resolution)',
  'recover fine edges by combining jittered frames',
  'Temporal super resolution combines subpixel samples from successive frames to reconstruct a sharper, higher-resolution image.',
  size,
  frames,
  'Do subpixel samples recover the diagonal? Reproject and accumulate jittered frames.',
  (g, n, b) => {
    edge(g, 42, n, (i, j) => +(i > j));
    edge(
      g,
      252,
      2 * n,
      (i, j) => seq(b, (k) => +(i + ((k * 0.67) % 1) > j + ((k * 0.27) % 1))).reduce((s, v) => s + v) / b,
    );
    return 'Native grid · ' + b + ' accumulated frames at 2×';
  },
);
up(
  'DLSS',
  'use a learned model to reconstruct a larger frame',
  'DLSS Super Resolution uses a trained neural network with low-resolution frames, motion vectors and history to reconstruct a higher-resolution image.',
  size,
  R('Motion', 0, 32, 16, 'px'),
  'Do motion vectors align the previous frame? Provide reliable motion and depth inputs for reconstruction.',
  (g, n, b) => {
    edge(g, 34, n, (i, j) => +(Math.hypot(i - n / 2, j - n / 2) < n * 0.33));
    g.arrow(174, 80, 234, 80, gold);
    g.d(300, 81, 36, blue + '33');
    g.d(300 + b, 81, 36, blue);
    g.arrow(300, 81, 300 + b, 81, ink);
    return 'Input illustration · reproject history by ' + b + ' px';
  },
);
up(
  'FSR',
  'upscale a low resolution game frame and sharpen edges',
  'FidelityFX Super Resolution is a family of upscalers. Its spatial version reconstructs edges from a lower-resolution frame and sharpens local contrast.',
  size,
  pct('Sharpening', 45),
  'Does the enlarged edge stay clear? Use edge-aware upscaling and control sharpening halos.',
  (g, n, b) => {
    edge(g, 42, n, (i, j) => +(i + j > n));
    edge(g, 252, n * 2, (i, j) => clamp(0.5 + (i + j - 2 * n - 1) * (0.14 + b / 220)));
    return 'Spatial upscaling illustration · 2× output';
  },
);
up(
  'XeSS',
  'rebuild details on objects moving between frames',
  'Xe Super Sampling uses a trained model and motion information to combine current and past samples into a higher-resolution frame.',
  R('Object travel', 5, 75, 45, 'px'),
  pct('Vector accuracy', 75),
  'Does stale history produce a ghost? Align temporal inputs and reset invalid history.',
  (g, d, b) => {
    grid(2, 1, (i) => {
      let x = 73 + i * 178;
      g.r(x + (i ? (d * b) / 100 : 0), 29, 49, 106, blue + '66', 6);
      g.r(x + d, 29, 49, 106, mint, 6);
    });
    return 'History alignment illustration · ' + round(d * (1 - b / 100)) + ' px error';
  },
);
up(
  'SMAA',
  'smooth staircase edges without blurring the whole picture',
  'Subpixel morphological anti-aliasing detects edge patterns in an image, finds their extent and blends selected neighboring pixels along the contours.',
  R('Stair length', 1, 6, 3),
  pct('Blend', 75),
  'Which pixels need smoothing? Blend only pixels near a detected staircase edge.',
  (g, s, b) => {
    for (let k = 0; k < 2; k++)
      edge(g, 42 + 210 * k, 18, (i, j) => {
        let d = i - 9 - (j - 9) / s;
        return mix(+(d > 0), clamp(0.5 + d * 0.7), (k * b) / 100);
      });
    return 'Detected staircase · blended boundary';
  },
);
