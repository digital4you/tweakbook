import {
  subject,
  R,
  pct,
  seq,
  clamp,
  round,
  mix,
  tau,
  white,
  muted,
  mint,
  gold,
  blue,
  lilac,
  pink,
  ink,
  shade,
  fade,
  grid,
  sphere,
  glow,
  sin,
  cos,
  floor,
  abs,
  pow,
} from './lesson.js';

const add = subject('render', 'Shadow detail');
add(
  'Cascade Blending',
  'hide a seam where distant shadows change resolution',
  'Cascade blending fades between neighboring shadow maps over a distance band to hide a sudden jump in shadow detail.',
  R('Boundary', 90, 320, 218),
  R('Crossfade', 0, 110, 65, 'px'),
  'Is the transition visible? Blend neighboring cascade samples across the seam.',
  (g, x, w) => {
    for (let i = 22; i < 397; i++) {
      const f = w ? clamp(0.5 + (i - x) / w) : +(i > x),
        sy = 80 + mix(18 * sin(i * 0.3), 20 * sin(floor(i / 20) * 6), f);
      g.r(i, 20, 1, 120, blue);
      g.r(i, sy, 1, 140 - sy, ink);
    }
    g.r(x - w / 2, 17, w, 128, gold + '20', 2, gold);
    return w + ' px overlap between fine and coarse shadows';
  },
);
add(
  'Virtual Shadow Maps',
  'keep sharp shadows close to the camera on a large map',
  'Virtual shadow maps split a large shadow texture into small pages and allocate detailed pages only where the view needs them.',
  R('View position', 70, 350, 136),
  R('View radius', 18, 63, 50),
  'Which pages need memory? Allocate distinct shadow pages only for visible regions.',
  (g, x, r) => {
    let n = 0;
    grid(24, 8, (i, j) => {
      let u = 18 + i * 16,
        v = 18 + j * 16,
        f = Math.hypot(u + 8 - x, v - 74) < r + 9;
      if (f) n++;
      g.r(u, v, 15, 15, f ? lilac : blue + '22', 2);
      if (f) g.r(u + 5, v, 3, 15, ink);
    });
    g.d(x, 82, r, white + '33');
    return n + ' of 192 pages resident';
  },
);
add(
  'PCSS (Percentage-Closer Soft Shadows)',
  'soften shadows farther from contact',
  'Percentage-closer soft shadows estimate how far blockers sit above the receiver and widen the shadow filter as the gap grows.',
  R('Blocker gap', 0, 85, 51),
  R('Source size', 4, 90, 45),
  'Does the edge sharpen at contact? Widen the penumbra with blocker distance.',
  (g, h, s) => {
    const w = (h * s) / (112 - h);
    g.r(210 - s / 2, 16, s, 7, white);
    g.r(161, 127 - h, 98, 8, muted);
    g.r(21, 135, 378, 16, blue);
    seq(50, (i) => g.r(161 + (i / 49 - 0.5) * w, 135, 98, 16, '#10142912'));
    return 'Estimated penumbra · ' + round(w) + ' px';
  },
);
add(
  'Screen-Space Shadows',
  'why a contact shadow disappears near the screen edge',
  'Screen-space shadows march toward the light in the depth image. They miss blockers outside the visible frame.',
  R('Frame edge', 40, 250, 82),
  R('Blocker position', 58, 235, 138),
  'Is the blocker visible to the ray? Trace contact shadows only inside the depth buffer.',
  (g, x, u) => {
    g.r(x, 21, 395 - x, 122, mint + '14', 3, mint);
    glow(g, 34, 37, 21);
    g.r(u, 20, 14, 102, u < x ? muted : pink);
    g.p(
      [
        [350, 130],
        [Math.max(x, u), 37 + (93 * (Math.max(x, u) - 34)) / 316],
      ],
      gold,
      2,
      [4, 3],
    );
    g.d(350, 133, 32, u < x ? gold : ink, 7);
    return u < x ? 'Miss · blocker cropped out' : 'Hit · contact in shade';
  },
);
add(
  'Distance Field Shadows',
  'step a shadow ray safely around a shape',
  'A distance field stores how far the nearest surface is. A shadow ray can skip empty space by that distance until it hits a blocker or reaches light.',
  R('Blocker height', 30, 130, 76),
  R('Step limit', 1, 14, 9),
  'Does the ray reach the obstacle? Advance by the nearest surface distance.',
  (g, y, n) => {
    const by = 160 - y;
    let x = 38;
    g.d(210, by, 28, lilac);
    g.p(
      [
        [38, 92],
        [375, 92],
      ],
      muted,
    );
    glow(g, 375, 92, 27);
    for (let i = 0; i < n && x < 375; i++) {
      let d = Math.hypot(x - 210, by - 92) - 28;
      g.d(x, 92, Math.min(d, 375 - x), blue + '20');
      g.d(x, 92, 4, mint);
      if (d < 1) return 'Surface hit in ' + (i + 1) + ' steps';
      x += d;
    }
    return x >= 375 ? 'Light reached' : 'Step limit reached';
  },
);
add(
  'Capsule Shadows',
  'ground a character with simple soft limb shadows',
  'Capsule shadows use rounded bone shapes to approximate soft occlusion under a moving character without tracing the full mesh.',
  R('Stride', 8, 45, 26),
  R('Lift', 0, 36, 14),
  'Do the shadows stay under the feet? Project a soft shadow from each limb capsule.',
  (g, s, h) => {
    for (const d of [-1, 1]) {
      const y = 128 - (d > 0 ? h : 0);
      g.p(
        [
          [210, 65],
          [210 + d * s, 96],
          [210 + 1.4 * d * s, y],
        ],
        blue,
        16,
      );
      g.d(210 + d * s * 1.4, 143, 24 + (128 - y), fade(ink, 0.9 - (128 - y) / 50), 8);
    }
    g.r(193, 31, 34, 46, mint, 15);
    g.d(210, 22, 13, white);
    return 'Raised foot · ' + h + ' px clearance';
  },
);
add(
  'Ray-Traced Shadows',
  'trace a shadow toward an area lamp',
  'Ray-traced shadows test whether rays from a surface reach a light. Partial visibility of a wide light produces a soft edge.',
  R('Receiver', 55, 365, 290),
  R('Emitter width', 25, 230, 150),
  'How much of the lamp is visible? Estimate direct light from unobstructed rays.',
  (g, x, w) => {
    let n = 0;
    g.r(210 - w / 2, 13, w, 8, white);
    seq(25, (i) => {
      let u = 210 + w * (i / 24 - 0.5),
        hit = abs((x + u) / 2 - 210) < 36;
      if (!hit) n++;
      g.p([[x, 141], hit ? [(x + u) / 2, 81] : [u, 21]], hit ? pink + '70' : gold, 1);
    });
    g.r(174, 77, 72, 8, lilac);
    g.d(x, 145, 18, fade(white, n / 25), 6);
    return 4 * n + '% of the emitter visible';
  },
);
const ao = subject('render', 'Ambient occlusion');
const radius = R('Sample radius', 20, 112, 78),
  strength = pct('Strength', 70);
