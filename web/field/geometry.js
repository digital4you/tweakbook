import {
  subject,
  R,
  pct,
  seq,
  mix,
  tau,
  white,
  muted,
  mint,
  gold,
  blue,
  pink,
  ink,
  shade,
  grid,
  sun,
  tree,
  sin,
  cos,
  floor,
  abs,
} from './lesson.js';

const mesh = subject('graphics', 'Geometry detail');
mesh(
  'Mesh Simplification',
  'keep a model recognizable with fewer faces',
  'Mesh simplification replaces dense geometry with fewer triangles while trying to preserve the original shape.',
  R('Vertices', 3, 40, 8),
  R('Surface variation', 0, 22, 11),
  'What disappears first? Preserve the contour as the triangle count falls.',
  (g, n, b) => {
    const pt = (t) => [210 + 98 * cos(t * tau), 82 + (45 + b * cos(t * tau * 5)) * sin(t * tau)];
    g.plot(pt, muted);
    g.plot(pt, mint, 3, n);
    seq(n, (i) => g.d(...pt(i / n), 3, gold));
    return n + ' vertices · ' + (n - 2) + ' triangles in a filled polygon';
  },
);
mesh(
  'Bevel / Chamfer Edges',
  'catch a highlight along a hard edge',
  'A chamfer cuts a corner into a flat face. A rounded bevel adds more faces along the edge so a highlight rolls across it.',
  R('Width', 4, 48, 27),
  R('Segments', 1, 12, 4),
  'How many faces form the highlight? Add edge geometry where light should catch.',
  (g, w, n) => {
    g.r(58, 25, 303, 115, '#405880', w);
    g.ctx.save();
    g.ctx.clip();
    seq(n, (i) => {
      const f = i / n;
      g.r(
        58 + w * f,
        25 + w * f,
        303 - w * f * 2,
        w / n + 0.6,
        shade(110 + 144 * sin(((i + 0.5) * tau) / 2 / n), 195, 244),
      );
    });
    g.ctx.restore();
    g.r(58 + w, 25 + w, 303 - 2 * w, 115 - w, blue, 3);
    return n === 1 ? 'Flat chamfer' : n + ' facets around the edge';
  },
);
mesh(
  'Smoothing Groups',
  'make faces shade smoothly across a shared edge',
  'Smoothing groups let neighboring faces share vertex normals. Splitting a group makes a visible hard edge without changing the mesh.',
  R('Faces', 3, 14, 7),
  R('Group size', 1, 7, 3),
  'Where do shading seams remain? Share normals within each smoothing group.',
  (g, n, b) => {
    const col = (t) => shade(105 + 80 * cos(t * 4), 157 + 74 * cos(t * 4), 184 + 64 * cos(t * 4));
    seq(n, (i) => {
      let x = 45 + (i * 330) / n,
        w = 330 / n;
      g.r(
        x,
        41,
        w + 0.5,
        85,
        g.grad(x, 0, x + w, 0, col((i + (i % b ? 0 : 0.5)) / n), col((i + ((i + 1) % b ? 1 : 0.5)) / n)),
      );
      if (!(i % b)) g.d(x, 136, 3, gold);
    });
    return Math.ceil(n / b) + ' smoothing groups';
  },
);
mesh(
  'Silhouette Detail',
  'see which details survive when a shape goes black',
  'Silhouette detail is geometry that changes the outer contour, keeping a subject recognizable when internal color and texture disappear.',
  R('Battlements', 2, 12, 6),
  R('Tooth height', 0, 40, 21),
  'Can you still recognize the castle? Preserve features that break the outline.',
  (g, n, b) => {
    sun(g, 263, 74, 56);
    g.r(67, 77, 286, 68, ink);
    seq(n, (i) => g.r(67 + (i * 286) / n, 77 - b, 143 / n, b + 2, ink));
    g.r(194, 110, 32, 35, gold, 12);
    return n + ' battlements · ' + b + ' px above the roof';
  },
);
mesh(
  'Modular Assets',
  'snap reusable wall pieces together',
  'Modular assets are reusable pieces with compatible sizes and connection points so many structures can be assembled from a small kit.',
  R('Bays', 2, 8, 5),
  R('Door position', 1, 8, 3),
  'Do all pieces meet on the same grid? Assemble the facade from matching modules.',
  (g, n, d) => {
    seq(n, (i) => {
      let x = 210 + (i - n / 2) * 46;
      g.r(x, 55, 45, 78, muted);
      g.p(
        [
          [x, 55],
          [x + 23, 34],
          [x + 45, 55],
        ],
        pink,
        0,
      );
      g.r(x + 11, 77, 23, i === d - 1 ? 56 : 27, i === d - 1 ? ink : blue, 4);
    });
    return n + ' bays · ' + (d > n ? 'door outside footprint' : 'door in bay ' + d);
  },
);
mesh(
  'Octahedral Impostors',
  'make a flat stand-in change when the camera orbits',
  'Octahedral impostors encode viewing directions on a square atlas. A distant object selects nearby views to suggest volume on a flat card.',
  R('Azimuth', 0, 360, 43, '°'),
  R('Elevation', 0, 90, 32, '°'),
  'Which view does the camera select? Choose impostor images by octahedral view coordinates.',
  (g, a, b) => {
    let u = (a * tau) / 360,
      v = (b * tau) / 360,
      x = cos(u) * cos(v),
      y = sin(u) * cos(v),
      s = abs(x) + abs(y) + sin(v),
      k = Math.round(3 + (3 * x) / s),
      j = Math.round(3 + (3 * y) / s);
    grid(7, 7, (i, h) => g.r(48 + i * 18, 20 + h * 18, 16, 16, k === i && j === h ? gold : blue + '44', 2));
    g.d(295, 92, 54, blue, 31 + sin(v) * 21);
    g.d(295 + 34 * x, 92 + 24 * y, 11, gold);
    return 'Selected view · column ' + (k + 1) + ' row ' + (j + 1);
  },
);
const draw = subject('render', 'Visibility and detail');
draw(
  'GPU-Driven Rendering',
  'let the graphics chip decide what to draw',
  'GPU-driven rendering filters objects on the graphics processor and builds draw commands there so the CPU can submit less work.',
  R('View width', 30, 340, 172),
  R('Object count', 5, 60, 39),
  'Which objects produce commands? Generate draw commands from GPU visibility results.',
  (g, w, n) => {
    let m = 0;
    g.r(210 - w / 2, 13, w, 94, blue + '22', 4, blue);
    seq(n, (_i) => {
      let x = 34 + g.rand() * 352,
        f = abs(x - 210) < w / 2;
      g.d(x, 24 + g.rand() * 71, 4, f ? mint : muted);
      if (f) m++;
    });
    seq(m, (i) => g.r(29 + i * 6, 126, 4, 16, mint));
    return m + ' indirect commands from ' + n + ' objects';
  },
);
draw(
  'Hierarchical Instanced Meshes',
  'hide whole groups of repeated trees together',
  'Hierarchical instancing organizes copies of one mesh into groups so visibility tests can reject an entire cluster at once.',
  R('View center', 45, 375, 142),
  R('Cluster width', 2, 6, 4, 'trees'),
  'Which groups can be skipped? Cull repeated objects by cluster before testing individuals.',
  (g, x, n) => {
    let k = 0;
    g.r(x - 51, 16, 102, 125, blue + '25');
    for (let i = 0; i < 24; i += n) {
      const m = Math.min(n, 24 - i),
        l = 30 + i * 15,
        on = l + m * 15 > x - 51 && l < x + 51;
      if (on) k++;
      g.r(l, 44, m * 15 - 1, 88, null, 3, on ? mint : muted);
      seq(m, (j) => tree(g, l + 8 + j * 15, 119, 30 + g.rand() * 37, on ? mint : muted));
    }
    return k + ' clusters need finer tests';
  },
);
draw(
  'Hi-Z Occlusion',
  'skip objects hidden behind a closer wall',
  'Hierarchical Z occlusion compares an object’s nearest depth with a coarse depth buffer. Fully hidden objects can skip drawing.',
  R('Wall width', 15, 330, 205),
  R('Object center', 60, 360, 177),
  'Is the whole object hidden? Cull only when depth covers the complete bounds.',
  (g, w, x) => {
    tree(g, x, 121, 86);
    g.r(20, 28, w, 110, '#45577d', 3);
    let hidden = x + 24 < 20 + w;
    g.r(x - 24, 34, 48, 90, null, 2, hidden ? pink : mint);
    return hidden ? 'Behind wall · skip draw' : 'Partly visible · keep draw';
  },
);
draw(
  'Distance Culling',
  'make distant props disappear past a limit',
  'Distance culling skips objects beyond a chosen distance from the viewer to reduce drawing work.',
  R('Cutoff', 10, 100, 60, 'm'),
  R('Camera position', 0, 60, 22, 'm'),
  'Which props fall outside the range? Cull small props past the distance limit.',
  (g, r, x) => {
    let k = 0;
    g.r(30 + x * 2.25, 29, r * 2.25, 103, blue + '25', 3, blue);
    seq(16, (i) => {
      let on = 10 * i >= x && 10 * i <= x + r;
      if (on) k++;
      tree(g, 30 + i * 22.5, 124, 80 - i * 3, on ? mint : muted + '40');
    });
    return k + ' of 16 trees in forward range';
  },
);
draw(
  'Runtime Virtual Texturing',
  'blend terrain and rocks with a shared texture cache',
  'Runtime virtual texturing writes surface properties into reusable texture tiles during rendering so nearby objects can sample the same terrain color.',
  R('Rock position', 60, 360, 151),
  pct('Base blend', 80),
  'Does the base match the underlying tile? Sample cached terrain color at the contact.',
  (g, x, b) => {
    const c = [mint, mint, gold, gold, pink, blue];
    seq(6, (i) => g.r(30 + i * 60, 94, 59, 46, c[i], 3));
    const hex = c[floor((x - 30) / 60)],
      f = b / 100,
      base = shade(
        mix(167, parseInt(hex.slice(1, 3), 16), f),
        mix(177, parseInt(hex.slice(3, 5), 16), f),
        mix(204, parseInt(hex.slice(5, 7), 16), f),
      );
    g.d(x, 83, 46, g.grad(0, 36, 0, 122, white, muted, base), 35);
    return 'Sampling terrain tile ' + (floor((x - 30) / 60) + 1);
  },
);
draw(
  'Texture Streaming',
  'load sharper texture levels as the camera approaches',
  'Texture streaming loads or releases image resolutions according to their projected size and the available memory.',
  R('Camera distance', 1, 20, 7, 'm'),
  R('Resident levels', 1, 6, 4),
  'When does the texture sharpen? Load the highest useful mip level that fits.',
  (g, d, n) => {
    const k = Math.min(n, Math.max(1, 6 - floor(Math.log2(d)))),
      s = 2 ** k;
    grid(s, s, (i, j) =>
      g.r(
        146 + (i * 128) / s,
        16 + (j * 128) / s,
        128 / s + 0.1,
        128 / s + 0.1,
        sin((24 * i) / s + cos((13 * j) / s)) > 0 ? mint : blue,
      ),
    );
    return s + ' × ' + s + ' texture · ' + s * s * 4 + ' bytes RGBA';
  },
);
