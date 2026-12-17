import {
  subject,
  R,
  P,
  pct,
  seq,
  round,
  tau,
  white,
  muted,
  mint,
  gold,
  blue,
  lilac,
  pink,
  ink,
  shade,
  grid,
  sun,
  tree,
  hills,
  label,
  glow,
  sin,
  exp,
  abs,
} from './lesson.js';

const add = subject('world', 'World building');
add(
  'World Partition / Streaming',
  'split a huge map into chunks around the player',
  'World partition divides a map into cells. The engine loads nearby cells and releases distant ones as the player travels.',
  R('Player column', 1, 14, 8),
  R('Cell radius', 1, 5, 2),
  'Which cells are resident? Stream a neighborhood around the active player.',
  (g, x, r) => {
    let n = 0;
    grid(14, 5, (i, j) => {
      let on = Math.hypot(i + 1 - x, j - 2) <= r;
      if (on) n++;
      g.r(28 + i * 26, 18 + j * 26, 25, 25, on ? mint + '65' : muted + '23', 2);
      if (on) tree(g, 41 + i * 26, 41 + j * 26, 17);
    });
    g.d(15 + x * 26, 83, 6, white);
    return n + ' of 70 cells loaded';
  },
);
add(
  'Open World Streaming',
  'load the next stretch of road before I reach it',
  'Open world streaming prepares nearby terrain and assets during play. Looking ahead along the travel direction helps hide loading delays.',
  R('Travel speed', 1, 40, 24, 'm/s'),
  R('Prefetch time', 1, 7, 4, 's'),
  'Is terrain ready ahead of travel? Prefetch along the velocity vector.',
  (g, v, t) => {
    let d = v * t;
    g.r(21, 80, 382, 27, muted, 6);
    g.r(72, 43, d * 1.1, 89, blue + '44', 6, blue);
    seq(18, (i) => tree(g, 42 + 20 * i, 77, 44, 42 + 20 * i < 72 + d * 1.1 ? mint : muted + '44'));
    g.arrow(69, 93, 72 + d * 1.1, 93, ink);
    return d + ' m of terrain requested ahead';
  },
);
add(
  'Data Layers',
  'switch seasonal props without duplicating the level',
  'Data layers group world objects by purpose so a quest, season or event can activate a different set of props in the same location.',
  P('Season', 'Summer|Winter', 1),
  P('Festival', 'Hidden|Visible', 1),
  'Which objects change independently? Toggle seasonal and quest layers separately.',
  (g, s, f) => {
    hills(g, 130, s ? white : mint);
    seq(6, (i) => tree(g, 70 + i * 56, 132, i % 2 ? 73 : 58, s ? blue : '#338263'));
    if (f) seq(21, (i) => glow(g, 50 + i * 16, 28 + 22 * sin((i * tau) / 40), 10, i % 2 ? gold : pink));
    return 1 + s + f + ' active layers including base terrain';
  },
);
add(
  'Level Instances',
  'repeat an entire furnished building',
  'A level instance places a reusable group of objects into a world. Editing the shared source updates every placed copy.',
  R('Houses', 1, 5, 3),
  P('Shared roof', 'Slate|Copper|Moss', 1),
  'Do all houses change together? Edit the shared building source once.',
  (g, n, c) => {
    seq(n, (i) => {
      let x = 210 + (i - (n - 1) / 2) * 77;
      g.r(x - 30, 74, 60, 55, muted);
      g.p(
        [
          [x - 37, 74],
          [x, 35],
          [x + 37, 74],
        ],
        [blue, gold, mint][c],
        0,
      );
      g.r(x - 15, 89, 13, 40, ink);
      g.r(x + 7, 86, 15, 15, white);
    });
    return n + ' instances of one building';
  },
);
add(
  'Landscape Sculpting',
  'raise terrain with a soft brush',
  'Landscape sculpting edits terrain heights under a brush. A soft falloff creates hills while a negative strength carves hollows.',
  R('Brush center', 65, 355, 166),
  R('Height change', -56, 63, 46),
  'Does the terrain taper at the edges? Apply a smooth falloff across the brush.',
  (g, x, h) => {
    const y = (u) => 85 - h * exp(-(((u - x) / 58) ** 2));
    g.p([[0, 150], ...seq(211, (i) => [i * 2, y(i * 2)]), [420, 150]], mint + '77', 0);
    g.d(x, y(x), 56, white + '42', 8);
    g.arrow(x, 85, x, y(x), white);
    return h > 0 ? 'Raise a hill' : h === 0 ? 'Level ground' : 'Carve a hollow';
  },
);
add(
  'Spline Tools',
  'bend a path by moving a handle',
  'A spline is a curve controlled by a few points. Moving a handle reshapes a smooth path for rails, roads or cameras.',
  R('Handle X', 25, 395, 135),
  R('Handle height', 10, 143, 129),
  'How does the tangent change? Fit the path to editable control points.',
  (g, x, h) => {
    const y = 153 - h;
    const pt = (t) => [
      35 * (1 - t) ** 2 + 2 * x * t * (1 - t) + 385 * t * t,
      133 * (1 - t) ** 2 + 2 * y * t * (1 - t) + 43 * t * t,
    ];
    g.p(
      [
        [35, 133],
        [x, y],
        [385, 43],
      ],
      muted,
      1,
      [4, 4],
    );
    g.plot(pt, mint, 4);
    g.d(x, y, 7, gold);
    const [mx, my] = pt(0.5);
    return 'Midpoint · ' + round(mx) + ', ' + round(153 - my);
  },
  { point: (u, v) => [u, 153 - v] },
);
add(
  'Road Generation',
  'build a road with lanes along a curve',
  'Procedural road generation sweeps a cross section along a path, keeping curbs and lane markings aligned through bends.',
  R('Lanes', 1, 5, 3),
  R('Bend', -35, 35, 21),
  'Are lane markings continuous? Sweep lanes along the road centerline.',
  (g, n, b) => {
    const line = (y) => (t) => [20 + 380 * t, 82 + y + b * sin(t * tau)];
    g.plot(line(0), muted, n * 14 + 5);
    g.plot(line(0), ink, n * 14);
    seq(n - 1, (i) => g.plot(line((i + 1 - n / 2) * 14), white, 1, 90, [8, 6]));
    return n + ' lanes · ' + (n - 1) + ' separators';
  },
);
add(
  'Set Dressing',
  'make an empty campsite look lived in',
  'Set dressing adds props that imply activity, history or character without changing the layout of a playable space.',
  R('Props', 0, 9, 6),
  P('Camp', 'Active|Abandoned'),
  'What happened here? Choose props that support the implied story.',
  (g, n, b) => {
    tree(g, 64, 128, 109);
    g.p(
      [
        [83, 127],
        [155, 41],
        [225, 127],
      ],
      gold,
      0,
    );
    g.p(
      [
        [136, 127],
        [167, 77],
        [195, 127],
      ],
      ink,
      0,
    );
    seq(n, (_i) => g.r(240 + g.rand() * 121, 86 + g.rand() * 46, 19, 12, b ? muted : gold, 3));
    if (!b) glow(g, 265, 74, 38);
    return b ? 'Cold camp with scattered belongings' : 'Lit camp with supplies';
  },
);
const art = subject('design', 'Composition and staging');
art(
  'Composition',
  'arrange objects to guide the eye through a scene',
  'Composition is the placement of subjects, lines and empty space within a frame to guide attention and set visual balance.',
  R('Subject X', 60, 360, 264),
  R('Horizon', 23, 103, 54),
  'What does the eye follow first? Lead the viewer toward the main subject.',
  (g, x, y) => {
    const hy = 151 - y;
    g.r(0, 0, 420, 151, g.grad(0, 0, 0, 150, blue, gold));
    sun(g, 103, 39);
    g.r(0, hy, 420, 151 - hy, '#435376');
    g.p(
      [
        [112, 151],
        [x, hy],
        [226, 151],
      ],
      gold,
      0,
    );
    tree(g, x, hy + 7, 62, ink);
    return 'Path converges at ' + Math.round(x / 4.2) + '% of frame width';
  },
  { point: (u, v) => [u, 151 - v] },
);
art(
  'Value Hierarchy',
  'make the hero stand out even in grayscale',
  'Value hierarchy organizes light and dark areas so the strongest brightness contrast directs attention to the main subject.',
  pct('Subject brightness', 90),
  pct('Background brightness', 30),
  'Does the subject remain distinct in grayscale? Reserve the largest value contrast for the focal point.',
  (g, a, b) => {
    g.r(20, 18, 380, 129, shade(b * 2.55), 7);
    seq(6, (i) => tree(g, 60 + i * 58, 134, 60 + 32 * g.rand(), shade(i === 3 ? a * 2.55 : b * 2.05)));
    return abs(a - b) + ' percentage points of brightness difference';
  },
);
art(
  'Color Scripting',
  'plan the emotional color changes across shots',
  'A color script maps a sequence of scenes to palettes so a story can shift in mood before detailed art is made.',
  R('Turning shot', 1, 6, 4),
  P('Ending', 'Warm|Cold'),
  'Where does the palette turn? Align the color shift with the story beat.',
  (g, k, b) => {
    seq(6, (i) => {
      let x = 24 + 63 * i,
        warm = +(i + 1 >= k) !== b;
      g.r(x, 30, 57, 96, g.grad(0, 30, 0, 126, warm ? pink : lilac, warm ? gold : blue), 5);
      g.d(x + 25, 65, 12, white);
      tree(g, x + 31, 126, 50, ink);
      label(g, x + 29, 139, i + 1);
    });
    return 'Palette changes at shot ' + k;
  },
);
art(
  'Silhouette Readability',
  'recognize a pose from just its outline',
  'A readable silhouette separates important parts of a pose so the action stays clear even at small sizes and without interior detail.',
  R('Arm spread', 0, 70, 46),
  R('Stance', 2, 45, 28),
  'Can you see the arms and legs as separate shapes? Leave negative space around the limbs.',
  (g, a, b) => {
    g.r(44, 12, 332, 140, gold, 5);
    g.d(210, 38, 17, ink);
    g.r(190, 50, 40, 55, ink, 12);
    for (const d of [-1, 1])
      g.p(
        [
          [210 + b * d, 138],
          [210, 89],
          [210, 56],
          [210 + d * a, 93],
        ],
        ink,
        14,
      );
    return a > 32 ? 'Arms separate from torso' : 'Arms merge into the body';
  },
);
const props = subject('world', 'World building');
props(
  'Scale Reference',
  'show how large a building is next to a person',
  'A scale reference is a familiar object of known size placed beside an unfamiliar object so the viewer can judge its dimensions.',
  R('Door height', 2, 6, 3, 'm', 0.5),
  R('Person height', 1, 2, 1.8, 'm', 0.1),
  'Can the viewer judge the size? Include a human for scale.',
  (g, h, p) => {
    g.r(126, 145 - h * 21, 83, h * 21, blue, 4);
    g.d(195, 145 - h * 10, 4, gold);
    g.d(254, 149 - 21 * p, 5, white);
    g.r(249, 154 - 21 * p, 10, 21 * p - 9, white, 5);
    return 'Door is ' + round(h / p) + '× the height of the person';
  },
);
props(
  'Clutter / Props',
  'add detail without blocking the main route',
  'Clutter consists of small props that make a space feel occupied. A clear corridor keeps the route readable and usable.',
  R('Props', 3, 75, 42),
  R('Clearance', 0, 106, 47),
  'Is there a readable path? Scatter props outside the traversal corridor.',
  (g, n, w) => {
    g.r(210 - w, 17, 2 * w, 128, blue + '35', 5);
    seq(n, (i) => {
      const d = i % 2 ? 1 : -1;
      g.r(204 + d * (w + 8 + g.rand() * (166 - w)), 22 + g.rand() * 110, 13, 12, i % 3 ? gold : muted, 3);
    });
    g.arrow(210, 142, 210, 23, mint);
    return w * 2 + ' px route kept clear';
  },
);
