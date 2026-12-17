import {
  collection,
  R,
  seq,
  grid,
  white,
  mint,
  ink,
  gold,
  muted,
  blue,
  pink,
  lilac,
  palette,
  clamp,
  shade,
  mix,
  cos,
  sin,
  tau,
  abs,
  circle,
  clip,
  percent,
  fade,
} from './kit.js';
const art = collection('styles', 'Generative drawing');
const map = collection('world', 'Growing regions');
art(
  'Reaction diffusion|Turing patterns|Gray-Scott model',
  'Grow spots and stripes like markings on animal skin',
  'Make an organic pattern from a few starting dots',
  'Reaction diffusion combines a local reaction with spreading at different rates. In this two-field model one value consumes the other, forming spots or stripes as the pattern evolves.',
  'Can a small feed change split or connect spots? Simulate a Gray-Scott field with wrapped boundaries. Color each cell by the concentration of the second field.',
  [R('Feed', 0.018, 0.064, 0.037, '', 0.001), R('Steps', 0, 480, 300, '', 20)],
  (g, f, n) => {
    const w = 78,
      h = 29,
      size = w * h;
    let a = new Float32Array(size).fill(1),
      b = new Float32Array(size),
      u = new Float32Array(size),
      v = new Float32Array(size);
    for (let i = 0; i < 14; i++) {
      const x = Math.floor(g.rand() * (w - 5)),
        y = Math.floor(g.rand() * (h - 5));
      grid(5, 5, (j, k) => {
        const s = x + j + (y + k) * w;
        a[s] = 0.44;
        b[s] = 0.32 + 0.1 * g.rand();
      });
    }
    for (let k = 0; k < n; k++) {
      for (let i = 0; i < size; i++) {
        const l = i % w ? i - 1 : i + w - 1,
          r = (i + 1) % w ? i + 1 : i - w + 1,
          t = (i + size - w) % size,
          d = (i + w) % size;
        const m = a[i],
          p = b[i],
          reaction = m * p * p;
        u[i] = m + 0.16 * (a[l] + a[r] + a[t] + a[d] - 4 * m) - reaction + f * (1 - m);
        v[i] = p + 0.08 * (b[l] + b[r] + b[t] + b[d] - 4 * p) + reaction - (f + 0.06) * p;
      }
      [a, u] = [u, a];
      [b, v] = [v, b];
    }
    b.forEach((q, i) => {
      const k = clamp(q * 2.8);
      g.r(
        15 + (i % w) * 5,
        7 + Math.floor(i / w) * 5,
        5.1,
        5.1,
        shade(33 + 209 * k * k, 27 + 157 * k, 76 + 68 * sin(k * 4)),
      );
    });
    return n + ' updates · feed ' + f + ' · removal 0.060';
  },
  {
    actions: [
      ['Seed', [null, 0]],
      ['20 steps', (f, n) => [f, n + 20]],
    ],
  },
);
art(
  'Modular multiplication circle|Times table circle',
  'Turn multiplication into loops of straight threads',
  'Draw curved envelopes with lines between numbers on a ring',
  'A modular multiplication circle places numbers around a ring. Joining each number to its product wrapped around the ring makes curved shapes emerge from straight segments.',
  'Does doubling produce a heart-like envelope? Connect index i to its product modulo the number of points. Compare factors on matching circles.',
  [R('Multiplier', 2, 18, 3), R('Points', 12, 300, 128)],
  (g, a, n) => {
    const p = (x, i) => [x + 70 * cos((i * tau) / n), 79 + 70 * sin((i * tau) / n)];
    for (const [x, k, c] of [
      [112, 2, blue],
      [306, a, pink],
    ])
      for (let i = 0; i < n; i++) g.p([p(x, i), p(x, (i * k) % n)], c + '95', 0.9);
    return 'Multiply by 2 and ' + a + ' · wrap after ' + n + ' points';
  },
);
art(
  'String art envelope|Curve stitching',
  'Make an arch out of crossed straight threads',
  'Connect evenly spaced holes to form a curve',
  'A string art envelope is a curve outlined by many straight segments. Moving the endpoints along two guides changes the tangent directions and the implied curve.',
  'Can a curve appear without any curved strokes? Join points advancing along one guide to points receding along a second guide.',
  [R('Threads', 5, 75, 34), R('Guide height', 20, 132, 121, 'px')],
  (g, n, h) => {
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      g.p(
        [
          [30 + 360 * t, 145],
          [210, 145 - h * t],
        ],
        lilac + 'cc',
        1,
      );
      g.p(
        [
          [390 - 360 * t, 145],
          [210, 145 - h * t],
        ],
        mint + 'b0',
        1,
      );
    }
    return 2 * (n + 1) + ' straight strokes';
  },
);
art(
  'Dyson hatching|Dungeon hatching',
  'Shade a dungeon wall with small groups of pen strokes',
  'Fill the outside edge of a map with hand drawn hatching',
  'Dyson hatching fills an area with tightly spaced clusters of short parallel strokes. Neighboring clusters change direction to suggest a hand-inked surface.',
  'Does the passage stay clear as more marks are added? Turn adjacent bundles at different angles and clip their placement outside the room.',
  [R('Bundles', 30, 460, 287), R('Strokes per bundle', 2, 6, 4)],
  (g, n, s) => {
    g.r(0, 0, 420, 153, '#f8e5bf');
    clip(g, 0, 0, 420, 153, () => {
      for (let i = 0; i < n; i++) {
        const x = g.rand() * 420,
          y = g.rand() * 155,
          a = g.rand() * tau;
        if ((x > 108 && x < 276 && y > 35 && y < 120) || (x > 235 && y > 53 && y < 98)) continue;
        for (let j = 0; j < s; j++) {
          const d = (j - s / 2) * 2;
          g.p(
            [-5, 5].map((t) => [x + t * cos(a) - d * sin(a), y + t * sin(a) + d * cos(a)]),
            ink,
            1.3,
          );
        }
      }
    });
    g.p(
      [
        [420, 63],
        [266, 63],
        [266, 44],
        [118, 44],
        [118, 110],
        [266, 110],
        [266, 88],
        [420, 88],
      ],
      ink,
      3,
    );
    return n + ' candidate clusters · ' + s + ' strokes each';
  },
);
art(
  'Orbit spirograph|Orbital resonance pattern',
  'Connect two orbiting planets with a line at regular intervals',
  'Draw a flower with two different orbital periods',
  'An orbit spirograph records the line between two bodies at regular times. Whole-number ratios of periods bring the pair back into alignment, closing a repeating rosette.',
  'Does the pattern close on the final step? Sample the connecting line across two circular orbits with different revolution counts.',
  [R('Outer turns', 1, 12, 5), R('Inner turns', 2, 21, 13)],
  (g, a, b) => {
    const p = (n, r, t) => [210 + r * cos(t * n * tau), 79 + r * sin(t * n * tau)];
    seq(402, (i) => g.p([p(a, 73, i / 402), p(b, 35, i / 402)], lilac + '50', 0.9));
    g.p(circle(210, 79, 73), muted, 1);
    g.d(...p(a, 73, 0), 5, gold);
    g.d(...p(b, 35, 0), 4, mint);
    return a + ' outer turns · ' + b + ' inner turns';
  },
);
art(
  'Signed distance field text|SDF fonts',
  'Keep a glyph edge crisp as it scales up',
  'Add an outline without drawing another version of the letter',
  'A signed distance field stores the distance to the nearest glyph boundary with opposite signs inside and out. Thresholding the field draws a scalable edge or a contour around it.',
  'Can an outline grow without moving the center contour? Encode the signed distance of a ring glyph and shade a narrow edge band at the requested size.',
  [R('Glyph size', 38, 120, 90, 'px'), R('Outline', 0, 8, 3, 'px')],
  (g, s, b) => {
    grid(71, 71, (i, j) => {
      const d = abs(Math.hypot(i - 35, j - 35) - s * 0.2) - s * 0.05;
      for (let k = 0; k < 2; k++) {
        const value = k
          ? d <= 0
            ? white
            : d <= b / 2
              ? lilac
              : ink
          : shade(125 - 10 * d, 124 - 5 * d, 170 + 2 * d);
        g.r(35 + k * 206 + i * 2, 9 + j * 2, 2.1, 2.1, value);
      }
    });
    return 'Signed distance → filled glyph and outline';
  },
);
art(
  'Shape morphing|Polygon morph',
  'Transform a triangle into a circle without a jump',
  'Match points on two outlines and blend between them',
  'Shape morphing pairs points on two outlines and moves each point toward its partner. Consistent point order prevents the edges from crossing unexpectedly.',
  'Do corresponding points travel along straight paths? Match evenly spaced perimeter samples on a polygon to samples on a circle and interpolate them.',
  [R('Sides', 3, 9, 3), percent('Blend', 37)],
  (g, n, p) => {
    const verts = circle(210, 80, 72, n, -tau / 4),
      arc = circle(210, 80, 72, n * 12, -tau / 4);
    const path = arc.slice(0, -1).map((pt, i) => {
      const j = Math.floor(i / 12),
        t = (i % 12) / 12;
      const a = pt.map((_, k) => mix(verts[j][k], verts[j + 1][k], t));
      if (i % 3 === 0) g.p([a, pt], muted, 1);
      return pt.map((v, k) => mix(a[k], v, p / 100));
    });
    g.p(arc, muted, 1);
    g.p(verts, blue, 1);
    g.p([...path, path[0]], gold, 3);
    return n + ' sides → circle · ' + p + '%';
  },
);
art(
  'Parametric face',
  'Draw many different faces from one set of rules',
  'Change expression with eyebrow angle and a curved mouth',
  'A parametric face uses adjustable measurements to place facial features. Changing the same measurements across different head shapes produces consistent expressions.',
  'Does one expression transfer between different portraits? Couple eyebrow tilt and mouth curvature to the expression parameters.',
  [R('Brow angle', -25, 25, -10, '°'), R('Smile', -19, 19, 14, 'px')],
  (g, b, m) => {
    seq(3, (i) => {
      const x = 82 + i * 128;
      g.d(x, 80, 49 + 5 * i, [gold, lilac, mint][i], 62);
      for (const s of [-1, 1]) {
        const a = x + s * (16 + i * 3);
        g.d(a, 73, 6, ink, 8);
        g.d(a - 1, 70, 2, white);
        g.p(
          [
            [a - s * 10, 54 + b * 0.37],
            [a + s * 10, 54 - b * 0.37],
          ],
          ink,
          4,
        );
      }
      g.plot((t) => [x - 20 + t * 40, 105 + m * (sin((t * tau) / 2) - 0.5)], ink, 4);
    });
    return 'Three portraits · same brow tilt and mouth curve';
  },
);
const density = R('Fill', 20, 85, 52, '%');
map(
  'Cellular cave generation|Cellular automata caves',
  'Grow an irregular cave out of a noisy grid',
  'Smooth random rock tiles into a dungeon',
  'A cellular cave generator starts with random walls. Each pass turns cells surrounded by rock into walls and clears isolated tiles, creating connected-looking chambers.',
  'Do isolated walls disappear as the map smooths? Update every tile simultaneously with a local majority rule and preserve a solid boundary.',
  [density, R('Passes', 0, 12, 4)],
  (g, p, n) => {
    const w = 66,
      h = 24;
    let cells = seq(w * h, () => +(g.rand() < p / 100));
    for (let k = 0; k < n; k++)
      cells = cells.map((v, i) => {
        if (i % w === 0 || i % w === w - 1 || i < w || i >= w * (h - 1)) return 1;
        let sum = 0;
        grid(3, 3, (x, y) => {
          sum += cells[i + x - 1 + (y - 1) * w];
        });
        return +(sum >= 5);
      });
    cells.forEach((v, i) =>
      g.r(
        12 + (i % w) * 6,
        7 + Math.floor(i / w) * 6,
        6.1,
        6.1,
        v ? (cells[i - w] ? '#404458' : '#827363') : '#10253c',
      ),
    );
    return (
      Math.round((100 * cells.filter((v) => !v).length) / cells.length) +
      '% open ground after ' +
      n +
      ' passes'
    );
  },
  {
    actions: [
      ['Start over', [null, 0]],
      ['Smooth', (p, n) => [p, n + 1]],
    ],
  },
);
map(
  'Site percolation|Percolation threshold',
  'See whether water can cross a random maze of gaps',
  'Find a continuous path from the top to the bottom of a porous surface',
  'Site percolation opens random cells and tests whether a connected path spans the grid. A few additional openings can suddenly connect two large regions.',
  'Does changing one opening connect a large pocket? Flood open cells from the top using four neighbors and flag the first crossing.',
  [R('Open sites', 20, 95, 60, '%'), R('Seed', 1, 64, 7)],
  (g, p, s) => {
    const w = 55,
      h = 20;
    seq(s * 41, () => g.rand());
    const cells = seq(w * h, () => +(g.rand() < p / 100)),
      front = [];
    for (let i = 0; i < w; i++)
      if (cells[i]) {
        front.push(i);
        cells[i] = 2;
      }
    for (const i of front)
      for (const j of [i + 1, i - 1, i + w, i - w])
        if (cells[j] === 1 && abs((i % w) - (j % w)) <= 1) {
          cells[j] = 2;
          front.push(j);
        }
    cells.forEach((v, i) =>
      g.r(18 + (i % w) * 7, 9 + Math.floor(i / w) * 7, 6.5, 6.5, [ink, muted, mint][v]),
    );
    return front.some((i) => i >= w * (h - 1))
      ? 'Connected · water reaches the bottom'
      : 'Blocked · water stops above the bottom';
  },
);
map(
  'Drainage basin|Watershed',
  'Trace where rain on a mountain ends up',
  'Color hills by the river outlet they feed',
  'A drainage basin contains the points whose downhill routes reach the same outlet. Ridges divide neighboring basins by sending runoff in different directions.',
  'Do nearby drops on opposite sides of a ridge separate? Route each cell to its lowest downstream neighbor and color the upstream catchment of each outlet.',
  [R('Ridge position', 4, 57, 29), R('Relief', 1, 14, 6)],
  (g, x, h) => {
    const w = 63,
      rows = 23,
      outlets = [],
      downstream = [];
    const height = (u, v) => h * cos((u - x) * 0.17 + v * 0.08) + sin(0.47 * u + v * 0.15) - 3 * v;
    for (let v = rows - 1; v >= 0; v--)
      for (let u = 0; u < w; u++) {
        const i = u + v * w;
        const j = [u - 1, u, u + 1]
          .filter((a) => a >= 0 && a < w)
          .reduce((a, b) => (height(a, v + 1) < height(b, v + 1) ? a : b));
        outlets[i] = v === rows - 1 ? Math.floor(u / 12) : outlets[j + (v + 1) * w];
        downstream[i] = j;
      }
    for (let v = 0; v < rows; v++)
      for (let u = 0; u < w; u++) {
        const i = u + v * w;
        g.r(
          21 + 6 * u,
          9 + 6 * v,
          6.2,
          6.2,
          fade(palette[outlets[i] % 5], 0.48 + 0.18 * cos(height(u, v) * 0.4)),
        );
      }
    for (let u = 0; u < w; u += 7) {
      let a = u;
      const path = [];
      for (let j = 0; j < rows; j++) {
        path.push([24 + a * 6, 12 + j * 6]);
        a = downstream[a + j * w];
      }
      g.p(path, white, 1.6);
    }
    return 'White runoff paths · colors indicate outlet groups';
  },
);
