import {
  lab,
  range as R,
  seq,
  clamp,
  mix,
  tau,
  white,
  muted,
  mint,
  gold,
  blue,
  pink,
  lilac,
  ink,
  palette,
} from './core.js';
const { sin, cos, abs, sqrt, hypot, exp } = Math,
  pc = (n, v) => R(n, 0, 100, v, '%');
const surfaces = {
  'physically-based-rendering': [
    'Roughness',
    'Metalness',
    'The base contribution fades as reflection takes on the material color.',
  ],
  roughness: ['Roughness', 'Light angle', 'A rough finish spreads the same highlight over a larger area.'],
  metalness: [
    'Metalness',
    'Roughness',
    'Increasing metalness tints the reflected bands and reduces diffuse shading.',
  ],
  albedo: ['Red channel', 'Blue channel', 'The base swatch stays constant across lit and shadowed regions.'],
  'normal-mapping': [
    'Bump strength',
    'Frequency',
    'The lighting ripples while the outer silhouette stays round.',
  ],
  'displacement-mapping': [
    'Height',
    'Frequency',
    'The height field changes the silhouette as well as the lighting.',
  ],
  'parallax-occlusion-mapping': [
    'Relief',
    'View angle',
    'The apparent stripe positions shift with viewing angle inside an unchanged outline.',
  ],
  'triplanar-mapping': [
    'Blend sharpness',
    'Tile frequency',
    'Three axis-aligned stripe sets mix according to local surface orientation.',
  ],
  'height-blending': [
    'Layer height',
    'Noise scale',
    'The upper layer first covers the highest parts of the pattern.',
  ],
  anisotropy: [
    'Stretch',
    'Brush direction',
    'An elongated highlight runs perpendicular to the direction of the brush marks.',
  ],
  'clear-coat': [
    'Coat strength',
    'Base roughness',
    'A narrow secondary glint sits above the broader base reflection.',
  ],
  'thin-film-interference': [
    'Thickness',
    'Refractive index',
    'Channel phases vary with view angle and film thickness, shifting the colored bands.',
  ],
  'subsurface-scattering': [
    'Scatter distance',
    'Warmth',
    'A soft red transition carries light into the shaded side.',
  ],
  decals: ['Decal X', 'Decal size', 'A local symbol changes the material without changing the shape.'],
  'procedural-materials': [
    'Vein frequency',
    'Warp strength',
    'The veins come from a nested sine field evaluated on the surface.',
  ],
  'edge-wear': [
    'Wear width',
    'Wear variation',
    'A pale base shows through most strongly near the exposed edge.',
  ],
  'specular-anti-aliasing': [
    'Normal variance',
    'Filter width',
    'A broader highlight smooths rapid normal variation.',
  ],
  'image-based-lighting': [
    'Environment rotation',
    'Sky intensity',
    'The same environment bands wrap around the sphere as the light turns.',
  ],
};
lab('fresnel-effect', [pc('Normal reflectance', 9), R('Falloff power', 1, 8, 5, '', 0.1)], (g, a, b) => {
  const x = 210,
    y = 94,
    r = 76;
  const reflect = (cosine) => a / 100 + (1 - a / 100) * (1 - cosine) ** b;
  g.glow(x, y, 152, '#8081ed56');
  g.d(x, y + 78, 78, '#060b18a6', 7);
  g.d(x, y, r, g.grad(152, 36, 258, 160, '#859cd5', '#293b69', '#10152b', '#713957'));
  const rim = g.ctx.createRadialGradient(x, y, 0, x, y, r);
  for (let i = 0; i <= 60; i++) {
    const u = 1 - (1 - i / 60) ** 3;
    rim.addColorStop(u, 'rgba(124,253,226,' + reflect(sqrt(1 - u * u)) + ')');
  }
  g.d(x, y, r, rim);
  g.ctx.save();
  g.ctx.translate(177, 47);
  g.ctx.rotate(-0.53);
  g.d(0, 0, 27, '#f2fdffb3', 5);
  g.ctx.restore();
  const value = reflect(cos((80 * tau) / 360));
  g.p(
    [
      [36, 76],
      [103, 76],
      [145, 58],
    ],
    mint,
    1.5,
  );
  g.p(
    [
      [210, 94],
      [304, 94],
      [325, 117],
      [389, 117],
    ],
    white,
    1.5,
  );
  g.d(145, 58, 3, mint);
  g.d(210, 94, 3, white);
  g.txt('80°  ·  ' + Math.round(100 * value) + '%', 72, 59, mint, 14);
  g.txt('0°  ·  ' + a + '%', 354, 136, white, 14);
  return (
    'Reflection rises from ' +
    a +
    '% at the center to ' +
    Math.round(value * 100) +
    '% at an 80° viewing angle.'
  );
});
let surface;
for (const [id, [A, B, note]] of Object.entries(surfaces)) {
  lab(id, [pc(A, 38), pc(B, 56)], (g, A, B) => {
    const a = A / 100,
      b = B / 100,
      tile = (surface ??= document.createElement('canvas')),
      n = 184;
    if (tile.width !== n) tile.width = tile.height = n;
    const ctx = tile.getContext('2d'),
      img = ctx.createImageData(n, n);
    let mat = [0.9, 0.37, 0.15],
      rough = 0.39,
      metal = 0.08,
      l = -0.44;
    if (id === 'roughness' || id === 'physically-based-rendering') rough = a;
    if (id === 'roughness') l = b * 1.6 - 0.8;
    if (id === 'physically-based-rendering') metal = b;
    if (id === 'metalness') {
      metal = a;
      rough = b;
    }
    if (id === 'albedo') mat = [a, 0.46, b];
    if (id === 'clear-coat') rough = b;
    if (id === 'specular-anti-aliasing') rough = 0.09 + b * 0.81;
    const freq = 5 + 28 * b;
    for (let j = 0; j < n; j++)
      for (let i = 0; i < n; i++) {
        let x = (i - 92) / 78,
          y = (j - 92) / 78,
          r = hypot(x, y);
        if (id === 'displacement-mapping') {
          const k = 1 + a * 0.11 * sin(Math.atan2(y, x) * Math.round(freq));
          x /= k;
          y /= k;
          r /= k;
        }
        if (r > 1) continue;
        const z = sqrt(1 - r * r);
        let nx = x,
          ny = y;
        if (id === 'normal-mapping' || id === 'displacement-mapping' || id === 'specular-anti-aliasing') {
          const spec = id === 'specular-anti-aliasing',
            f = spec ? 74 : freq,
            k = a * 0.44 * (spec ? 1 - b : 1);
          nx += k * cos(x * f) * cos(y * f);
          ny += k * sin(x * f) * sin(y * f);
        }
        const diffuse = clamp(nx * l - ny * 0.52 + z * sqrt(Math.max(0, 1 - l * l - 0.52 ** 2)));
        let dx = nx - l * 0.62,
          dy = ny + 0.32;
        if (id === 'anisotropy') {
          const ang = b * 3.14 + tau / 4,
            u = dx * cos(ang) + dy * sin(ang);
          dy = (dy * cos(ang) - dx * sin(ang)) * (1 + a * 3);
          dx = u / (1 + a * 2);
        }
        const dist = dx * dx + dy * dy;
        let highlight = exp(-dist / (0.005 + rough * rough * 0.34)) * (1.35 - rough);
        if (id === 'clear-coat') highlight += a * exp(-((x + 0.23) ** 2 + (y + 0.34) ** 2) * 240) * 1.8;
        const F = 0.05 + 0.95 * (1 - z) ** 5;
        const env =
          id === 'image-based-lighting'
            ? (sin(8 * y * z + a * tau) + 1) * b * 0.53
            : clamp(0.47 - y * z * 3) * (0.3 + 0.65 * clamp(1 - y * 6));
        let pattern = 1,
          base = mat;
        switch (id) {
          case 'parallax-occlusion-mapping':
            pattern = 0.58 + 0.42 * sin(24 * (x + a * (b - 0.5) * 0.7 * sin(12 * y + z)));
            break;
          case 'triplanar-mapping': {
            let k = 1 + 8 * a,
              m = abs(x) ** k,
              q = abs(y) ** k,
              s = z ** k;
            pattern =
              0.67 + (0.32 * (m * sin(y * freq) + q * sin(z * freq) + s * sin(x * freq))) / (m + q + s);
            break;
          }
          case 'height-blending':
            base =
              sin(x * freq + sin(y * freq)) + sin(y * freq) > 2 - 4 * a
                ? [0.1, 0.75, 0.49]
                : [0.58, 0.32, 0.15];
            break;
          case 'procedural-materials':
            pattern = 0.58 + 0.39 * sin(x * (4 + 44 * a) + b * 6 * sin(y * 7 + cos(4 * z)));
            break;
          case 'decals':
            if (abs(hypot(x - (a - 0.5) * 1.2, y) - 0.06 - b * 0.31) < 0.05) base = [0.14, 0.9, 0.88];
            break;
          case 'edge-wear':
            if (r > 0.993 - a * 0.32 + b * 0.08 * sin(x * 43 + y * 52)) base = [0.86, 0.9, 0.95];
            break;
        }
        const k = 4 * (j * n + i);
        for (let c = 0; c < 3; c++) {
          let light = 0.12 + 0.83 * diffuse;
          if (id === 'subsurface-scattering')
            light += a * (c === 0 ? 0.57 + b * 0.4 : 0.42 - b * 0.29) * (1 - diffuse);
          let reflection = F * (0.32 + env) + highlight;
          if (id === 'thin-film-interference')
            reflection += 0.39 + 0.38 * cos((1 + 10 * a) * z * (1 + 2 * b) * (1 + c * 0.21));
          if (id === 'image-based-lighting') reflection += env * 0.62;
          const output = base[c] * pattern * light * (1 - 0.92 * metal) + reflection * mix(1, base[c], metal);
          img.data[k + c] = 255 * clamp(output) ** 0.76;
        }
        img.data[k + 3] = 255 * clamp((1 - r) * 78);
      }
    ctx.putImageData(img, 0, 0);
    g.glow(210, 91, 142, lilac + '45');
    g.d(210, 173, 94, '#090d1866', 9);
    g.ctx.drawImage(tile, 118, 0);
    if (id === 'albedo') {
      g.r(49, 66, 44, 44, 'rgb(' + mat.map((v) => v * 255).join(',') + ')', 5);
      g.txt('Base', 71, 126);
    }
    return note;
  });
}
lab('texture-atlas trim-sheet', [R('Tiles', 2, 6, 4), R('Selection', 0, 100, 42, '%')], (g, a, b, t, id) => {
  const trim = id === 'trim-sheet',
    n = trim ? a : a * a,
    v = Math.floor(((n - 1) * b) / 100 + 0.5);
  function swatch(x, y, w, h, i) {
    g.r(x, y, w, h, palette[i % 5], 2);
    seq(5, (j) => g.r(x + (j * w) / 5, y + h * 0.25, w * 0.09, h * 0.5, ink + '7a'));
  }
  seq(n, (i) => {
    let x = trim ? 35 : 35 + (140 * (i % a)) / a,
      y = 25 + (140 * Math.floor(i / (trim ? 1 : a))) / a,
      w = trim ? 140 : 140 / a;
    swatch(x, y, w - 2, 140 / a - 2, i);
    if (i === v) g.r(x, y, w - 2, 140 / a - 2, null, 1, white, 3);
  });
  g.arrow(190, 95, 234, 95, white);
  seq(trim ? 3 : 1, (j) => swatch(252, trim ? 36 + 42 * j : 35, 126, trim ? 29 : 120, v));
  return (
    'Region ' +
    (v + 1) +
    ' of ' +
    n +
    ' is sampled ' +
    (trim ? 'on three edges.' : 'on the destination surface.')
  );
});
lab(
  'path-tracing importance-sampling caustics',
  [R('Paths', 3, 60, 23), R('Spread', 3, 98, 38, '%')],
  (g, a, b, t, id) => {
    g.r(48, 151, 324, 9, muted, 3);
    g.r(46, 33, 5, 119, lilac);
    g.r(369, 33, 5, 119, mint);
    g.r(178, 23, 64, 6, white);
    seq(a, (i) => {
      let x = 60 + g.rand() * 300,
        m = 210 + ((x - 210) * b) / 100;
      if (id === 'caustics')
        g.p(
          [
            [x, 24],
            [x, 82 - 19 * cos((x - 210) / 100)],
            [m, 151],
          ],
          blue + '80',
          1,
        );
      else if (id === 'importance-sampling')
        g.p(
          [
            [210, 148],
            [210 + (g.rand() + g.rand() - 1) * b * 1.72, 29],
          ],
          gold + '77',
          1.3,
        );
      else
        g.p(
          [
            [210, 28],
            [m, 151],
            [x > 210 ? 369 : 51, 32 + 110 * g.rand()],
            [x, 151],
          ],
          gold + '66',
          1,
        );
    });
    if (id === 'caustics') g.plot((u) => [60 + u * 300, 82 - 19 * cos((u * 300 - 150) / 100)], mint, 3);
    return id === 'caustics'
      ? 'The refracting surface concentrates parallel rays into a brighter pool.'
      : id === 'path-tracing'
        ? 'Light reaches the floor both directly and after bouncing from the walls.'
        : 'Narrowing the sample distribution directs more paths at the light strip.';
  },
);
lab(
  'bounding-volume-hierarchy hardware-ray-tracing',
  [R('Ray height', 22, 160, 70, 'px'), R('Clusters', 2, 8, 5)],
  (g, a, b, t, id) => {
    let hits = 0,
      tests = 0;
    const unit = id === 'hardware-ray-tracing';
    seq(b, (i) => {
      let w = 343 / b,
        x = 44 + w * i,
        y = 18 + 88 * g.rand(),
        hit = a > y && a < y + 61;
      if (hit) tests += 5;
      if (!unit) g.r(x, y, w - 5, 61, null, 3, hit ? gold : muted, 1.5);
      else g.r(x, 172, w - 5, 10, hit ? gold : '#36415a', 3);
      seq(5, (j) => {
        let Y = y + 7 + 47 * g.rand(),
          eligible = hit && abs(Y - a) < 5;
        if (eligible) hits++;
        const X = x + 6 + g.rand() * (w - 17);
        if (unit) {
          if (eligible) g.glow(X, Y, 26, pink + 'ce');
          g.d(X, Y, 5, eligible ? pink : hit ? blue : muted + '5c');
          if (eligible) g.d(X, a, 3, white);
        } else g.d(X, Y, 5, eligible ? pink : blue);
      });
    });
    g.arrow(15, a, 402, a, mint);
    return (
      'After ' +
      b +
      ' bounding checks, ' +
      tests +
      ' of ' +
      5 * b +
      ' objects need intersection tests. ' +
      hits +
      ' hits. ' +
      (unit ? 'Gold slots show clusters sent to dedicated intersection hardware.' : '')
    );
  },
);
lab('blue-noise', [R('Points', 30, 330, 159), R('Candidate pool', 1, 16, 7)], (g, a, b) => {
  let pts = [];
  seq(a, () => {
    let best = -1,
      p;
    seq(b, () => {
      let x = 25 + 370 * g.rand(),
        y = 18 + 154 * g.rand(),
        dist = Infinity;
      for (let [X, Y] of pts) dist = Math.min(dist, (x - X) ** 2 + (y - Y) ** 2);
      if (dist > best) {
        best = dist;
        p = [x, y];
      }
    });
    pts.push(p);
    g.d(...p, 2.3, mint);
  });
  return (
    'Best-candidate sampling picks the most isolated of ' +
    b +
    ' candidates per point. Compare the gaps with a pool of one.'
  );
});
lab('denoising', [R('Samples', 1, 30, 3), R('Filter radius', 0, 5, 2, 'px')], (g, a, b) => {
  let buf = seq(34, (y) =>
    seq(82, (x) => clamp((hypot(x - 41, y - 17) < 13 ? 0.7 : 0.18) + ((g.rand() - 0.5) * 1.3) / sqrt(a))),
  );
  buf.forEach((row, y) =>
    row.forEach((s, x) => {
      let n = 0,
        v = 0;
      for (let j = Math.max(0, y - b); j <= Math.min(33, y + b); j++)
        for (let i = Math.max(0, x - b); i <= Math.min(81, x + b); i++) {
          v += buf[j][i];
          n++;
        }
      g.r(25 + x * 4.5, 18 + y * 4.5, 4.6, 4.6, 'hsl(201 57% ' + (x < 41 ? s : v / n) * 100 + '%)');
    }),
  );
  g.r(209, 18, 1, 153, white);
  return 'Raw samples on the left, local averaging on the right. Large kernels soften the boundary too.';
});
for (const [id, note] of Object.entries({
  'screen-space-reflections': 'Only the objects inside the camera window can appear in the reflection.',
  'reflection-probes': 'The reflected shapes come from a fixed capture point. Watch their alignment drift.',
  'box-projection': 'Projecting toward the room box corrects the capture offset near its walls.',
  'planar-reflections':
    'Each reflected point lies the same distance below the plane as its source lies above.',
  'ray-traced-reflections': 'Geometry outside the camera window remains available to reflected rays.',
  'hybrid-reflections': 'Gold outlines mark fallback geometry outside the screen-space capture.',
})) {
  lab(id, [R('Camera offset', -70, 70, 27, 'px'), pc('Reflection strength', 74)], (g, a, b) => {
    g.r(0, 101, 420, 89, g.grad(0, 101, 0, 190, '#384e73', ink));
    g.r(91 + a, 10, 238, 91, '#ffffff0a', 2, muted);
    seq(6, (i) => {
      let x = 41 + i * 68,
        h = 22 + g.rand() * 57,
        f = palette[i % 5],
        outside = abs(x - 210 - a) > 119;
      g.r(x - 17, 101 - h, 34, h, f, 4);
      if (outside && id === 'screen-space-reflections') return;
      let X =
        id === 'reflection-probes'
          ? x + a * 0.68
          : id === 'box-projection'
            ? x + a * 0.6 * (1 - abs(x - 210) / 185)
            : x;
      g.ctx.globalAlpha = b / 100;
      g.r(
        X - 17,
        102,
        34,
        h,
        g.grad(0, 102, 0, 210, f, ink),
        4,
        id === 'hybrid-reflections' && outside ? gold : null,
        2,
      );
      g.ctx.globalAlpha = 1;
      if (id === 'ray-traced-reflections') {
        // The line to the virtual image intersects the mirror at the bounce.
        const hit = 210 + a + ((x - 210 - a) * 79) / (79 + h);
        g.p(
          [
            [210 + a, 22],
            [hit, 101],
            [x, 101 - h],
          ],
          outside ? gold : white + '90',
          1.4,
        );
        g.p(
          [
            [hit, 101],
            [x, 101 + h],
          ],
          white + '70',
          1,
          [4, 3],
        );
        g.d(hit, 101, 3, white);
      } else if (id === 'planar-reflections') {
        g.p(
          [
            [x, 101 - h],
            [x, 101 + h],
          ],
          white + 'bd',
          1,
          [4, 3],
        );
        for (const y of [101 - h, 101 + h]) g.d(x, y, 3, white);
      }
    });
    g.d(210 + a, 22, 5, white);
    return note;
  });
}
const shadows = {
  'shadow-mapping': ['Map cells', 'Light angle', 'The projected boundary snaps to depth-map cells.'],
  'cascaded-shadow-maps': [
    'Cascade count',
    'Near allocation',
    'The closest range receives the smallest cells.',
  ],
  'percentage-closer-filtering': [
    'Filter radius',
    'Depth resolution',
    'Averaging neighboring comparisons softens the stepped edge.',
  ],
  'contact-hardening': [
    'Light size',
    'Caster height',
    'The shadow spreads with distance from the point of contact.',
  ],
  'shadow-bias': [
    'Depth bias',
    'Surface slope',
    'Too little bias leaves stripes. Too much detaches the shadow.',
  ],
  'ambient-occlusion': ['Radius', 'Strength', 'Nearby surfaces block incoming light where they meet.'],
  'screen-space-ambient-occlusion': [
    'Sample radius',
    'Samples',
    'Depth samples near the corner estimate the occluded fraction.',
  ],
  'contact-shadows': ['Ray distance', 'Darkness', 'A short local shadow restores contact at the base.'],
};
for (const [id, [A, B, note]] of Object.entries(shadows)) {
  let cascade = id === 'cascaded-shadow-maps',
    ssao = id === 'screen-space-ambient-occlusion';
  lab(id, [cascade ? R(A, 1, 6, 3) : pc(A, 42), ssao ? R(B, 4, 40, 16) : pc(B, 58)], (g, a, b) => {
    g.r(0, 104, 420, 86, '#546078');
    if (cascade) {
      let left = 24;
      seq(a, (i) => {
        let size = 372 / a;
        g.r(left, 36, size - 1, 118, palette[i % 5] + '66', 2);
        seq(6 + Math.floor((b * 0.27) / (i + 1)), (j) =>
          g.r(left + (j * size) / (6 + (b * 0.27) / (i + 1)), 36, 1, 118, white + 'ba'),
        );
        left += size;
      });
      return note;
    }
    g.r(97, 38, 73, 98, g.grad(97, 0, 170, 0, lilac, blue), 3);
    if (id.includes('occlusion') || id === 'contact-shadows') {
      const jitter = ssao ? 1 / sqrt(b) : 0;
      g.ctx.globalAlpha = ssao ? 0.6 : 0.22 + b * 0.007;
      g.d(134, 137, 40 + a * 0.65, ink, 3 + a * 0.14);
      if (id.includes('occlusion')) g.glow(170, 136, 14 + a * 0.72, ink);
      if (ssao) {
        g.ctx.globalAlpha = 0.85;
        seq(b, (i) => {
          const ang = clamp((tau * (i + 0.5)) / (4 * b) + (g.rand() - 0.5) * jitter, 0, tau / 4);
          const rad = a * clamp(0.15 + 0.85 * ((i * 0.618) % 1) + (g.rand() - 0.5) * 0.25 * jitter);
          g.d(170 + cos(ang) * rad, 135 - sin(ang) * rad, 2, mint);
        });
      }
      g.ctx.globalAlpha = 1;
    } else {
      let bias = id === 'shadow-bias' ? a * 0.42 : 0;
      if (id === 'shadow-bias')
        for (let i = 0; i < b - a; i++) g.r(97, 38 + g.rand() * 96, 72, 1, ink + '70');
      let step =
        id === 'shadow-mapping' ? 22 - a * 0.2 : id === 'percentage-closer-filtering' ? 22 - b * 0.2 : 2;
      const tilt = id === 'shadow-mapping' || id === 'shadow-bias' ? 0.1 + b * 0.0015 : 0.16;
      g.ctx.save();
      g.ctx.beginPath();
      g.ctx.rect(0, 104, 420, 86);
      g.ctx.clip();
      for (let j = 0; j < 157; j += step) {
        const spread =
          id === 'percentage-closer-filtering'
            ? a * 0.13
            : id === 'contact-hardening'
              ? a * 0.0012 * (j + b)
              : 0;
        const y = 136 - j * tilt - spread,
          h = 15 + 2 * spread;
        const shade = spread ? g.grad(0, y, 0, y + h, ink + '00', ink + 'a8', ink + '00') : ink + 'a8';
        g.r(170 + j + bias, y, step + 0.4, h, shade);
      }
      g.ctx.restore();
    }
    return note;
  });
}
for (const [id, A, B, note] of [
  [
    'global-illumination',
    'Bounce strength',
    'Wall hue',
    'Reflected wall light reaches the unlit side of the object.',
  ],
  [
    'color-bleeding',
    'Wall saturation',
    'Bounce distance',
    'Nearby neutral surfaces inherit a tint from the wall.',
  ],
  ['lightmaps', 'Texture density', 'Light X', 'Lighting is evaluated on a fixed grid of texels.'],
  ['light-probes', 'Probe count', 'Object X', 'The sphere samples a blend of the two nearest probes.'],
  ['emissive-materials', 'Emission', 'Light spread', 'A glowing strip casts light onto nearby surfaces.'],
]) {
  lab(id, [pc(A, 54), pc(B, 62)], (g, a, b) => {
    const wall =
      id === 'color-bleeding'
        ? 'hsl(326 ' + a + '% 60%)'
        : id === 'global-illumination'
          ? 'hsl(' + b * 3.6 + ' 72% 68%)'
          : id === 'emissive-materials'
            ? gold
            : muted;
    g.r(42, 30, 336, 134, '#343553', 5);
    g.r(42, 30, 31, 134, wall);
    let x = 205,
      hue = wall;
    if (id === 'lightmaps') {
      let n = 5 + Math.floor(a / 3),
        w = 304 / n,
        rows = Math.max(1, Math.round(130 / w)),
        h = 130 / rows;
      g.ctx.save();
      g.ctx.beginPath();
      g.ctx.rect(42, 30, 336, 134);
      g.ctx.clip();
      seq(n, (i) =>
        seq(rows, (j) => {
          let dist = hypot(i * w - b * 3, j * h - 65);
          g.r(74 + i * w, 32 + j * h, w - 1, h - 1, 'hsl(45 68% ' + (16 + 68 * exp(-dist / 64)) + '%)');
        }),
      );
      g.ctx.restore();
    } else if (id === 'light-probes') {
      x = 91 + b * 2.4;
      let n = 2 + Math.floor(a * 0.09),
        light = (i) => (i % 2 ? 42 : 223);
      seq(n, (i) => g.d(91 + (240 * i) / (n - 1), 53, 7, 'hsl(' + light(i) + ' 78% 68%)'));
      let v = ((n - 1) * b) / 100;
      hue = 'hsl(' + mix(light(Math.floor(v)), light(Math.ceil(v)), v % 1) + ' 76% 68%)';
    } else {
      g.ctx.globalAlpha = id === 'color-bleeding' ? 1 : a / 100;
      g.glow(74, 98, id === 'global-illumination' ? 270 : 110 + 1.9 * b, hue);
      g.ctx.globalAlpha = 1;
    }
    g.d(x, 145, 54, ink + '79', 9);
    g.d(
      x,
      106,
      40,
      g.grad(
        x - 38,
        106,
        x + 39,
        76,
        id === 'light-probes' ? hue : id === 'lightmaps' ? muted : 'rgba(226,228,255,.27)',
        ink,
        white,
      ),
    );
    return note;
  });
}
