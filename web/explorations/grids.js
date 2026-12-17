import {
  collection,
  grid,
  R,
  P,
  seq,
  circle,
  white,
  mint,
  ink,
  gold,
  muted,
  blue,
  pink,
  lilac,
  handle,
  tau,
  abs,
  round,
} from './kit.js';
const hex = collection('game', 'Hexagonal grids');
const size = 13,
  width = size * Math.sqrt(3);
const pt = (q, r) => [210 + width * (q + r / 2), 80 + 1.5 * size * r];
function hexes(g, draw) {
  grid(21, 7, (a, b) => {
    const r = b - 3,
      q = a - 10 - Math.floor(r / 2),
      [x, y] = pt(q, r);
    if (x < 14 || x > 406) return;
    const c = draw(q, r);
    const shape = circle(x, y, 12.3, 6, tau / 12);
    g.p(shape, c || '#26304a', 0);
    g.p(shape, c ? white + '88' : muted + '40', 1);
  });
}
const qr = [R('Column q', -6, 6, 3), R('Row r', -3, 3, -2)];
const target = {
  tip: 'Drag the highlighted hex to a new grid position.',
  point: (x, y) => {
    const r = Math.round((y - 80) / 19.5);
    return [Math.round((x - 210) / width - r / 2), r];
  },
};
const distance = (q, r) => Math.max(abs(q), abs(r), abs(q + r));
hex(
  'Axial coordinates|Cube coordinates',
  'Locate a hex tile with two slanted axes',
  'Number a honeycomb without shifting every other row',
  'Axial coordinates count steps along two hex grid directions. The third cube coordinate is the negative sum of those counts, so all three add to zero.',
  'Do all three values add to zero after each drag? Draw the three coordinate lines through the chosen tile and label q, r and s.',
  qr,
  (g, q, r) => {
    hexes(g, (a, b) => (a === q ? blue : b === r ? mint : a + b === q + r ? lilac : null));
    handle(g, ...pt(q, r));
    return 'q = ' + q + '    r = ' + r + '    s = ' + (-q - r);
  },
  target,
);
hex(
  'Hex distance|Hexagonal Manhattan distance',
  'Count moves between two hex tiles',
  'How far can a piece move across a hex board',
  'Hex distance counts the fewest edge crossings between two tiles on an open hex grid. It is the largest absolute change among the three cube coordinates.',
  'Does one neighbor always cost one step? Highlight the shortest chain of neighboring tiles between the center and the selected hex.',
  qr,
  (g, q, r) => {
    const d = distance(q, r);
    let a = 0,
      b = 0;
    const points = [pt(0, 0)];
    while (distance(q - a, r - b)) {
      const [u, v] = [
        [1, 0],
        [1, -1],
        [0, -1],
        [-1, 0],
        [-1, 1],
        [0, 1],
      ].find(([u, v]) => distance(q - a - u, r - b - v) < distance(q - a, r - b));
      a += u;
      b += v;
      points.push(pt(a, b));
    }
    hexes(g, (x, y) => (distance(x, y) === d ? blue + '99' : null));
    g.p(points, mint, 3);
    points.forEach((p) => g.d(...p, 4, white));
    handle(g, ...pt(q, r), gold);
    return d + ' edge crossings from the center';
  },
  target,
);
hex(
  'Hex rings and spirals|Hex radius',
  'Reveal neighbors one ring at a time on a honeycomb',
  'Select tiles within a movement radius around a unit',
  'A hex ring contains the tiles exactly one chosen distance from a center. Traversing successive rings in order forms a spiral that visits nearby tiles first.',
  'Does ring n have six times n tiles for n above zero? Walk each of the six sides in order and highlight the most recent step.',
  [R('Outer ring', 1, 3, 3), R('Ring progress', 0, 100, 69, '%')],
  (g, n, p) => {
    const points = [];
    for (let r = 1; r <= n; r++) {
      let x = -r,
        y = r;
      for (const [a, b] of [
        [1, 0],
        [1, -1],
        [0, -1],
        [-1, 0],
        [-1, 1],
        [0, 1],
      ])
        for (let i = 0; i < r; i++) {
          points.push(pt(x, y));
          x += a;
          y += b;
        }
    }
    const path = [pt(0, 0), ...points.slice(0, 3 * n * (n - 1) + Math.round((n * 6 * p) / 100))];
    hexes(g, (x, y) => (distance(x, y) === n ? lilac + '80' : null));
    g.p(path, gold, 2);
    handle(g, ...path.at(-1));
    return path.length + ' tiles visited · ' + 6 * n + ' in the outer ring';
  },
);
hex(
  'Hex rotation',
  'Turn a pattern around a hex tile in sixty degree steps',
  'Rotate a formation without distorting its grid shape',
  'A hex grid rotation permutes and negates cube coordinates. A 60 degree turn maps every tile to another tile at exactly the same distance from the pivot.',
  'Do six turns restore the original pattern? Rotate an asymmetric group of tiles in exact sixth turns about its anchor.',
  [R('Turns', 0, 6, 2), R('Pivot column', -4, 4, 0)],
  (g, n, p) => {
    const pattern = [
      [1, 0],
      [2, 0],
      [3, 0],
      [2, -1],
    ];
    const result = pattern.map(([x, y]) => {
      for (let i = 0; i < n; i++) [x, y] = [-y, x + y];
      return [x, y];
    });
    const has = (points, x, y) => points.some(([a, b]) => a === x - p && b === y);
    hexes(g, (x, y) => (has(result, x, y) ? mint : has(pattern, x, y) ? muted : null));
    handle(g, ...pt(p, 0), gold);
    return n * 60 + '° clockwise around the gold pivot';
  },
  { actions: [['Rotate 60°', (n) => [(n + 1) % 6]]] },
);
hex(
  'Offset coordinates|Odd-row offset',
  'Store a honeycomb in a rectangular array',
  'Shift alternate rows of a grid by half a tile',
  'Offset coordinates number hexes by column and row like a table. Shifting alternate rows or columns creates six neighbors while preserving rectangular storage.',
  'Which rows or columns start half a tile later? Show the offset direction and numbered cells around a selected index.',
  [P('Shift', 'Odd rows|Odd columns'), R('Cell index', 0, 29, 14)],
  (g, a, n) => {
    grid(10, 3, (i, j) => {
      const x = 40 + i * 36 + (!a && j % 2 ? 18 : 0),
        y = 36 + j * 38 + (a && i % 2 ? 18 : 0);
      const index = j * 10 + i;
      g.p(circle(x, y, 20, 6, a ? 0 : tau / 12), n === index ? gold : '#334865', 0);
      g.txt(index, x, y, n === index ? ink : white, 13);
    });
    return 'Entry ' + n + ' · column ' + (n % 10) + ', row ' + Math.floor(n / 10);
  },
);
hex(
  'Doubled coordinates|Double-width coordinates',
  'Number hexes without offsetting alternate rows in code',
  'Use even and odd column numbers to align a honeycomb',
  'Doubled coordinates skip every other column in each row. The gaps alternate by row so all six neighbors can be reached with fixed coordinate offsets.',
  'Does every valid tile have an even coordinate sum? Store a hex at column 2q+r and row r. Highlight valid neighbors without a row parity branch.',
  qr,
  (g, q, r) => {
    hexes(g, (x, y) => (distance(x - q, y - r) === 1 ? mint : x === q && y === r ? gold : null));
    for (let j = -3; j <= 3; j++)
      for (let i = -9; i <= 9; i++) {
        const [x, y] = pt(i, j);
        if (x >= 14 && x <= 406) g.txt(i * 2 + j, x, y, distance(q - i, r - j) <= 1 ? ink : muted, 10);
      }
    return 'Doubled column ' + (2 * q + r) + ' · row ' + r + ' · green neighbors';
  },
  target,
);
function cubeRound(q, r) {
  const z = -q - r;
  let x = Math.round(q),
    y = Math.round(r),
    w = Math.round(z);
  const dx = abs(x - q),
    dy = abs(y - r),
    dz = abs(w - z);
  if (dx > dy && dx > dz) x = -y - w;
  else if (dy > dz) y = -x - w;
  return [x, y];
}
hex(
  'Hex picking|Cube rounding',
  'Select the hex directly beneath my cursor',
  'Turn a screen position into the nearest tile on a hex map',
  'Hex picking reverses the grid projection, then rounds the three cube coordinates together. Correcting the largest rounding error keeps the tile valid at sloping boundaries.',
  'Does the selected tile change precisely at its edge? Convert the pointer to fractional axial coordinates and apply cube rounding.',
  [R('Pointer X', 42, 378, 252, 'px'), R('Pointer Y', 19, 141, 51, 'px')],
  (g, x, y) => {
    const b = (y - 80) / 19.5,
      a = (x - 210) / width - b / 2,
      [q, r] = cubeRound(a, b);
    hexes(g, (i, j) => (i === q && j === r ? mint : null));
    handle(g, x, y, gold);
    return '(' + round(a) + ', ' + round(b) + ') → tile (' + q + ', ' + r + ')';
  },
  { tip: 'Trace the sloping boundary between two hexagons.', point: (x, y) => [x, y] },
);
hex(
  'Hex line drawing',
  'Aim a straight beam across a honeycomb map',
  'Choose which hexes a shot passes through',
  'Hex line drawing interpolates between tile centers in cube space and rounds each step back to the grid. A tiny bias resolves ties where the beam runs along an edge.',
  'Does the sequence follow the straight beam without a gap? Sample one position per hex of distance and round cube coordinates consistently.',
  qr,
  (g, q, r) => {
    const d = distance(q, r),
      line = seq(d + 1, (i) => cubeRound((q * i) / (d || 1) + 1e-6, (r * i) / (d || 1) + 1e-6));
    hexes(g, (x, y) => (line.some(([a, b]) => a === x && b === y) ? blue : null));
    g.p([pt(0, 0), pt(q, r)], white, 2);
    handle(g, ...pt(q, r), gold);
    return line.length + ' tiles including both endpoints';
  },
  target,
);
const line = collection('game', 'Grid geometry');
const coords = [R('End column', 1, 16, 13), R('End row', 0, 6, 1)];
const drag = {
  tip: 'Move the far endpoint across the tiles.',
  point: (x, y) => [(x - 34) / 22, (y - 15) / 22],
};
function tiles(g, f) {
  grid(17, 7, (x, y) => g.r(24 + x * 22, 5 + y * 22, 20, 20, f(x, y) || '#2a3752', 3));
}
line(
  'Supercover line|Grid traversal',
  'Highlight every square a diagonal laser crosses',
  'Find thin walls a line might skip between squares',
  'A supercover line includes every cell touched by a segment, even when the line clips a corner. This catches obstacles that a thin pixel line can skip.',
  'Does a corner crossing include both adjacent tiles? Include a cell whenever the segment intersects its closed square.',
  coords,
  (g, a, b) => {
    let count = 0;
    tiles(g, (x, y) => {
      const touch = x <= a && y <= b && abs(x * b - y * a) <= (a + b) / 2;
      if (touch) count++;
      return touch ? blue + 'bb' : null;
    });
    g.p(
      [
        [34, 15],
        [34 + a * 22, 15 + b * 22],
      ],
      gold,
      2,
    );
    handle(g, 34 + a * 22, 15 + b * 22);
    return count + ' squares touched, including corners';
  },
  drag,
);
line(
  'Line rasterization|Grid line drawing',
  'Draw a thin diagonal with square pixels',
  'Pick the closest tile at each step along a straight line',
  'Line rasterization turns a continuous segment into discrete pixels. Sampling along its longer axis and rounding the other coordinate makes a one-pixel staircase.',
  'Is each step at most one cell away on either axis? Interpolate between endpoints in equal steps and round to the closest cell.',
  coords,
  (g, a, b) => {
    const n = Math.max(a, b);
    tiles(g, (x, y) =>
      (a >= b ? x <= a && Math.round((x * b) / a) === y : y <= b && Math.round((y * a) / b) === x)
        ? mint
        : null,
    );
    g.p(
      [
        [34, 15],
        [34 + a * 22, 15 + b * 22],
      ],
      gold,
      2,
    );
    handle(g, 34 + a * 22, 15 + b * 22);
    return n + 1 + ' pixels · ' + (a >= b ? 'horizontal' : 'vertical') + ' stepping';
  },
  drag,
);
line(
  'Grid circle|Disk rasterization',
  'Draw a round blast area on a square board',
  'Which squares fit inside a circular area of effect',
  'A grid circle approximates a disk by checking each tile center against a radius. A narrow distance band near that radius gives just the rim.',
  'Does a half-tile change add or remove an entire row? Compare center distance with the radius and exclude the inner disk for an outline.',
  [R('Radius', 1, 4, 3, ' tiles', 0.25), R('Inner radius fraction', 0, 95, 65, '%')],
  (g, r, f) => {
    let n = 0;
    tiles(g, (x, y) => {
      const d = Math.hypot(x - 8, y - 3);
      if (d <= r && d >= (r * f) / 100) {
        n++;
        return lilac;
      }
    });
    g.p(circle(210, 81, 22 * r), gold, 2);
    return n + ' tile centers selected';
  },
);
line(
  'Grid duality|Dual graph',
  'Swap tiles and junctions on a game board',
  'Build a road network between the centers of neighboring cells',
  'A dual graph places a vertex in each map region and connects vertices across shared edges. A wall on an edge removes one connection between centers.',
  'Does the blocked boundary remove exactly one link? Overlay the dual network and cut the connection across the highlighted wall.',
  [R('Wall column', 1, 8, 4), R('Wall row', 1, 3, 2)],
  (g, a, b) => {
    grid(9, 3, (x, y) => {
      const u = 30 + 45 * x,
        v = 34 + 45 * y;
      g.r(u - 22.5, v - 22.5, 45, 45, null, 0, muted);
      if (x < 8 && (x !== a - 1 || y !== b - 1)) g.r(u, v - 1, 45, 2, mint);
      if (y < 2) g.r(u - 1, v, 2, 45, mint);
      g.d(u, v, 5, white);
    });
    g.r(4 + 45 * a, 11 + 45 * (b - 1), 7, 45, pink, 3);
    return '27 regions · one missing link across the red wall';
  },
);
