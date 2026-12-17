import {
  collection,
  grid,
  R,
  seq,
  handle,
  fade,
  white,
  mint,
  ink,
  gold,
  muted,
  blue,
  pink,
  lilac,
  glow,
  clip,
  clamp,
  tau,
} from './kit.js';
const sight = collection('game', 'Visibility and cover');
const walls = [
  [92, 25, 92, 98],
  [92, 98, 144, 98],
  [223, 60, 223, 140],
  [295, 75, 365, 75],
  [300, 75, 300, 113],
];
const edges = [...walls, [12, 8, 408, 8], [408, 8, 408, 151], [408, 151, 12, 151], [12, 151, 12, 8]];
function ray(x, y, a) {
  const u = Math.cos(a),
    v = Math.sin(a);
  let t = 600;
  for (const [x1, y1, x2, y2] of edges) {
    const dx = x2 - x1,
      dy = y2 - y1,
      det = u * dy - v * dx;
    if (Math.abs(det) < 1e-9) continue;
    const s = ((x1 - x) * v - (y1 - y) * u) / det;
    const d = ((x1 - x) * dy - (y1 - y) * dx) / det;
    if (s >= 0 && s <= 1 && d > 0) t = Math.min(t, d);
  }
  return [x + u * t, y + v * t];
}
function room(g) {
  for (const [a, b, c, d] of edges)
    g.p(
      [
        [a, b],
        [c, d],
      ],
      white,
      3,
    );
}
const position = [R('Light X', 16, 404, 172, 'px'), R('Light Y', 12, 147, 62, 'px')];
sight(
  'Visibility polygon|2D visibility',
  'Light a room from a movable torch and leave the space behind walls dark',
  'See which corners the player can see around',
  'A visibility polygon outlines everything visible from one point. Rays stop at the nearest wall, so moving the light changes the shadow behind each corner.',
  'Does every shadow start at an obstacle? Cast rays just to either side of each wall endpoint, sort the hits by angle and fill the visible region.',
  position,
  (g, x, y) => {
    const angles = edges
      .flatMap(([a, b, c, d]) => [Math.atan2(b - y, a - x), Math.atan2(d - y, c - x)])
      .flatMap((a) => [a - 1e-5, a + 1e-5])
      .sort((a, b) => a - b);
    const hits = angles.map((a) => ray(x, y, a));
    g.p(hits, g.grad(0, 0, 420, 145, '#9d603f', gold, '#a25937'), 0);
    for (const hit of hits) g.p([[x, y], hit], '#fff7dc48', 1);
    room(g);
    clip(g, 12, 8, 396, 143, () => glow(g, x, y, 36));
    handle(g, x, y);
    return 'Light at (' + x + ', ' + y + ') · shadows follow the wall ends';
  },
  { tip: 'Drag the light around the corners of the room.', point: (x, y) => [x, y], links: 'fog-of-war' },
);
sight(
  'Angular sweep|Rotational sweep',
  'Turn a beam to find the next wall it hits',
  'Trace a field of view one angle at a time',
  'An angular sweep rotates a ray around a point. At wall endpoints it updates which segments cross the ray, revealing where the nearest boundary changes.',
  'Does the nearest wall change at a corner? Sweep clockwise from the right and mark every angle where a segment starts or ends.',
  [R('Rotation', 0, 360, 154, '°'), R('Origin X', 110, 280, 185, 'px')],
  (g, a, x) => {
    const t = (tau * a) / 360,
      hit = ray(x, 46, t);
    g.p([[x, 46], ...seq(a + 1, (i) => ray(x, 46, (tau * i) / 360))], blue + '42', 0);
    for (const [x1, y1, x2, y2] of edges)
      for (const [u, v] of [
        [x1, y1],
        [x2, y2],
      ])
        g.p(
          [
            [x, 46],
            [u, v],
          ],
          muted,
          1,
          [3, 4],
        );
    room(g);
    g.arrow(x, 46, ...hit, gold);
    handle(g, ...hit, gold);
    g.d(x, 46, 4, white);
    return a + '° · first hit ' + Math.round(Math.hypot(hit[0] - x, hit[1] - 46)) + ' px away';
  },
  { actions: [['Turn 15°', (a) => [a >= 360 ? 0 : Math.min(360, a + 15)]]] },
);
sight(
  'Line of sight|LOS',
  'Check whether a sentry can see you past a wall',
  'Can I shoot the target from here without hitting cover',
  'Line of sight tests the straight segment between an observer and a target. An obstacle blocks the view only if it is closer than the target.',
  'Can the ray continue behind the target without blocking it? Trace from the sentry to the player and flag the first obstructing wall.',
  [R('Target X', 24, 396, 258, 'px'), R('Target Y', 14, 142, 106, 'px')],
  (g, x, y) => {
    room(g);
    const hit = ray(47, 50, Math.atan2(y - 50, x - 47));
    const blocked = Math.hypot(x - 47, y - 50) > Math.hypot(hit[0] - 47, hit[1] - 50);
    g.d(47, 50, 11, blue);
    g.d(47, 50, 4, ink);
    g.p([[47, 50], blocked ? hit : [x, y]], mint, 3);
    if (blocked) {
      g.p([hit, [x, y]], pink, 2, [4, 4]);
      g.d(...hit, 5, pink);
    }
    handle(g, x, y, blocked ? pink : mint);
    return blocked ? 'Hidden · the wall intercepts the ray' : 'Visible · the target is closer than the wall';
  },
  { tip: 'Move the target into and out of cover.', point: (x, y) => [x, y] },
);

