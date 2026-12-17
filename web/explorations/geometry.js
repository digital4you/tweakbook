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
  pink,
  lilac,
  round,
  handle,
  shade,
  cos,
  sin,
  tau,
  abs,
  exp,
  percent,
  fade,
} from './kit.js';
const add = collection('render', 'Adaptive rendering');
add(
  'Variable rate ray tracing|VRRT',
  'Spend extra reflection rays only where detail matters',
  'Trace fewer rays across blurry patches of a frame',
  'Variable rate ray tracing changes the density of rays across an image. Smooth regions can share a result while detailed regions receive more samples.',
  'Do fine regions keep a dense pattern as coarse sampling increases? Vary ray spacing outside a detailed region and compare the count with full-rate tracing.',
  [R('Detail center', 0, 40, 16), R('Coarse stride', 2, 6, 3)],
  (g, c, s) => {
    let n = 0;
    grid(41, 15, (i, j) => {
      const x = 26 + i * 9,
        y = 15 + j * 9,
        detail = abs(i - c) <= 5;
      g.r(x - 4.5, y - 4.5, 9, 9, detail ? ((i + j) % 2 ? '#596a89' : '#304e72') : '#1c2a46');
      if (detail || !(i % s || j % s)) {
        n++;
        g.d(x, y, 2, detail ? mint : gold);
      }
    });
    return n + ' rays for 615 pixels · ' + round((100 * n) / 615) + '% of full rate';
  },
  { links: 'variable-rate-shading' },
);
add(
  'Adaptive tessellation',
  'Subdivide a mesh more around tight bends',
  'Save triangles on the flat parts of a curved surface',
  'Adaptive tessellation adds vertices where a coarse approximation misses a curved surface. A lower error tolerance creates more segments around bends.',
  'Are straight regions left coarse? Bisect an edge until the projected middle falls within the chosen distance of the chord.',
  [R('Tolerance', 0.25, 10, 1, 'px', 0.25), R('Peak', 12, 95, 81, 'px')],
  (g, e, h) => {
    const f = (t) => [18 + 384 * t, 112 - h * exp(-(((t - 0.48) / 0.144) ** 2))];
    const pts = [f(0)];
    function split(a, b) {
      const m = (a + b) / 2;
      if (abs(f(m)[1] - (f(a)[1] + f(b)[1]) / 2) > e && b - a > 0.005) {
        split(a, m);
        split(m, b);
      } else pts.push(f(b));
    }
    split(0, 1);
    for (let i = 0; i < pts.length; i++) {
      const [x, y] = pts[i];
      g.p(
        [
          [x, y],
          [x, 146],
        ],
        blue,
        1,
      );
      if (i) g.p([[x, 146], pts[i - 1]], muted, 1);
    }
    g.plot(f, mint, 3);
    g.p(pts, gold, 2);
    pts.forEach((p) => g.d(...p, 3.5, white));
    return pts.length + ' control vertices · ' + 2 * (pts.length - 1) + ' triangles';
  },
);
add(
  'Order-independent transparency|OIT',
  'Keep intersecting transparent sheets in the right order',
  'Stop see-through objects popping when their draw order flips',
  'Order-independent transparency resolves translucent fragments per pixel. Sorting by depth within each pixel lets two intersecting sheets exchange front and back without a whole-object sorting error.',
  'Do the colors remain consistent when submission order reverses? Draw the two translucent layers in submission order on the left and depth order on the right.',
  [R('Intersection', 5, 95, 50, '%'), P('Submission', 'Red first|Blue first')],
  (g, a, b) => {
    [0, 1].forEach((i) => {
      const x = 20 + 200 * i;
      for (let j = 0; j < 180; j++) {
        const first = i ? j < 1.8 * a : b;
        for (const c of first ? [blue, pink] : [pink, blue])
          g.r(x + j, c === pink ? 20 + j * 0.17 : 51 - j * 0.17, 1, 71, c + 'ab');
      }
      g.r(x + 1.8 * a, 12, 2, 116, gold);
      g.txt(i ? 'Depth resolved' : 'Draw order', x + 90, 142, white, 13);
    });
    return 'Gold line · surfaces cross at ' + a + '%';
  },
);
add(
  'Wavefront path tracing|GPU ray queues',
  'Group rays doing the same job before running them on a GPU',
  'Keep pixels with different materials from slowing one another down',
  'Wavefront path tracing queues rays by their next operation. Grouping similar work makes GPU lanes more likely to execute the same instruction at the same time.',
  'Does sorting rays reduce mixed batches? Group pending work by shader type and measure how many batches still contain different operations.',
  [R('Shader types', 2, 5, 4), P('Batch size', '4 rays|8 rays|16 rays', 1)],
  (g, n, k) => {
    const w = 4 * 2 ** k,
      colors = [pink, mint, gold, blue, lilac],
      rays = seq(32, () => Math.floor(g.rand() * n));
    function row(a, y) {
      let count = 0;
      for (let i = 0; i < 32; i += w) {
        g.r(17 + i * 12, y - 6, w * 12 - 1, 45, null, 4, muted);
        count += +(new Set(a.slice(i, i + w)).size > 1);
      }
      a.forEach((v, i) => g.r(19 + i * 12, y, 7, 33, colors[v], 2));
      return count;
    }
    const before = row(rays, 18),
      after = row([...rays].sort(), 101);
    g.txt('Queue by shader', 210, 76, white, 13);
    return 'Mixed batches · ' + before + ' before / ' + after + ' after';
  },
);
const geo = collection('graphics', 'Geometry and projection');
geo(
  'Bilinear patch|Bilinear surface',
  'Stretch a smooth surface between four uneven corners',
  'Fill a twisted four-sided patch with a curved grid',
  'A bilinear patch interpolates between four corners in two directions. Each row and column is straight, but noncoplanar corners can twist the whole surface.',
  'Does moving a corner bend the surface without curving individual grid lines? Interpolate along opposite edges and then across the resulting pair of points.',
  [R('Far corner lift', -36, 36, 29, 'px'), R('Near corner lift', -36, 36, -25, 'px')],
  (g, a, b) => {
    const f = (u, v) => [
      45 + 226 * u + 101 * v,
      52 + 54 * v - (1 - u) * v * b - u * (1 - v) * a + 11 * (1 - u) * (1 - v),
    ];
    grid(12, 8, (i, j) =>
      g.p(
        [
          [i, j],
          [i + 1, j],
          [i + 1, j + 1],
          [i, j + 1],
        ].map(([x, y]) => f(x / 12, y / 8)),
        (i + j) % 2 ? lilac : blue,
        0,
      ),
    );
    handle(g, ...f(0, 1), gold);
    handle(g, ...f(1, 0), gold);
    return 'Four corners · 12 × 8 interpolated quads';
  },
  {
    point: (x, y) => (x > 210 ? [52 - y] : [null, 106 - y]),
    tip: 'Drag either gold corner vertically to twist the patch.',
  },
);
geo(
  'Barycentric coordinates',
  'Blend the three vertex colors of a triangle at a point',
  'How does a point inside a triangle inherit its color',
  'Barycentric coordinates describe a point as three vertex weights that sum to one. A renderer can use those weights to interpolate a color or a texture coordinate.',
  'Does each corner give exactly one full weight? Blend RGB vertex colors and show the weights under the selected point.',
  [percent('Across', 32), percent('Down', 64)],
  (g, u, v) => {
    const color = (a, b) => shade(255 * (1 - b), 255 * b * (1 - a), 255 * b * a);
    for (let j = 0; j < 67; j++)
      for (let i = 0; i <= 2 * j; i++)
        g.r(210 - 2 * j + i * 2, 10 + j * 2, 2.2, 2.2, color(i / (2 * j || 1), j / 66));
    handle(g, 210 + ((u - 50) * 2.64 * v) / 100, 10 + 1.32 * v);
    g.r(370, 57, 33, 33, color(u / 100, v / 100), 6, white);
    return (
      'Red ' + (100 - v) + '% · green ' + round(v * (1 - u / 100)) + '% · blue ' + round((v * u) / 100) + '%'
    );
  },
  {
    tip: 'Drag inside the triangle to sample the mixed color.',
    point: (x, y) => [50 + ((x - 210) * 50) / Math.max(y - 10, 1), (y - 10) / 1.32],
  },
);
geo(
  'Surface normal|Normal vector',
  'Show which way a face points on a mesh',
  'Draw an arrow perpendicular to a sloping surface',
  'A surface normal is a direction perpendicular to the local surface. Lighting uses the angle between that direction and the incoming light to determine how much illumination arrives.',
  'Does the normal stay at right angles as the surface bends? Differentiate the curve at the selected point and draw the normalized perpendicular.',
  [percent('Position', 58), R('Curvature', -40, 40, 36)],
  (g, t, h) => {
    const f = (u) => [48 + u * 324, 104 + h * cos(u * tau)],
      a = t / 100,
      [x, y] = f(a),
      d = (-tau * h * sin(a * tau)) / 324,
      k = 52 / Math.hypot(1, d);
    g.plot(f, blue, 4);
    g.p(
      [
        [x - 36, y - d * 36],
        [x + 36, y + d * 36],
      ],
      gold,
      2,
    );
    g.arrow(x, y, x + d * k, y - k, mint);
    handle(g, x, y);
    return 'Unit normal (' + round((d * k) / 52) + ', ' + round(-k / 52) + ') in screen space';
  },
);
geo(
  'Orthographic projection|Parallel projection',
  'Keep faraway objects the same size as nearby ones',
  'Compare a technical drawing with a perspective view',
  'Orthographic projection uses parallel viewing rays. Equal objects keep equal screen size at different depths, which is useful for comparing dimensions.',
  'Do the two matching cubes keep equal widths in orthographic mode? Draw identical objects at different depths and switch between parallel and perspective projection.',
  [R('Far depth', 2, 10, 6, 'm'), P('Projection', 'Perspective|Orthographic', 1)],
  (g, d, o) => {
    [2, d].forEach((z, i) => {
      const x = 112 + 194 * i,
        s = o ? 72 : 144 / z,
        y = 75,
        k = s * 0.27;
      g.r(x - s / 2, y - s / 2, s, s, blue);
      g.p(
        [
          [x - s / 2, y - s / 2],
          [x - s / 2 + k, y - s / 2 - k],
          [x + s / 2 + k, y - s / 2 - k],
          [x + s / 2, y - s / 2],
        ],
        white,
        0,
      );
      g.p(
        [
          [x + s / 2, y - s / 2],
          [x + s / 2 + k, y - s / 2 - k],
          [x + s / 2 + k, y + s / 2 - k],
          [x + s / 2, y + s / 2],
        ],
        '#576ac4',
        0,
      );
      g.txt(z + ' m', x, 135, white, 14);
    });
    return 'Far face width · ' + round(o ? 72 : 144 / d) + ' px';
  },
);
geo(
  'Spherical camera|Equirectangular projection',
  'Unwrap a full panoramic view onto a rectangle',
  'Why the poles of a panorama stretch sideways',
  'A spherical camera maps directions around a viewpoint to an image. An equirectangular view spaces angles uniformly, so a patch near a pole spans more horizontal pixels.',
  'Does the same angular patch stretch near a pole? Sample a spherical cap at each longitude and latitude and wrap it across the panorama seam.',
  [R('Longitude', -180, 180, 120, '°'), R('Latitude', -90, 90, 53, '°')],
  (g, a, b) => {
    grid(128, 50, (i, j) => {
      const lon = ((i - 64) * tau) / 128,
        lat = ((25 - j) * tau) / 100,
        l = (b * tau) / 360;
      const hit = sin(lat) * sin(l) + cos(lat) * cos(l) * cos(lon - (a * tau) / 360) > cos(0.36);
      g.r(18 + 3 * i, 5 + j * 3, 3.1, 3.1, hit ? gold : i % 16 === 0 || j % 5 === 0 ? muted : '#25385b');
    });
    return '360° × 180° map · fixed angular patch';
  },
  {
    tip: 'Move the bright patch toward a pole or across the left edge.',
    point: (x, y) => [((x - 210) * 360) / 384, ((80 - y) * 180) / 150],
  },
);
geo(
  'Axis-aligned bounding box|AABB',
  'Fit a rectangular box around a turning object',
  'Why the collision box grows when I rotate a thin shape',
  'An axis-aligned bounding box encloses an object using the smallest and largest coordinate on each axis. Its sides stay parallel to the axes as the enclosed shape turns.',
  'Does every corner remain inside? Rotate a rectangle, recompute coordinate extremes and compare the enclosure with the original area.',
  [R('Rotation', 0, 90, 26, '°'), R('Width', 60, 130, 113, 'px')],
  (g, a, w) => {
    const s = sin((a * tau) / 360),
      c = cos((a * tau) / 360);
    const pts = [
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, 1],
    ].map(([u, v]) => [210 + (c * u * w) / 2 - s * v * 15, 80 + (s * u * w) / 2 + c * v * 15]);
    const dx = c * w + 30 * s,
      dy = s * w + 30 * c;
    g.r(210 - dx / 2, 80 - dy / 2, dx, dy, gold + '20', 0, gold, 2);
    g.p(pts, blue, 0);
    pts.forEach((p) => g.d(...p, 3, white));
    return 'Box area · ' + round((dx * dy) / (30 * w)) + '× the shape';
  },
);
geo(
  'UV mapping|Texture coordinates',
  'Move a pattern around a cylinder without moving the model',
  'Wrap a flat texture around a curved surface',
  'UV mapping assigns two texture coordinates to each point on a surface. The coordinates let a flat image wrap around curved geometry independently of camera position.',
  'Does a shift slide the pattern without changing the silhouette? Use longitude for U, height for V and repeat a checker texture around a cylinder.',
  [R('Repeats', 2, 14, 8), percent('U offset', 17)],
  (g, n, p) => {
    for (let i = 0; i < 162; i++) {
      const t = i / 81 - 1,
        s = Math.asin(t) / tau;
      for (let j = 0; j < 6; j++)
        g.r(
          129 + i,
          25 + 18 * j - 12 * t * t,
          1.15,
          18.4,
          (Math.floor((s + p / 100) * n) + j) % 2 ? mint : '#404c83',
        );
      g.r(129 + i, 25 - 12 * t * t, 1.2, 108, fade(ink, t * t * 0.68));
    }
    g.d(210, 15, 81, '#455976', 11);
    return n + ' checks around the full circumference';
  },
);
