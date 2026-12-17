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
  lilac,
  clamp,
  round,
  shade,
  cos,
  sin,
  tau,
  abs,
  exp,
  sqrt,
  sphere,
  percent,
  fade,
  glow,
} from './kit.js';
const add = collection('graphics', 'Light and matter');
const rad = tau / 360;
const ior = R('Index', 1, 2.5, 1.5, '', 0.05);
const angle = R('Incident angle', 0, 65, 47, '°');
const origin = [210, 79];
const line = (a, h) => [210 + Math.tan(rad * a) * h, 79 + h];
function boundary(g, a, glassBelow = true) {
  g.r(0, glassBelow ? 79 : 0, 420, glassBelow ? 76 : 79, '#5aaaff42');
  g.r(0, 78, 420, 2, blue);
  g.p(
    [
      [210, 4],
      [210, 155],
    ],
    muted,
    1,
    [3, 4],
  );
  g.arrow(...line(a, -70), ...origin, gold);
  g.txt(glassBelow ? 'Air' : 'Glass', 25, 25, muted, 13);
  g.txt(glassBelow ? 'Glass' : 'Air', 25, 135, muted, 13);
}
add(
  'Index of refraction|IOR|Snell’s law',
  'Bend a ray as it enters a glass surface',
  'Why light changes direction going from air into glass',
  'The index of refraction measures how much light slows in a material relative to vacuum. Entering a higher index at an angle bends the ray toward the surface normal.',
  'Does a straight-on beam remain straight? Apply Snell’s law from air into a material and show the transmitted angle relative to the normal.',
  [angle, ior],
  (g, a, n) => {
    boundary(g, a);
    const b = Math.asin(sin(rad * a) / n) / rad;
    g.arrow(...origin, ...line(b, 70), mint);
    g.p([origin, line(a, 70)], muted, 1, [3, 3]);
    return a + '° in air → ' + round(b) + '° in the material';
  },
  { links: 'refraction' },
);
add(
  'Total internal reflection|Critical angle',
  'Make a ray bounce inside glass instead of escaping',
  'When does a surface turn into a mirror from inside water',
  'Total internal reflection occurs when light inside a higher-index material strikes a lower-index boundary above the critical angle. No traveling refracted ray escapes.',
  'Does the transmitted beam vanish above the critical angle? Compare refraction into air with a reflected path inside glass.',
  [angle, R('Inside index', 1.1, 2.5, 1.5, '', 0.05)],
  (g, a, n) => {
    boundary(g, a, false);
    const p = n * sin(rad * a),
      c = Math.asin(1 / n) / rad;
    if (p <= 1) {
      const s = Math.min(70 / Math.max(0.001, sqrt(1 - p * p)), 200 / Math.max(0.001, p));
      g.arrow(...origin, 210 + s * p, 79 + s * sqrt(1 - p * p), mint);
    }
    g.p([origin, line(-a, -70)], p > 1 ? gold : muted, p > 1 ? 3 : 1);
    return 'Critical angle ' + round(c) + '° · ' + (p > 1 ? 'all light reflected' : 'a ray escapes');
  },
);
add(
  'Normal incidence reflectance|F0',
  'Adjust how bright glass looks straight on',
  'Set the reflection strength of a polished plastic surface',
  'Normal incidence reflectance is the fraction of light reflected when a ray hits a surface straight on. At a clear air boundary it depends on the material’s refractive index.',
  'Does an index of 1.5 reflect four percent in air? Compute the face-on reflection fraction and compare it with a fixed reference.',
  [ior, percent('Source intensity', 85)],
  (g, n, s) => {
    [1.5, n].forEach((v, i) => {
      const x = 118 + i * 184,
        f = ((v - 1) / (v + 1)) ** 2;
      g.r(x - 72, 15, 144, 101, '#22324a', 17, muted);
      g.r(x - 53, 30, 106, 55, shade(255 * ((s * f) / 100) ** 0.45), 6);
      g.txt('n = ' + v, x, 101, white, 13);
      g.txt(round(100 * f) + '%', x, 137, mint, 16);
    });
    return 'Left · reference glass     Right · chosen material';
  },
  { links: 'fresnel-effect' },
);
add(
  'Beer-Lambert law|Beer’s law|Volume absorption',
  'Make thick colored glass look darker than thin glass',
  'Tint light according to how far it travels inside a material',
  'The Beer-Lambert law describes exponential loss of light along a path. Absorbing more red than blue makes thicker parts of a clear material appear darker and bluer.',
  'Does doubling the distance square the transmitted fraction? Use separate absorption coefficients for red, green and blue and compare equal steps in thickness.',
  [R('Thickness', 1, 30, 16, 'mm'), R('Red absorption', 0.01, 0.25, 0.12, '/mm', 0.01)],
  (g, d, k) => {
    seq(8, (i) => {
      const t = (d * (i + 1)) / 8;
      g.r(22 + i * 47, 17, 43, 107, shade(255 * exp(-t * k), 255 * exp(-t * 0.05), 255 * exp(-t * 0.018)), 6);
      g.txt(round(t), 43 + i * 47, 139, muted, 12);
    });
    return 'At ' + d + ' mm · ' + round(100 * exp(-k * d)) + '% of red light remains';
  },
);
add(
  'Inverse square falloff|Inverse square law',
  'Dim a point light as it moves away from a wall',
  'Why doubling the light distance makes a surface four times darker',
  'Inverse square falloff spreads the same light over an area proportional to distance squared. A facing surface twice as far from an ideal point source receives one quarter the illumination.',
  'Does a move from one to two meters quarter the reading? Keep the target perpendicular and divide source intensity by squared distance.',
  [R('Distance', 1, 6, 3, 'm', 0.25), R('Intensity', 40, 400, 180, 'cd', 10)],
  (g, d, i) => {
    const x = 57 + d * 47,
      e = i / (d * d);
    for (let k = -3; k <= 3; k++)
      g.p(
        [
          [57, 80],
          [x, 80 + k * 3.6 * d],
        ],
        gold + '90',
        1.5,
      );
    g.r(x, 14, 35, 132, shade(255 * sqrt(e / 400)), 5);
    glow(g, 57, 80, 18 + sqrt(i));
    return round(e) + ' lux on the facing wall';
  },
);
add(
  'Lambertian reflection|Lambert cosine law|Diffuse BRDF',
  'Make a matte surface darker when the light hits at a shallow angle',
  'Tilt a diffuse panel away from the sun',
  'Lambertian reflection scatters light with equal radiance in every viewing direction. Under a directional source its brightness drops with the cosine of the angle to the surface normal.',
  'Does a 60 degree tilt halve the brightness? Vary light angle and diffuse reflectance separately on a matte sample.',
  [R('Tilt', 0, 90, 47, '°'), percent('Reflectance', 80)],
  (g, a, r) => {
    const c = cos(a * rad);
    g.ctx.save();
    g.ctx.translate(121, 80);
    for (let i = -3; i <= 3; i++) g.arrow(16 * i, -71, 16 * i, -36, gold);
    g.ctx.rotate(rad * a);
    g.r(-66, -3, 132, 9, white, 3);
    g.arrow(0, 0, 0, -48, mint);
    g.ctx.restore();
    g.r(252, 26, 111, 108, shade((255 * c * r) / 100), 10, muted);
    return round(c * r) + '% of a straight-on white reference';
  },
);
add(
  'Scattering phase function|Henyey-Greenstein phase function',
  'Steer a haze glow forward or back toward a lamp',
  'Why fog is brighter looking toward a light',
  'A phase function describes the direction light takes after scattering in a medium. A positive asymmetry sends more light forward, while a negative value favors backscatter.',
  'Does zero asymmetry give equal probability in every direction? Plot a normalized Henyey-Greenstein lobe around the incoming beam and mark a viewing angle.',
  [R('Asymmetry', -0.85, 0.85, 0.5, '', 0.05), R('Viewing angle', 0, 180, 30, '°')],
  (g, k, a) => {
    const f = (t) => (1 - k * k) / (1 + k * k - 2 * k * cos(t)) ** 1.5;
    const pos = (t) => {
      const r = 66 * sqrt(f(t) / f(k < 0 ? Math.PI : 0));
      return [210 + r * cos(t), 80 + r * sin(t)];
    };
    g.arrow(23, 80, 193, 80, gold);
    g.p(
      seq(181, (i) => pos((i * tau) / 180)),
      blue + '99',
      0,
    );
    g.plot((t) => pos(t * tau), blue, 2);
    g.arrow(210, 80, 210 + 76 * cos(a * rad), 80 - 76 * sin(a * rad), white);
    g.d(210, 80, 4, gold);
    return round(f(a * rad)) + '× the isotropic density at ' + a + '°';
  },
);
add(
  'Spectral power distribution|SPD',
  'See which wavelengths are present in a light',
  'Compare narrow colored peaks in a light spectrum',
  'A spectral power distribution records the energy a light carries at each wavelength. Two lamps can have different peaks even when their total output is similar.',
  'Can a band widen independently of its center? Plot relative power across the visible range and label the peak wavelength.',
  [R('Peak wavelength', 410, 680, 535, 'nm'), R('Band width', 5, 90, 37, 'nm')],
  (g, w, s) => {
    seq(360, (i) => {
      const h = 111 * exp(-0.5 * ((390 + i * 0.92 - w) / s) ** 2);
      g.r(i + 30, 126 - h, 1.1, h, 'hsl(' + (270 - i * 0.75) + ' 90% 63%)');
    });
    for (let i = 0; i < 4; i++) g.txt(400 + i * 100, 41 + 109 * i, 141, muted, 12);
    return 'Peak ' + w + ' nm · width at half height ' + round(2.355 * s) + ' nm';
  },
);
const mat = collection('render', 'Shader parameters');
mat(
  'Unlit material|Unlit shader',
  'Keep an on-screen sign bright even in shadow',
  'Ignore scene lighting on a graphic or marker',
  'An unlit material outputs its chosen color without calculating a lighting response. A graphic stays readable even when a neighboring shaded object falls into darkness.',
  'Does the marker stay constant while the lamp dims? Compare a lit badge against an unlit one of the same base color.',
  [percent('Light intensity', 32), R('Hue', 0, 360, 196, '°')],
  (g, a, h) => {
    [a / 100, 1].forEach((v, i) => {
      const x = 123 + i * 174;
      g.r(x - 68, 20, 136, 93, 'hsl(' + h + ' 80% ' + v * 53 + '%)', 12);
      g.txt('EXIT', x, 65, shade(255 * v), 25);
      g.txt(i ? 'Unlit' : 'Lit', x, 133, white, 14);
    });
    return 'Left receives ' + a + '% light · right ignores the lamp';
  },
);
mat(
  'Alpha masking|Cutout transparency|Alpha test',
  'Cut a sharp silhouette out of a texture',
  'Remove faint pixels around leaves instead of blending them',
  'Alpha masking discards pixels below an opacity cutoff and keeps the rest opaque. Raising the threshold trims thin edges and can open holes in a texture.',
  'Does every retained pixel become fully opaque? Compare a continuous opacity mask with its binary cutoff on a patterned background.',
  [percent('Cutoff', 49), R('Edge softness', 1, 10, 6)],
  (g, p, s) => {
    let kept = 0;
    grid(38, 32, (x, y) => {
      const d = Math.hypot(x - 18.5, y - 15.5) + 2 * sin(x * 0.62) + 1.5 * cos(y * 0.93),
        a = clamp(0.5 + (12 - d) / s),
        hit = a >= p / 100;
      kept += +hit;
      for (let i = 0; i < 2; i++) {
        const u = 39 + i * 194 + 4 * x,
          v = 14 + y * 4;
        g.r(u, v, 4.1, 4.1, ((x >> 2) + (y >> 2)) % 2 ? '#253552' : '#40516b');
        g.r(u, v, 4.1, 4.1, fade(mint, i ? +hit : a));
      }
    });
    return 'Soft mask → ' + kept + ' opaque pixels';
  },
);
mat(
  'Backface culling|Face winding',
  'Hide the back side of a rotating triangle',
  'Why a thin piece of geometry vanishes when I look from behind',
  'Backface culling skips triangles that face away from the camera. Reversing the order of their vertices swaps which side the renderer considers the front.',
  'Does reversing winding swap the visible side? Rotate a triangle and test the signed projected area before shading.',
  [R('Rotation', 0, 180, 52, '°'), P('Winding', 'Forward|Reversed')],
  (g, a, b) => {
    const t = cos(a * rad),
      f = (b ? -1 : 1) * t > 1e-6;
    const pts = [
      [210, 16],
      [210 + 135 * t, 132],
      [210 - 135 * t, 132],
    ];
    if (b) pts.reverse();
    if (f) g.p(pts, lilac + 'bb', 0);
    g.p([...pts, pts[0]], muted, 2, [3, 3]);
    pts.forEach(([x, y], i) => {
      g.d(x, y, 10, ink);
      g.txt(i + 1, x, y, white, 13);
    });
    return f ? 'Front facing · triangle drawn' : 'Culled · reference outline only';
  },
);
mat(
  'Depth testing|Z buffer',
  'Show the nearest surface where two panels overlap',
  'Keep a distant object behind a closer one no matter which draws last',
  'A depth test compares a fragment’s camera distance with the value stored for that pixel. Keeping the nearer fragment resolves overlap independently of draw order for opaque surfaces.',
  'Does the closest color win when testing is enabled? Draw a blue plane first, then a sloping gold plane and compare depth per column.',
  [R('Gold depth', 0, 100, 65), P('Depth test', 'Off|On', 1)],
  (g, d, b) => {
    g.r(46, 17, 218, 101, blue, 8);
    for (let x = 0; x < 218; x++) {
      const z = d + (x - 109) * 0.32;
      if (!b || x >= 107 || z < 50) g.r(157 + x, 51, 1.2, 67, gold);
      g.r(157 + x, 118, 1.2, 25, gold);
    }
    return b ? 'Blue depth 50 · gold survives where closer' : 'Painter order · gold drawn last';
  },
);
mat(
  'Specular glossiness workflow|Spec gloss',
  'Set the reflection color separately from highlight sharpness',
  'Use a gloss map instead of roughness',
  'The specular glossiness workflow stores diffuse color, reflection strength or tint and glossiness separately. Higher gloss concentrates a highlight into a smaller area.',
  'Can a bright reflection stay broad? Use separate controls for the peak specular response and the spread of the highlight.',
  [percent('Gloss', 70), percent('Specular strength', 80)],
  (g, a, b) => {
    sphere(g, 108, 80, 66, '#3e436e', 0.7);
    g.d(108, 80, 66, '#252642af');
    g.ctx.save();
    g.ctx.beginPath();
    g.ctx.arc(108, 80, 66, 0, tau);
    g.ctx.clip();
    g.glow(82, 53, 82 - 0.73 * a, fade(white, b / 100));
    g.ctx.restore();
    g.plot((t) => [211 + t * 185, 132 - b * exp(-(((t - 0.5) / (0.42 - 0.0037 * a)) ** 2))], gold, 3);
    return 'Gloss ' + a + '% · roughness complement ' + (100 - a) + '%';
  },
);
mat(
  'Clear coat normal',
  'Tilt the varnish highlight separately from the paint',
  'Put a smooth reflection over a bumpy base layer',
  'A clear coat normal controls the orientation of a transparent outer layer independently of the material below. Its highlight can move even when the base stays fixed.',
  'Can the white reflection cross the blue one? Use different surface directions for the base paint and transparent coating.',
  [R('Paint tilt', -40, 40, -17, '°'), R('Coat tilt', -40, 40, 22, '°')],
  (g, a, b) => {
    g.r(39, 14, 342, 132, '#1a3155', 20);
    for (let i = 0; i < 320; i++) {
      const x = i - 160,
        paint = exp(-(((x - a * 3) / 51) ** 2)),
        coat = exp(-(((x - b * 3) / 11) ** 2));
      g.r(
        i + 50,
        24,
        1.2,
        112,
        shade(20 + paint * 32 + coat * 230, 60 + paint * 117 + coat * 177, 106 + paint * 141 + coat * 147),
      );
    }
    return 'Blue base and white coat · ' + abs(a - b) + '° difference';
  },
  { links: 'clear-coat' },
);
