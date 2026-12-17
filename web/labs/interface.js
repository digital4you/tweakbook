import {
  lab,
  range as R,
  seq,
  clamp,
  tau,
  white,
  muted,
  mint,
  gold,
  blue,
  pink,
  lilac,
  ink,
  palette,
} from './core.js';
const { sin, cos } = Math,
  pc = (n, v) => R(n, 0, 100, v, '%');
lab(
  'scene-graph interactive-canvas declarative-3d',
  [R('Zoom', 55, 135, 92, '%'), R('Rotation', -70, 70, 24, '°')],
  (g, a, b, t, id) => {
    g.ctx.translate(210, 93);
    const scale = a / (id === 'declarative-3d' ? 107 : 137);
    g.ctx.scale(scale, scale);
    if (id === 'declarative-3d') {
      let verts = seq(8, (i) => {
        const x = i & 1 ? 55 : -55,
          z = i & 2 ? 55 : -55,
          y = i & 4 ? 41 : -41,
          h = t * tau + (b * tau) / 360;
        return [x * cos(h) - z * sin(h), y + (x * sin(h) + z * cos(h)) * 0.32];
      });
      verts.forEach((v, i) => {
        for (let j of [1, 2, 4]) if (!(i & j)) g.p([v, verts[i | j]], palette[j], 2);
        g.d(...v, 5, white);
      });
      return 'One parent rotation moves all eight corners. Depth projects onto the vertical axis.';
    }
    g.ctx.rotate((b * tau) / 360 + 0.24 * sin(t * tau));
    g.r(-78, -38, 156, 76, blue + '25', 4, blue);
    for (let x of [-78, 78]) for (let y of [-38, 38]) g.r(x - 4, y - 4, 8, 8, white);
    if (id === 'interactive-canvas') {
      let x = 44 * cos(t * tau),
        y = 18 * sin(t * tau);
      g.d(17, 0, 26, mint);
      g.d(-17, 0, 26, lilac);
      g.arrow(x + 13, y + 24, x, y, white);
      return (
        'Local pointer (' +
        Math.round(x) +
        ', ' +
        Math.round(y) +
        ') hits ' +
        (Math.hypot(x + 17, y) < 26
          ? 'the top purple circle.'
          : Math.hypot(x - 17, y) < 26
            ? 'the green circle.'
            : 'the background.')
      );
    }
    g.txt('Parent', 0, 0, white, 19);
    return 'The label and four handles share the parent’s coordinate system.';
  },
  3900,
);
lab(
  'layout-transition exit-animation vector-animation-playback scroll-linked-motion morphing-loader',
  [pc('Transition start', 19), pc('Transition length', 68)],
  (g, a, b, t, id) => {
    let u = clamp((t - a / 100) / Math.max(0.01, b / 100)),
      k = u * u * (3 - 2 * u);
    if (id === 'exit-animation') {
      g.box(210, 137, 'Next item', muted, 200, 38);
      g.ctx.globalAlpha = 1 - k;
      g.box(210 + 116 * k, 68, 'Removed', pink, 200, 40);
      return 'The exiting row moves right and fades before it leaves the layout.';
    }
    if (id === 'vector-animation-playback') {
      g.plot((q) => [210 + 63 * Math.cos(tau * q * k - 1.57), 94 + 63 * sin(tau * q * k - 1.57)], mint, 6);
      g.plot(
        (q) =>
          q * k < 0.4
            ? [170 + 75 * q * k, 95 + 63 * q * k]
            : [200 + 83 * (q * k - 0.4), 120 - 94 * (q * k - 0.4)],
        white,
        6,
      );
      return 'The same normalized playback position drives both the circle and the checkmark.';
    }
    if (id === 'scroll-linked-motion') {
      g.r(385, 19, 5, 153, muted, 3);
      g.d(387, 23 + 144 * t, 7, gold);
      seq(6, (i) => g.r(48 + i * 51, 152, 34, -(32 + 18 * i) * clamp(6 * k - i), palette[i % 5], 4));
      return 'Scrub the playhead as if it were a scrollbar. Revealed columns disappear in reverse order.';
    }
    const morph = id === 'morphing-loader',
      x = morph ? 210 : 90 + 173 * k,
      y = morph ? 95 : 60 + 48 * k;
    if (morph) g.r(88, 33, 244, 124, null, 13, muted);
    const w = morph ? 54 + 190 * k : 74 + 166 * k,
      h = morph ? 54 + 70 * k : 52 + 60 * k;
    g.r(x - w / 2, y - h / 2, w, h, g.grad(84, 24, 341, 165, lilac, blue, mint), 27 - 14 * k);
    g.ctx.globalAlpha = k;
    g.txt(morph ? 'Loaded' : 'Expanded', x, y, ink, 19);
    return morph
      ? 'The reserved frame stays in place while the placeholder fills it.'
      : 'The center and dimensions interpolate between two boxes. Type retains its shape.';
  },
  1800,
);
lab(
  'border-beam',
  [R('Beam length', 8, 140, 75, 'px'), R('Glow radius', 4, 48, 27, 'px')],
  (g, a, b, t) => {
    g.r(93, 59, 234, 72, ink, 8, muted);
    g.txt('Export ready', 210, 95, white, 20);
    function edge(k) {
      let u = (((612 * k) % 612) + 612) % 612;
      return u < 234 ? [93 + u, 59] : u < 306 ? [327, u - 175] : u < 540 ? [633 - u, 131] : [93, 671 - u];
    }
    seq(a, (i) => {
      g.ctx.globalAlpha = i / a;
      g.d(...edge(t + (i - a) / 612), 2, mint);
    });
    g.glow(...edge(t), b, mint);
    return 'The highlight travels the perimeter. The label stays readable throughout.';
  },
  2600,
);
lab(
  'voice-reactive-ring liquid-metal',
  [R('Waves', 2, 22, 9), pc('Distortion', 61)],
  (g, a, b, t, id) => {
    if (id === 'voice-reactive-ring') {
      seq(5, (j) =>
        g.plot(
          (q) => {
            let u = tau * q,
              r = 54 + j * 3 + b * 0.2 * sin(a * u + t * tau + j * 0.4) * cos(3 * u - t * tau);
            return [210 + r * cos(u), 95 + r * sin(u)];
          },
          palette[j],
          1.5,
          260,
        ),
      );
      return 'A simulated signal drives the ring. Distortion sets the displacement limit.';
    }
    g.ctx.beginPath();
    g.ctx.ellipse(210, 95, 128, 77, 0, 0, tau);
    g.ctx.clip();
    seq(220, (j) =>
      g.plot(
        (q) => [70 + 280 * q, -15 + j + b * 0.24 * sin(a * q + (3 * tau * j) / 170 + t * tau)],
        'hsl(216 25% ' + (53 + 44 * cos(j * 0.19 + t * tau)) + '%)',
        4,
      ),
    );
    return 'Reflected bands bend inside a stationary contour.';
  },
  3200,
);
lab(
  'metaballs',
  [R('Center distance', 45, 190, 115, 'px'), R('Field radius', 15, 55, 39, 'px')],
  (g, a, b, t) => {
    const s = (a + 19 * sin(tau * t)) / 2;
    for (let y = -86; y < 86; y += 2)
      for (let x = -185; x < 185; x += 2) {
        const f = b * b * (1 / ((x - s) ** 2 + y * y) + 1 / ((x + s) ** 2 + y * y));
        if (f >= 1)
          g.r(x + 210, y + 95, 2.2, 2.2, f < 1.14 ? mint : 'hsl(239 74% ' + Math.min(86, 47 + 8 * f) + '%)');
      }
    return 2 * b * b > s * s
      ? 'The fields sum above the threshold at the midpoint, forming a bridge.'
      : 'The midpoint is below the cutoff. Two separate surfaces remain.';
  },
  2600,
);
lab(
  'magnetic-hover',
  [R('Pull', 1, 29, 15, 'px'), R('Influence radius', 55, 165, 125, 'px')],
  (g, a, b, t) => {
    let x = 125 * cos(t * tau),
      y = 45 * sin(t * tau),
      k = clamp(1 - Math.hypot(x, y) / b);
    g.d(210, 95, b, blue + '19');
    g.r(111, 61, 198, 68, ink, 16, mint, 2);
    g.txt('Explore', 210 + (x * a * k) / 55, 95 + (y * a * k) / 55, white, 21);
    g.arrow(226 + x, 118 + y, 210 + x, 95 + y, gold);
    return 'Only the label follows the pointer. The hit area stays in place.';
  },
  3200,
);
