import {
  series,
  choice,
  percent,
  px,
  R,
  palette,
  seq,
  tau,
  white,
  ink,
  mint,
  gold,
  blue,
  lilac,
  pink,
} from './series.js';
const gradient = series(
  'design',
  'Gradient construction',
  'Where is the steepest color change and does it support the focal point?',
);
for (const [name, def, act, build] of [
  [
    'Linear gradient',
    'A linear gradient changes color along a straight line. The angle sets its direction and the color stops set where each color appears.',
    'Point the gradient toward the focal edge.',
    (c, x, y) => c.createLinearGradient(-x, -y, x, y),
  ],
  [
    'Radial gradient',
    'A radial gradient changes color with distance from a center point, creating effects such as a soft glow or a spotlight.',
    'Move the glow center off axis and inspect the falloff.',
    (c, x, y) => c.createRadialGradient(x * 0.55, y * 0.55, 0, x * 0.55, y * 0.55, 172),
  ],
  [
    'Conic gradient',
    'A conic gradient changes color as you turn around a center point, producing sweeps like a color wheel or a circular progress indicator.',
    'Rotate the color wheel to place the seam deliberately.',
    (c, x, y, a) => c.createConicGradient(a, 0, 0),
  ],
  [
    'Hard color stops',
    'Hard color stops put two gradient colors at the same position, creating a crisp boundary instead of a blended transition.',
    'Repeat a stop position to cut a sharp diagonal boundary.',
    (c, x, y) => c.createLinearGradient(-x, -y, x, y),
  ],
  [
    'Reflected gradient',
    'A mirrored ramp repeats the same color on either side of a highlight.',
    'Reflect a narrow highlight across the gradient center.',
    (c, x, y) => c.createLinearGradient(-x, -y, x, y),
  ],
  [
    'Off-center radial gradient',
    'An offset focal point makes radial transitions asymmetric.',
    'Offset the inner circle inside a wider outer circle.',
    (c, x, y) => c.createRadialGradient(x * 0.83, y * 0.83, 0, 0, 0, 155),
  ],
]) {
  gradient(name, def, act, [R('Direction', 0, 360, 35, '°'), percent('Middle stop', 47)], (g, a, b) => {
    const angle = (a * tau) / 360,
      x = 132 * Math.cos(angle),
      y = 84 * Math.sin(angle);
    g.ctx.translate(210, 95);
    const grad = build(g.ctx, x, y, angle),
      k = b / 100;
    const colors =
      name === 'Hard color stops'
        ? [
            [0, lilac],
            [k, lilac],
            [k, gold],
            [1, gold],
          ]
        : name === 'Reflected gradient'
          ? [
              [0, '#463483'],
              [k * 0.8, lilac],
              [k, white],
              [k + (1 - k) * 0.2, lilac],
              [1, '#463483'],
            ]
          : [
              [0, '#553cbb'],
              [k, pink],
              [1, '#ffe297'],
            ];
    colors.forEach(([t, f]) => grad.addColorStop(t, f));
    g.r(-180, -75, 360, 150, grad, 14);
    const [from, [hx, hy]] =
      name === 'Conic gradient'
        ? [
            [0, 0],
            [67 * Math.cos(angle), 67 * Math.sin(angle)],
          ]
        : name === 'Radial gradient'
          ? [
              [0, 0],
              [x * 0.55, y * 0.55],
            ]
          : [
              [-x * 0.8, -y * 0.8],
              [x * 0.8, y * 0.8],
            ];
    g.p([from, [hx, hy]], white + '88', 1, [3, 3]);
    g.d(hx, hy, 5, ink);
    g.d(hx, hy, 3, white);
    return 'The handle points to ' + a + '°. The middle stop sits at ' + b + '% of the ramp.';
  });
}
const border = series(
  'design',
  'Edge treatments',
  'Does the silhouette stay legible against both light and dark surfaces?',
);
for (const [name, def, act, field, draw] of [
  [
    'Corner radius',
    'Corner radius controls the size of the arc joining two edges. Increasing it turns square corners into softer curves.',
    'Tune the rounding without changing the outer rectangle.',
    'Radius',
    (g, a, f) => g.r(106, 42, 208, 106, f, a),
  ],
  [
    'Chamfer',
    'A chamfer replaces a sharp corner with a short straight edge. Increasing the cut creates a more pronounced angled corner.',
    'Clip each corner at equal horizontal and vertical distances.',
    'Cut',
    (g, a, f) =>
      g.p(
        [
          [106 + a, 42],
          [314 - a, 42],
          [314, 42 + a],
          [314, 148 - a],
          [314 - a, 148],
          [106 + a, 148],
          [106, 148 - a],
          [106, 42 + a],
        ],
        f,
        0,
      ),
  ],
  [
    'Inset border',
    'An inset border draws a line inside an element’s existing edge so the outline can change without enlarging the box.',
    'Place the stroke entirely inside the surface.',
    'Inset',
    (g, a, f) => {
      g.r(92, 26, 236, 138, f, 13);
      g.r(92 + a, 26 + a, 236 - 2 * a, 138 - 2 * a, null, 9, ink, 3);
    },
  ],
  [
    'Offset outline',
    'A detached outline separates the edge from its surroundings.',
    'Keep an even gap between a compact label and its outline.',
    'Offset',
    (g, a, f) => {
      g.r(141, 64, 138, 62, f, 10);
      g.r(141 - a, 64 - a, 138 + 2 * a, 62 + 2 * a, null, 10 + a, f, 2);
    },
  ],
  [
    'Cast shadow',
    'A displaced shadow suggests elevation above a surface.',
    'Use one light direction and vary displacement with elevation.',
    'Displacement',
    (g, a, f) => {
      const scale = g.canvas.width / 420;
      g.ctx.shadowColor = '#03050bd9';
      g.ctx.shadowBlur = 16 * scale;
      g.ctx.shadowOffsetX = a * scale;
      g.ctx.shadowOffsetY = a * scale;
      g.r(102, 24, 192, 100, f, 12);
    },
  ],
  [
    'Dashed stroke',
    'Alternating painted and empty lengths give a line rhythm.',
    'Set dash length independently of the space between dashes.',
    'Dash length',
    (g, a, f) => {
      g.ctx.setLineDash([a, 9]);
      g.r(72, 40, 276, 110, null, 21, f, 5);
    },
  ],
]) {
  border(
    name,
    def,
    act,
    [px(field, 2, 48, 24), choice('Accent', ['Sky', 'Iris', 'Sea', 'Honey', 'Coral'])],
    (g, a, i) => {
      g.r(14, 11, 392, 168, '#343d59', 15);
      draw(g, a, palette[i]);
      return field + ' is ' + a + ' px. ' + act;
    },
  );
}
const paletteLab = series(
  'design',
  'Color relationships',
  'Which samples lose separation when viewed at a small size?',
);
for (const [title, def, act, map] of [
  [
    'Triadic palette',
    'A triadic palette uses three colors spaced 120 degrees apart on the color wheel. Each hue can play a distinct role in the design.',
    'Reserve one hue for emphasis.',
    (i) => i * 120,
  ],
  [
    'Square palette',
    'Four equal hue intervals distribute contrast around the wheel.',
    'Assign a separate role to each quarter turn.',
    (i) => i * 90,
  ],
  [
    'Split complementary palette',
    'A split-complementary palette pairs one base hue with the two neighbors of its opposite color, giving two contrasting accents.',
    'Choose accents thirty degrees either side of the opposite hue.',
    (i) => [0, 150, 210][i],
  ],
  [
    'Tetradic rectangle',
    'A tetradic rectangle uses two pairs of opposite colors. The gap between pairs determines which hues appear together in the palette.',
    'Keep one pair dominant and use the second sparingly.',
    (i) => [0, 55, 180, 235][i],
  ],
  [
    'Monochromatic palette',
    'A monochromatic palette uses lighter, darker and less saturated versions of one hue to separate elements while retaining a consistent color family.',
    'Build a tonal ramp while holding hue and saturation fixed.',
    () => 0,
  ],
  [
    'Saturation ramp',
    'Changing saturation moves a hue toward or away from neutral gray.',
    'Compare several saturation levels at one lightness.',
    () => 0,
  ],
]) {
  paletteLab(
    title,
    def,
    act,
    [R('Starting hue', 0, 359, 263, '°'), R('Lightness', 25, 72, 50, '%')],
    (g, h, l) => {
      const n =
        title.startsWith('Tri') || title.startsWith('Split')
          ? 3
          : title.includes('ramp') || title.startsWith('Mono')
            ? 6
            : 4;
      for (let i = 0; i < n; i++) {
        const hue = (h + map(i)) % 360,
          sat = n === 6 && title.includes('ramp') ? i * 20 : 74,
          light = title.startsWith('Mono') ? l + (i - 2.5) * 9 : l;
        g.r(30 + (360 * i) / n, 26, 360 / n - 3, 112, 'hsl(' + hue + ' ' + sat + '% ' + light + '%)', 7);
        g.txt(
          n === 6 ? (title.includes('ramp') ? sat : light) + '%' : hue + '°',
          30 + (360 * (i + 0.5)) / n,
          159,
          white,
          13,
        );
      }
      return act + ' Start at ' + h + '° on the HSL wheel.';
    },
  );
}
const shape = series(
  'design',
  'Graphic marks',
  'How small can the mark become before the internal gaps disappear?',
);
for (const [name, def, act, draw] of [
  [
    'Regular polygon',
    'A regular polygon has equal sides and equal corner angles. Placing points at equal intervals around a circle and joining them creates one.',
    'Place each vertex on a common radius.',
    (g, n, s) =>
      g.p(
        seq(n, (i) => [210 + Math.sin((tau * i) / n) * s, 95 - Math.cos((tau * i) / n) * s]),
        mint,
        0,
      ),
  ],
  [
    'Star polygon',
    'Alternating outer tips and inner notches make a star silhouette.',
    'Keep tip spacing constant as you adjust the outer reach.',
    (g, n, s) =>
      g.p(
        seq(2 * n, (i) => [
          210 + Math.sin((Math.PI * i) / n) * (i % 2 ? 25 : s),
          95 - Math.cos((Math.PI * i) / n) * (i % 2 ? 25 : s),
        ]),
        gold,
        0,
      ),
  ],
  [
    'Scalloped edge',
    'Overlapping round lobes form a repeating curved outline.',
    'Space the lobes around a filled center.',
    (g, n, s) => {
      g.d(210, 95, s * 0.75, pink);
      for (let i = 0; i < n; i++)
        g.d(210 + s * 0.7 * Math.cos((i * tau) / n), 95 + s * 0.7 * Math.sin((i * tau) / n), s * 0.32, pink);
    },
  ],
  [
    'Concentric rings',
    'Repeated contours share a single center.',
    'Use equal radial spacing for nested outlines.',
    (g, n, s) => {
      for (let i = 1; i <= n; i++) {
        g.ctx.beginPath();
        g.ctx.arc(210, 95, (s * i) / n, 0, tau);
        g.ctx.strokeStyle = lilac;
        g.ctx.lineWidth = 2;
        g.ctx.stroke();
      }
    },
  ],
  [
    'Sunburst',
    'Rays radiate from a central disc.',
    'Leave a clean gap around the central symbol.',
    (g, n, s) => {
      g.d(210, 95, 19, gold);
      for (let i = 0; i < n; i++) {
        let pt = (r) => [210 + Math.sin((tau * i) / n) * r, 95 + Math.cos((tau * i) / n) * r];
        g.p([pt(26), pt(s)], gold, 5);
      }
    },
  ],
  [
    'Dot matrix logo',
    'A discrete grid can define a larger silhouette.',
    'Build a diamond from equally spaced points.',
    (g, n, s) => {
      for (let i = -n; i <= n; i++)
        for (let j = -n; j <= n; j++)
          if (Math.abs(i) + Math.abs(j) <= n) g.d(210 + (i * s) / n, 95 + (j * s) / n, (s / n) * 0.4, blue);
    },
  ],
])
  shape(name, def, act, [R('Count', 3, 15, 8), px('Radius', 35, 79, 68)], (g, n, s) => {
    draw(g, n, s);
    return act + ' The radius is ' + s + ' px.';
  });
