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
  mint,
  gold,
  blue,
  pink,
  ink,
  shade,
  fade,
  grid,
  sun,
  sphere,
  label,
  glow,
  sin,
  cos,
  sqrt,
  pow,
} from './lesson.js';

const mat = subject('render', 'Material response');
const rough = pct('Roughness', 30),
  height = R('Relief', 1, 38, 26),
  freq = R('Ridges', 2, 20, 8);
mat(
  'Metallic / Roughness Workflow',
  'make gold look polished or sandblasted',
  'Metalness controls whether a material reflects its base color like a metal. Roughness controls how broadly that reflection spreads.',
  pct('Metalness', 95),
  rough,
  'Is the reflection tinted by the metal? Separate metallic response from surface roughness.',
  (g, m, r) => {
    const mf = m / 100,
      rf = r / 100,
      d = 1 - mf * 0.58,
      spec = shade(mix(243, 255, mf), mix(245, 194, mf), mix(255, 115, mf)),
      v = g.ctx.createRadialGradient(186, 50, 0, 210, 81, 68);
    v.addColorStop(0, shade(mix(255, 165, mf), mix(222, 120, mf), mix(165, 62, mf)));
    v.addColorStop(0.5 + rf * 0.3, shade(255 * d, 194 * d, 115 * d));
    v.addColorStop(1, '#171b30');
    g.d(210, 81, 68, v);
    g.ctx.save();
    g.ctx.clip();
    g.glow(186, 50, 12 + rf * 62, fade(spec, 0.96 - rf * 0.68));
    g.ctx.restore();
    g.d(240, 109, 27, fade(ink, m / 155), 16);
    return (r > 50 ? 'Rough ' : 'Polished ') + (m > 50 ? 'metal' : 'nonmetal');
  },
);
mat(
  'Detail Normal Maps',
  'add tiny ridges that catch light without changing the outline',
  'A detail normal map adds small variations in surface direction to a larger shape, changing shading while keeping its silhouette fixed.',
  freq,
  pct('Normal strength', 65),
  'Does the outer edge stay flat? Layer fine normal detail over broad shading.',
  (g, n, b) => {
    for (let x = 0; x < 340; x++) {
      let v = 130 + 35 * sin(x * 0.02) + 0.73 * b * sin((n * tau * x) / 340);
      g.r(x + 40, 41, 1, 84, shade(v * 0.65, v, v * 1.2));
    }
    seq(21, (i) => g.arrow(50 + 16 * i, 41, 50 + 16 * i + b * 0.15 * sin(i * n * 0.32), 18, white));
    return n + ' shaded ridges · flat geometry';
  },
);
mat(
  'Roughness Maps',
  'put dull scuffs on a shiny surface',
  'A roughness map assigns a different reflection spread to each point on a material, allowing matte and glossy patches on one surface.',
  rough,
  pct('Scuffed area', 40),
  'Where does the highlight spread? Map roughness independently of base color.',
  (g, r, b) => {
    for (let x = 0; x < 352; x++) {
      const f = x / 352 < b / 100 ? 1 : r / 100;
      let w = 3 + f * 36;
      g.r(x + 34, 25, 1, 113, '#365063');
      g.r(
        x + 34,
        82 - w,
        1,
        w * 2,
        g.grad(0, 82 - w, 0, 82 + w, blue + '00', fade(white, 1 - 0.6 * f), blue + '00'),
      );
    }
    return b + '% scuffed · ' + r + '% roughness elsewhere';
  },
);
mat(
  'Height Maps',
  'turn image brightness into terrain elevation',
  'A height map stores elevation as pixel values. A renderer can read lighter samples as higher points on a surface.',
  freq,
  height,
  'Do taller peaks match brighter pixels? Convert grayscale samples into elevation.',
  (g, n, h) => {
    grid(150, 1, (i) => {
      let v = 0.5 + 0.5 * sin((i * n * tau) / 150);
      g.r(30 + i * 2.4, 20, 2.5, 34, shade(255 * v));
      g.r(30 + i * 2.4, 141 - h * 2 * v, 2.5, h * 2 * v, mint);
    });
    return 'Black · 0     White · ' + h * 2 + ' height units';
  },
);
mat(
  'Tessellation',
  'split a flat surface into smaller triangles',
  'Tessellation subdivides coarse polygons into smaller ones so the mesh can follow a curved or displaced surface more closely.',
  R('Subdivisions', 1, 20, 6),
  R('Bend', 0, 62, 42),
  'How closely does the mesh follow the curve? Increase subdivisions along curved sections.',
  (g, n, b) => {
    const pt = (i, j) => [33 + (310 * i) / n + 40 * j, 89 - b * sin((i * tau) / 2 / n) + 51 * j];
    seq(n, (i) => g.p([pt(i, 1), pt(i, 0), pt(i + 1, 0), pt(i, 1), pt(i + 1, 1)], blue));
    g.p([pt(n, 0), pt(n, 1)], blue);
    return 2 * n + ' triangles in the strip';
  },
);
mat(
  'Micro-Displacement',
  'raise tiny bumps along an object outline',
  'Micro-displacement moves finely subdivided geometry using a height signal so small bumps affect the silhouette and shadows.',
  R('Microfacets', 8, 120, 70),
  R('Bump amplitude', 0, 22, 12),
  'Do the bumps break the outline? Offset fine geometry along its normals.',
  (g, n, b) => {
    const pts = seq(n + 1, (i) => [
      30 + (360 * i) / n,
      95 - 38 * sin((i * tau) / 2 / n) - b * sin((i * 19 * tau) / n),
    ]);
    g.p([[30, 138], ...pts, [390, 138]], blue + '66', 0);
    g.p(pts, blue);
    pts.forEach(([x, y]) => g.d(x, y, 2, white));
    return n + ' displaced edges';
  },
);
mat(
  'Layered Materials',
  'stack varnish over paint and a wooden base',
  'A layered material stacks surface responses in a defined order so a top coat can reflect light while revealing the base below.',
  pct('Coat coverage', 75),
  pct('Paint coverage', 55),
  'Which layer reaches the viewer? Apply paint over wood and a reflective top coat over paint.',
  (g, c, p) => {
    [gold, blue, white].forEach((col, i) => {
      let w = 236 * [1, p / 100, c / 100][i],
        y = 116 - i * 37;
      g.p(
        [
          [38, y],
          [38 + w, y],
          [84 + w, y + 19],
          [84, y + 19],
        ],
        col,
        0,
      );
      label(g, 355, y + 8, ['Wood', 'Paint', 'Clear coat'][i], col, 78);
    });
    return round((p * c) / 100) + '% painted and coated if masks are independent';
  },
);
mat(
  'Material Blending',
  'feather a transition from sand to grass',
  'Material blending uses weights from a mask to mix surface properties across a boundary, avoiding an abrupt seam.',
  R('Boundary', 65, 355, 180),
  R('Feather width', 1, 125, 60),
  'Are there hard seams? Use a gradual blend mask along the boundary.',
  (g, x, w) => {
    grid(90, 26, (i, j) => {
      let f = clamp(0.5 + (i * 4 + 30 - x + 14 * sin(j * 0.3)) / w),
        k = g.rand() * 30;
      g.r(i * 4 + 30, j * 4 + 30, 4, 4, shade(230 - 160 * f - k, 190 - k, 112 - k));
    });
    return w + ' px transition from sand to grass';
  },
);
mat(
  'Vertex Color Blending',
  'paint a texture mask on mesh corners',
  'Vertex color blending stores material weights at mesh vertices and interpolates them across each triangle.',
  pct('Left weight', 15),
  pct('Right weight', 85),
  'How does vertex paint spread inside a face? Use interpolated vertex colors as material weights.',
  (g, a, b) => {
    const color = (t) => shade(92 + t * 1.6, 200 - t * 0.9, 180 - t * 0.65);
    grid(49, 18, (i, j) => {
      if (i < 24 - j * 1.4 || i > 24 + j * 1.4) return;
      let v = 50 + (j / 17) * ((a + b) / 2 - 50) + ((b - a) * (i - 24)) / 48;
      g.r(66 + i * 6, 25 + j * 6, 6, 6, color(v));
    });
    for (const [x, y, v] of [
      [66, 130, a],
      [354, 130, b],
      [210, 25, 50],
    ])
      g.box(x, y, v + '%', color(v), 58, 25);
    return 'Centroid weight · ' + round((a + b + 50) / 3) + '%';
  },
);
mat(
  'Sheen',
  'give velvet a soft bright edge',
  'Sheen is a soft fabric reflection from fine surface fibers that becomes especially visible at grazing angles.',
  pct('Fiber intensity', 75),
  R('Rim width', 2, 26, 11),
  'Does the fabric glow along its edges? Add a soft grazing reflection to cloth.',
  (g, a, w) => {
    seq(3, (i) => {
      let x = 150 + 60 * i;
      g.r(
        x - 40,
        21,
        80,
        123,
        g.grad(x - 40, 0, x + 40, 0, fade(pink, a / 100), '#612952', '#331f44', fade(pink, a / 100)),
        w,
      );
      g.r(x + 40 - w, 24, w, 117, g.grad(x + 40 - w, 0, x + 40, 0, pink + '00', fade(pink, a / 100)), w / 2);
    });
    return a + '% sheen on the folds';
  },
);
mat(
  'Screen-Space Subsurface Scattering',
  'soften the light boundary on skin',
  'Screen-space subsurface scattering blurs lighting across nearby pixels of the same material to imitate light traveling beneath its surface.',
  R('Scatter radius', 1, 45, 21, 'px'),
  pct('Red channel spread', 85),
  'Does the color stay within the object? Diffuse skin illumination inside its screen mask.',
  (g, r, b) => {
    const red = Math.round(r * (1 + b / 100));
    for (let x = -65; x < 66; x++) {
      const h = sqrt(65 * 65 - x * x);
      let v = clamp(0.5 - x / r);
      g.r(210 + x, 81 - h, 1, h * 2, shade(86 + 163 * clamp(0.5 - x / red), 35 + 145 * v, 57 + 87 * v));
    }
    return 'Red falloff · ' + red + ' px    Other channels · ' + r + ' px';
  },
);
mat(
  'Translucency',
  'let a lamp glow through frosted glass',
  'A translucent material transmits light while scattering it in many directions, softening the shapes seen behind it.',
  pct('Scatter', 70),
  pct('Throughput', 75),
  'Can you see the light without a clear image? Scatter transmitted rays at the panel.',
  (g, s, t) => {
    glow(g, 61, 80, 45);
    g.r(179, 14, 15, 130, blue);
    seq(24, (_i) => {
      let y = 70 + g.rand() * 22;
      g.p(
        [
          [61, 80],
          [179, y],
        ],
        gold + '50',
      );
      g.p(
        [
          [194, y],
          [372, y + (g.rand() - 0.5) * s * 1.3],
        ],
        fade(gold, t / 120),
      );
    });
    return t + '% passes through the diffuser';
  },
);
mat(
  'Two-Sided Foliage Shading',
  'keep leaf backs lit when seen from below',
  'Two-sided foliage shading lights both faces of a thin leaf and lets backlight reveal its color and veins.',
  P('View', 'Front|Back', 1),
  pct('Backlight', 80),
  'Are veins visible from below? Shade both faces and tint transmitted light green.',
  (g, i, b) => {
    const c = i ? shade(50 + b, 102 + b * 1.4, 74) : mint;
    sun(g, 292, 52, 24);
    g.d(210, 83, 112, c, 51);
    g.p(
      [
        [79, 83],
        [320, 83],
      ],
      ink,
      3,
    );
    seq(6, (k) => {
      let x = 139 + k * 24;
      for (let d of [-1, 1])
        g.p(
          [
            [x, 83],
            [x + 25, 83 + d * 37],
          ],
          ink + '88',
          1.5,
        );
    });
    return i ? 'Back face · ' + b + '% transmitted light' : 'Front face · reflected light';
  },
);
mat(
  'Transmission',
  'tint the scene through colored glass',
  'Transmission measures light that crosses a material. Thick or absorbing glass filters more light, changing the brightness and color of what lies behind.',
  R('Thickness', 1, 12, 5, 'mm'),
  pct('Absorption per mm', 20),
  'Does the tint deepen with thickness? Attenuate transmitted light exponentially.',
  (g, h, b) => {
    let t = pow(1 - b / 100, h);
    seq(8, (i) => g.r(34 + i * 45, 39, 30, 88, i % 2 ? white : gold, 4));
    g.r(115, 21, 190, 122, fade('#12586a', 1 - t), 8, blue);
    return round(t * 100) + '% of the absorbed channel remains';
  },
);
mat(
  'Multi-Scatter Energy Compensation',
  'keep a rough metal from going too dark',
  'Microfacet models can lose light that bounces between tiny facets. Multiple-scattering compensation restores part of that missing energy.',
  rough,
  pct('Recovery', 85),
  'Is lost energy restored on rough metal? Account for light scattered more than once.',
  (g, r, b) => {
    const lost = 0.55 * r;
    [lost, lost * (1 - b / 100)].forEach((v, i) => {
      let x = 115 + 190 * i;
      sphere(g, x, 72, 50, gold, 0.1 + r * 0.008);
      g.d(x, 72, 50, fade(ink, v / 100));
      label(g, x, 139, i ? 'Compensated' : 'Single bounce');
    });
    return 'Illustrative recovery · ' + round((lost * b) / 100) + '%';
  },
);
mat(
  'GGX / Microfacet BRDF',
  'shape a reflection with tiny tilted mirrors',
  'A GGX microfacet model describes the distribution of tiny surface slopes. Rougher surfaces spread the specular reflection into a broader lobe.',
  R('Slope spread', 5, 100, 40, '%'),
  R('Half angle', -65, 65, 12, '°'),
  'How wide is the reflection lobe? Use a GGX slope distribution for specular response.',
  (g, r, a) => {
    const k = (r / 100) ** 2,
      f = (d) => pow(k / (cos((d * tau) / 360) ** 2 * (k - 1) + 1), 2);
    g.plot((t) => [30 + t * 360, 140 - 115 * f(t * 180 - 90)], blue, 3);
    g.d(210 + a * 2, 140 - 115 * f(a), 6, gold);
    return round(100 * f(a)) + '% of the peak distribution';
  },
);
