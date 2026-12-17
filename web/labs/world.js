import { lab, range as R, seq, clamp, mix, tau, white, muted, mint, gold, blue, pink, ink } from './core.js';
const { sin, cos, exp } = Math,
  pc = (n, v) => R(n, 0, 100, v, '%');
function sky(g, s = 40) {
  g.r(0, 0, 420, 190, g.grad(0, 0, 0, 155, '#2b4782', '#997eb9', '#ffbc8a'));
  g.glow(310, s, 73, gold);
  g.d(310, s, 19, '#fff5c9');
}
for (const [id, A, B, note] of [
  [
    'gerstner-waves',
    'Steepness',
    'Waves',
    'Surface points orbit as the crest travels. Higher steepness sharpens the peaks.',
  ],
  [
    'fft-ocean',
    'Wind strength',
    'Frequency bands',
    'The cross section sums periodic components directly to illustrate a wave spectrum.',
  ],
  [
    'shoreline-waves',
    'Offshore amplitude',
    'Wave count',
    'Approaching the shore at right, the waves shorten and lose height.',
  ],
  ['foam', 'Foam threshold', 'Waves', 'Bright foam appears only where the crest passes the threshold.'],
]) {
  lab(
    id,
    [pc(A, 67), R(B, 1, 8, 4)],
    (g, a, b, t) => {
      sky(g);
      for (let j = 0; j < 4; j++) {
        let pts = seq(341, (i) => {
          let u = i / 340,
            x = u * 480 - 30,
            phase = tau * (b * u - t + j * 0.19),
            y = 85 + j * 25;
          if (id === 'fft-ocean') {
            for (let k = 0; k < b; k++)
              y -= (a * 0.21 * cos(tau * (u * (k + 2) - (k + 1) * t) + k * 0.71 + j)) / (k + 1);
          }
          if (id === 'gerstner-waves') {
            x -= ((a * 0.01 * 480) / (tau * b)) * sin(phase);
            y -= 19 * cos(phase);
          }
          if (id === 'shoreline-waves')
            y -= a * 0.36 * (1 - u) * sin(tau * (b * u * (1 + u * 0.62) - t + j * 0.19));
          if (id === 'foam') y -= 21 * cos(phase);
          return [x, y];
        });
        g.p([...pts, [450, 220], [-30, 220]], ['#5087ba', '#366e9a', '#20547c', '#123752'][j], 0);
        g.p(pts, mint + 'a2', 1.4);
        if (id === 'gerstner-waves' && !j) for (let i = 22; i < 340; i += 13) g.d(...pts[i], 2.7, gold);
        if (id === 'foam')
          pts.forEach(([x, y]) => {
            if (y < 104 + j * 25 - a * 0.39) g.d(x, y - g.rand() * 8, 1 + g.rand() * 2, white);
          });
      }
      return note;
    },
    3900,
  );
}
lab(
  'flow-maps',
  [R('Direction', -80, 80, 22, '°'), R('Curl', 0, 90, 43, '°')],
  (g, a, b, t) => {
    seq(60, (i) => {
      let x = 36 + (i % 12) * 32,
        y = 28 + Math.floor(i / 12) * 33,
        angle = (tau * (a + b * sin(x * 0.023 + y * 0.033))) / 360;
      let X = x + 22 * cos(angle),
        Y = y + 22 * sin(angle);
      g.arrow(x, y, X, Y, blue);
      g.d(mix(x, X, t), mix(y, Y, t), 3, mint);
    });
    return 'Each arrow stores a local direction. The green samples move along the resulting flow.';
  },
  1600,
);
lab(
  'refraction',
  [R('Incident angle', 0, 75, 44, '°'), R('Lower index', 1, 2.4, 1.33, '', 0.01)],
  (g, a, b) => {
    let u = (a * tau) / 360,
      v = Math.asin(sin(u) / b);
    g.r(0, 90, 420, 100, blue + '55');
    g.p(
      [
        [210, 0],
        [210, 190],
      ],
      muted,
      1,
      [4, 5],
    );
    g.arrow(210 - 88 * sin(u), 90 - 88 * cos(u), 210, 90, gold);
    g.arrow(210, 90, 210 + 95 * sin(v), 90 + 95 * cos(v), mint);
    g.txt('Air', 335, 35);
    g.txt('n = ' + b, 81, 143);
    return (
      'From air, Snell’s law gives a transmitted angle of ' +
      ((v * 360) / tau).toFixed(1) +
      '° from the normal.'
    );
  },
);
lab(
  'depth-based-water-color underwater-fog',
  [R('Viewing distance', 1, 60, 23, 'm'), pc('Attenuation', 53)],
  (g, a, b, t, id) => {
    g.r(0, 0, 420, 190, g.grad(0, 0, 0, 190, '#74cfca', '#193c69'));
    seq(7, (i) => {
      let k = exp((-a * b * (i + 1)) / 3900),
        x = 48 + i * 55,
        y = 130 - i * 11;
      g.ctx.globalAlpha = k;
      g.d(x, y, 26 - i * 2, id === 'underwater-fog' ? ink : gold, 12 - i);
      g.p(
        [
          [x - 10, y],
          [x - 34, y - 11],
          [x - 34, y + 11],
        ],
        id === 'underwater-fog' ? ink : gold,
        0,
      );
      g.d(x + 9, y - 3, 2, white);
    });
    return (
      'Transmission at the farthest fish is ' +
      Math.round(100 * exp((-a * b * 7) / 3900)) +
      '%. Increasing distance hides detail.'
    );
  },
);
lab(
  'ripples',
  [R('Pulse count', 2, 12, 6), pc('Damping', 53)],
  (g, a, b, t) => {
    g.glow(210, 96, 189, '#226696');
    seq(a, (i) => {
      let u = (i + t) / a;
      g.ctx.globalAlpha = exp(-u * b * 0.036);
      g.plot((q) => [210 + 190 * u * cos(tau * q), 95 + 85 * u * sin(tau * q)], mint, 3 - u * 2);
    });
    return 'The crests travel outward. Damping reduces the contrast of older rings.';
  },
  2200,
);
lab('wet-surfaces', [pc('Wetness', 72), R('Surface roughness', 1, 40, 11, 'px')], (g, a, b) => {
  sky(g);
  g.r(0, 82, 420, 108, 'hsl(230 19% ' + (50 - a * 0.32) + '%)');
  seq(410, (i) => {
    let x = g.rand() * 420,
      y = 83 + 107 * g.rand();
    g.r(x, y, 3 + g.rand() * 24, 1, '#ffffff29');
  });
  seq(50, (i) => {
    g.ctx.globalAlpha = a / 145;
    g.d(310 + (g.rand() - 0.5) * b * 2, 87 + i * 2, 8 + g.rand() * 17, gold, 1.2);
  });
  return 'Wet ground darkens and picks up a reflection. Roughness breaks the streak into scattered glints.';
});
const weather = {
  'rayleigh-scattering': [
    'Sun elevation',
    'Atmosphere depth',
    'A low sun travels through more atmosphere, leaving warmer direct light.',
  ],
  'mie-scattering': ['Haze', 'Halo width', 'The forward lobe clusters scattered light near the sun.'],
  'aerial-perspective': ['Haze', 'Layer spacing', 'Distant ridges take on the sky color and lose contrast.'],
  'height-fog': [
    'Fog ceiling',
    'Density',
    'The valley fills first, leaving the nearest peaks above the mist.',
  ],
  'volumetric-fog': ['Density', 'Patch size', 'Local clouds of fog scatter different amounts of light.'],
  'light-shafts': ['Beam width', 'Dust', 'Gaps in cover let bands of light appear in the haze.'],
  'volumetric-clouds': [
    'Cloud cover',
    'Thickness',
    'Overlapping billows have bright tops and shaded undersides.',
  ],
  'cloud-shadows': ['Cloud width', 'Opacity', 'The moving shadows on the landscape track the cloud layer.'],
  'weather-transitions': ['Storm intensity', 'Rain density', 'Watch the sky dim as the rain strengthens.'],
  'heat-shimmer': ['Distortion', 'Frequency', 'High-frequency offsets make the outline of the hills waver.'],
};
for (const [id, [A, B, note]] of Object.entries(weather)) {
  lab(
    id,
    [pc(A, 63), pc(B, 57)],
    (g, a, b, t) => {
      let ray = id === 'rayleigh-scattering',
        air = id === 'aerial-perspective',
        fog = id === 'height-fog',
        sunY = ray ? 115 - a : 52;
      sky(g, sunY);
      if (ray) {
        const k = clamp(a / 100),
          horizon =
            'rgb(' +
            Math.round(mix(236, 139, k)) +
            ' ' +
            Math.round(mix(97, 201, k)) +
            ' ' +
            Math.round(mix(67, 239, k)) +
            ')';
        g.ctx.globalAlpha = b / 105;
        g.r(0, 0, 420, 190, g.grad(0, 0, 0, sunY + 52, '#2765c4', horizon));
        g.ctx.globalAlpha = 1;
        g.d(310, sunY, 17, 'hsl(' + (15 + a * 0.49) + ' 100% 78%)');
      }
      if (id === 'mie-scattering') {
        g.ctx.globalAlpha = a / 100;
        g.glow(310, 52, 34 + b * 2, white);
        g.ctx.globalAlpha = 1;
      }
      for (let j = 0; j < 4; j++) {
        let pts = seq(421, (x) => [
          x,
          85 +
            j * (air ? 6 + b * 0.25 : 26) +
            16 * sin(x * 0.022 + 2 * j) +
            12 * sin(x * 0.048 + j) +
            2 * sin(x * 0.19) +
            g.rand() * 2 +
            (id === 'heat-shimmer' ? a * 0.082 * sin(x * b * 0.007 + t * tau * 2) : 0),
        ]);
        g.ctx.globalAlpha = air ? 1 - (a * (3 - j)) / 320 : 1;
        g.p([...pts, [420, 200], [0, 200]], ['#746598', '#514675', '#323659', '#1d243f'][j], 0);
      }
      if (fog) {
        g.ctx.globalAlpha = b / 100;
        g.r(0, 0, 420, 190, g.grad(0, 173 - a * 1.52, 0, 190, '#abc6ef00', '#dff6ff'));
      }
      if (id === 'light-shafts') {
        g.ctx.globalAlpha = b / 100;
        seq(7, (i) => {
          let x = 240 + i * 24;
          g.p(
            [
              [x, 0],
              [x + a * 0.2, 0],
              [x - 118 + a * 0.46, 190],
              [x - 118, 190],
            ],
            g.grad(0, 0, 0, 190, '#fff6cbaa', '#fff6cb07'),
            0,
          );
        });
      }
      if (id === 'volumetric-fog')
        seq(88, (i) => {
          g.ctx.globalAlpha = a / 180;
          g.glow(((g.rand() * 690 + t * 610) % 610) - 90, 82 + g.rand() * 110, 23 + b * 0.68, '#c0e2f6');
        });
      if (id === 'volumetric-clouds' || id === 'cloud-shadows' || id === 'weather-transitions') {
        let storm = id === 'weather-transitions',
          u = (1 - cos(t * tau)) * 0.5;
        seq(9, (j) => {
          let x = ((j * 87 + t * 590) % 590) - 85,
            y = 47 + (j % 3) * 15;
          if (id === 'cloud-shadows') {
            g.ctx.globalAlpha = b / 154;
            g.d(x - 49, y + 78, 19 + a * 0.57, ink, 13);
            g.ctx.globalAlpha = 1;
          }
          seq(9, (i) => {
            let r = 5 + g.rand() * (id === 'volumetric-clouds' ? b * 0.31 : 15),
              Y = y - 14 * g.rand();
            g.d(x + (g.rand() - 0.5) * a, Y, r, g.grad(x, Y - r, x, Y + r, white, '#8990af'), r * 0.73);
          });
        });
        if (storm) {
          g.ctx.globalAlpha = (u * a) / 115;
          g.r(0, 0, 420, 190, ink);
          seq(4 * b, (i) => {
            let x = g.rand() * 420,
              y = (g.rand() * 190 + t * 760) % 190;
            g.p(
              [
                [x, y],
                [x - 4, y + 14],
              ],
              blue,
              1,
            );
          });
        }
      }
      return note;
    },
    ['rayleigh-scattering', 'mie-scattering', 'aerial-perspective', 'height-fog', 'light-shafts'].includes(id)
      ? 0
      : 6200,
  );
}
const plants = {
  'vertex-wind': [
    'Wind',
    'Frequency',
    'Grass roots stay still. Tip displacement increases along each blade.',
  ],
  'pivot-painting': [
    'Trunk bend',
    'Branch bend',
    'Child branches rotate around the transformed trunk pivot.',
  ],
  'grass-interaction': ['Influence radius', 'Bend', 'Only blades near the passing sphere bend away.'],
  'foliage-translucency': [
    'Transmission',
    'Sun power',
    'Backlit leaves become brighter as more light passes through.',
  ],
  'alpha-to-coverage': [
    'Leaf opacity',
    'Sample count',
    'The bright subcells show the fraction of samples covered by the leaf.',
  ],
  'procedural-scattering': ['Plant density', 'Cluster size', 'A spatial mask groups plants into patches.'],
  'biome-transitions': [
    'Boundary',
    'Transition width',
    'Broad transitions interleave plants from both sides of the boundary.',
  ],
  'terrain-blending': ['Blend width', 'Rock height', 'The base of the rock fades into the soil.'],
  'ground-cover': ['Density', 'Blade height', 'Small plants fill the gaps between large stones.'],
};
for (const [id, [A, B, note]] of Object.entries(plants)) {
  lab(
    id,
    [pc(A, 54), id === 'alpha-to-coverage' ? R(B, 2, 12, 6) : pc(B, 67)],
    (g, a, b, t) => {
      sky(g);
      g.r(0, 109, 420, 81, g.grad(0, 109, 0, 190, '#66724f', '#36332b'));
      if (id === 'pivot-painting') {
        g.ctx.translate(210, 178);
        g.ctx.rotate(0.005 * a * sin(t * tau));
        g.r(-6, -98, 12, 98, gold);
        for (let j of [-1, 1]) {
          g.ctx.save();
          g.ctx.translate(0, -68 - j * 12);
          g.ctx.rotate(j * (0.38 + b * 0.009));
          g.r(-3, -58, 6, 58, gold);
          g.d(0, -52, 16, mint, 30);
          g.d(0, 0, 6, pink);
          g.ctx.restore();
        }
        return note;
      }
      if (id === 'alpha-to-coverage') {
        let n = Math.round((a * b) / 100);
        seq(b, (i) => g.r(40 + (340 * i) / b, 65, 340 / b - 3, 55, i < n ? mint : ink, 3));
        g.txt(n + ' / ' + b, 210, 148, white, 19);
        return note;
      }
      if (id === 'foliage-translucency') {
        g.glow(210, 95, 137, 'rgba(255,213,105,' + b / 100 + ')');
        seq(11, (i) => {
          g.ctx.translate(210, 95);
          g.ctx.rotate(tau / 11);
          g.d(55, 0, 36, 'hsl(86 65% ' + (15 + (a * b) / 155) + '%)', 13);
          g.p(
            [
              [0, 0],
              [88, 0],
            ],
            ink + '7a',
            1,
          );
          g.ctx.translate(-210, -95);
        });
        return note;
      }
      if (id === 'ground-cover' || id === 'terrain-blending')
        seq(5, (i) => {
          const h = id === 'ground-cover' ? 35 : b * 0.74 + 8,
            y = 140 + (i % 2) * 16,
            rock = g.ctx.createLinearGradient(0, y - h, 0, y + h);
          rock.addColorStop(0, '#8a8b96');
          rock.addColorStop(id === 'ground-cover' ? 1 : 0.999 - (a / 100) * 0.85, '#414050');
          if (id === 'terrain-blending') rock.addColorStop(1, '#41405000');
          g.d(45 + i * 88, y, 39, rock, h);
        });
      let ball = 480 * t - 30;
      seq(id === 'procedural-scattering' || id === 'ground-cover' ? a * 6 : 375, (i) => {
        let x = g.rand() * 420,
          y = 110 + g.rand() * 80,
          h = (id === 'ground-cover' ? b * 0.42 : 37) * g.rand() + 6,
          dx = 3 * sin(x),
          f = i % 2 ? '#99cb74' : '#60ab85';
        if (id === 'vertex-wind') dx = a * 0.37 * sin(x * 0.017 + t * tau * (1 + Math.round(b * 0.04)));
        if (id === 'grass-interaction')
          dx += Math.sign(x - ball) * b * 0.62 * clamp(1 - Math.abs(x - ball) / (12 + a));
        if (id === 'procedural-scattering' && sin(x / (3 + b * 0.32)) + cos(y * 0.082) < -0.12) return;
        if (id === 'biome-transitions' && x + (0.5 - g.rand()) * b * 2 > a * 4.2) f = gold;
        if (id === 'terrain-blending') h *= 0.38;
        g.p(
          [
            [x, y],
            [x - 2, y - h * 0.43],
            [x + dx, y - h],
            [x + 2, y],
          ],
          f,
          0,
        );
      });
      if (id === 'grass-interaction') g.d(ball, 118, 27, gold);
      return note;
    },
    ['vertex-wind', 'pivot-painting', 'grass-interaction'].includes(id) ? 3600 : 0,
  );
}
