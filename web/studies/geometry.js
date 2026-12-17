import { series, seq, tau, R, mint, blue, gold, lilac, muted } from './series.js';
const { cos, sin, sqrt, cosh, abs, sign } = Math;
const ring = (a, r, y) => [r * cos(a), y, r * sin(a)];
const signed = (x, n) => sign(x) * abs(x) ** n;
const surface = series(
  'graphics',
  'Parametric surfaces',
  'Which cross section stays constant as the silhouette rotates?',
);
function project([x, y, z], a) {
  const b = z * cos(a) - x * sin(a),
    k = 480 / (480 + b);
  return [210 + (x * cos(a) + z * sin(a)) * k, 95 + (y * 0.92 - b * 0.39) * k, b];
}
function wire(g, sample, n, t) {
  const points = seq(n + 1, (i) =>
    seq(n + 1, (j) => project(sample((i * tau) / n, (2 * j) / n - 1), tau * t)),
  );
  for (let i = 0; i <= n; i++)
    for (let j = 0; j <= n; j++) {
      const p = points[i][j];
      for (const q of [points[i + 1]?.[j], points[i][j + 1]])
        if (q) g.p([p, q], p[2] < 0 ? (p[1] < 87 ? mint : blue) : lilac + '64', p[2] < 0 ? 1.5 : 1);
    }
}
for (const [name, def, act, key, fn] of [
  [
    'Ellipsoid',
    'Scaling a sphere unequally changes the lengths of its principal axes.',
    'Stretch the vertical axis while preserving the equatorial ring.',
    'Polar stretch',
    (u, v, k) => ring(u, 60 * cos((v * Math.PI) / 2), k * 60 * sin((v * Math.PI) / 2)),
  ],
  [
    'Superellipsoid',
    'A superellipsoid is a 3D shape whose curvature can be varied continuously, from a rounded ball toward a box or a pinched form.',
    'Tune the exponent on both longitude and latitude.',
    'Shape exponent',
    (u, v, k) => [
      signed(cos(u), k) * signed(cos(v * 1.571), k) * 53,
      signed(sin(v * 1.571), k) * 50,
      signed(sin(u), k) * signed(cos(v * 1.571), k) * 53,
    ],
  ],
  [
    'Torus',
    'Sweeping a circular section around a ring builds a doughnut.',
    'Vary tube diameter without closing the central hole.',
    'Tube scale',
    (u, v, k) => ring(u, 57 + k * 20 * cos(v * Math.PI), k * 20 * sin(v * Math.PI)),
  ],
  [
    'Conical frustum',
    'Cutting a cone parallel to its base leaves two circular ends.',
    'Adjust the upper radius independently of the lower ring.',
    'Top radius ratio',
    (u, v, k) => ring(u, (53 * ((1 - v) * k + 1 + v)) / 2, v * 48),
  ],
  [
    'Catenoid',
    'Rotating a hanging-chain curve produces a narrow-waisted surface.',
    'Change the distance between the rim planes relative to the waist.',
    'Half span ratio',
    (u, v, k) => ring(u, 38 * cosh(k * v), 38 * k * v),
  ],
  [
    'Helicoid',
    'A rotating radial line advances along its axis to make a twisted ramp.',
    'Increase rise per turn without widening the ramp.',
    'Pitch scale',
    (u, v, k) => ring(u * 2, 70 * v, (u / Math.PI - 1) * 43 * k),
  ],
  [
    'Möbius strip',
    'A Möbius strip is a band joined after a half twist. Following its surface brings you to what appears to be the other side without crossing an edge.',
    'Join the ends after reversing the transverse coordinate.',
    'Band width factor',
    (u, v, k) => ring(u, 54 + v * 23 * k * cos(u / 2), v * 23 * k * sin(u / 2)),
  ],
  [
    'Hyperbolic paraboloid',
    'A hyperbolic paraboloid is a saddle surface. It curves upward along one direction and downward along the perpendicular direction.',
    'Raise one pair of edges while lowering the other.',
    'Saddle depth',
    (u, v, k) => {
      const x = u / Math.PI - 1;
      return [x * 62, 41 * k * (x * x - v * v), v * 52];
    },
  ],
  [
    'Elliptic paraboloid',
    'An elliptic paraboloid is a bowl-shaped surface whose horizontal slices are ellipses. Changing their proportions stretches the bowl.',
    'Set bowl depth and inspect the widening rings.',
    'Bowl depth',
    (u, v, k) => {
      const r = (v + 1) * 34;
      return [r * 1.25 * cos(u), -61 * k * ((v + 1) ** 2 / 4 - 0.5), r * 0.85 * sin(u)];
    },
  ],
  [
    'One-sheet hyperboloid',
    'A one-sheet hyperboloid is a connected surface with a narrow waist that widens above and below, like a cooling tower.',
    'Control the flare of the straight-sided generators.',
    'Flare factor',
    (u, v, k) => ring(u, 39 * sqrt(1 + (v * k) ** 2), 42 * v),
  ],
  [
    'Twisted prism',
    'A changing rotation along the height twists a polygonal section.',
    'Rotate successive square rings by a constant increment.',
    'Twist factor',
    (u, v, k) => ring(u + k * v, 42 / Math.max(abs(cos(u)), abs(sin(u))), v * 46),
  ],
  [
    'Corrugated tube',
    'A periodic radius creates raised ribs along a cylinder.',
    'Add repeating ridges along the length of a tube.',
    'Rib depth',
    (u, v, k) => ring(u, 48 + 10 * k * cos(3 * Math.PI * v), v * 46),
  ],
]) {
  surface(
    name,
    def,
    act,
    [R(key, 0.35, 1.2, 0.85, '×', 0.05), R('Mesh divisions', 8, 28, 16, '', 2)],
    (g, k, n, t) => {
      wire(g, (u, v) => fn(u, v, k), n, t);
      return 'Each parameter has ' + n + ' intervals, forming ' + n * n + ' mesh cells. ' + act;
    },
    8500,
  );
}
const transform = series(
  'graphics',
  'Object transforms',
  'Which points stay fixed and does the object change shape?',
);
for (const [name, def, act, fn] of [
  [
    'Translation',
    'Translation moves every point of an object by the same distance in the same direction. The object changes position while keeping its shape and orientation.',
    'Move the entire mesh along the x axis.',
    ([x, y, z], a) => [x + a * 65, y, z],
  ],
  [
    'Uniform scaling',
    'Uniform scaling multiplies every dimension by the same factor, changing the size of a model while keeping its proportions.',
    'Scale every axis about the local origin.',
    (v, a) => v.map((x) => x * (1 + a * 0.45)),
  ],
  [
    'Non-uniform scaling',
    'Non-uniform scaling resizes each axis independently so a model can become taller, wider or flatter without changing all dimensions together.',
    'Change width while leaving height and depth fixed.',
    ([x, y, z], a) => [x * (1 + a * 0.8), y, z],
  ],
  [
    'Shear transform',
    'A shear slides each row or layer by an amount that depends on its position. A rectangle can lean into a parallelogram.',
    'Offset the top and bottom in opposite horizontal directions.',
    ([x, y, z], a) => [x + y * a, y, z],
  ],
  [
    'Yaw rotation',
    'Yaw rotates an object around its vertical axis, changing the direction it faces as it turns left or right.',
    'Rotate around the vertical axis with the center fixed.',
    ([x, y, z], a) => [x * cos(a) + z * sin(a), y, z * cos(a) - x * sin(a)],
  ],
  [
    'Pitch rotation',
    'Pitch turns an object around its side-to-side axis. The front tips up or down as the angle changes.',
    'Tip the mesh around its local x axis.',
    ([x, y, z], a) => [x, y * cos(a) - z * sin(a), z * cos(a) + y * sin(a)],
  ],
  [
    'Roll rotation',
    'Roll rotates an object around its forward axis. Rolling a camera tilts the horizon while keeping it aimed in the same direction.',
    'Rotate the face about its central z axis.',
    ([x, y, z], a) => [x * cos(a) - y * sin(a), y * cos(a) + x * sin(a), z],
  ],
  [
    'Pivot rotation',
    'Pivot rotation turns an object around a chosen point. Moving that point away from the center makes the object swing around it like a door on a hinge.',
    'Anchor one edge and swing the mesh around it.',
    ([x, y, z], a) => [(x + 41) * cos(a) + z * sin(a) - 41, y, z * cos(a) - (x + 41) * sin(a)],
  ],
  [
    'Taper deformation',
    'Tapering changes a model’s width gradually along its height, turning a straight cylinder into a narrowing shape.',
    'Reduce the upper cross section and expand the base.',
    ([x, y, z], a) => [x * (1 + (y * a) / 46), y, z * (1 + (y * a) / 46)],
  ],
  [
    'Bend deformation',
    'Mapping a straight axis around an arc creates a curved shape.',
    'Curve the long axis while keeping the middle anchored.',
    ([x, y, z], a) => [x, y + (a * x * x) / 58, z],
  ],
  [
    'Twist deformation',
    'A different angle at each height rotates the end faces apart.',
    'Drive the spin of each section from its local height.',
    ([x, y, z], a) => [
      x * cos((y * a) / 26) + z * sin((y * a) / 26),
      y,
      z * cos((y * a) / 26) - x * sin((y * a) / 26),
    ],
  ],
  [
    'Lattice deformation',
    'A spatial pattern of offsets reshapes a mesh without changing connectivity.',
    'Push central vertices along the vertical axis while leaving the ends fixed.',
    ([x, y, z], a) => [x, y + a * 29 * (1 - (x / 42) ** 2) * (1 - (z / 30) ** 2), z],
  ],
]) {
  transform(
    name,
    def,
    act,
    [R('Deformation amount', -1, 1, 0.8, '×', 0.1), R('View angle', -65, 65, 32, '°')],
    (g, k, b, t) => {
      const cam = (b * tau) / 360;
      for (const [q, a] of [
        [0, 0],
        [1, (k * (1 - cos(t * tau))) / 2],
      ]) {
        const proj = (v) => project(fn(v, a), cam);
        for (const s of [-1, 1])
          for (const h of [-1, 1])
            for (let i = 0; i < 3; i++) {
              const pt = (u) =>
                i === 0
                  ? [u * 42, s * 26, h * 30]
                  : i === 1
                    ? [s * 42, u * 26, h * 30]
                    : [s * 42, h * 26, u * 30];
              g.plot((u) => proj(pt(u * 2 - 1)), q ? [blue, mint, gold][i] : muted + '67', q ? 2 : 1, 15);
            }
        for (const h of [-1, 1])
          for (let j = -2; j <= 2; j++)
            g.plot((u) => proj([j * 14, h * 26, 60 * u - 30]), q ? lilac : muted + '42', 1, 10);
      }
      return 'The faint box is the original mesh. ' + act;
    },
    4100,
  );
}
