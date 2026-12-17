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
  ink,
  shade,
  fade,
  grid,
  sun,
  tree,
  hills,
  sin,
  cos,
  exp,
  abs,
  sqrt,
} from './lesson.js';

const sky = subject('world', 'Weather and atmosphere');
const altitude = R('Altitude', 0, 90, 28, '°'),
  density = pct('Density', 55);
sky(
  'Physical Sky Atmosphere',
  'make a blue sky fade toward a pale horizon',
  'Atmospheric scattering redirects sunlight in the air. Small molecules scatter short wavelengths strongly, while aerosols create a pale haze around the sun.',
  altitude,
  pct('Aerosol haze', 40),
  'Does the horizon brighten with haze? Model sky color as a function of direction and air particles.',
  (g, a, b) => {
    g.r(0, 0, 420, 154, g.grad(0, 0, 0, 154, '#124589', blue, '#b8dcff'));
    g.r(0, 110, 420, 44, g.grad(0, 110, 0, 154, white + '00', fade(white, b / 100)));
    g.glow(278, 139 - a * 1.36, 45 + b * 2, fade(white, b / 100));
    sun(g, 278, 139 - a * 1.36, 12, white);
    hills(g, 141, ink, 9);
    return b + '% aerosol haze around the sun';
  },
);
sky(
  'Exponential Height Fog',
  'fill valleys with mist but leave peaks clear',
  'Exponential height fog is densest near the ground and thins by a constant factor for every equal increase in altitude.',
  density,
  R('Half-density height', 8, 95, 35, 'm'),
  'Where does the mist thin out? Halve fog density at each height interval.',
  (g, d, h) => {
    hills(g, 84, '#647dbb', 49);
    hills(g, 110, '#233456', 31, 2);
    for (let y = 0; y <= 145; y++) g.r(0, 154 - y, 420, 1, fade(white, (d / 100) * 2 ** (-y / h)));
    return round(d / 2) + '% density at ' + h + ' m';
  },
);
sky(
  'Froxel Fog',
  'see a light shaft divided into depth slices',
  'Froxel fog divides the camera view into 3D cells called froxels. Each cell stores how much local light the fog scatters toward the viewer.',
  R('Depth slices', 3, 30, 13),
  R('Lamp depth', 20, 320, 170),
  'Which cells scatter the most light? Integrate lit fog cells along the viewing direction.',
  (g, n, d) => {
    grid(n, 7, (i, j) => {
      let x = ((i + 0.5) * 340) / n,
        h = 4 + x / 24;
      g.r(
        34 + (i * 340) / n,
        82 + (j - 3.5) * h,
        339 / n - 1,
        h - 1,
        fade(gold, 0.12 + 0.85 * exp(-((x - d) ** 2 / 2000 + (j - 3) ** 2 / 7))),
      );
    });
    return n * 7 + ' froxels in this camera slice';
  },
);
sky(
  'Sky Dome',
  'wrap a sky image around the camera',
  'A sky dome draws the sky on a hemisphere centered on the viewer. Rotating the view changes the visible sky while walking leaves it apparently distant.',
  R('Look angle', -65, 65, 10, '°'),
  R('Field of view', 10, 50, 38, '°'),
  'Which portion of the dome is visible? Center the sky hemisphere on the camera.',
  (g, a, f) => {
    const pt = (d) => [210 + 156 * sin((d * tau) / 360), 148 - 129 * cos((d * tau) / 360)];
    g.plot((t) => pt(t * 180 - 90), blue, 5);
    g.p([[210, 148], pt(a - f / 2), pt(a + f / 2)], blue + '45', 0);
    sun(g, ...pt(20), 10);
    g.arrow(210, 148, ...pt(a), white);
    return abs(a - 20) < f / 2 ? 'Sun in view' : 'Sun outside view';
  },
);
sky(
  'Star Field / Night Sky',
  'scatter faint stars with a few bright points',
  'A star field places distant points of varying brightness on the sky. A bright sky hides the faintest stars first.',
  R('Stars', 50, 650, 350, '', 25),
  pct('Sky glow', 25),
  'Which stars survive brighter skies? Vary magnitude and suppress stars below the sky brightness.',
  (g, n, b) => {
    let k = 0;
    g.r(0, 0, 420, 151, fade(blue, b / 160));
    seq(n, (_i) => {
      const x = g.rand() * 420,
        y = g.rand() * 143,
        v = g.rand() ** 3;
      if (v > b / 100) {
        k++;
        g.d(x, y, v * 1.55, fade(white, v));
      }
    });
    hills(g, 143, ink, 8);
    return k + ' visible stars';
  },
);
sky(
  'Moonlight',
  'light a landscape by the phase of the moon',
  'Moonlight is sunlight reflected from the Moon. The illuminated fraction and height above the horizon affect how much light reaches a landscape.',
  pct('Illuminated fraction', 70),
  altitude,
  'How bright are the hills under a crescent? Scale moonlight with phase and elevation.',
  (g, p, a) => {
    const y = 126 - a;
    g.r(0, 0, 420, 148, ink);
    g.d(289, y, 26, white);
    g.d(289 + (52 * p) / 100, y, 26, ink);
    let f = p * sin((a * tau) / 360);
    hills(g, 115, shade(23 + f, 32 + f, 53 + f), 24);
    hills(g, 136, '#172136', 14, 2);
    return 'Illustrative moonlight · ' + round(f) + '%';
  },
);
sky(
  'Rain / Snow Particles',
  'switch falling weather between flakes and streaks',
  'Weather particles represent drops or flakes as many small moving marks. Fast rain draws streaks while slower snow spreads and drifts.',
  P('Weather', 'Rain|Snow', 1),
  R('Crosswind', -30, 30, 9),
  'Do the streaks lean with the wind? Vary speed and shape by precipitation type.',
  (g, i, w) => {
    hills(g, 127, ink);
    seq(145, (_j) => {
      let y = g.rand() * 143,
        x = (g.rand() * 420 + (w * y) / 80 + 420) % 420;
      if (i) g.d(x, y, 0.6 + g.rand() * 1.9, white);
      else
        g.p(
          [
            [x, y],
            [x + w * 0.29, y + 13],
          ],
          blue,
          1,
        );
    });
    return i ? 'Wind carries slow flakes' : 'Fast drops leave angled streaks';
  },
);
sky(
  'Wind System',
  'make plants bend together in a traveling gust',
  'A wind system supplies a shared direction and changing force across space so neighboring plants and particles respond to the same gust.',
  R('Gust position', 0, 420, 211),
  R('Strength', -56, 56, 36),
  'Do nearby stems bend together? Apply a traveling gust field while pinning roots.',
  (g, u, b) => {
    seq(65, (i) => {
      let x = 22 + 5.8 * i,
        h = 41 + g.rand() * 65;
      g.plot((t) => [x + b * t * t * exp(-((x - u) ** 2) / 8000), 144 - t * h], i % 2 ? mint : blue, 2);
    });
    g.arrow(u, 24, u + b, 24, white);
    return 'Gust centered at ' + u + ' px';
  },
);
sky(
  'Dust / Haze',
  'fade distant scenery behind drifting dust',
  'Airborne dust scatters light into the view, reducing contrast with distance and revealing specks in bright beams.',
  density,
  R('Visibility distance', 1, 8, 4, 'km'),
  'Are far silhouettes harder to distinguish? Reduce contrast with distance through dusty air.',
  (g, a, d) => {
    g.r(0, 0, 420, 150, '#edb77e');
    for (let i = 4; i > 0; i--) hills(g, 146 - i * 16, fade(ink, exp((-i * a) / 45 / d)), 15, i);
    seq(a * 2, (_i) => g.d(g.rand() * 420, g.rand() * 142, g.rand() * 1.7, gold));
    return d + ' km visibility setting';
  },
);
const water = subject('world', 'Water surfaces');
water(
  'Water Reflections',
  'break a mirrored sunset into ripples',
  'Water reflections mirror the surrounding scene. Small waves tilt the reflecting surface and break a sharp image into moving strips.',
  R('Ripple amplitude', 0, 28, 13),
  R('Wave phase', 0, 360, 80, '°'),
  'Does the reflection stay aligned when calm? Distort the reflected view with surface slopes.',
  (g, a, b) => {
    g.r(0, 0, 420, 77, g.grad(0, 0, 0, 77, lilac, gold));
    sun(g, 258, 47, 21, white);
    hills(g, 74, ink, 6);
    for (let y = 0; y < 75; y++) {
      g.r(0, 77 + y, 420, 1, shade(110 - y, 120 - y, 180 - y));
      if (abs(y - 30) < 21) {
        let w = sqrt(441 - (y - 30) ** 2);
        g.r(258 - w + sin(y * 1.69 + (b * tau) / 360) * a, 77 + y, 2 * w, 1, gold);
      }
    }
    return a ? 'Rippled sunset reflection' : 'Still water · mirror image';
  },
);
const wild = subject('world', 'Plants and terrain');
wild(
  'Grass Instancing',
  'cover a field with copies of a single grass tuft',
  'Grass instancing draws many copies of one small grass mesh using different positions, rotations and sizes to fill a field efficiently.',
  R('Tufts', 10, 350, 180, '', 10),
  pct('Size variation', 55),
  'Can you see a repeated stamp? Instance a tuft with varied transforms.',
  (g, n, v) => {
    seq(n, (i) => {
      let x = g.rand() * 400 + 10,
        y = 64 + (85 * i) / n,
        h = 35 + (g.rand() - 0.5) * v * 0.58;
      for (const d of [-1, 0, 1])
        g.p(
          [
            [x, y],
            [x + d * 8, y - h + abs(d) * 8],
          ],
          i % 2 ? mint : '#438372',
          2,
        );
    });
    return '1 tuft mesh · ' + n + ' instances';
  },
);
wild(
  'Tree Impostors',
  'replace faraway trees with flat pictures',
  'Tree impostors replace distant branches and leaves with textured cards that face the camera, preserving the outline with fewer triangles.',
  R('Switch distance', 5, 90, 48, 'm'),
  R('Tree count', 3, 14, 9),
  'Which trees still need geometry? Use billboard trees beyond the distance cutoff.',
  (g, d, n) => {
    let k = 0;
    seq(n, (i) => {
      let x = 48 + (i * 330) / n,
        f = (100 * i) / n,
        h = 110 - f * 0.8;
      if (f > d) {
        k++;
        g.r(x - h * 0.27, 138 - h, h * 0.54, h, null, 2, gold);
      }
      tree(g, x, 138, h, f > d ? gold : mint);
    });
    return k + ' flat cards · ' + (n - k) + ' detailed trees';
  },
);
wild(
  'Dithered LOD Transition',
  'avoid a sudden pop when a model changes detail',
  'A dithered level-of-detail transition replaces scattered pixels of the detailed mesh with pixels of a simpler mesh until the swap is complete.',
  pct('Transition', 45),
  R('Dither cell', 1, 8, 3, 'px'),
  'What happens halfway through the swap? Use complementary masks for the two levels of detail.',
  (g, a, s) => {
    let k = 0,
      n = 0;
    for (let x = -63; x <= 63; x += s)
      for (let y = -63; y < 63; y += s) {
        let near = g.rand() * 100 > a;
        if (Math.hypot(x, y) < (near ? 58 + 6 * cos(Math.atan2(x, y) * 18) : 55)) {
          g.r(210 + x, 82 + y, s, s, near ? mint : gold);
          n++;
          if (near) k++;
        }
      }
    return round((k / n) * 100) + '% detailed pixels · gold is the simpler mesh';
  },
);
wild(
  'Biome Rules',
  'place forests where the land is warm and wet',
  'Biome rules use environmental conditions such as moisture and temperature to choose which vegetation grows at each location.',
  pct('Minimum moisture', 40),
  pct('Minimum warmth', 35),
  'Which cells support forest growth? Gate vegetation by climate thresholds.',
  (g, m, t) => {
    let k = 0;
    grid(20, 7, (x, y) => {
      const warmth = ((6 - y) / 6) * 100,
        moisture = (x / 19) * 100,
        on = moisture >= m && warmth >= t;
      g.r(35 + x * 18, 20 + y * 18, 17, 17, on ? '#284d48' : warmth < t ? blue : '#aa7553');
      if (on) {
        k++;
        tree(g, 43 + x * 18, 35 + y * 18, 14);
      }
    });
    return k + ' forest cells · moisture increases to the right';
  },
);
wild(
  'Rocks & Debris Scattering',
  'scatter stones without letting them overlap',
  'Debris scattering samples positions and rejects placements too close to existing props, creating a natural distribution without intersections.',
  R('Attempts', 10, 200, 100),
  R('Minimum separation', 8, 50, 19),
  'How many stones fit without collisions? Reject overlapping rock placements.',
  (g, n, r) => {
    const pts = [];
    seq(n, (i) => {
      let x = 31 + g.rand() * 358,
        y = 30 + g.rand() * 108;
      if (pts.some(([u, v]) => Math.hypot(u - x, v - y) < r)) return;
      pts.push([x, y]);
      g.d(x, y, Math.min(r * 0.46, 10), i % 3 ? muted : gold, 4 + g.rand() * 3);
    });
    return pts.length + ' stones placed · ' + (n - pts.length) + ' rejected';
  },
);
wild(
  'Landscape Layers',
  'paint grass rock and snow by elevation',
  'Landscape layers mix terrain materials using masks such as elevation, slope or brush strokes so a single landscape can carry several surfaces.',
  R('Snowline', 5, 125, 90),
  R('Grass line', 4, 80, 42),
  'Which elevations get rock? Blend terrain layers by elevation.',
  (g, a, b) => {
    for (let x = 0; x < 420; x++) {
      let y = 84 + 32 * sin(x * 0.026) + 29 * cos(x * 0.063);
      for (let j = y; j < 150; j += 3) {
        const elev = 150 - j;
        g.r(x, j, 1, 3, elev > a ? white : elev < b ? mint : muted);
      }
    }
    return 'White · snow     Gray · rock     Green · grass';
  },
);