ao(
  'HBAO+',
  'bring out creases from nearby depth samples',
  'HBAO+ is a screen-space ambient occlusion technique that uses local depth samples to darken creases and contact regions.',
  radius,
  strength,
  'Do distant edges stay clear? Restrict screen-space occlusion to nearby depth samples.',
  (g, r, b) => {
    g.r(100, 16, 227, 132, blue, 8);
    g.r(100, 16, 227, 132, g.grad(100, 0, 100 + r, 0, fade(ink, b / 100), blue + '00'));
    g.r(60, 16, 40, 132, lilac, 4);
    for (let i = 0; i < 8; i++) g.d(100 + (i * r) / 8, 83, 3, white);
    return 'Contact shading falls off over ' + r + ' px';
  },
);
ao(
  'GTAO',
  'estimate the open sky above a corner',
  'Ground-truth ambient occlusion estimates diffuse visibility by integrating the unblocked angle across slices of the screen depth image.',
  R('Left horizon', 0, 86, 45, '°'),
  R('Right horizon', 0, 86, 25, '°'),
  'Which directions remain open? Integrate the cosine-weighted visible arc.',
  (g, a, b) => {
    let f = 0;
    seq(180, (i) => {
      let v = (i * tau) / 360,
        on = i > b && i < 180 - a;
      if (on) f += sin(v);
      g.p(
        [
          [210, 137],
          [210 + 119 * cos(v), 137 - 119 * sin(v)],
        ],
        on ? blue + 'c0' : pink + '50',
        1.5,
      );
    });
    return 'Slice visibility · ' + Math.round((f * tau) / 7.2) + '%';
  },
);
ao(
  'Ray-Traced AO (RTAO)',
  'show where nearby shapes block ambient light',
  'Ray-traced ambient occlusion sends short rays into the hemisphere above a surface. Nearby hits darken the sample.',
  radius,
  R('Rays', 3, 63, 25),
  'What fraction of rays hit? Limit occlusion rays to the local neighborhood.',
  (g, r, n) => {
    g.d(267, 85, 33, lilac);
    let k = 0;
    seq(n, (i) => {
      let a = (tau * (i + 0.5)) / n / 2,
        t = 0;
      while (t < r && Math.hypot(t * cos(a) - 57, 55 - t * sin(a)) > 33) t++;
      if (t < r) k++;
      g.p(
        [
          [210, 140],
          [210 + t * cos(a), 140 - t * sin(a)],
        ],
        t < r ? pink : mint,
        1.5,
      );
    });
    return k + ' hits / ' + n + ' rays';
  },
);
ao(
  'Distance Field AO',
  'darken ground near solid objects beyond the camera view',
  'Distance field ambient occlusion samples distances to scene geometry around a point, estimating how much ambient light nearby objects block.',
  R('Rock height', 22, 85, 55),
  radius,
  'How far does grounding extend? Sample nearby distance fields across broad cones.',
  (g, h, r) => {
    g.r(15, 131, 390, 15, blue);
    for (let x = 22; x < 399; x++) {
      let f = clamp(1 - (Math.hypot(x - 210, h) - h) / r);
      g.r(x, 131, 1, 15, fade(ink, f));
    }
    g.d(210, 131 - h * 0.7, h, lilac, h * 0.7);
    return 'Ground shading from distances within ' + r + ' px';
  },
);
ao(
  'Baked AO',
  'keep painted corner shadows when the prop moves',
  'Baked ambient occlusion stores contact darkening in a texture computed offline. It stays fixed when geometry moves away.',
  R('Prop position', 85, 355, 230),
  strength,
  'Does the dark spot move? Store occlusion on static surfaces only.',
  (g, x, b) => {
    g.r(22, 85, 376, 66, blue, 12);
    g.d(130, 114, 68, fade(ink, b / 100), 22);
    sphere(g, x, 78, 41, lilac);
    return abs(x - 130) > 38 ? 'Old contact remains in the bake' : 'Prop aligned with baked contact';
  },
);
ao(
  'Specular Occlusion',
  'stop bright reflections in deep creases',
  'Specular occlusion attenuates environment reflections when nearby geometry blocks the reflected direction.',
  R('Opening', 0, 115, 54, '°'),
  R('Reflection angle', 0, 90, 32, '°'),
  'Is the reflected direction blocked? Suppress hidden portions of the reflection.',
  (g, a, b) => {
    let t = (b * tau) / 360,
      ok = b < a / 2;
    g.p(
      [
        [210, 135],
        [210 + 112 * sin(t), 135 - 112 * cos(t)],
      ],
      ok ? gold : pink,
      3,
    );
    for (const d of [-1, 1])
      g.p(
        [
          [210, 135],
          [210 + 112 * d * sin((a * tau) / 720), 135 - 112 * cos((a * tau) / 720)],
        ],
        muted,
        7,
      );
    g.d(210, 138, 28, ok ? white : ink, 8);
    return ok ? 'Sky highlight visible' : 'Environment reflection blocked';
  },
);
ao(
  'Micro-Shadowing',
  'keep tiny pits dark in direct sunlight',
  'Micro-shadowing uses fine surface detail such as a cavity map to reduce direct light inside grooves too small for the shadow map.',
  R('Groove depth', 5, 50, 31),
  strength,
  'Are ridges brighter than pits? Attenuate direct light in small cavities.',
  (g, h, b) => {
    for (let x = 30; x < 390; x++) {
      let f = pow(sin(x * 0.14), 6),
        y = 70 + h * f;
      g.r(x, y, 1, 144 - y, shade(225 - b * f * 2, 171 - b * f * 1.4, 99 - b * f * 0.8));
    }
    seq(7, (i) => g.arrow(42 + i * 49, 22, 70 + i * 49, 60, gold));
    return b + '% attenuation at deepest points';
  },
);
ao(
  'Horizon-Based Occlusion',
  'find the tallest obstruction above each surface point',
  'Horizon-based occlusion follows the depth profile away from a pixel and uses the highest blocking angle to estimate how much sky is hidden.',
  radius,
  R('Column height', 15, 112, 79),
  'Which sample sets the horizon? Track the maximum elevation seen along each scan.',
  (g, r, h) => {
    let a = 0;
    seq(15, (i) => {
      let d = 18 + i * 22,
        v = i === 4 ? h : 8 + 16 * sin(i * 0.94) ** 2;
      if (d <= r * 3) a = Math.max(a, Math.atan2(v, d));
      g.r(38 + d, 142 - v, 13, v, d <= r * 3 ? blue : muted, 2);
    });
    g.p(
      [
        [38, 142],
        [38 + 145 * cos(a), 142 - 145 * sin(a)],
      ],
      gold,
      3,
    );
    return 'Highest blocker · ' + round((a * 360) / tau) + '°';
  },
);
