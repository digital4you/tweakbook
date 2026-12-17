import {
  lab,
  range as R,
  pick as P,
  seq,
  clamp,
  mix,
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
import { pine } from '../scenery.js';
import { stage } from './core.js';
const { cos, sin, exp } = Math,
  pc = (n, v) => R(n, 0, 100, v, '%');
// Apply exposure and color transforms to one complete image, including its highlights.
let still;
function photograph(g) {
  if (!still) {
    still = document.createElement('canvas');
    still.width = 1260;
    still.height = 570;
    landscape(stage(still, blue), 266, 82);
  }
  g.ctx.drawImage(still, 0, 0, 420, 190);
}
function landscape(g, x = 280, y = 73, depth = 48, look = 1) {
  g.r(-200, -160, 840, 540, g.grad(0, -25, 0, y + 42, '#312d68', '#975181', '#eb7e64', '#ffdb88'));
  g.glow(x, y - 9, 105, '#ffb446f5');
  g.d(x, y - 9, 23, '#fff4c7');
  seq(82, () => g.r(-200 + g.rand() * 820, g.rand() * y, 8 + 57 * g.rand(), 0.65 + g.rand(), '#ffecbf52'));
  for (let i = 0; i < 4; i++) {
    let pts = seq(285, (j) => {
      let u = j * 3 - 210;
      return [
        u,
        y +
          13 +
          i * depth * 0.31 +
          sin(u * 0.025 + i * 3) * 11 +
          6 * sin(u * 0.067 + i) +
          3 * sin(u * 0.141) +
          3 * g.rand(),
      ];
    });
    g.p([...pts, [650, 360], [-210, 360]], ['#cd6874', '#95476d', '#533559', '#2f264c'][i], 0);
  }
  const water = y + depth * 0.9;
  g.r(-210, water, 860, 300, g.grad(0, water, 0, water + 85, '#f39a72', '#8c496d', '#32294d'));
  seq(420, (i) => {
    const Y = water + g.rand() * 88;
    g.r(-200 + g.rand() * 820, Y, g.rand() * 28, 0.8, '#ffd8bb42');
    if (i % 8 === 0) g.r(x - 17 + g.rand() * 22, Y, g.rand() * 37, 1.1, '#ffdd90c2');
  });
  for (let side of [-1, 1]) {
    for (let j = -60; j < 46; j++) {
      const X = side === -1 ? j * 3.4 : 420 - j * 3.4,
        k = Math.max(0, j);
      const edge = water + 15 + k * 0.74,
        height = (1 - k / 46) ** 1.2;
      g.r(X, edge, 4, 180, '#11132b');
      pine(g, X, edge + 14 * height + 3, (50 + g.rand() * 83) * height + 5, '#11132b');
    }
  }
  g.p(
    [
      [x, y + 5],
      [x + 175, 320],
      [x - 175, 320],
    ],
    g.grad(0, y, 0, 220, '#191837', '#0f1327'),
    0,
  );
  for (const off of [-1, 1])
    g.p(
      [
        [x, y + 5],
        [x + off * 154, 320],
      ],
      '#f18c61',
      3,
    );
  for (let k = 0; k < 12; k++) {
    const u = k / 12;
    g.r(x - 2 - u * 21, y + 24 + u * u * 160, 4 + u * 42, 1 + u * 2, '#be796541');
  }
  g.d(x, y - 4, 4.5, ink);
  g.r(x - 4, y, 8, 16, ink, 3);
  g.p(
    [
      [x - 4, y + 22],
      [x, y + 12],
      [x + 5, y + 22],
    ],
    ink,
    3,
  );
  g.p(
    [
      [x, y + 3],
      [x + look * 12, y + 1],
      [x + look * 22, y + 5],
    ],
    pink,
    3,
  );
}
for (const [id, name, note] of [
  ['rule-of-thirds', 'Horizon', 'Check the figure against the four grid intersections.'],
  ['leading-lines', 'Horizon', 'The two bright paths lead toward the figure.'],
  ['frame-within-a-frame', 'Opening', 'The near window masks the landscape around the figure.'],
  ['layered-depth', 'Layer distance', 'Compare the overlapping mountain silhouettes.'],
  ['vanishing-point', 'Eye level', 'Road edges converge at the horizon.'],
  ['look-room', 'Facing', 'The scarf points toward the side the subject faces.'],
  ['dutch-angle', 'Tilt', 'The tilted horizon changes the balance of the entire frame.'],
  ['establishing-shot', 'Field width', 'Zooming out reveals the environment surrounding the traveler.'],
]) {
  const B =
    id === 'look-room'
      ? P(name, 'Left|Right')
      : id === 'dutch-angle'
        ? R(name, -30, 30, 14, '°')
        : R(name, 20, 80, id === 'rule-of-thirds' ? 33 : 42, '%');
  lab(id, [R('Subject X', 20, 80, 66, '%'), B], (g, a, b) => {
    const x = a * 4.2,
      y = ['Horizon', 'Eye level'].includes(name) ? 1.9 * b : 83;
    if (name === 'Tilt' || name === 'Field width') {
      g.ctx.translate(210, 95);
      g.ctx.rotate(name === 'Tilt' ? (b * tau) / 360 : 0);
      let z = name === 'Tilt' ? 1.25 : 1.48 - b / 100;
      g.ctx.scale(z, z);
      g.ctx.translate(-210, -95);
    }
    landscape(g, x, y, name === 'Layer distance' ? b : 49, id === 'look-room' && b === 0 ? -1 : 1);
    if (name === 'Opening') {
      g.r(0, 0, Math.max(0, x - b * 1.6), 190, ink);
      g.r(x + b * 1.6, 0, 420, 190, ink);
      g.r(0, 0, 420, 32, ink);
      g.r(0, 156, 420, 42, ink);
    }
    if (id === 'rule-of-thirds')
      for (let i of [1, 2]) {
        g.r(i * 140, 0, 1, 190, white + '99');
        g.r(0, (i * 190) / 3, 420, 1, white + '99');
        for (const k of [1, 2]) g.d(i * 140, (k * 190) / 3, 2.7, white);
      }
    if (id === 'vanishing-point')
      g.p(
        [
          [0, y],
          [420, y],
        ],
        white,
        1,
        [5, 5],
      );
    return note;
  });
}
lab('180-degree-rule', [R('Camera A', 10, 170, 62, '°'), R('Camera B', 10, 350, 233, '°')], (g, a, b) => {
  g.p(
    [
      [23, 94],
      [397, 94],
    ],
    muted,
    2,
    [5, 4],
  );
  g.d(155, 94, 15, mint);
  g.d(265, 94, 15, gold);
  [a, b].forEach((angle, i) => {
    let u = (angle * tau) / 360,
      x = 210 + 146 * cos(u),
      y = 94 + 71 * sin(u);
    g.arrow(x, y, 210, 94, palette[i]);
    g.box(x, y, i ? 'B' : 'A', palette[i], 32, 26);
  });
  return b === 180
    ? 'Camera B sits on the axis.'
    : b > 180
      ? 'Camera B crosses the axis. The subjects swap screen positions.'
      : 'Both cameras stay on the same side. Screen direction is consistent.';
});
lab('match-cut', [R('Second subject X', 20, 80, 50, '%'), R('Second radius', 8, 56, 32, 'px')], (g, a, b) => {
  g.r(16, 22, 189, 146, g.grad(0, 22, 0, 168, lilac, pink), 7);
  g.d(110, 94, 32, gold);
  g.r(215, 22, 189, 146, '#233a5e', 7);
  g.ctx.save();
  g.ctx.beginPath();
  g.ctx.roundRect(215, 22, 189, 146, 7);
  g.ctx.clip();
  g.d(215 + a * 1.89, 94, b, blue);
  g.d(215 + a * 1.89, 94, b * 0.65, ink);
  g.ctx.restore();
  g.p(
    [
      [310, 22],
      [310, 168],
    ],
    white,
    1,
    [5, 5],
  );
  return 'A sunset cuts to a wheel. Centering the wheel at 50% with a 32 px radius matches the silhouettes.';
});
lab(
  'j-cut l-cut',
  [R('Picture cut', 30, 70, 56, '%'), R('Audio overlap', 2, 26, 18, '%')],
  (g, a, b, t, id) => {
    const sound = a + (id === 'j-cut' ? -b : b);
    [a, sound].forEach((n, i) => {
      let y = 30 + 70 * i,
        x = 92 + 3 * n;
      g.txt(i ? 'Audio' : 'Picture', 47, y + 21);
      g.r(92, y, x - 92, 42, blue, 3);
      g.r(x, y, 392 - x, 42, gold, 3);
      g.txt('A', 92 + 1.5 * n, y + 21, ink);
      g.txt('B', x + (392 - x) / 2, y + 21, ink);
    });
    g.p(
      [
        [92 + 3 * a, 30],
        [92 + 3 * a, 87],
        [92 + 3 * sound, 87],
        [92 + 3 * sound, 142],
      ],
      white,
      3,
    );
    return id === 'j-cut'
      ? 'We hear scene B while we still see scene A.'
      : 'Scene A remains audible after the picture changes to B.';
  },
);
lab(
  'bokeh depth-of-field',
  [
    R('Focus distance', 1, 12, 5, 'm'),
    R('Aperture', 1.4, 16, 2.8, 'f/', 0.1),
    P('Iris', 'Round|Hexagonal|Triangular'),
  ],
  (g, a, b, c, t, id) => {
    g.r(0, 0, 420, 190, g.grad(0, 0, 420, 190, '#1b2454', '#3f214e', ink));
    const blur = (z) => (Math.abs(1 / z - 1 / a) * 58) / b;
    seq(47, (i) => {
      let x = g.rand() * 420,
        y = g.rand() * 190,
        v = clamp(blur(1 + g.rand() * 11), 0.5, 29) + 1,
        n = [32, 6, 3][c];
      g.glow(x, y, v * 2, palette[i % 5] + '77');
      g.p(
        seq(n, (j) => [x + v * cos((tau * j) / n), y + v * sin((tau * j) / n)]),
        palette[i % 5] + '88',
        0,
      );
    });
    if (id === 'depth-of-field')
      [1, 5, 12].forEach((z, j) => {
        g.ctx.save();
        g.ctx.filter = 'blur(' + Math.min(32, blur(z) * 2) + 'px)';
        let x = 86 + 124 * j,
          s = 37 - j * 7;
        g.r(x - 4, 89, 8, 56, mint);
        for (let k = 0; k < 6; k++)
          g.d(x + s * 0.6 * cos((tau * k) / 6), 85 + s * 0.6 * sin((tau * k) / 6), s * 0.44, pink);
        g.d(x, 85, s * 0.34, gold);
        g.ctx.restore();
        g.txt(z + ' m', x, 165);
      });
    return 'A wider aperture increases the blur of points away from the ' + a + ' m focus plane.';
  },
);
lab('focal-length', [R('Lens', 18, 100, 39, 'mm'), R('Sensor width', 16, 44, 36, 'mm')], (g, a, b) => {
  let s = clamp(a / b, 0.65, 3.7);
  g.ctx.translate(210, 95);
  g.ctx.scale(s, s);
  g.ctx.translate(-210, -95);
  landscape(g, 230, 80);
  return (
    'Horizontal angle of view is ' +
    ((Math.atan(b / (2 * a)) * 720) / tau).toFixed(1) +
    '°. The camera position stays fixed.'
  );
});
lab(
  'shutter-speed',
  [R('Exposure', 1, 120, 48, 'ms'), R('Subject speed', 50, 1600, 815, 'px/s')],
  (g, a, b, t) => {
    photograph(g);
    let end = 104 + t * 281,
      w = (a * b) / 1000;
    seq(60, (i) => {
      g.ctx.globalAlpha = 0.045;
      g.d(end - (w * i) / 60, 133, 17, white);
    });
    return 'The subject travels ' + w.toFixed(1) + ' pixels during one exposure.';
  },
  2500,
);
lab(
  'exposure-triangle',
  [
    R('Aperture', 2, 16, 4, 'f/'),
    R('Shutter denominator', 15, 500, 125, '1/s'),
    R('ISO', 100, 1600, 200, '', 100),
  ],
  (g, a, b, c) => {
    const v = ((((4 / a) ** 2 * 125) / b) * c) / 200;
    g.ctx.filter = 'brightness(' + v + ')';
    photograph(g);
    g.ctx.filter = 'none';
    seq(c * 1.4, (i) => g.d(420 * g.rand(), 190 * g.rand(), 0.62, i % 2 ? white + '33' : ink + '44'));
    return (
      'Relative brightness is ' +
      Math.log2(v).toFixed(1) +
      ' stops from f/4, 1/125 s at ISO 200. High ISO adds simulated grain.'
    );
  },
);
lab(
  'dynamic-range tone-mapping',
  [R('Input range', 3, 15, 11, 'stops'), R('Output range', 2, 12, 6, 'stops')],
  (g, a, b, t, id) => {
    const tone = id === 'tone-mapping',
      w2 = 2 ** b;
    seq(18, (i) => {
      let v = 2 ** (a * (i / 17 - 0.5)),
        mapped = tone ? clamp((v * (1 + v / w2)) / (1 + v)) : clamp(0.5 + Math.log2(v) / b);
      g.r(30 + i * 20, 25, 19, 57, 'hsl(220 14% ' + clamp(0.5 + Math.log2(v) / b) * 100 + '%)');
      g.r(30 + i * 20, 108, 19, 57, 'hsl(220 14% ' + (tone ? mapped : mapped ** 0.6) * 100 + '%)');
    });
    return tone
      ? 'Above is the clipped range. Below, a smooth shoulder compresses highlights to preserve distinctions.'
      : 'Repeated black and white patches indicate lost detail. The lower row lifts remaining shadows.';
  },
);
const filters = {
  'white-balance': [
    'Temperature shift',
    'Tint',
    'Cool and warm casts push neutral highlights in opposite directions.',
  ],
  'color-grading': [
    'Shadow hue',
    'Saturation',
    'Look for color separation between the sky and the foreground.',
  ],
  'lookup-table': ['Palette', 'Mix', 'The right portion shows the selected color transformation.'],
  bloom: ['Radius', 'Intensity', 'The halo spreads beyond the bright disk.'],
  'anamorphic-flare': [
    'Streak length',
    'Brightness',
    'A horizontal highlight extends across neighboring shadows.',
  ],
  vignette: ['Clear center', 'Falloff', 'Darkening the corners keeps attention closer to the center.'],
  'film-grain': ['Amount', 'Grain size', 'Small changes in grain size alter the apparent texture.'],
  'chromatic-aberration': ['Separation', 'Intensity', 'Colored fringes grow stronger near the edges.'],
  'auto-exposure': [
    'Adaptation time',
    'Window brightness',
    'Brightness readjusts gradually after the window opens.',
  ],
};
for (const [id, [A, B, note]] of Object.entries(filters))
  lab(
    id,
    [id === 'lookup-table' ? P(A, 'Amber|Lilac|Teal') : pc(A, 52), pc(B, 63)],
    (g, a, b, t) => {
      const { ctx } = g;
      if (id === 'auto-exposure')
        ctx.filter =
          'brightness(' + (t < 0.2 ? 0.55 : 1 + ((2.5 * b) / 100) * exp((-(t - 0.2) * 340) / (a + 3))) + ')';
      if (id === 'color-grading') ctx.filter = 'saturate(' + b / 48 + ')';
      photograph(g);
      ctx.filter = 'none';
      if (id === 'white-balance') {
        g.r(
          0,
          0,
          420,
          190,
          'rgba(' + (a < 50 ? '67,144,244' : '255,170,60') + ',' + Math.abs(a - 50) / 120 + ')',
        );
        g.r(
          0,
          0,
          420,
          190,
          'rgba(' + (b < 50 ? '30,255,120' : '255,20,155') + ',' + Math.abs(b - 50) / 170 + ')',
        );
      }
      if (id === 'lookup-table' || id === 'color-grading') {
        const area = id === 'lookup-table',
          x = area ? 176 : 0;
        ctx.globalCompositeOperation = 'overlay';
        ctx.globalAlpha = area ? b / 100 : 0.84;
        g.r(
          x,
          0,
          420 - x,
          190,
          area ? [gold, lilac, mint][a] : g.grad(0, 36, 0, 172, '#00000000', 'hsl(' + 3.6 * a + ' 90% 58%)'),
        );
      }
      if (id === 'bloom') {
        ctx.globalAlpha = b / 100;
        ctx.globalCompositeOperation = 'screen';
        g.glow(266, 69, 26 + 1.3 * a, '#fffcd8');
      }
      if (id === 'anamorphic-flare') {
        ctx.globalAlpha = b / 100;
        g.d(
          266,
          69,
          a * 3,
          g.grad(266 - 3 * a, 0, 266 + 3 * a, 0, 'transparent', blue, white, blue, 'transparent'),
          3,
        );
      }
      if (id === 'vignette') {
        let grad = ctx.createRadialGradient(210, 95, 1.3 * a, 210, 95, 229);
        grad.addColorStop(0, 'transparent');
        grad.addColorStop(1, 'rgba(0,0,0,' + b / 100 + ')');
        g.r(0, 0, 420, 190, grad);
      }
      if (id === 'film-grain')
        seq(60 * a, (i) =>
          g.d(420 * g.rand(), 190 * g.rand(), 0.25 + b * 0.012, i % 2 ? white + '40' : ink + '51'),
        );
      if (id === 'chromatic-aberration') {
        const src = ctx.getImageData(0, 0, g.canvas.width, g.canvas.height),
          out = ctx.createImageData(src.width, src.height);
        for (let i = 0; i < src.data.length; i += 4) {
          const x = (i / 4) % src.width,
            shift = Math.round(((x - src.width / 2) * a) / 6000);
          for (let k = 0; k < 4; k++) {
            let offset = clamp(x + (k === 0 ? shift : k === 2 ? -shift : 0), 0, src.width - 1) - x;
            out.data[i + k] = mix(src.data[i + k], src.data[i + k + offset * 4], b / 100);
          }
        }
        ctx.putImageData(out, 0, 0);
      }
      return note;
    },
    id === 'auto-exposure' ? 3600 : 0,
  );
const lighting = {
  'three-point-lighting': ['Key direction', 'Fill', 'Rim'],
  'motivated-lighting': ['Window position', 'Strength'],
  'practical-lighting': ['Lamp position', 'Lamp intensity'],
  'rim-lighting': ['Rim width', 'Intensity'],
  'bounce-light': ['Bounce strength', 'Surface hue'],
  'hard-and-soft-light': ['Source size', 'Direction'],
  gobo: ['Slit spacing', 'Angle'],
  'low-key-lighting': ['Key width', 'Shadow lift'],
};
for (const [id, names] of Object.entries(lighting))
  lab(
    id,
    names.map((n, i) => pc(n, [32, 46, 74][i])),
    (g, a, b, c) => {
      const rim = id === 'rim-lighting',
        bounce = id === 'bounce-light',
        hard = id === 'hard-and-soft-light',
        low = id === 'low-key-lighting',
        practical = id === 'practical-lighting',
        visible = practical || id === 'motivated-lighting',
        x = visible ? 40 + a * 3.4 : hard ? 50 + b * 3.2 : id === 'three-point-lighting' ? 50 + a * 3.2 : 94;
      const hue = bounce ? 'hsl(' + b * 3.6 + ' 74% 62%)' : gold;
      g.r(0, 160, 420, 30, bounce ? hue : '#25243b');
      g.d(210 + (210 - x) * 0.25, 163, 93, '#0a0c18ba', 12);
      if (visible) {
        g.glow(x, 46, 47 + b, gold + 'b8');
        g.r(x - 17, 24, 34, 52, gold, practical ? 15 : 1);
      }
      const edge = rim ? 2 + a * 0.12 : id === 'three-point-lighting' ? c * 0.048 : 1;
      g.d(210, 97, 65 + edge, rim ? 'rgba(100,227,255,' + b / 100 + ')' : mint);
      const key = g.ctx.createRadialGradient(210 + (x - 210) * 0.34, 66, 0, 210, 98, 94);
      key.addColorStop(0, rim ? '#242838' : visible ? 'hsl(31 79% ' + (12 + b * 0.75) + '%)' : '#ffdfae');
      key.addColorStop(low ? 0.1 + a * 0.003 : hard ? 0.45 : 0.36, rim ? '#181d29' : '#cd7864');
      key.addColorStop(
        low ? 0.16 + a * 0.004 : hard ? 0.46 + a * 0.005 : 0.8,
        low
          ? 'hsl(245 29% ' + b * 0.22 + '%)'
          : id === 'three-point-lighting'
            ? 'hsl(227 36% ' + (10 + b * 0.48) + '%)'
            : '#11132a',
      );
      g.d(210, 97, 65, key);
      g.ctx.beginPath();
      g.ctx.arc(210, 97, 65, 0, tau);
      g.ctx.clip();
      if (bounce) {
        g.ctx.globalAlpha = a / 110;
        g.glow(220, 157, 73, hue);
      }
      if (id === 'gobo') {
        g.ctx.translate(210, 95);
        g.ctx.rotate(b * 0.025);
        for (let i = -90; i < 90; i += 7 + a * 0.24) g.r(i, -100, 5 + a * 0.092, 200, '#14142abd');
      }
      return {
        'three-point-lighting':
          'Warm key light shapes the sphere. Blue fill lifts the shadows and a rim separates the edge.',
        'motivated-lighting': 'Move the window and compare the direction of the highlight.',
        'practical-lighting': 'The glowing fixture appears inside the scene it lights.',
        'rim-lighting': 'Backlight picks out the edge against the dark background.',
        'bounce-light': 'The lower hemisphere picks up the floor color.',
        'hard-and-soft-light': 'Larger sources soften the transition between light and shadow.',
        gobo: 'A slotted mask breaks the key light into stripes.',
        'low-key-lighting': 'A narrow pool of light leaves most of the subject in shadow.',
      }[id];
    },
  );