const route = collection('game', 'Finding paths');
const W = 17,
  H = 7,
  start = 3 * W + 1,
  end = 3 * W + 15;
const center = (n) => [34 + (n % W) * 22, 16 + Math.floor(n / W) * 21];
const neighbors = (n) =>
  [n - W, n + W, n - 1, n + 1].filter((m) => m >= 0 && m < W * H && Math.abs((m % W) - (n % W)) <= 1);
const heuristic = (n) => Math.abs((n % W) - 15) + Math.abs(Math.floor(n / W) - 3);
function board(g, kind, price, limit) {
  const flood = ['flow', 'distance', 'nearest'].includes(kind);
  const seeds = kind === 'nearest' ? [start, end, 7] : [flood ? end : start];
  const wall = (n) => (n % W === 5 && n < 5 * W) || (n % W === 11 && n >= 2 * W);
  const mud = (n) => n % W >= 7 && n % W <= 9 && n < W * 6 && n >= W;
  const cost = (n) => (mud(n) ? price : 1);
  const dist = Array(W * H).fill(Infinity),
    prev = [],
    owner = [],
    seen = new Set(),
    open = new Set(seeds);
  seeds.forEach((s, i) => {
    dist[s] = 0;
    owner[s] = i;
  });
  const score = (n) => (kind === 'greedy' ? heuristic(n) : dist[n] + (kind === 'astar' ? heuristic(n) : 0));
  while (open.size && seen.size < limit) {
    const u = [...open].reduce((a, b) => (score(a) <= score(b) ? a : b));
    seen.add(u);
    open.delete(u);
    if (!flood && u === end) break;
    for (const v of neighbors(u)) {
      const d = dist[u] + cost(kind === 'flow' || kind === 'distance' ? u : v);
      if (wall(v) || seen.has(v) || dist[v] <= d) continue;
      dist[v] = d;
      prev[v] = u;
      owner[v] = owner[u];
      open.add(v);
    }
  }
  grid(W, H, (i, j) => {
    const n = i + j * W,
      x = center(n)[0],
      y = center(n)[1];
    if (wall(n)) {
      g.r(x - 10, y - 9, 20, 19, '#57617d', 2);
      g.r(x - 9, y - 9, 18, 3, muted);
      return;
    }
    const c =
      kind === 'nearest'
        ? [pink, blue, mint][owner[n]]
        : kind === 'dijkstra'
          ? lilac
          : kind === 'greedy'
            ? gold
            : blue;
    const color = seen.has(n)
      ? fade(c, 0.72 - clamp(dist[n] / 32) * 0.57)
      : open.has(n)
        ? lilac + '50'
        : '#242e44';
    g.r(x - 10, y - 9, 20, 19, color, 2, mud(n) ? gold + 'aa' : null);
    if (kind === 'flow' && prev[n] != null && seen.has(n)) {
      const [a, b] = center(prev[n]);
      g.arrow(x - (a - x) * 0.28, y - (b - y) * 0.28, x + (a - x) * 0.28, y + (b - y) * 0.28, white);
    } else if ((kind === 'distance' || kind === 'dijkstra') && seen.has(n)) g.txt(dist[n], x, y, white, 11);
    else if (kind === 'greedy' && seen.has(n)) g.d(x, y, clamp(heuristic(n) / 3, 1, 6), gold);
    else if (mud(n) && !flood) g.txt(price, x, y, gold, 11);
    else if (open.has(n)) g.d(x, y, 2, lilac);
  });
  if (!flood && seen.has(end)) {
    const path = [];
    for (let i = end; i != null; i = prev[i]) path.push(center(i));
    g.p(path, mint, 3);
  }
  if (kind === 'astar' && !seen.has(end)) {
    const best = [...open].sort((a, b) => score(a) - score(b))[0];
    if (best != null) {
      const [x, y] = center(best);
      g.p([[x, y], [center(end)[0], y], center(end)], gold, 2, [4, 3]);
    }
  }
  if (kind !== 'nearest') handle(g, ...center(start), mint);
  for (const s of flood ? seeds : [end]) {
    const [x, y] = center(s);
    g.r(x - 6, y - 6, 12, 12, gold, 2);
    g.d(x, y, 3, ink);
  }
  if (flood)
    return kind === 'nearest'
      ? seen.size + ' tiles claimed by their nearest source'
      : seen.size +
          ' tiles reached · ' +
          (seen.has(start) ? dist[start] + ' cost from the left marker' : 'front still spreading');
  return (
    seen.size +
    ' visited · ' +
    (seen.has(end) ? 'route costs ' + dist[end] + ' moves' : open.size + ' tiles on the frontier')
  );
}
const routes = [
  [
    'A* pathfinding|A star|A-star search',
    'Find a short route to a goal without searching every floor tile',
    'Guide a game character around walls toward the exit',
    'A* chooses the next tile by adding the cost so far to an estimate of the cost left. A lower-bound estimate such as city-block distance here keeps the cheapest route within reach.',
    'Does the path avoid expensive ground when a detour costs less? Use four-way travel and Manhattan distance as the remaining cost. Show visited tiles and the cheapest route.',
    'astar',
  ],
  [
    'Dijkstra’s algorithm|Uniform cost search',
    'Find the cheapest way through a grid with slow terrain',
    'Plan the shortest path when some squares take longer to cross',
    'Dijkstra’s algorithm expands the cheapest known route first. Once it settles a tile, the cost of reaching that tile is final for nonnegative movement costs.',
    'Can a longer trip cost less? Expand by total travel cost and stop when the destination is settled. Mark expensive terrain in gold.',
    'dijkstra',
  ],
  [
    'Greedy best-first search',
    'Head for the exit even if the direct route crosses a swamp',
    'See why aiming at the goal can take more time',
    'Greedy best-first search expands the tile that looks closest to the goal. Ignoring the cost already paid can lead to an expensive shortcut.',
    'Does the route ignore the swamp price? Rank the frontier only by estimated distance to the goal and report the actual journey cost.',
    'greedy',
  ],
  [
    'Flow field pathfinding|Integration field',
    'Guide a crowd of enemies to the same destination',
    'Give every unit an arrow to follow around obstacles',
    'A flow field stores the next direction at every tile. Units share a path calculation by following arrows toward a common destination.',
    'Do arrows lead around walls and costly ground? Work backward from the goal, adding the cost of entering each tile. Point each predecessor along its cheapest route.',
    'flow',
  ],
  [
    'Dijkstra map|Distance field pathfinding',
    'Show how many moves it takes to reach the exit from each tile',
    'Color the map by walking cost around walls',
    'A Dijkstra map assigns every reachable tile the cheapest cost to a destination. A nearby tile can be expensive if a wall forces a detour.',
    'Does the cost increase around barriers? Flood outward from the exit, accounting for terrain prices, and print the resulting distance in each square.',
    'distance',
  ],
  [
    'Multi-source search|Multi-source Dijkstra',
    'Assign territory to the closest reachable town',
    'Spread several colors through a maze at the same time',
    'Multi-source search starts several fronts at zero cost. Each tile inherits the source that can reach it most cheaply, even in a maze.',
    'Can a wall change which town wins? Start all towns at once and color each tile by its first cheapest arrival.',
    'nearest',
  ],
];
for (const [name, desc, q, def, brief, kind] of routes) {
  route(
    name,
    desc,
    q,
    def,
    brief,
    [R('Swamp cost', 1, 9, 4), R('Visit budget', 1, 120, 120)],
    (g, p, l) => board(g, kind, p, l),
    {
      links: 'movement-cost',
      actions: [
        ['Start flood', [null, 1]],
        ['Visit 10 more', (a, b) => [a, b + 10]],
        ['Finish', [null, 120]],
      ],
    },
  );
}
