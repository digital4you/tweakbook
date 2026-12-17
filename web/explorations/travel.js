import {
  collection,
  R,
  P,
  seq,
  grid,
  white,
  mint,
  ink,
  gold,
  muted,
  blue,
  round,
  handle,
  cos,
  sin,
  tau,
  abs,
  sqrt,
  circle,
  percent,
  fade,
  mix,
} from './kit.js';
const map = collection('game', 'Reading a map');
const towns = [
  [54, 100],
  [100, 28],
  [191, 86],
  [236, 29],
  [315, 110],
  [379, 61],
];
const roads = [
  [0, 1, 4],
  [0, 2, 6],
  [1, 2, 3],
  [1, 3, 8],
  [2, 3, 4],
  [2, 4, 6],
  [3, 5, 7],
  [4, 5, 4],
];
function network(g, toll, path = []) {
  const n = towns.length,
    d = towns.map((_, i) => towns.map((_, j) => (i === j ? 0 : Infinity)));
  for (const [a, b, w] of roads) {
    const [x, y] = towns[a],
      [u, v] = towns[b];
    d[a][b] = d[b][a] = a === 2 && b === 4 ? toll : w;
    const selected = path.includes(a) && abs(path.indexOf(b) - path.indexOf(a)) === 1 && path.includes(b);
    g.p(
      [
        [x, y],
        [u, v],
      ],
      selected ? mint : muted,
      selected ? 4 : 2,
    );
    g.d((x + u) / 2, (y + v) / 2, 10, ink);
    g.txt(d[a][b], (x + u) / 2, (y + v) / 2, a === 2 && b === 4 ? gold : white, 12);
  }
  for (let k = 0; k < n; k++)
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) d[i][j] = Math.min(d[i][j], d[i][k] + d[k][j]);
  towns.forEach(([x, y], i) => {
    g.d(x, y, 14, path.includes(i) ? mint : blue);
    g.txt('ABCDEF'[i], x, y, ink);
  });
  return d;
}
map(
  'All-pairs shortest paths|Floyd-Warshall algorithm',
  'Find travel costs between every pair of towns',
  'Recalculate the shortest routes when one road gets expensive',
  'All-pairs shortest paths stores the cheapest cost for every possible origin and destination. Floyd-Warshall checks each town in turn as an intermediate stop.',
  'Does changing a single road affect more than one journey? Compute the full distance table and display one source row beneath the map.',
  [R('Road C to E', 1, 20, 7), R('Source town', 1, 6, 2)],
  (g, t, a) => {
    const d = network(g, t, [a - 1]);
    d[a - 1].forEach((v, i) =>
      g.txt('ABCDEF'[i] + ' · ' + v, 55 + i * 62, 144, i === a - 1 ? mint : white, 13),
    );
    return 'Cheapest trips starting at town ' + 'ABCDEF'[a - 1];
  },
);
map(
  'Differential heuristic|Landmark heuristic',
  'Estimate the remaining travel cost using a known landmark',
  'Speed up pathfinding by measuring distances from a third place',
  'A differential heuristic subtracts two precomputed distances to a common landmark. On an undirected graph the absolute difference cannot exceed the shortest trip between the endpoints.',
  'Does any estimate exceed the true route? Compare two landmark distances and show the lower bound for the trip from A.',
  [R('Landmark', 1, 6, 4), R('Destination', 2, 6, 5)],
  (g, l, b) => {
    const d = network(g, 5, [l - 1]),
      p = d[l - 1];
    g.txt(
      'Landmark ' +
        'ABCDEF'[l - 1] +
        ' · A costs ' +
        p[0] +
        ' to reach it, ' +
        'ABCDEF'[b - 1] +
        ' costs ' +
        p[b - 1],
      210,
      143,
      white,
      13,
    );
    return 'Lower bound ' + abs(p[0] - p[b - 1]) + ' · true path cost ' + d[0][b - 1];
  },
  { links: 'a-pathfinding' },
);
map(
  'Early exit search|Goal test',
  'Stop exploring the map once enough resources are found',
  'Find the closest three items without searching the whole world',
  'Early exit stops a search as soon as its goal is settled. Breadth-first search can stop after finding the requested number of targets because it visits tiles in distance order.',
  'Do fewer requested items reduce explored ground? Scan a uniform grid in breadth-first order and stop on the last required pickup.',
  [R('Pickups needed', 1, 6, 3), R('Starting column', 1, 21, 9)],
  (g, k, a) => {
    const targets = [5, 36, 52, 88, 110, 144],
      source = 62 + a;
    const d = (i) => abs((i % 21) - a + 1) + abs(Math.floor(i / 21) - 3),
      items = [...targets].sort((p, q) => d(p) - d(q));
    const boundary = items[k - 1];
    let visited = 0;
    seq(147, (i) => {
      const seen = d(i) < d(boundary) || (d(i) === d(boundary) && i <= boundary),
        x = 30 + (i % 21) * 18,
        y = 23 + 19 * Math.floor(i / 21);
      visited += +seen;
      g.r(x - 8, y - 8, 16, 16, seen ? '#355986' : '#232d45', 2);
      if (targets.includes(i)) g.d(x, y, 5, seen ? gold : muted);
      if (i === source) handle(g, x, y, mint);
    });
    return visited + ' of 147 tiles visited for ' + k + ' pickups';
  },
);
map(
  'Circle tangents|Bitangent path',
  'Thread a straight road between two round obstacles',
  'Find a line that just touches two circular boundaries',
  'A bitangent touches two circles without entering either one. At each contact the radius is perpendicular to the tangent, giving a smooth place to join a route around an obstacle.',
  'Do both radii meet the shared line at right angles? Compute the common external or internal tangents and mark the contact points.',
  [R('Right radius', 12, 66, 55, 'px'), P('Type', 'External|Internal')],
  (g, r, k) => {
    const a = 45,
      b = k ? -r : r,
      nx = (a - b) / 208;
    for (const [x, s] of [
      [106, a],
      [314, r],
    ]) {
      g.d(x, 79, s, blue + '33');
      g.p(circle(x, 79, s), blue, 2);
    }
    for (const side of [-1, 1]) {
      const ny = side * sqrt(1 - nx * nx),
        u = [106 + nx * a, 79 + ny * a],
        v = [314 + nx * b, 79 + ny * b];
      g.p([[106, 79], u], muted, 1);
      g.p([[314, 79], v], muted, 1);
      g.p([u, v], mint, 2);
      g.d(...u, 4, gold);
      g.d(...v, 4, gold);
    }
    return 'Straight tangent length ' + round(208 * sqrt(1 - nx * nx)) + ' px';
  },
);
map(
  'Biarc',
  'Join two curved road sections without a kink',
  'Make an S turn from two circular arcs',
  'A biarc joins two circular arcs with a shared tangent at the meeting point. The direction stays continuous even when the turning radius changes.',
  'Do both arcs point the same way at the joint? Join opposite bends at a horizontal tangent and adjust the two radii independently.',
  [R('First radius', 28, 168, 140, 'px'), R('Second radius', 28, 168, 75, 'px')],
  (g, a, b) => {
    const u = circle(210, 79 - a, a, 40, tau / 4 + 0.93, -0.93),
      v = circle(210, 79 + b, b, 40, -tau / 4, 0.93);
    g.p([...u, ...v], '#43526b', 18);
    g.p(u, blue, 3);
    g.p(v, gold, 3);
    g.r(151, 78, 118, 2, white);
    handle(g, 210, 79);
    return 'Shared direction · total length ' + round(0.93 * (a + b)) + ' px';
  },
);
map(
  'Arc length parameterization|Constant speed path',
  'Space markers equally around a curved road',
  'Stop an object speeding up in the bends of a curve',
  'Arc length parameterization chooses positions by distance along a curve. Equal time steps then cover equal lengths even when the original curve parameter has uneven speed.',
  'Do the dots keep their separation through the bend? Accumulate short segment lengths and invert that table for regularly spaced samples.',
  [R('Markers', 4, 22, 13), P('Step by', 'Parameter|Distance', 1)],
  (g, n, d) => {
    const curve = (t) => [29 + 365 * t * t, 113 - 88 * sin(Math.PI * t * 1.1)];
    const pts = seq(401, (i) => curve(i / 400)),
      len = [0];
    for (let i = 1; i < pts.length; i++)
      len.push(len[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    g.p(pts, muted, 3);
    seq(n, (i) => {
      const f = i / (n - 1);
      const j = d ? len.findIndex((v) => v >= len[400] * f) : Math.round(f * 400);
      g.d(...pts[j], 5, gold);
    });
    return d
      ? round(len[400] / (n - 1)) + ' px between samples along curve'
      : 'Equal parameter steps · uneven travel';
  },
);
const terrain = collection('world', 'Continuous terrain');
function gradient(x, y) {
  const i = Math.floor(x),
    j = Math.floor(y),
    u = x - i,
    v = y - j,
    s = (t) => t ** 3 * (t * (t * 6 - 15) + 10);
  function dot(a, b) {
    const k = sin(a * 134.7 + b * 89.5) * 1707;
    return (x - a) * cos(k) + (y - b) * sin(k);
  }
  return mix(mix(dot(i, j), dot(i + 1, j), s(u)), mix(dot(i, j + 1), dot(i + 1, j + 1), s(u)), s(v));
}
terrain(
  'Perlin noise|Gradient noise',
  'Make smooth random hills without hard tile seams',
  'Replace random pixel static with rolling terrain',
  'Perlin noise assigns a direction to each grid corner. Blending the projections from nearby corners gives smoothly changing random values that can drive terrain height.',
  'Do the elevations flow across grid lines? Use seeded gradient directions and a quintic fade between neighboring grid cells.',
  [R('Frequency', 1, 12, 5), R('Map offset', 0, 80, 19)],
  (g, n, s) => {
    grid(130, 48, (i, j) => {
      const h = gradient((i * n) / 95 + s / 10, (j * n) / 95);
      g.r(
        15 + i * 3,
        7 + j * 3,
        3.2,
        3.2,
        h < -0.14 ? '#205886' : h < -0.08 ? '#f5d599' : h < 0.14 ? '#4b9275' : h < 0.33 ? '#846d69' : white,
      );
    });
    return n + ' lattice intervals per 95 columns';
  },
);
terrain(
  'Lacunarity',
  'Change the size gap between layers of terrain detail',
  'Make the small bumps much finer than the mountain shapes',
  'Lacunarity multiplies spatial frequency from one noise layer to the next. A large multiplier adds fine detail quickly, whereas a small one keeps neighboring layers similar in size.',
  'Do the broad hills stay in place? Vary the frequency ratio across octaves while halving amplitude at each step.',
  [R('Ratio', 1.2, 3, 2, '×', 0.1), R('Layers', 1, 5, 4)],
  (g, l, n) => {
    for (let k = n; k >= 1; k--) {
      const p = seq(389, (i) => [
        16 + i,
        77 - 30 * seq(k, (j) => gradient((i / 104) * l ** j, 0.81) / 2 ** j).reduce((s, v) => s + v, 0) * 1.9,
      ]);
      if (k === n) g.p([[16, 148], ...p, [404, 148]], blue + '24', 0);
      g.p(p, k === 1 ? gold : mint, k === n ? 2 : 1);
    }
    return 'Finest frequency ' + round(l ** (n - 1)) + '× the gold base';
  },
  { links: 'fractal-brownian-motion' },
);
terrain(
  'Rain shadow',
  'Put a dry valley on the far side of a mountain',
  'Why one side of a ridge is green and the other is dry',
  'A rain shadow forms when air rises over a mountain, sheds moisture and descends drier on the other side. Reversing prevailing wind swaps the wet and dry slopes.',
  'Does the wet side face the wind? Remove moisture in proportion to ascent, then color the descending slope by the remaining moisture.',
  [R('Mountain height', 18, 96, 79, 'px'), P('Wind', 'Eastward|Westward')],
  (g, h, k) => {
    let water = 100,
      prev = 0;
    for (let i = 0; i < 190; i++) {
      const x = k ? 400 - i * 2 : 20 + i * 2,
        y = h * Math.exp(-(((i - 91) / 37) ** 2)),
        rise = Math.max(0, y - prev);
      water -= rise * 0.9;
      prev = y;
      g.r(x, 137 - y, 2.2, y + 15, water > 52 ? '#48ad88' : '#db985f');
      if (rise > 0.22 && i % 4 === 0)
        g.p(
          [
            [x + 2, 122 - y - 6 * rise],
            [x, 122 - y],
          ],
          blue,
          2,
        );
    }
    g.arrow(k ? 380 : 40, 18, k ? 40 : 380, 18, white);
    return 'Illustrative moisture remaining · ' + round(water) + '%';
  },
);
const sphere = collection('graphics', 'Spherical grids');
sphere(
  'Cube sphere|Cubed sphere',
  'Wrap six square grids around a world',
  'Avoid tiny tiles at the poles of a planet',
  'A cube sphere projects the six faces of a subdivided cube outward onto a sphere. Using six local square grids avoids the singular poles of a latitude-longitude mesh.',
  'Do the face edges still meet after projection? Normalize cube-face points toward a unit sphere and draw the visible grid lines.',
  [R('Face divisions', 2, 14, 6), percent('Projection', 92)],
  (g, n, d) => {
    for (let a = 0; a < 3; a++)
      for (const sign of [-1, 1])
        for (let j = 0; j <= n; j++)
          for (let order = 0; order < 2; order++) {
            let path = [];
            for (let i = 0; i <= 60; i++) {
              const p = [sign, (2 * j) / n - 1, (2 * i) / 60 - 1];
              if (order) p.push(p.splice(1, 1)[0]);
              const x = p[a],
                y = p[(a + 1) % 3],
                z = p[(a + 2) % 3],
                u = 0.8 * x + 0.6 * z,
                w = -0.6 * x + 0.8 * z;
              const r = mix(43, 71 / Math.hypot(x, y, z), d / 100);
              if (w * 0.916 + y * 0.4 >= 0) path.push([210 + u * r, 79 + (0.916 * y - 0.4 * w) * r]);
            }
            if (path.length) g.p(path, [mint, blue, gold][a], 1.4);
          }
    return 6 * n * n + ' cells on six connected faces';
  },
);
sphere(
  'Fibonacci sphere|Golden angle sampling',
  'Distribute points around a globe without polar clusters',
  'Space dots evenly over a ball',
  'A Fibonacci sphere places points at equal height increments and rotates each by the golden angle. The resulting spiral covers the sphere without stacking points at the poles.',
  'Do the points cover the globe without forming columns? Space heights uniformly and compare the golden angle with a rational fraction of a turn.',
  [R('Points', 24, 800, 310), P('Rotation', 'Golden angle|Quarter turn|One tenth')],
  (g, n, k) => {
    g.d(210, 79, 72, ink);
    const step = [(3 - sqrt(5)) / 2, 0.25, 0.1][k];
    const pts = seq(n, (i) => {
      const y = 1 - ((i + 0.5) * 2) / n,
        r = sqrt(1 - y * y);
      return [r * cos(i * tau * step), y, r * sin(i * tau * step)];
    });
    pts
      .sort((a, b) => a[2] - b[2])
      .forEach(([x, y, z]) => g.d(210 + 72 * x, 79 + 72 * y, 1.9 + z, fade(mint, 0.58 + z * 0.4)));
    return n + ' points · ' + round(360 * step) + '° per point';
  },
);
