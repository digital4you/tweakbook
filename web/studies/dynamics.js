import { series, R, percent, px, clamp, tau, mint, gold, blue, pink, lilac, muted, white } from './series.js';
const { sin, cos, abs, exp, PI, sqrt } = Math;
const spray = series(
  'effects',
  'Particle motion',
  'Does the direction of each trail explain the force or source behind it?',
);
for (const [name, def, act, key, path] of [
  [
    'Cone emission',
    'A limited angular fan directs an otherwise scattered spray.',
    'Launch particles upward inside a symmetric cone.',
    'Opening',
    (u, v, k) => [160 * u * sin(v * k), 70 - 145 * u * cos(v * k)],
  ],
  [
    'Line emitter',
    'A line emitter releases particles from positions along a segment, spreading the source across a width such as the edge of a waterfall.',
    'Distribute starting points uniformly along a horizontal strip.',
    'Source length',
    (u, v, k) => [v * 170 * k, 67 - 140 * u],
  ],
  [
    'Radial explosion',
    'A radial explosion sends particles outward from one point. Their speed and lifetime determine how far the burst spreads before fading.',
    'Start with a quick outward expansion that eases near the edge.',
    'Blast radius',
    (u, v, k) => [175 * cos(v * PI) * k * (1 - (1 - u) ** 3), 80 * sin(v * PI) * k * (1 - (1 - u) ** 3)],
  ],
  [
    'Vortex field',
    'A circulating velocity field rotates particles around a core.',
    'Spiral inward while increasing angular travel.',
    'Swirl',
    (u, v, k) => [156 * cos(PI * v + u * k * 14) * (1 - u), 78 * sin(PI * v + u * k * 14) * (1 - u)],
  ],
  [
    'Fountain spray',
    'Upward velocity competes with gravity to form an arch.',
    'Launch a narrow jet and let the droplets fall back outward.',
    'Jet height',
    (u, v, k) => [140 * v * u, 66 - 545 * k * u * (1 - u)],
  ],
  [
    'Turbulent drift',
    'Turbulent drift adds changing currents to particle motion so a plume twists and spreads as it rises.',
    'Add correlated sideways movement as hot air rises.',
    'Turbulence',
    (u, v, k) => [36 * v + 78 * k * u * sin(u * 8 + v), 69 - 143 * u],
  ],
  [
    'Particle attraction',
    'A point force accelerates nearby particles toward a shared destination.',
    'Converge a dispersed stream into a tight endpoint.',
    'Convergence',
    (u, v, k) => [325 * u - 162, v * 76 * (1 - u * k)],
  ],
  [
    'Particle repulsion',
    'An exclusion field pushes passing particles away from a core.',
    'Split a moving stream around a repelling center.',
    'Field strength',
    (u, v, k) => [320 * u - 160, 30 * v + Math.sign(v) * k * 46 * exp(-((u - 0.5) ** 2) * 28)],
  ],
  [
    'Ribbon trail',
    'Connected positions create a continuous strip behind a moving point.',
    'Taper a colored trail along a weaving path.',
    'Wave amplitude',
    (u, v, k) => [330 * u - 165, 60 * k * sin(9 * u) + v * 16 * (1 - u)],
  ],
  [
    'Wind shear',
    'Wind shear is a change in wind speed or direction over distance. Higher particles can drift farther sideways than lower ones in the same plume.',
    'Offset falling particles farther as they cross a faster air layer.',
    'Shear',
    (u, v, k) => [124 * v + 91 * k * (u * u - 0.5), 154 * u - 77],
  ],
  [
    'Orbital particles',
    'A tangential velocity keeps particles circulating around a center.',
    'Distribute particles across bands with different rotation rates.',
    'Orbit spread',
    (u, v, k) => [cos(u * tau) * (104 + v * k * 65), sin(u * tau) * (48 + v * k * 28)],
  ],
  [
    'Spark shower',
    'Fast incandescent fragments cool and fade as they fall.',
    'Project sparks from one side along downward bending paths.',
    'Gravity',
    (u, v, k) => [306 * u - 153, 18 - 184 * u + 225 * (0.3 + 0.7 * k) * u * u + v * u * 23],
  ],
]) {
  spray(
    name,
    def,
    act,
    [percent(key, 78), R('Particle count', 16, 160, 82)],
    (g, a, b, t) => {
      const warm = ['Spark shower', 'Radial explosion', 'Vortex field'].includes(name),
        orbital = name === 'Orbital particles';
      for (let j = 0; j < b; j++) {
        const r = g.rand(),
          band = j % 3,
          v = orbital ? (1 - band) * 0.85 + (r - 0.5) * 0.14 : r * 2 - 1,
          u = (t * (orbital ? 1 + band : 1) + g.rand()) % 1;
        const [x, y] = path(u, v, a / 100),
          [X, Y] = path(orbital ? (u - 0.027 + 1) % 1 : Math.max(0, u - 0.027), v, a / 100);
        const color = warm ? (v > 0 ? gold : pink) : v > 0 ? blue : mint;
        g.ctx.globalAlpha = orbital ? 0.85 : 0.18 + 0.82 * sin(PI * u);
        g.p(
          [
            [210 + X, 95 + Y],
            [210 + x, 95 + y],
          ],
          color + '85',
          2,
        );
        g.d(210 + x, 95 + y, 1 + g.rand() * 2, color);
      }
      return act + ' The preview recycles ' + b + ' particles.';
    },
    3300,
  );
}
const dynamics = series(
  'effects',
  'Classical mechanics',
  'How does changing the initial condition alter the path over the same time span?',
);
for (const [name, def, act, key, fn] of [
  [
    'Projectile motion',
    'A constant vertical acceleration bends an otherwise straight launch.',
    'Separate horizontal velocity from vertical acceleration.',
    'Launch lift',
    (u, k) => {
      const t = minTime(u, k);
      return [t, 0.15 + 3 * k * t - 3 * t * t];
    },
  ],
  [
    'Free fall',
    'With constant gravity, travel from rest grows with time squared.',
    'Start from rest and compare positions at equal time intervals.',
    'Drop height',
    (u, k) => [0.5, k * (1 - u * u)],
  ],
  [
    'Terminal velocity',
    'Drag balances acceleration as a falling body approaches a limiting speed.',
    'Compare an accelerating start with an asymptotically constant fall rate.',
    'Drag response',
    (u, k) => [0.5, 1 - u + (1 - exp(-u * (1 + 8 * k))) / (1 + 8 * k)],
  ],
  [
    'Coefficient of restitution',
    'The ratio of rebound speed to approach speed sets bounce height.',
    'Scale upward velocity at each impact and shorten subsequent flights.',
    'Restitution',
    (u, k) => {
      let v = u * 4 - 1,
        h = 1;
      if (v < 0) return [u, 1 - (v + 1) ** 2];
      for (let i = 0; i < 18; i++) {
        h *= k;
        if (v <= 2 * h) return [u, v * (2 * h - v)];
        v -= 2 * h;
      }
      return [u, 0];
    },
  ],
  [
    'Kinetic friction',
    'Sliding friction can reduce speed at an approximately constant rate.',
    'Slow a block until it stops without reversing direction.',
    'Braking force',
    (u, k) => {
      const a = 1 + k * 3,
        v = Math.min(u, 1 / a);
      return [2 * v - a * v * v, 0];
    },
  ],
  [
    'Simple harmonic motion',
    'A restoring force proportional to displacement produces sinusoidal motion.',
    'Oscillate around the midpoint with fixed amplitude.',
    'Amplitude',
    (u, k) => [0.5 + 0.48 * k * cos(u * tau * 2), 0.45],
  ],
  [
    'Critical damping',
    'A critically damped step approaches equilibrium without overshooting.',
    'Use a critically damped step response to settle at the marker.',
    'Response rate',
    (u, k) => {
      const x = u * (2 + 10 * k);
      return [1 - (1 + x) * exp(-x), 0.45];
    },
  ],
  [
    'Centripetal acceleration',
    'An inward acceleration changes the direction of velocity around a circle.',
    'Keep the orbit circular and draw the direction toward its center.',
    'Radius',
    (u, k) => [0.5 + (60 / 318) * k * cos(u * tau), 0.5 + (60 / 124) * k * sin(u * tau)],
  ],
  [
    'Oblique reflection',
    'An ideal reflection reverses normal velocity and preserves tangential velocity.',
    'Reflect a moving point across the floor normal.',
    'Incidence slope',
    (u, k) => [u, abs(u * 2 - 1) * k],
  ],
  [
    'Inclined plane',
    'A steeper incline increases the component of gravity along a slope.',
    'Release a block on a ramp and compare equal time intervals.',
    'Slope rise',
    (u, k) => [u * u * k, k * (1 - u * u * k)],
  ],
  [
    'Uniform acceleration',
    'A constant velocity change per second gives a quadratic displacement term.',
    'Start with a slow horizontal drift and add constant acceleration.',
    'Acceleration share',
    (u, k) => [(1 - k) * u + k * u * u, 0.15],
  ],
  [
    'Quadratic drag',
    'Resistance proportional to speed squared slows fast objects especially strongly.',
    'Compare distance against an unimpeded glide with the same initial speed.',
    'Drag coefficient',
    (u, k) => [Math.log1p(k * 6 * u) / (6 * k), 0.3],
  ],
]) {
  const size = (title) => title === 'Inclined plane' || title === 'Kinetic friction';
  dynamics(
    name,
    def,
    act,
    [R(key, 10, 100, 75, '%'), px('Body radius', 5, 16, 11)],
    (g, a, r, t) => {
      const pt = (u) => {
        const [x, y] = fn(u, a / 100);
        return [51 + 318 * x, 156 - r - 124 * clamp(y)];
      };
      g.r(28, 156, 364, 2, muted);
      if (name === 'Inclined plane')
        g.p(
          [
            [51, 156 - (124 * a) / 100],
            [369, 156],
          ],
          muted,
          2,
        );
      g.plot(pt, lilac + 'a8', 1.6, 160, [4, 3]);
      for (let i = 0; i <= 10; i++) g.d(...pt(i / 10), 2.5, blue);
      const [x, y] = pt(t);
      if (name === 'Centripetal acceleration') g.arrow(x, y, 210, 94 - r, mint);
      if (name === 'Inclined plane') {
        g.ctx.save();
        g.ctx.translate(x, y + r);
        g.ctx.rotate(Math.atan2((124 * a) / 100, 318));
        g.r(-r, -2 * r, 2 * r, 2 * r, gold, 3);
        g.ctx.restore();
      } else if (size(name)) g.r(x - r, y - r, 2 * r, 2 * r, gold, 3);
      else g.d(x, y, r, g.grad(x, y - r, x, y + r, white, gold, '#e37151'));
      return 'Blue marks are equally spaced in time. ' + act;
    },
    2700,
  );
}
function minTime(t, lift) {
  // Positive root of the trajectory at ground level.
  return Math.min(t, (lift + sqrt(lift * lift + 0.2)) / 2);
}
