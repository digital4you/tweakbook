import {
  collection,
  R,
  seq,
  white,
  mint,
  gold,
  muted,
  blue,
  lilac,
  palette,
  round,
  handle,
  mix,
  abs,
  sqrt,
  circle,
  percent,
  fade,
  clip,
} from './kit.js';
const add = collection('world', 'Polygonal maps');
function sites(g, n) {
  return seq(n, () => [28 + 364 * g.rand(), 15 + 126 * g.rand()]);
}
const dist2 = (a, b) => (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2;
// Small point sets allow a direct empty-circumcircle test with no triangulation dependency.
function triangulate(points) {
  const tris = [];
  for (let i = 0; i < points.length; i++)
    for (let j = i + 1; j < points.length; j++)
      for (let k = j + 1; k < points.length; k++) {
        const a = points[i],
          u = points[j][0] - a[0],
          v = points[j][1] - a[1],
          x = points[k][0] - a[0],
          y = points[k][1] - a[1];
        const d = 2 * (u * y - x * v);
        if (abs(d) < 1e-5) continue;
        const b = u * u + v * v,
          c = x * x + y * y,
          center = [a[0] + (b * y - c * v) / d, a[1] + (u * c - x * b) / d],
          r2 = dist2(a, center);
        if (points.some((p) => dist2(p, center) < r2 - 1e-5)) continue;
        tris.push({ corners: [a, points[j], points[k]], center, r: sqrt(r2) });
      }
  return tris;
}
function mesh(g, triangles) {
  for (const { corners: p } of triangles) g.p([...p, p[0]], blue + 'ac', 1.5);
}
const xy = [R('Point X', 18, 402, 206, 'px'), R('Point Y', 12, 144, 70, 'px')];
const drag = { tip: 'Drag the gold point across an edge to change its neighbors.', point: (x, y) => [x, y] };
add(
  'Delaunay triangulation|Empty circumcircle',
  'Connect scattered points into a triangular map',
  'Rebuild the triangles around a moving vertex',
  'A Delaunay triangulation connects sites so no other site lies inside a triangle’s circumcircle. Moving one site can flip an edge between neighboring triangles.',
  'Does the marked circle stay empty of other points? Recompute the triangulation and show a circumcircle touching all three vertices of one affected face.',
  xy,
  (g, x, y) => {
    const active = [x, y],
      pts = [active, ...sites(g, 14)],
      tris = triangulate(pts);
    const picked = tris.filter((t) => t.corners.includes(active)).sort((a, b) => a.r - b.r)[0];
    clip(g, 0, 0, 420, 153, () => {
      mesh(g, tris);
      if (picked) {
        g.p(picked.corners, gold + '4e', 0);
        g.p(circle(...picked.center, picked.r), gold, 2);
      }
      pts.forEach((p) => g.d(...p, 3.3, mint));
      handle(g, x, y, gold);
    });
    return (
      tris.length + ' triangles · ' + (picked ? 'radius ' + round(picked.r) + ' px' : 'coincident point')
    );
  },
  drag,
);
add(
  'Voronoi dual graph|Delaunay duality',
  'Join neighboring triangle centers to trace cell borders',
  'How do triangles turn into a polygon map',
  'The dual of a Delaunay mesh connects circumcenters of neighboring triangles. Each shared edge produces a Voronoi border equidistant from its two sites.',
  'Does every interior border cross the shared edge at right angles? Link adjacent triangle circumcenters and overlay the original mesh for comparison.',
  [R('Sites', 7, 32, 22), percent('Mesh opacity', 42)],
  (g, n, f) => {
    const pts = sites(g, n),
      tris = triangulate(pts);
    let count = 0;
    g.ctx.globalAlpha = f / 100;
    mesh(g, tris);
    g.ctx.globalAlpha = 1;
    clip(g, 12, 8, 396, 145, () => {
      for (const [i, t] of tris.entries())
        for (const other of tris.slice(i + 1)) {
          if (t.corners.filter((p) => other.corners.includes(p)).length === 2) {
            g.p([t.center, other.center], mint, 2);
            count++;
          }
        }
      pts.forEach((p) => g.d(...p, 3, gold));
    });
    return count + ' interior dual edges · gold sites';
  },
  { links: 'delaunay-triangulation voronoi-pattern' },
);
add(
  'Half-edge mesh|Directed edge',
  'Walk from one triangular face into its neighbor',
  'Find the opposite side of a mesh edge',
  'A half-edge represents one direction along a face boundary. Its next link walks around that face and its twin crosses to the adjacent face if one exists.',
  'Does the twin point in the opposite direction? Mark a directed edge, its successor and the reverse edge of the neighboring triangle.',
  [R('Face index', 0, 11, 4), R('Side', 1, 3, 2)],
  (g, a, b) => {
    const tris = triangulate(sites(g, 17));
    mesh(g, tris);
    const p = tris[a].corners,
      u = p[b - 1],
      v = p[b % 3],
      w = p[(b + 1) % 3];
    const twin = tris.find((t) => t.corners !== p && t.corners.includes(u) && t.corners.includes(v));
    g.p(p, gold + '52', 0);
    g.arrow(...u, ...v, gold);
    g.arrow(...v, ...w, white);
    if (twin) {
      g.p(twin.corners, mint + '66', 0);
      g.arrow(v[0] + 3, v[1] + 4, u[0] + 3, u[1] + 4, mint);
    }
    return twin ? 'Gold edge · white next · green twin' : 'Boundary edge · no twin face';
  },
  { actions: [['Next edge', (a, b) => [a, (b % 3) + 1]]] },
);
function partition(pts, w, h) {
  return seq(w * h, (i) => {
    const p = [(((i % w) + 0.5) * 396) / w + 12, ((Math.floor(i / w) + 0.5) * 142) / h + 9];
    let best = Infinity,
      id = 0;
    for (let k = 0; k < pts.length; k++) {
      const d = dist2(p, pts[k]);
      if (d < best) {
        best = d;
        id = k;
      }
    }
    return id;
  });
}
add(
  'Lloyd relaxation|Centroidal Voronoi',
  'Even out clustered points without arranging them in rows',
  'Smooth irregular map regions into similar sized cells',
  'Lloyd relaxation moves each site toward the center of its Voronoi cell. Repeating the process redistributes crowded sites into empty space.',
  'Do sites spread into large gaps? Reassign a grid of samples to the nearest site, then move each site to the average position of its samples.',
  [R('Sites', 6, 42, 26), R('Iterations', 0, 9, 3)],
  (g, n, k) => {
    const pts = sites(g, n),
      original = pts.map((p) => p.slice());
    let cells;
    for (let step = 0; step <= k; step++) {
      cells = partition(pts, 99, 36);
      if (step === k) break;
      const sum = seq(n, () => [0, 0, 0]);
      cells.forEach((id, i) => {
        sum[id][0] += 14 + (i % 99) * 4;
        sum[id][1] += 9 + ((Math.floor(i / 99) + 0.5) * 142) / 36;
        sum[id][2]++;
      });
      sum.forEach(([x, y, c], i) => {
        if (c) pts[i] = [x / c, y / c];
      });
    }
    cells.forEach((s, i) =>
      g.r(12 + (i % 99) * 4, 9 + (Math.floor(i / 99) * 142) / 36, 4.2, 4.2, fade(palette[s % 5], 0.43)),
    );
    pts.forEach((p, i) => {
      g.p([original[i], p], white, 1);
      g.d(...p, 3, gold);
    });
    return k + ' redistribution steps · lines mark displacement';
  },
  {
    actions: [
      ['Scatter', [null, 0]],
      ['Relax', (n, k) => [n, k + 1]],
    ],
  },
);
add(
  'Poisson disk sampling|Minimum separation sampling',
  'Scatter trees but keep a clear gap around each one',
  'Place random objects without letting them overlap',
  'Poisson disk sampling accepts points only when they are far enough from every previous point. This gives irregular placement without tight clusters.',
  'Does every pair respect the minimum spacing? Reject candidates inside the chosen clearance and show a half-distance ring around accepted points.',
  [R('Minimum gap', 8, 46, 26, 'px'), R('Attempts', 25, 500, 225, '', 5)],
  (g, d, n) => {
    const pts = [];
    for (const p of sites(g, n)) {
      if (pts.every((q) => dist2(p, q) >= d * d)) pts.push(p);
    }
    for (const p of pts) {
      g.d(...p, d / 2, mint + '24');
      g.p(circle(...p, d / 2, 24), mint + '66', 1);
      g.d(...p, 2.5, white);
    }
    return pts.length + ' placements · ' + (n - pts.length) + ' rejected';
  },
  { links: 'blue-noise procedural-scattering' },
);
add(
  'Noisy edges|Midpoint displacement',
  'Make a straight map boundary look like a natural coastline',
  'Roughen a border without leaving gaps between regions',
  'Midpoint displacement splits an edge and offsets its middle. Smaller displacements on later subdivisions turn a straight boundary into an irregular shared coastline.',
  'Do both regions still meet along one border? Recursively split the coastline and reuse the same displaced vertices on both sides.',
  [R('Levels', 0, 8, 6), R('Initial deviation', 4, 38, 29, 'px')],
  (g, n, d) => {
    let pts = [
      [0, 79],
      [420, 79],
    ];
    for (let k = 0; k < n; k++) {
      const out = [pts[0]];
      for (let i = 1; i < pts.length; i++) {
        const [x, y] = pts[i - 1],
          [u, v] = pts[i];
        out.push([(x + u) / 2, (y + v) / 2 + (2 * g.rand() - 1) * d * 0.49 ** k], pts[i]);
      }
      pts = out;
    }
    g.r(0, 0, 420, 154, g.grad(0, 0, 0, 154, '#4c8774', '#1a473c'));
    g.p([[0, 154], ...pts, [420, 154]], '#295793', 0);
    g.p(pts, '#88bbbe', 8);
    g.p(pts, '#ffe0a1', 3);
    return pts.length - 1 + ' shared coastal segments';
  },
);
add(
  'Chaikin subdivision|Corner cutting',
  'Round a jagged path by cutting its corners',
  'Smooth a polygon without drawing curve handles',
  'Chaikin subdivision replaces each corner by two points on its adjacent edges. Each pass cuts away smaller corners and approaches a smooth curve.',
  'Does the outline soften while staying inside the original polygon? Cut the same fraction from both ends of each segment and reconnect the resulting points.',
  [R('Passes', 0, 5, 2), R('Cut fraction', 5, 40, 25, '%')],
  (g, n, f) => {
    let pts = [
      [32, 104],
      [87, 15],
      [192, 69],
      [284, 13],
      [390, 127],
      [157, 146],
    ];
    g.p([...pts, pts[0]], muted, 1, [4, 4]);
    for (let i = 0; i < n; i++)
      pts = pts.flatMap((p, j) =>
        [f / 100, 1 - f / 100].map((t) => p.map((a, k) => mix(a, pts[(j + 1) % pts.length][k], t))),
      );
    g.p(pts, lilac + '44', 0);
    g.p([...pts, pts[0]], lilac, 3);
    pts.forEach((p) => g.d(...p, 2, white));
    return pts.length + ' vertices after ' + n + ' passes';
  },
);
