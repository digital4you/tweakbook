import {
  subject,
  R,
  P,
  pct,
  seq,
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
  sun,
  hills,
  sphere,
  label,
  glow,
  sin,
  cos,
  exp,
  floor,
  abs,
  pow,
} from './lesson.js';

const gi = subject('render', 'Indirect lighting');
const power = pct('Source power', 80),
  bounce = pct('Reflectance', 65);
// A small cutaway room. The direct pool follows the lamp. The fixed red
// wall is a diffuse secondary source whose intensity follows incident light.
function bounceRoom(g, x, reflectance) {
  const { ctx, r, p, d, grad } = g;
  const distance = x - 56;
  const wallLight = 1 / (1 + (distance / 142) ** 2);
  const spill = (wallLight * reflectance) / 100;
  const surface = (shape, fill, light) => {
    ctx.save();
    p(shape, fill, 0);
    ctx.clip();
    light();
    ctx.restore();
  };
  ctx.save();
  r(12, 5, 396, 146, ink, 9);
  ctx.clip();
  r(12, 5, 396, 146, grad(0, 5, 0, 123, '#182035', '#4c5466'));
  g.glow(x, 45, 115, '#ffd89b82');
  g.glow(74, 99, 187, fade('#ff446e', spill));
  p(
    [
      [348, 21],
      [408, 5],
      [408, 151],
      [348, 110],
    ],
    grad(348, 0, 408, 0, '#576074', '#303649'),
    0,
  );
  surface(
    [
      [12, 151],
      [72, 110],
      [348, 110],
      [408, 151],
    ],
    grad(0, 110, 0, 151, '#868899', '#44485f'),
    () => {
      ctx.save();
      ctx.translate(x, 127);
      ctx.scale(1, 0.28);
      g.glow(0, 0, 136, '#ffe2a3ed');
      ctx.restore();
      g.glow(68, 122, 198, fade('#ff416d', spill));
    },
  );
  surface(
    [
      [12, 5],
      [72, 21],
      [72, 110],
      [12, 151],
    ],
    grad(12, 0, 75, 0, '#72203f', '#c24561'),
    () => {
      g.glow(62, 67, 80, fade('#ff96ac', wallLight));
    },
  );
  p(
    [
      [12, 5],
      [408, 5],
      [348, 21],
      [72, 21],
    ],
    '#303649',
    0,
  );
  // Project each shadow away from the light, then shade its caster.
  const sx = 158,
    sy = 96,
    radius = 31;
  d(279 + (278 - x) * 0.12, 123, 43, '#15192c9c', 7);
  r(250, 83, 51, 39, grad(250, 0, 301, 0, '#798093', '#51566d'));
  p(
    [
      [301, 83],
      [319, 74],
      [319, 114],
      [301, 122],
    ],
    '#44485e',
    0,
  );
  p(
    [
      [250, 83],
      [269, 74],
      [319, 74],
      [301, 83],
    ],
    mixShade(x),
    0,
  );
  r(250, 83, 51, 39, grad(250, 0, 301, 0, fade(pink, spill * 0.64), '#ff889900'));
  const shadow = (sx - x) * 0.27;
  d(sx + shadow, 127, 32 + abs(shadow), '#1512268a', 6);
  d(sx, 127, 23, '#18132780', 4);
  const dx = (x - sx) / Math.hypot(x - sx, 55);
  const light = ctx.createRadialGradient(sx + dx * 24, sy - 16, 1, sx, sy, radius + 6);
  light.addColorStop(0, '#fff6df');
  light.addColorStop(0.48, '#b9b3b0');
  light.addColorStop(1, '#272b42');
  d(sx, sy, radius, light);
  ctx.clip();
  g.glow(sx - 26, sy + 14, 53, fade('#ff386a', Math.min(1, 1.5 * spill)));
  ctx.restore();
  r(x - 1, 6, 2, 22, muted);
  g.glow(x, 39, 35, '#ffcb6385');
  d(x, 39, 10, '#fff2c0');
  r(x - 6, 25, 12, 9, '#393e51', 3, muted);
  return reflectance
    ? 'Pink bounce · ' + Math.round(spill * 100) + '% of peak'
    : 'Direct light only · no wall bounce';
}
function mixShade(x) {
  const light = 1 / (1 + ((x - 278) / 119) ** 2);
  return shade(160 + 90 * light, 165 + 65 * light, 180 + 18 * light);
}
gi(
  'Real-time GI',
  'make nearby walls pick up color as I move a lamp',
  'Real-time global illumination updates indirect light as a scene changes. Move the lamp toward the pink wall and the wall reflects more pink light onto the floor and sphere.',
  R('Lamp position', 60, 340, 115, 'px'),
  bounce,
  'Does the pink tint fade when the lamp moves away? Recompute the diffuse bounce from a pink wall onto a neutral floor and sphere as the lamp moves. Keep direct lighting visible when wall reflectance is zero.',
  bounceRoom,
  {
    tip: 'Drag the bulb left and right. Switch off the bounce to isolate the warm light from the lamp.',
    point: (x) => [x],
    actions: [
      ['Direct only', [null, 0]],
      ['Add wall bounce', [null, 85]],
    ],
  },
);
gi(
  'Irradiance Volumes',
  'fill a room with soft sampled light',
  'An irradiance volume stores incoming diffuse light at points in space. Moving surfaces blend nearby samples to stay lit between points.',
  R('Columns', 2, 10, 5),
  R('Object position', 50, 370, 159),
  'Is the object smooth between samples? Interpolate the surrounding light probes.',
  (g, n, x) => {
    grid(n, 4, (i, j) => {
      let u = i / (n - 1);
      glow(g, 40 + 340 * u, 32 + j * 34, 24, u < 0.5 ? gold : blue);
    });
    const z = ((x - 40) * (n - 1)) / 340,
      k = floor(z),
      f = mix(+(k / (n - 1) >= 0.5), +((k + 1) / (n - 1) >= 0.5), z - k);
    sphere(g, x, 82, 30, shade(255 - f * 115, 190, 110 + 145 * f));
    return 'Blue contribution · ' + Math.round(100 * f) + '%';
  },
);
gi(
  'DDGI (Dynamic Diffuse Global Illumination)',
  'refresh a few light samples each frame',
  'Dynamic diffuse global illumination traces rays from probes and records light and distance so moving objects can block indirect light.',
  R('Updated probes', 1, 12, 7),
  R('Wall position', 110, 320, 230),
  'Where does the wall block light? Refresh probe visibility along with irradiance.',
  (g, n, x) => {
    glow(g, 30, 80, 58);
    g.r(x, 28, 7, 110, muted);
    grid(6, 2, (i, j) => {
      const u = 75 + i * 57,
        v = 51 + 64 * j,
        on = i + 6 * j < n;
      if (on)
        g.p(
          u < x
            ? [
                [u, v],
                [30, 80],
              ]
            : [
                [u, v],
                [x, mix(v, 80, (u - x) / (u - 30))],
              ],
          u < x ? gold + '79' : pink + '50',
        );
      g.d(u, v, 10, on ? (u < x ? gold : '#36435c') : muted);
    });
    return 12 - n + ' probes still holding the previous lighting';
  },
);
gi(
  'Radiance Cache',
  'reuse light from nearby rays',
  'A radiance cache saves incoming light by position and direction so nearby shading requests can reuse a previous ray result.',
  R('Reuse radius', 8, 85, 45),
  R('Shading point', 32, 390, 175),
  'Which saved samples are close enough? Reuse local lighting within a limited radius.',
  (g, r, x) => {
    g.d(x, 90, r, blue + '32');
    let n = 0;
    seq(24, (i) => {
      const u = 26 + i * 16,
        v = 80 + sin(i * 4) * 36,
        hit = Math.hypot(u - x, v - 90) < r;
      if (hit) {
        n++;
        g.arrow(u, v, x, 90, mint);
      }
      g.d(u, v, 4, hit ? mint : muted);
    });
    glow(g, x, 90, 20);
    return n ? n + ' nearby samples reused' : 'Cache miss · trace a new ray';
  },
);
gi(
  'Surfel GI',
  'bounce light between little surface discs',
  'Surfel lighting represents surfaces with small oriented discs that exchange light, carrying color around corners.',
  R('Disc spacing', 9, 32, 18),
  bounce,
  'Do the discs cover the corner? Transfer bounced light between surface samples.',
  (g, s, b) => {
    for (let y = 28; y < 134; y += s) {
      g.d(72, y, 5, pink, 9);
      g.p(
        [
          [72, y],
          [138 + y, 133],
        ],
        fade(pink, b / 200),
        1,
      );
    }
    for (let x = 90; x < 380; x += s) g.d(x, 133, 10, fade(pink, 0.16 + ((380 - x) * b) / 29000), 5);
    return 'Wall to floor · ' + Math.ceil(106 / s) + ' emitters';
  },
);
gi(
  'Voxel GI (VXGI)',
  'bounce light through a blocky model of a room',
  'Voxel global illumination stores lit surfaces in a 3D grid and samples wider regions along a cone to estimate indirect light.',
  R('Cell size', 7, 24, 12),
  R('Cone spread', 5, 25, 18, '°'),
  'How much of the grid does the cone cover? Collect light from successively coarser voxels.',
  (g, s, a) => {
    const k = Math.tan((a * tau) / 720);
    for (let x = 40; x < 380; x += s)
      for (let y = 24; y < 145; y += s)
        g.r(
          x,
          y,
          s - 1,
          s - 1,
          x < 70 ? pink : abs(y + s / 2 - 83) < (355 - (x + s / 2)) * k ? pink + '65' : blue + '18',
        );
    g.p(
      [
        [42, 83 - 313 * k],
        [355, 83],
        [42, 83 + 313 * k],
      ],
      gold,
    );
    return s + ' px cells · ' + a + '° gathering cone';
  },
);
gi(
  'Screen-Space GI (SSGI)',
  'why does color bounce vanish at the edge of the screen',
  'Screen-space global illumination uses visible color and depth to estimate bounced light. An offscreen surface cannot contribute new samples.',
  R('Emitter position', 32, 170, 113),
  R('Screen edge', 45, 190, 90),
  'Does the color disappear beyond the frame? Fade indirect light as sources leave view.',
  (g, x, e) => {
    g.r(e, 23, 390 - e, 124, blue + '13', 3, blue);
    g.r(x - 8, 48, 16, 72, x < e ? muted : pink);
    if (x >= e) g.glow(220, 120, 92, pink);
    g.r(192, 120, 162, 14, x >= e ? '#de87ae' : muted);
    return x < e ? 'Off screen · missing bounce' : 'Visible emitter · floor receives pink light';
  },
);
gi(
  'Lumen-style Hybrid GI',
  'fill holes in screen space lighting with scene traces',
  'Hybrid global illumination checks the visible image first, then traces missed rays against a scene representation to recover hidden lighting.',
  R('Screen coverage', 1, 8, 4),
  P('Fallback', 'Off|Scene trace', 1),
  'Are the missing rays resolved? Use scene traces when screen samples fail.',
  (g, n, b) => {
    g.r(24, 18, 46 * n, 109, blue + '18', 5, blue);
    seq(8, (i) => {
      let x = 47 + i * 46,
        c = i < n ? blue : b ? gold : pink;
      g.p(
        [
          [210, 141],
          [x, 50],
        ],
        c,
        2,
        i < n ? [] : [5, 4],
      );
      g.d(x, 50, 6, c);
    });
    return n + ' screen hits · ' + (8 - n) + (b ? ' scene hits' : ' unresolved rays');
  },
);
gi(
  'Multi-Bounce Indirect Light',
  'carry a tint deeper down a hallway',
  'Each indirect bounce reflects part of the incoming light again, illuminating places that a direct ray cannot reach.',
  R('Bounces', 1, 7, 4),
  bounce,
  'How much energy reaches the last surface? Attenuate each reflection by the surface reflectance.',
  (g, n, b) => {
    const pts = seq(n + 1, (i) => [30 + i * 51, i % 2 ? 134 : 32]);
    g.r(18, 18, 384, 12, pink);
    g.r(18, 136, 384, 12, muted);
    pts.forEach(([x, y], i) => {
      const f = pow(b / 100, i);
      if (i) g.p([pts[i - 1], [x, y]], fade(gold, f), 3);
      glow(g, x, y, 12 + f * 29, fadeBase(f));
    });
    return round(100 * pow(b / 100, n)) + '% energy after ' + n + ' bounces';
  },
);
function fadeBase(f) {
  return f > 0.5 ? gold : f > 0.1 ? pink : '#52647c';
}
const sky = subject('render', 'Sky illumination');
sky(
  'Sky Light',
  'light shadows with the color of the sky',
  'A sky light gathers light from the environment above and around a scene, filling shadows even where direct sunlight is blocked.',
  P('Sky', 'Clear|Sunset|Cloudy'),
  power,
  'Do shadows inherit the sky color? Tint diffuse fill with the environment.',
  (g, i, b) => {
    const c = [blue, pink, white][i];
    g.r(0, 0, 420, 154, g.grad(0, 0, 0, 150, c, ink));
    hills(g, 122, ink);
    sphere(g, 220, 92, 54, c, 0.9);
    g.r(0, 0, 420, 154, fade(ink, 1 - b / 100));
    return b + '% sky fill in shaded areas';
  },
);
sky(
  'Skylight Occlusion',
  'make light fade under a roof',
  'Skylight occlusion darkens a surface according to how much of the sky nearby geometry hides.',
  R('Overhang', 0, 350, 193),
  R('Floor sample', 72, 344, 177),
  'Which sky rays reach the floor? Reduce ambient light under the overhang.',
  (g, w, x) => {
    let n = 0;
    seq(19, (i) => {
      const u = i * 20 + 30,
        blocked = mix(x, u, 0.7) < w;
      g.p([[x, 139], blocked ? [mix(x, u, 0.7), 55] : [u, 19]], blocked ? pink + '65' : blue);
      if (!blocked) n++;
    });
    g.r(0, 44, w, 11, muted);
    g.r(35, 139, 350, 7, blue);
    return n + ' of 19 directions open to the sky';
  },
);
sky(
  'Bent Normals',
  'point the lighting sample away from a wall',
  'A bent normal is the average unblocked direction above a surface. Sampling the environment in that direction avoids light from hidden areas.',
  R('Barrier height', 0, 115, 80),
  P('Wall side', 'Left|Right'),
  'Which direction is most open? Steer diffuse sampling toward visible sky.',
  (g, h, i) => {
    let s = i ? -1 : 1,
      u = 0,
      v = 0;
    g.r(204 - s * 46, 137 - h, 12, h, muted);
    seq(41, (k) => {
      let a = (k - 20) * 0.073,
        x = sin(a),
        y = cos(a);
      if (x * s < 0 && h * abs(x) > 40 * y) return;
      u += x;
      v += y;
      g.p(
        [
          [210, 137],
          [210 + x * 115, 137 - y * 115],
        ],
        blue + '49',
        1,
      );
    });
    const a = Math.atan2(u, v);
    g.p(
      [
        [210, 137],
        [210, 30],
      ],
      muted,
      1,
      [3, 3],
    );
    g.arrow(210, 137, 210 + 100 * sin(a), 137 - 100 * cos(a), gold);
    return Math.round((a * 360) / tau) + '° from the geometric normal';
  },
);
sky(
  'Spherical Harmonics (SH) Lighting',
  'store soft directional light in a few numbers',
  'Spherical harmonics encode directional lighting as weighted wave patterns. Low orders capture broad gradients while discarding sharp details.',
  R('Order', 0, 5, 2),
  R('Light angle', 0, 360, 60, '°'),
  'Can the approximation follow a narrow light? Retain the lowest frequency lighting bands.',
  (g, n, a) => {
    for (let i = 0; i < 2; i++) {
      const x = 115 + i * 190;
      g.d(x, 80, 21, ink);
      g.plot(
        (t) => {
          let b = t * tau,
            d = b - (a * tau) / 360,
            f = i
              ? seq(n + 1, (j) => cos(j * d)).reduce((s, v) => s + v, 0) / (n + 1)
              : pow(0.5 + 0.5 * cos(d), 11),
            r = 26 + 31 * f;
          return [x + sin(b) * r, 80 - cos(b) * r];
        },
        i ? mint : gold,
        3,
      );
      label(g, x, 147, i ? 'Approximation' : 'Source');
    }
    return (n + 1) ** 2 + ' coefficients per color channel';
  },
);
sky(
  'HDRI Environment Lighting',
  'light a shiny ball with a panorama',
  'An HDR environment map stores brightness from every direction. Rotating the panorama moves its light sources and reflections together.',
  R('Rotation', 0, 360, 85, '°'),
  R('Hotspot width', 3, 32, 12),
  'Does the reflection rotate with the panorama? Match the reflection and sky orientation.',
  (g, a, w) => {
    const rad = ((a - 180) * tau) / 360,
      sx = sin(rad),
      vis = Math.max(0, cos(rad));
    g.r(30, 20, 360, 38, g.grad(30, 0, 390, 0, blue, lilac, ink, blue), 6);
    g.ctx.save();
    g.ctx.clip();
    sun(g, 30 + a, 39, w * 0.7);
    g.ctx.restore();
    sphere(g, 210, 106, 44, blue, mix(0.95, 0.14, vis), 0.65 * sx);
    if (vis > 0) {
      g.ctx.save();
      g.ctx.clip();
      g.d(210 + sx * 24, 86, w * 0.42, fade(white, vis));
      g.ctx.restore();
    }
    return a + '° panorama rotation';
  },
);
sky(
  'Physical Sun & Sky',
  'turn the sky orange near the horizon',
  'A physical sky model links the sun angle and atmospheric scattering so low sunlight travels through more air and looks warmer.',
  R('Sun altitude', 0, 80, 20, '°'),
  pct('Haze', 35),
  'Do the sky and sun warm together? Link atmospheric color to solar elevation.',
  (g, a, b) => {
    const f = exp(-a / 16),
      h = b / 100;
    g.r(
      0,
      0,
      420,
      150,
      g.grad(
        0,
        0,
        0,
        148,
        '#254982',
        shade(mix(128, 216, h), mix(202, 230, h), mix(255, 246, h)),
        shade(250, 220 - f * 105, 190 - f * 130),
      ),
    );
    sun(g, 258, 132 - a * 1.33, 14, f > 0.35 ? gold : white);
    hills(g, 143, ink, 8);
    return 'Relative air path ≈ ' + round(1 / Math.max(0.05, sin((a * tau) / 360))) + '× overhead';
  },
);
const light = subject('render', 'Light sources');
light(
  'Directional Light',
  'cast parallel shadows across a level',
  'A directional light sends parallel rays across a scene. Objects of equal height cast equal shadows regardless of position.',
  R('Ray tilt', -48, 48, 26, '°'),
  R('Post height', 20, 95, 70),
  'Are the shadows parallel? Give all sunlight the same direction.',
  (g, a, h) => {
    const d = Math.tan((a * tau) / 360);
    for (const x of [100, 210, 320]) {
      g.arrow(x - 30 * d, 113 - h, x, 143 - h, gold);
      g.r(x - 5, 143 - h, 10, h, muted);
      g.p(
        [
          [x, 146],
          [x + h * d, 146],
        ],
        ink,
        9,
      );
    }
    return 'Each shadow spans ' + round(abs(h * d)) + ' px';
  },
);
light(
  'Point / Spot / Rect / Area Lights',
  'choose a bulb spotlight or soft panel',
  'A point light radiates in all directions, a spotlight limits the beam to a cone and an area light spreads emission across a surface.',
  P('Source', 'Point|Spot|Rectangle|Disc', 1),
  R('Beam or source width', 15, 100, 62),
  'How large is the pool of light? Shape the source to match the fixture.',
  (g, i, w) => {
    if (i === 0) glow(g, 210, 73, w + 20);
    else {
      let r = i === 1 ? 4 : w;
      g.p(
        [
          [210 - r, 38],
          [210 + r, 38],
          [214 + w * 1.6, 134],
          [206 - w * 1.6, 134],
        ],
        g.grad(0, 38, 0, 134, gold, gold + '12'),
        0,
      );
      if (i === 3) g.d(210, 38, r, white, 10);
      else g.r(210 - r, 31, r * 2, 9, white, 4);
    }
    g.d(210, 135, w * 1.6, fade(gold, 0.5), 10);
    return ['Omnidirectional', 'Cone', 'Flat panel', 'Round emitter'][i];
  },
);
light(
  'LTC Area Lights',
  'approximate a wide panel reflection on a rough floor',
  'Linearly transformed cosines approximate how a polygonal emitter reflects from a rough surface by transforming its outline before integration.',
  R('Panel width', 35, 190, 115),
  pct('Roughness', 30),
  'Does the highlight follow the panel outline? Approximate broad specular highlights with LTC.',
  (g, w, r) => {
    g.p(
      [
        [210 - w / 2, 30],
        [210 + w / 2, 22],
        [210 + w / 2, 57],
        [210 - w / 2, 65],
      ],
      white,
      0,
    );
    for (let i = 0; i < 32; i++)
      g.d(210, 115, w * 0.5 + (i * r) / 39, fade(gold, 0.085 - r * 0.0006), 10 + (i * r) / 140);
    return 'Reflected footprint · ' + round(w + (62 * r) / 39) + ' px';
  },
);
light(
  'IES Light Profiles',
  'give a wall lamp its measured beam shape',
  'An IES profile records intensity at different angles around a fixture so a renderer can reproduce the measured pattern of light.',
  P('Distribution', 'Downlight|Batwing|Up and down', 1),
  R('Beam reach', 35, 109, 90),
  'Where are the strongest lobes? Use the angular distribution of a real fixture.',
  (g, i, r) => {
    seq(210, (j) => {
      let a = j * 0.03,
        c = cos(a),
        d = r * [pow(Math.max(0, c), 6), Math.max(0, c) * (0.25 + 1.8 * sin(a) ** 2), abs(c) ** 6 * 0.6][i];
      g.p(
        [
          [210, 41 + i * 20],
          [210 + sin(a) * d, 41 + i * 20 + c * d],
        ],
        gold + '50',
      );
    });
    g.r(189, 32 + i * 20, 42, 14, white, 6);
    return ['Center peak', 'Two angled peaks', 'Light above and below'][i];
  },
);
light(
  'Emissive Lighting',
  'let a neon sign color nearby walls',
  'An emissive surface produces its own light. When indirect lighting samples it, nearby surfaces also receive a colored glow.',
  P('Tube', 'Pink|Mint|Blue'),
  power,
  'Does the wall pick up the neon color? Let bright signs illuminate nearby geometry.',
  (g, i, b) => {
    const c = [pink, mint, blue][i];
    for (let x = 96; x < 340; x += 36) g.glow(x, 83, 95, fade(c, b / 160));
    g.txt('OPEN', 210, 80, fade(white, 0.2 + b / 125), 55);
    g.r(25, 129, 370, 13, fade(c, b / 100), 4);
    return b + '% neon emission';
  },
);
light(
  'Light Portals',
  'aim indoor sky samples at a small window',
  'A light portal guides environment samples through an opening so fewer rays hit walls. It changes sampling efficiency without adding light.',
  R('Window width', 25, 170, 80),
  P('Sampling', 'Uniform|Portal', 1),
  'How many rays reach the sky? Guide indoor environment samples through the window.',
  (g, w, p) => {
    g.r(10, 23, 400, 18, muted);
    g.r(210 - w / 2, 23, w, 18, blue);
    let n = 0;
    seq(24, (i) => {
      const x = 210 + ((i + 0.5) / 24 - 0.5) * (p ? w : 380),
        ok = abs(x - 210) < w / 2;
      if (ok) n++;
      g.p(
        [
          [110, 141],
          [x, 41],
        ],
        ok ? gold : pink + '60',
        1.5,
      );
    });
    return n + ' of 24 rays enter the window';
  },
);
