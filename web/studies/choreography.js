import { series, R, px, tau, clamp, blue, gold, muted, lilac, white, palette } from './series.js';
const { sin, cos, abs, floor, exp, PI } = Math;
const motion = series(
  'motion',
  'Motion paths',
  'Does the object follow the intended route both before and after the midpoint?',
);
for (const [title, def, act, path] of [
  [
    'Figure-eight motion',
    'Figure-eight motion follows two loops that cross at the center. The crossing lets an object switch smoothly between two sides of the scene.',
    'Pass through the center twice per cycle with a continuous tangent.',
    (t, k) => [137 * sin(t), k * sin(2 * t)],
  ],
  [
    'Elliptical orbit',
    'An elliptical orbit follows an oval path. Increasing the horizontal or vertical radius stretches the orbit along that direction.',
    'Set the vertical radius independently of the horizontal sweep.',
    (t, k) => [133 * cos(t), k * sin(t)],
  ],
  [
    'Pendulum swing',
    'A pendulum swings around a fixed pivot. Gravity speeds it up near the bottom and slows it near each turning point.',
    'Ease the angular position at both endpoints of a hanging arc.',
    (t, k) => [120 * sin((k / 58) * sin(t)), 120 * cos((k / 58) * sin(t)) - 88],
  ],
  [
    'Rolling motion',
    'Travel distance determines rotation when a wheel rolls without slipping.',
    'Match one revolution to one circumference.',
    (t, k) => [-135 + (270 * t) / tau, 60 - k],
  ],
  [
    'Sine wave motion',
    'Periodic vertical displacement rides on steady lateral travel.',
    'Complete two oscillations during a horizontal crossing.',
    (t, k) => [(280 * t) / tau - 140, k * sin(t * 2)],
  ],
  [
    'Sawtooth motion',
    'A constant-rate rise snaps back at the end of each period.',
    'Repeat a linear climb with an instant return.',
    (t, k) => [(280 * t) / tau - 140, k * (1 - 2 * (((t * 3) / tau) % 1))],
  ],
  [
    'Zigzag motion',
    'Straight segments reverse direction at sharp corners.',
    'Switch the vertical direction at every alternating waypoint.',
    (t, k) => [(280 * t) / tau - 140, k * (abs(4 * (((t * 3) / tau) % 1) - 2) - 1)],
  ],
  [
    'Spiral entrance',
    'A shrinking orbit brings an object into a fixed center.',
    'Reduce the radius to zero over three turns.',
    (t, k) => [(1 - t / tau) * k * 1.9 * cos(t * 3), (1 - t / tau) * k * sin(t * 3)],
  ],
  [
    'Damped oscillation',
    'A damped oscillation swings back and forth with decreasing amplitude as energy is lost, like a spring settling into place.',
    'Decay amplitude exponentially across four oscillations.',
    (t, k) => [(145 * t) / PI - 145, k * exp(-t * 0.44) * cos(4 * t)],
  ],
  [
    'Random walk',
    'A random walk chooses a new step from the current position each time. Small unpredictable choices build a wandering path.',
    'Accumulate small seeded vertical steps while traveling forward.',
    (t, k) => {
      let y = 0;
      for (let i = 1; i <= floor((40 * t) / tau); i++) y = clamp(y + sin(i * i * 57.89) * 0.29, -1, 1);
      return [(280 * t) / tau - 140, k * y];
    },
  ],
  [
    'Motion on twos',
    'Animation on twos holds each drawing for two frames. A 24-frame-per-second film then shows 12 distinct poses per second.',
    'Hold each pose for two frames at twelve frames per second.',
    (t, k, n) => {
      const steps = Math.max(1, Math.round(36 / n)),
        p = floor((steps * t) / tau) / steps;
      return [p * 290 - 145, k * cos(p * tau)];
    },
  ],
  [
    'Backtracking motion',
    'Backtracking motion briefly reverses direction before moving forward again, suggesting hesitation or a search for the right path.',
    'Let the object reverse briefly at three points along its route.',
    (t, k) => [(240 * t) / tau - 120 + k * 0.85 * sin(t * 3), 37 * cos(t * 3)],
  ],
]) {
  const rolling = title === 'Rolling motion';
  motion(
    title,
    def,
    act,
    [px(rolling ? 'Wheel radius' : 'Amplitude', 16, 63, 45), R('Cycles per loop', 1, 4, 1)],
    (g, k, n, t) => {
      const pt = (u) => {
          const [x, y] = path(tau * u, k, n);
          return [210 + x, 95 + y];
        },
        u = (t * n) % 1;
      g.plot(pt, muted + '85', 1.4, 180, [4, 4]);
      const [x, y] = pt(u);
      if (rolling) {
        g.r(39, 155, 342, 2, muted);
        g.d(x, y, k, lilac + '88');
        for (let i = 0; i < 5; i++) {
          const a = (x - 75) / k + (i * tau) / 5;
          g.p(
            [
              [x, y],
              [x + k * cos(a), y + k * sin(a)],
            ],
            lilac,
            2,
          );
        }
      }
      if (title === 'Pendulum swing')
        g.p(
          [
            [210, 7],
            [x, y],
          ],
          blue,
          2,
        );
      for (let i = 9; i >= 1; i--) if (u > i * 0.009) g.d(...pt(u - i * 0.009), 10 - i, blue + '78');
      g.glow(x, y, 33, gold + '68');
      g.d(x, y, 10, gold);
      g.d(x - 3, y - 3, 3, white);
      return 'One pass takes ' + (3 / n).toFixed(2) + ' seconds. ' + act;
    },
    3000,
  );
}
const group = series(
  'motion',
  'Group choreography',
  'Which element leads and which overlaps should remain visible?',
);
for (const [title, def, act, move] of [
  [
    'Cascade entrance',
    'A cascade entrance brings items into view in sequence. Overlapping their travel times makes a long list feel like one coordinated movement.',
    'Drop each item into its slot with a small start offset.',
    (a, t, x, k) => [x, -k * (1 - clamp(t * 2 - a)) ** 3],
  ],
  [
    'Wave propagation',
    'A wave travels when neighboring points repeat a motion with a small delay. The crest moves along the row even as each point moves only up and down.',
    'Offset the phase according to horizontal distance.',
    (a, t, x, k) => [x, k * sin(t * tau - a * tau)],
  ],
  [
    'Center-out reveal',
    'A center-out reveal starts with the middle of a group and exposes items toward both ends, drawing attention to the center first.',
    'Reveal the middle first and move outward in pairs.',
    (a, t, x, k) => [x, k * (1 - clamp(2 * t - abs(a * 2 - 1))), clamp(2 * t - abs(a * 2 - 1))],
  ],
  [
    'Orbit formation',
    'An orbit formation places objects at equal intervals around a center. Rotating them as a group keeps the spacing even.',
    'Distribute the objects around a common moving ring.',
    (a, t, x, k, i, n) => [2 * k * cos(tau * (t + i / n)), k * sin(tau * (t + i / n))],
  ],
  [
    'Breathing motion',
    'A slow repeated expansion can signal an idle state.',
    'Pulse the group symmetrically around its midpoint.',
    (a, t, x, k) => [x * (0.68 + 0.004 * k * cos(t * tau)), 0, 0.8 + 0.18 * cos(t * tau)],
  ],
  [
    'Counter-rotation',
    'Counter-rotation turns two parts in opposite directions. Their edges cross at a rate set by both speeds.',
    'Turn alternating points in opposite directions.',
    (a, t, x, k, i, n) => [
      2 * k * cos(tau * ((i % 2 ? 1 : -1) * t + i / n)),
      k * sin(tau * ((i % 2 ? 1 : -1) * t + i / n)),
    ],
  ],
  [
    'Accordion motion',
    'A sequence folds and expands around one fixed end.',
    'Animate spacing while holding the first item in place.',
    (a, t, x, k) => [-145 + (x + 145) * (1 - (k / 80) * sin(t * PI) ** 2), 0],
  ],
  [
    'Fan spread',
    'Cards diverge from a common base into an arc.',
    'Rotate a stack into a fan and gather it again.',
    (a, t, x, k) => [x * sin(PI * t), k * a * (a - 1) * 4 * sin(PI * t), 1, (a - 0.5) * 1.1 * sin(PI * t)],
  ],
  [
    'Domino motion',
    'Successive rotations pass a falling action along a line.',
    'Start the next tilt before the previous rotation ends.',
    (a, t, x, k) => [x, 0, 1, (clamp(2 * t - a) * k) / 43],
  ],
  [
    'Elastic trail',
    'Successive followers lag and settle behind a leader.',
    'Delay each follower and attenuate its oscillation.',
    (a, t, x, k) => [128 * sin(t * tau - a * 0.93), k * cos(t * tau - a * 2) * (1 - a * 0.6)],
  ],
  [
    'Alternating motion',
    'Adjacent items move in opposite phases.',
    'Separate the line into two groups half a period apart.',
    (a, t, x, k, i) => [x, k * cos(t * tau + i * PI)],
  ],
  [
    'Radial burst',
    'Objects shoot away from a shared point and fade.',
    'Expand along distributed directions and taper size on exit.',
    (a, t, x, k, i, n) => [2 * k * t * cos((tau * i) / n), k * t * sin((tau * i) / n), 1 - t * t],
  ],
]) {
  group(
    title,
    def,
    act,
    [px('Travel scale', 20, 64, 48), R('Members', 4, 13, 8)],
    (g, k, n, t) => {
      for (let i = 0; i < n; i++) {
        const a = i / (n - 1),
          [x, y, s = 1, r = 0] = move(a, t, (a - 0.5) * 290, k, i, n),
          color = palette[i % 5];
        const pivot = title === 'Domino motion' ? 18 : 0;
        g.ctx.save();
        g.ctx.translate(210 + x, 95 + y + pivot);
        g.ctx.rotate(r);
        g.ctx.scale(s, s);
        g.ctx.translate(0, -pivot);
        g.r(-10, -18, 20, 36, g.grad(0, -18, 0, 18, color, color + '77'), 6, color);
        g.d(0, -9, 3, white);
        g.ctx.restore();
      }
      return act + ' Compare the order of all ' + n + ' moving pieces.';
    },
    3400,
  );
}
