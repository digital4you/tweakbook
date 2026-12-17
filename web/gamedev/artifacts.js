import {
  collection,
  R,
  P,
  seq,
  clamp,
  mix,
  sin,
  cos,
  abs,
  sqrt,
  pow,
  fade,
  shade,
  white,
  muted,
  mint,
  gold,
  blue,
  pink,
  lilac,
  ink,
  card,
  pill,
  meter,
  tag,
  dashLine,
  circle,
  handle,
  clip,
  sphere,
} from './kit.js';

const add = collection('gamedev', '3D artifacts & pipelines');

const PANEL = '#11192b';
const WELL = '#0c1220';

const BAYER4 = [
  [0, 8, 2, 10],
  [12, 4, 14, 6],
  [3, 11, 1, 9],
  [15, 7, 13, 5],
];

function frame(g, title, status, tone, statusW = 112) {
  card(g, 10, 8, 400, 142, fade(muted, 0.35), PANEL, 9);
  g.txt(title, 20, 22, white, 9.6, 'left', 368 - statusW);
  pill(g, 400 - statusW, 14, statusW, 16, status, tone, ink, 7.6);
}

function miniArrow(g, x1, y1, x2, y2, color, w = 1.4, head = 4.6) {
  g.p(
    [
      [x1, y1],
      [x2, y2],
    ],
    color,
    w,
  );
  const a = Math.atan2(y2 - y1, x2 - x1);
  g.p(
    [
      [x2, y2],
      [x2 - head * cos(a + 0.5), y2 - head * sin(a + 0.5)],
      [x2 - head * cos(a - 0.5), y2 - head * sin(a - 0.5)],
    ],
    color,
    0,
  );
}

function portalPath(ctx, cx, cy, r = 16, h = 24) {
  ctx.beginPath();
  ctx.arc(cx, cy - h * 0.25, r, Math.PI, 0, false);
  ctx.lineTo(cx + r, cy + h * 0.85);
  ctx.lineTo(cx - r, cy + h * 0.85);
  ctx.closePath();
}

// 1. Z-Fighting
add(
  'Z-Fighting|Depth fighting|Coplanar flickering',
  'Separate coplanar surfaces across depth-buffer buckets to stop striped tearing',
  'Explain Z fighting depth buffer flickering and how to fix it',
  'Z-fighting occurs when two overlapping polygons share nearly identical Z-buffer values after rounding. As the camera moves, quantization noise flips which surface wins each pixel, producing jagged flickering stripes. Adding a tiny polygon offset or depth separation resolves the tie.',
  'Why do overlapping coplanar decals flicker into stripes? Increase depth separation until the two surfaces land in distinct Z-buffer slots.',
  [R('Depth separation', 0, 10, 1, 'ulp', 1), R('Camera angle', -40, 40, 15, '°', 5)],
  (g, rawSep, rawAng) => {
    const sep = clamp(Math.round(rawSep), 0, 10);
    const ang = clamp(Math.round(rawAng), -40, 40);
    const clean = sep >= 6;
    const severity = clamp(1 - sep / 6, 0, 1);
    const tone = clean ? mint : sep >= 3 ? gold : pink;
    const status = clean ? 'Clean order' : sep >= 3 ? 'Mild tearing' : 'Z-fighting!';

    frame(g, 'Coplanar overlap & Z-buffer', status, tone, 92);

    // Left 3D perspective preview
    card(g, 20, 36, 232, 104, fade(muted, 0.25), WELL, 6);
    const skew = ang * 0.45;
    const base = [
      [58 + skew * 0.5, 50],
      [212 + skew * 0.5, 56],
      [226 - skew * 0.5, 122],
      [44 - skew * 0.5, 116],
    ];
    const decal = [
      [88 + skew * 0.35, 62],
      [190 + skew * 0.35, 66],
      [198 - skew * 0.35, 108],
      [78 - skew * 0.35, 104],
    ];
    g.p(base, fade(pink, 0.85), 0);
    g.p(base, pink, 1.1);

    // Clip to decal quad and render fighting stripes or clean blue
    const { ctx } = g;
    ctx.save();
    ctx.beginPath();
    decal.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
    ctx.closePath();
    ctx.clip();
    g.p(decal, blue, 0);
    if (severity > 0) {
      const freq = 0.28 + abs(ang) * 0.008;
      const phase = ang * 0.19;
      for (let sy = 56; sy < 114; sy += 3) {
        const wave = sin(sy * freq + phase) + 0.45 * sin(sy * freq * 2.3 - phase * 1.4);
        const thresh = mix(1.45, -0.15, severity);
        if (wave > thresh) {
          g.p(
            [
              [60, sy - skew * 0.18],
              [216, sy + skew * 0.18],
              [216, sy + skew * 0.18 + 2.4],
              [60, sy - skew * 0.18 + 2.4],
            ],
            pink,
            0,
          );
        }
      }
    }
    ctx.restore();
    g.p(decal, clean ? white : fade(white, 0.65), 1.1);
    g.txt(`View angle: ${ang > 0 ? '+' : ''}${ang}°`, 136, 132, muted, 7.2, 'center', 130);

    // Right Z-buffer bucket side view
    card(g, 262, 36, 138, 104, fade(muted, 0.25), WELL, 6);
    g.txt('Depth buckets (side)', 331, 48, muted, 7.5, 'center', 120);
    const gx = 278;
    const gw = 106;
    for (let i = 0; i <= 10; i++) {
      const lx = gx + (i / 10) * gw;
      dashLine(g, lx, 58, lx, 110, fade(muted, 0.22), 0.8, [2, 2]);
    }
    const backX = gx + 74;
    const frontX = backX - sep * 4.8;
    // Slight tilt when severity > 0 to depict rounding cross-over
    const wobble = severity * (ang >= 0 ? 5 : -5);
    g.p(
      [
        [backX - wobble * 0.4, 62],
        [backX + wobble * 0.4, 106],
      ],
      pink,
      3,
    );
    g.p(
      [
        [frontX + wobble * 0.6, 62],
        [frontX - wobble * 0.6, 106],
      ],
      blue,
      3,
    );
    if (sep >= 2) miniArrow(g, frontX + 2, 84, backX - 2, 84, white, 1.1, 3.4);

    tag(g, 331, 119, `Δz = ${sep} ulp`, tone, 'center', 100);
    g.txt(clean ? 'Distinct Z slots' : 'Rounding swaps order', 331, 131, muted, 7, 'center', 124);

    return `Z-offset ${sep} ulp at ${ang}°: ${clean ? 'clean separation' : 'coplanar stripes fighting'}`;
  },
);

// 2. Shadow Acne
add(
  'Shadow Acne|Self-shadowing stripes|Shadow striping',
  'Offset shadow-map depth comparisons to eliminate stair-stepped self-shadowing',
  'Explain shadow acne self shadowing stripes and shadow bias',
  'Because a shadow map stores depth in a coarse grid of texels, discrete stair-steps sit slightly above a sloped surface and cause it to shadow itself in dark striped bands (shadow acne). Adding a small slope-scaled depth bias pushes the shadow surface cleanly behind the geometry.',
  'Why does a lit sloped wall cover itself in dark stripes? Raise depth bias until every shadow-map texel sits behind the sloped surface.',
  [R('Surface slope', 0, 60, 35, '°', 5), R('Depth bias', 0, 20, 4, 'ulp', 2)],
  (g, rawSlope, rawBias) => {
    const slope = clamp(Math.round(rawSlope), 0, 60);
    const bias = clamp(Math.round(rawBias), 0, 20);
    const req = Math.round(2 + slope * 0.24);
    const acne = clamp((req - bias) / req, 0, 1);
    const clean = acne <= 0.02;
    const tone = clean ? mint : acne < 0.45 ? gold : pink;

    frame(g, 'Shadow-map texel self-shadowing', clean ? 'Clean surface' : 'Shadow acne', tone, 96);

    // Left lit surface preview
    card(g, 20, 36, 178, 104, fade(muted, 0.25), WELL, 6);
    const sx = 32;
    const sy = 50;
    const sw = 154;
    const sh = 70;
    clip(
      g,
      sx,
      sy,
      sw,
      sh,
      () => {
        const bright = mix(0.95, 0.62, slope / 60);
        g.r(
          sx,
          sy,
          sw,
          sh,
          g.grad(sx, sy, sx + sw, sy + sh, shade(245 * bright, 205 * bright, 145 * bright), shade(150 * bright, 125 * bright, 95 * bright)),
        );
        if (!clean) {
          const spacing = mix(15, 7, slope / 60);
          const tilt = slope * 0.55;
          const stripeW = spacing * mix(0.22, 0.52, acne);
          const alpha = mix(0.28, 0.68, acne);
          for (let x = sx - 50; x < sx + sw + 50; x += spacing) {
            g.p(
              [
                [x, sy],
                [x + stripeW, sy],
                [x + stripeW - tilt, sy + sh],
                [x - tilt, sy + sh],
              ],
              `rgba(14, 18, 34, ${alpha.toFixed(2)})`,
              0,
            );
          }
        }
      },
      5,
    );
    g.r(sx, sy, sw, sh, null, 5, fade(gold, 0.55), 1);
    g.d(36, 44, 3.5, gold);
    g.txt(`Lit preview (${slope}° slope)`, 109, 131, muted, 7.2, 'center', 160);

    // Right cross-section diagram
    card(g, 208, 36, 192, 104, fade(muted, 0.25), WELL, 6);
    g.txt('Cross-section (texels vs surface)', 304, 48, muted, 7.3, 'center', 178);

    const cx1 = 228;
    const cx2 = 380;
    const midY = 90;
    const dy = (slope / 60) * 26;
    const surfY = (x) => {
      const u = (x - cx1) / (cx2 - cx1);
      return midY + mix(dy, -dy, u);
    };

    // Light rays from top-left
    [252, 296, 340].forEach((lx) => {
      miniArrow(g, lx - 10, 56, lx, 68, fade(gold, 0.65), 1, 3.2);
    });

    // Stair-stepped shadow-map texels shifted down by bias
    const steps = 6;
    const tw = (cx2 - cx1) / steps;
    const biasPx = bias * 1.15;
    for (let i = 0; i < steps; i++) {
      const xA = cx1 + i * tw;
      const xB = xA + tw;
      const yMid = surfY((xA + xB) / 2) + biasPx;
      // Left edge pokes above surface when bias is too small (since surface rises right -> left is lower, right is higher; wait: left surfY is larger (lower on screen), so texel bar at yMid sits ABOVE surface on the left half!)
      const pokes = yMid < surfY(xA) || bias === 0;
      g.p(
        [
          [xA, yMid],
          [xB, yMid],
        ],
        pokes ? pink : blue,
        3,
      );
      if (pokes) {
        g.p(
          [
            [xA, yMid],
            [xA + tw * 0.45, yMid],
            [xA, surfY(xA)],
          ],
          fade(pink, 0.3),
          0,
        );
      }
    }

    // True sloped surface
    g.p(
      [
        [cx1, surfY(cx1)],
        [cx2, surfY(cx2)],
      ],
      mint,
      2.2,
    );

    tag(g, 222, 128, `Bias ${bias} / req ${req} ulp`, tone, 'left', 120);
    g.txt(clean ? 'OK' : 'Poking!', 388, 128, tone, 7.4, 'right', 46);

    return `Slope ${slope}°, bias ${bias} ulp (req ${req}): ${clean ? 'no acne' : 'self-shadow stripes'}`;
  },
);

// 3. Peter Panning
add(
  'Peter Panning|Detached shadows|Floating shadow bias',
  'See shadows pull away from grounded objects when depth bias is pushed too high',
  'Explain Peter Panning detached shadow artifact in 3D rendering',
  'Pushing shadow-map depth bias too high eliminates shadow acne, but shifts recorded shadow depths so far behind the caster that its shadow detaches from its base. The object appears to float above the floor like Peter Pan.',
  'How much shadow bias before a grounded pillar looks like it is floating? Lower excessive depth bias until the shadow meets the object. Check shallow light angles for self-shadowing artifacts.',
  [R('Shadow bias', 0, 20, 14, 'cm', 1), R('Light angle', 20, 75, 45, '°', 5)],
  (g, rawBias, rawAng) => {
    const bias = clamp(Math.round(rawBias), 0, 20);
    const ang = clamp(Math.round(rawAng), 20, 75);
    const rad = (ang * Math.PI) / 180;
    const tanA = Math.tan(rad);
    const gapCm = bias / tanA;
    const gapPx = clamp(gapCm * 2.1, 0, 88);
    const shadowLen = clamp(46 / tanA, 16, 120);

    const status = bias <= 1 ? 'Acne risk' : gapCm <= 5 ? 'Anchored' : gapCm <= 12 ? 'Slight gap' : 'Peter panning!';
    const tone = bias <= 1 ? gold : gapCm <= 5 ? mint : gapCm <= 12 ? blue : pink;

    frame(g, 'Caster & ground shadow contact', status, tone, 98);

    // Stage
    card(g, 20, 36, 264, 104, fade(muted, 0.25), WELL, 6);
    const gy = 112;
    clip(
      g,
      21,
      37,
      262,
      102,
      () => {
        // Ground plane
        g.r(21, gy, 262, 27, '#1b2640');
        g.p(
          [
            [21, gy],
            [283, gy],
          ],
          fade(blue, 0.35),
          1,
        );

        // Pillar (grounded at gy)
        const bx = 94;
        const bw = 32;
        const bh = 44;
        // Front face
        g.r(bx, gy - bh, bw, bh, '#9bb6e8', 1);
        // Side face (shaded)
        g.p(
          [
            [bx + bw, gy - bh],
            [bx + bw + 9, gy - bh - 6],
            [bx + bw + 9, gy - 6],
            [bx + bw, gy],
          ],
          '#5b73a3',
          0,
        );
        // Top face
        g.p(
          [
            [bx, gy - bh],
            [bx + 9, gy - bh - 6],
            [bx + bw + 9, gy - bh - 6],
            [bx + bw, gy - bh],
          ],
          '#d8e5ff',
          0,
        );

        // Tiny acne speckle on pillar side when bias <= 1
        if (bias <= 1) {
          for (let y = gy - bh + 4; y < gy - 4; y += 7) {
            g.r(bx + 4, y, 22, 2, 'rgba(15,20,35,0.45)');
          }
        }

        // Sun + light ray over top-right corner
        const sunX = clamp(bx + bw - cos(rad) * 84, 34, 120);
        const sunY = clamp(gy - bh - sin(rad) * 32, 46, 76);
        g.glow(sunX, sunY, 12, fade(gold, 0.6));
        g.d(sunX, sunY, 4.5, gold);
        dashLine(g, sunX + 4, sunY + 3, bx + bw + gapPx + shadowLen, gy + 5, fade(gold, 0.45), 1, [3, 3]);

        // Projected detached shadow
        const sx = bx + bw + gapPx;
        g.p(
          [
            [sx, gy],
            [sx + shadowLen, gy],
            [sx + shadowLen + 10, gy + 8],
            [sx + 8, gy + 8],
          ],
          'rgba(5, 8, 16, 0.85)',
          0,
        );

        // Gap indicator bracket
        if (gapPx > 5) {
          g.r(bx + bw, gy - 1, gapPx, 9, fade(pink, 0.25));
          g.p(
            [
              [bx + bw + 1, gy + 16],
              [sx - 1, gy + 16],
            ],
            pink,
            1.4,
          );
          g.txt(`${gapCm.toFixed(0)} cm gap`, bx + bw + gapPx / 2, gy + 24, pink, 7, 'center', 72);
        }
      },
      6,
    );

    // Right card
    card(g, 294, 36, 106, 104, fade(muted, 0.25), WELL, 6);
    g.txt('Shadow bias', 347, 48, muted, 7.3, 'center', 94);
    tag(g, 347, 62, `${bias} cm`, white, 'center', 80);

    g.txt('Light angle', 347, 79, muted, 7.3, 'center', 94);
    tag(g, 347, 92, `${ang}°`, gold, 'center', 80);

    g.txt('Gap', 304, 111, muted, 7.2, 'left', 32);
    tag(g, 390, 111, `${gapCm.toFixed(1)} cm`, tone, 'right', 56);
    meter(g, 304, 119, 86, 5.5, gapCm / 30, tone);

    return `Bias ${bias} cm at ${ang}°: ${gapCm <= 2 ? 'grounded shadow' : `${gapCm.toFixed(1)} cm detached gap`}`;
  },
);

// 4. Reverse-Z Depth Buffer
add(
  'Reverse-Z Depth Buffer|Reversed depth|Floating-point depth',
  'Map near to 1 and far to 0 so floating-point precision spreads evenly across distance',
  'Explain reverse Z depth buffer floating point precision',
  'Perspective projection packs almost all depth values close to the far plane (1/z), while IEEE-754 floats pack almost all precision near 0. Standard [0→1] maps near to 0 and wastes both densities at the camera. Reverse-Z [1→0] cancels the bias and spreads ticks evenly to the horizon.',
  'Why do distant mountains flicker unless you flip the depth buffer? Compare standard 0→1 against Reverse-Z 1→0 across near and far distances.',
  [P('Mapping', 'Standard 0→1|Reverse-Z 1→0', 1), R('Near plane', 10, 100, 10, 'cm', 5)],
  (g, rawMap, rawNear) => {
    const rev = clamp(Math.round(rawMap), 0, 1) === 1;
    const nearCm = clamp(Math.round(rawNear), 10, 100);
    const near = nearCm / 100; // 0.10..1.00 m
    const far = 1000;
    const tone = rev ? mint : pink;

    frame(g, 'Float depth-tick distribution (log)', rev ? 'Reverse-Z 1→0' : 'Standard 0→1', tone, 102);

    // Sample simulated float ticks evenly across exponent + mantissa
    const samples = [];
    for (let e = -12; e <= 0; e++) {
      for (let m = 0; m < 3; m++) {
        const z = pow(2, e) * (1 + m / 3);
        if (z > 1) continue;
        const d = rev
          ? (near * far) / (near + z * (far - near))
          : (near * far) / Math.max(1e-6, far - z * (far - near));
        if (d >= near && d <= far) samples.push(d);
      }
    }
    const farCount = samples.filter((d) => d >= 10).length;
    const farPct = Math.round((farCount / samples.length) * 100);
    const nearPct = 100 - farPct;

    // Log ruler 0.1m .. 1000m
    card(g, 20, 36, 380, 58, fade(muted, 0.25), WELL, 6);
    const rx = 38;
    const rw = 344;
    const logMin = Math.log10(0.1);
    const logMax = Math.log10(1000);
    const dx = (d) => rx + ((Math.log10(clamp(d, 0.1, 1000)) - logMin) / (logMax - logMin)) * rw;

    // Shaded clipped-out zone before near plane
    const nx = dx(near);
    if (nx > rx) {
      g.r(rx, 48, nx - rx, 26, fade(muted, 0.14), 2);
    }
    g.r(nx, 48, rx + rw - nx, 26, '#131d33', 2, fade(muted, 0.25), 0.8);

    // Draw precision ticks
    samples.forEach((d) => {
      const tx = dx(d);
      g.p(
        [
          [tx, 50],
          [tx, 72],
        ],
        fade(tone, 0.78),
        1.1,
      );
    });

    // Near plane bar
    g.p(
      [
        [nx, 45],
        [nx, 77],
      ],
      white,
      1.8,
    );

    [0.1, 1, 10, 100, 1000].forEach((m) => {
      tag(g, dx(m), 84, `${m}m`, fade(muted, 0.8), 'center', 36);
    });
    g.txt(rev ? '1.0' : '0.0', rx - 4, 61, gold, 7, 'right', 18);
    g.txt(rev ? '0.0' : '1.0', rx + rw + 4, 61, gold, 7, 'left', 18);

    // Bottom split readout cards
    card(g, 20, 102, 184, 38, fade(muted, 0.25), WELL, 6);
    g.txt('Near zone (< 10 m)', 30, 114, muted, 7.5, 'left', 110);
    tag(g, 194, 114, `${nearPct}%`, rev ? blue : pink, 'right', 40);
    meter(g, 30, 124, 164, 6, nearPct / 100, rev ? blue : pink);

    card(g, 216, 102, 184, 38, fade(muted, 0.25), WELL, 6);
    g.txt(`Far (10–1000 m) · near ${near.toFixed(2)}m`, 226, 114, muted, 7.5, 'left', 132);
    tag(g, 390, 114, `${farPct}%`, rev ? mint : pink, 'right', 36);
    meter(g, 226, 124, 164, 6, farPct / 100, rev ? mint : pink);

    return `${rev ? 'Reverse-Z' : 'Standard'} (near ${near.toFixed(2)}m): ${farPct}% ticks past 10m`;
  },
);

// 5. Premultiplied Alpha
add(
  'Premultiplied Alpha|Associated alpha|Dark fringe alpha',
  'Avoid black bilinear-filtering halos by premultiplying RGB channels by alpha',
  'Explain premultiplied alpha versus straight alpha dark fringe',
  'With straight alpha, transparent background pixels are often stored as black (0, 0, 0, 0). Bilinear texture filtering averages their RGB with bright foreground edges, leaking an ugly dark halo. Premultiplied alpha stores (R·α, G·α, B·α, α) so filtering blends cleanly.',
  'Why do transparent sprites sometimes show ugly dark outlines? Compare straight alpha against premultiplied alpha across a feathered edge.',
  [P('Alpha mode', 'Straight|Premultiplied', 0), R('Edge blur', 1, 10, 5, 'px', 1)],
  (g, rawMode, rawBlur) => {
    const pre = clamp(Math.round(rawMode), 0, 1) === 1;
    const blur = clamp(Math.round(rawBlur), 1, 10);
    const tone = pre ? mint : pink;
    const bgR = 224;
    const bgG = 236;
    const bgB = 255;

    // Composite helper against bright backdrop (fg = bright white-mint 246, 255, 250)
    const sampleColor = (a) => {
      if (pre) {
        // Clean premultiplied blend: fg*a + bg*(1-a)
        return shade(mix(bgR, 246, a), mix(bgG, 255, a), mix(bgB, 250, a));
      }
      // Straight alpha after bilinear filtering with transparent black (0,0,0,0):
      // filtered RGB becomes fg*a, then straight over-operator applies *a AGAIN -> fg*a^2 + bg*(1-a)!
      const r = 246 * a * a + bgR * (1 - a);
      const gr = 255 * a * a + bgG * (1 - a);
      const b = 250 * a * a + bgB * (1 - a);
      return shade(r, gr, b);
    };

    frame(g, 'Feathered sprite on bright backdrop', pre ? 'Clean edge' : 'Dark fringe!', tone, 92);

    // Left bright backdrop preview
    card(g, 20, 36, 202, 104, fade(muted, 0.35), shade(bgR, bgG, bgB), 6);
    const cx = 121;
    const cy = 84;
    const coreR = 24;
    const ringW = 4 + blur * 2.1;
    const rings = 14;
    for (let i = rings; i >= 1; i--) {
      const u = i / rings; // 1 = outer (alpha 0), 0 = core (alpha 1)
      const a = 1 - u;
      g.d(cx, cy, coreR + u * ringW, sampleColor(a));
    }
    g.d(cx, cy, coreR, '#f6fffa');
    // Subtle leaf/star glyph inside sprite
    g.p(
      [
        [cx, cy - 10],
        [cx + 6, cy + 4],
        [cx, cy + 1],
        [cx - 6, cy + 4],
      ],
      '#34a889',
      0,
    );
    g.txt(pre ? 'Smooth halo-free blend' : 'Black (0,0,0,0) bleeds in', cx, 130, ink, 7.2, 'center', 184);

    // Right zoomed texel strip + luminance dip
    card(g, 232, 36, 168, 104, fade(muted, 0.25), WELL, 6);
    g.txt(`Zoomed edge (${blur}px blur)`, 316, 48, muted, 7.5, 'center', 150);

    const alphas = [1, 0.85, 0.65, 0.45, 0.25, 0.1, 0];
    const tw = 20;
    const sx = 246;
    const lumPts = [];
    alphas.forEach((a, i) => {
      const tx = sx + i * tw;
      const col = sampleColor(a);
      g.r(tx, 56, tw - 1, 22, col, 2);
      const lum = pre ? mix(0.92, 0.99, a) : 0.99 * a * a + 0.92 * (1 - a);
      lumPts.push([tx + tw / 2, 113 - (lum - 0.62) * 50]);
    });
    g.txt('Inside', 246, 85, fade(muted, 0.7), 6.5, 'left', 36);
    g.txt('Backdrop', 385, 85, fade(muted, 0.7), 6.5, 'right', 42);

    // Luminance curve
    g.p(lumPts, tone, 2);
    lumPts.forEach(([x, y]) => g.d(x, y, 2.2, tone));
    g.txt(pre ? 'Steady brightness' : 'Dark luminance dip!', 316, 120.5, tone, 7, 'center', 148);
    tag(g, 316, 132, pre ? 'rgb_pre + (1−α)bg' : 'rgb·α² + (1−α)bg', fade(muted, 0.85), 'center', 150);

    return `${pre ? 'Premultiplied' : 'Straight'} alpha (${blur}px): ${pre ? 'clean edge' : 'dark fringe dip'}`;
  },
);

// 6. sRGB vs Linear Workflow
add(
  'sRGB vs Linear Workflow|Gamma correction|Linear lighting',
  'Blend light and colors in linear space instead of gamma-encoded sRGB values',
  'Explain sRGB versus linear workflow gamma correction in 3D rendering',
  'Monitors and texture files store colors gamma-encoded in sRGB (~γ = 2.2) to preserve dark tones. Blending directly in sRGB crushes midtones into muddy dark seams. A linear workflow decodes to linear light for shading and blending, then re-encodes to sRGB at output.',
  'Why does blending red and green turn muddy brown in sRGB? Compare naive sRGB blending against physically linear blending and gamma encoding.',
  [P('Blending space', 'sRGB (wrong)|Linear (correct)', 0), R('Blend mix', 0, 100, 50, '%', 5)],
  (g, rawSpace, rawMix) => {
    const lin = clamp(Math.round(rawSpace), 0, 1) === 1;
    const pct = clamp(Math.round(rawMix), 0, 100);
    const t = pct / 100;
    const tone = lin ? mint : pink;

    const blend = (u, isLin) => {
      if (isLin) {
        return [255 * pow(1 - u, 1 / 2.2), 255 * pow(u, 1 / 2.2), 0];
      }
      return [255 * (1 - u), 255 * u, 0];
    };
    const [cr, cg] = blend(t, lin);
    const hex = shade(cr, cg, 0);
    const [or, og] = blend(t, !lin);
    const otherHex = shade(or, og, 0);

    frame(g, 'Red → Green gradient blend', lin ? 'Linear (correct)' : 'sRGB (wrong)', tone, 102);

    // Main sampled gradient bar
    const gx = 20;
    const gw = 380;
    const segs = 48;
    const sw = gw / segs;
    clip(
      g,
      gx,
      38,
      gw,
      34,
      () => {
        for (let i = 0; i < segs; i++) {
          const [r, gr] = blend(i / (segs - 1), lin);
          g.r(gx + i * sw, 38, sw + 0.6, 34, shade(r, gr, 0));
        }
      },
      5,
    );
    g.r(gx, 38, gw, 34, null, 5, tone, 1.3);

    // Thin reference strip of opposite space
    clip(
      g,
      gx,
      76,
      gw,
      9,
      () => {
        for (let i = 0; i < segs; i++) {
          const [r, gr] = blend(i / (segs - 1), !lin);
          g.r(gx + i * sw, 76, sw + 0.6, 9, shade(r, gr, 0));
        }
      },
      3,
    );
    g.txt(lin ? 'sRGB ref' : 'Linear ref', gx + 4, 80.5, white, 6.4, 'left', 48);

    // Handle at mix position
    const hx = gx + t * gw;
    g.p(
      [
        [hx, 37],
        [hx, 86],
      ],
      white,
      1.6,
    );
    handle(g, hx, 55, white);

    // Bottom-left sampled swatch
    card(g, 20, 94, 184, 46, fade(muted, 0.25), WELL, 6);
    g.r(28, 101, 44, 32, hex, 5, white, 1.1);
    g.txt(`Mix ${pct}%`, 82, 108, muted, 7.5, 'left', 60);
    tag(g, 194, 108, hex.toUpperCase(), tone, 'right', 64);
    tag(g, 82, 121, `RGB ${Math.round(cr)},${Math.round(cg)},0`, white, 'left', 112);
    const luma = Math.round((0.2126 * cr + 0.7152 * cg) / 2.55);
    g.txt(`Luma ${luma}%`, 194, 132, muted, 7, 'right', 70);

    // Bottom-right spotlight overlap preview
    card(g, 216, 94, 184, 46, fade(muted, 0.25), WELL, 6);
    const lx = 266;
    const rx = 290;
    const ly = 117;
    const rad = 16;
    g.d(lx, ly, rad, shade(255 * clamp(1.15 - t * 0.6), 0, 0));
    g.d(rx, ly, rad, shade(0, 255 * clamp(0.55 + t * 0.6), 0));
    // Lens intersection
    const { ctx } = g;
    ctx.save();
    ctx.beginPath();
    ctx.arc(lx, ly, rad, 0, Math.PI * 2);
    ctx.clip();
    g.d(rx, ly, rad, hex);
    ctx.restore();
    g.txt('Overlap seam', 350, 108, muted, 7.4, 'center', 82);
    g.txt(lin ? 'Bright gold' : 'Muddy dark', 350, 120, tone, 8.2, 'center', 82);
    tag(g, 350, 132, `vs ${otherHex}`, fade(muted, 0.65), 'center', 80);

    return `${lin ? 'Linear' : 'sRGB'} ${pct}% mix: ${hex} (${lin ? 'bright, accurate' : 'muddy seam'})`;
  },
);

// 7. Color Banding
const BIT_DEPTHS = [3, 4, 6, 8];

add(
  'Color Banding|Posterization bands|8-bit gradient steps',
  'Smooth quantized sky gradients using higher bit depth or ordered dithering',
  'Explain color banding posterization and ordered dithering',
  'Subtle gradients across a narrow tonal range (like a dark twilight sky) quickly run out of discrete integer color values at low bit depths, forming stark staircase bands. Ordered dithering (such as a Bayer 4×4 matrix) adds tiny structured noise before quantization to break up bands.',
  'How do you hide staircase strips in a dark sky gradient? Raise bit depth or enable Bayer 4×4 ordered dithering.',
  [P('Bit depth', '3-bit|4-bit|6-bit|8-bit', 0), P('Dithering', 'Off|On', 0)],
  (g, rawBits, rawDith) => {
    const bits = BIT_DEPTHS[clamp(Math.round(rawBits), 0, 3)];
    const dither = clamp(Math.round(rawDith), 0, 1) === 1;
    const levels = 1 << bits;
    const step = 255 / (levels - 1);
    const tone = dither || bits >= 6 ? mint : bits === 4 ? gold : pink;
    const status = bits >= 8 ? (dither ? 'Smooth + dither' : 'Smooth 8-bit') : dither ? 'Dithered' : 'Banding!';

    frame(g, 'Twilight skybox quantization', status, tone, 98);

    // Skybox gradient grid
    const sx = 20;
    const sy = 36;
    const sw = 252;
    const sh = 78;
    const cols = 48;
    const rows = 20;
    const cw = sw / cols;
    const ch = sh / rows;

    const quant = (v, x, y) => {
      const bias = dither ? (BAYER4[y & 3][x & 3] / 16 - 0.5) * step : 0;
      return clamp(Math.round((v + bias) / step) * step, 0, 255);
    };

    clip(
      g,
      sx,
      sy,
      sw,
      sh,
      () => {
        for (let y = 0; y < rows; y++) {
          const u = y / (rows - 1);
          const br = mix(10, 82, u);
          const bg = mix(16, 126, u);
          const bb = mix(38, 198, u);
          for (let x = 0; x < cols; x++) {
            g.r(sx + x * cw, sy + y * ch, cw + 0.6, ch + 0.6, shade(quant(br, x, y), quant(bg, x, y), quant(bb, x, y)));
          }
        }
        // Subtle mountain horizon
        g.p(
          [
            [sx, sy + sh],
            [sx + 48, sy + sh - 18],
            [sx + 98, sy + sh - 6],
            [sx + 158, sy + sh - 22],
            [sx + 212, sy + sh - 8],
            [sx + sw, sy + sh - 15],
            [sx + sw, sy + sh],
          ],
          '#090e1a',
          0,
        );
      },
      6,
    );
    g.r(sx, sy, sw, sh, null, 6, fade(muted, 0.35), 1);

    // Mini staircase waveform beneath sky
    card(g, 20, 120, 252, 20, fade(muted, 0.2), WELL, 4);
    const rampPts = seq(64, (i) => {
      const u = i / 63;
      const q = dither ? u : Math.round(u * (levels - 1)) / (levels - 1);
      return [28 + u * 236, 136 - q * 12];
    });
    g.p(rampPts, tone, 1.4);

    // Right readout card
    card(g, 282, 36, 118, 104, fade(muted, 0.25), WELL, 6);
    g.txt(`${bits}-bit / ch`, 341, 49, white, 9.5, 'center', 100);
    tag(g, 341, 63, `${levels} levels`, tone, 'center', 96);

    // Bayer 4x4 glyph showing dither state
    g.txt('Bayer 4×4', 292, 82, muted, 7.2, 'left', 54);
    tag(g, 390, 82, dither ? 'ON' : 'OFF', dither ? mint : pink, 'right', 32);
    const bx = 323;
    const by = 92;
    for (let y = 0; y < 4; y++) {
      for (let x = 0; x < 4; x++) {
        const v = dither ? BAYER4[y][x] / 15 : 0.2;
        g.r(bx + x * 9, by + y * 7, 7, 5, dither ? fade(mint, 0.2 + v * 0.8) : '#182236', 1);
      }
    }
    const visBands = Math.max(2, Math.round((160 / 255) * levels));
    g.txt(`~${visBands} sky steps`, 341, 130, muted, 7.1, 'center', 104);

    return `${bits}-bit (${levels} levels), dither ${dither ? 'on' : 'off'}: ${bits <= 4 && !dither ? 'visible bands' : 'smooth'}`;
  },
);

// 8. Normal Map Handedness
add(
  'Normal Map Handedness|DirectX vs OpenGL normal|Flipped green channel',
  'Match tangent-space green-channel direction (+Y vs -Y) so bumps light correctly',
  'Explain normal map handedness DirectX versus OpenGL green channel',
  'Tangent-space normal maps store X in red, Y in green, and Z in blue, but conventions differ: OpenGL uses +Y up while DirectX uses -Y down. Loading a DirectX normal map into an OpenGL shader flips the vertical lighting, making raised rivets look like concave dents.',
  'Why does a raised rivet suddenly look like a recessed dent? Match the normal map green channel (+Y or -Y) to the target engine.',
  [P('Green channel', 'OpenGL +Y|DirectX -Y', 0), P('Engine', 'OpenGL|DirectX', 0)],
  (g, rawMap, rawEng) => {
    const mapDX = clamp(Math.round(rawMap), 0, 1) === 1;
    const engDX = clamp(Math.round(rawEng), 0, 1) === 1;
    const match = mapDX === engDX;
    const tone = match ? mint : pink;

    frame(g, 'Tangent-space Y handedness', match ? 'Matched (convex)' : 'Flipped (concave)', tone, 108);

    // Left lit bump preview
    card(g, 20, 36, 162, 104, fade(muted, 0.25), '#1c2436', 6);
    const rx = 101;
    const ry = 88;
    const rr = 30;
    // Top-left light indicator
    g.d(36, 50, 4, gold);
    miniArrow(g, 42, 54, 58, 64, fade(gold, 0.8), 1.2, 3.8);

    const { ctx } = g;
    if (match) {
      // Convex rivet: drop shadow bottom-right, highlight top-left
      g.d(rx + 6, ry + 7, rr, 'rgba(5, 8, 16, 0.55)');
      const grd = ctx.createRadialGradient(rx - 10, ry - 11, 2, rx, ry, rr);
      grd.addColorStop(0, '#eef4ff');
      grd.addColorStop(0.55, '#8fa3c9');
      grd.addColorStop(1, '#26314a');
      g.d(rx, ry, rr, grd);
      g.p(circle(rx, ry, rr, 36), fade(white, 0.35), 0.9);
    } else {
      // Concave dent: inner shadow top-left, bright rim bottom-right
      const grd = ctx.createRadialGradient(rx + 10, ry + 11, 2, rx, ry, rr);
      grd.addColorStop(0, '#dce8ff');
      grd.addColorStop(0.5, '#667a9f');
      grd.addColorStop(1, '#111827');
      g.d(rx, ry, rr, grd);
      g.p(circle(rx, ry, rr, 36), fade(pink, 0.6), 1.1);
    }
    g.txt(match ? 'Convex (pops out)' : 'Concave (dented!)', rx, 130, tone, 7.5, 'center', 148);

    // Center RGB normal map swatch
    card(g, 192, 36, 86, 104, fade(muted, 0.25), WELL, 6);
    g.txt('RGB normal', 235, 48, muted, 7.2, 'center', 76);
    const nx = 207;
    const ny = 58;
    const ns = 56;
    g.r(nx, ny, ns, ns, '#8080ff', 4);
    const grid = 14;
    const cell = ns / grid;
    for (let j = 0; j < grid; j++) {
      for (let i = 0; i < grid; i++) {
        const u = ((i + 0.5) / grid) * 2 - 1;
        const v = 1 - ((j + 0.5) / grid) * 2; // +1 at top, -1 at bottom
        const d2 = u * u + v * v;
        if (d2 >= 0.72) continue;
        const nxv = u / 0.85;
        const nyv = (v / 0.85) * (mapDX ? -1 : 1);
        const nzv = sqrt(Math.max(0.05, 1 - nxv * nxv - nyv * nyv));
        const col = shade(128 + nxv * 127, 128 + nyv * 127, 128 + nzv * 127);
        g.r(nx + i * cell, ny + j * cell, cell + 0.5, cell + 0.5, col);
      }
    }
    g.r(nx, ny, ns, ns, null, 4, fade(white, 0.3), 0.8);
    tag(g, 235, 127, mapDX ? 'G = -Y ↓' : 'G = +Y ↑', mapDX ? gold : blue, 'center', 76);

    // Right status card
    card(g, 288, 36, 112, 104, fade(muted, 0.25), WELL, 6);
    g.txt('Map channel', 344, 50, muted, 7.2, 'center', 96);
    tag(g, 344, 63, mapDX ? 'DirectX -Y' : 'OpenGL +Y', mapDX ? gold : blue, 'center', 96);
    g.txt('Target engine', 344, 83, muted, 7.2, 'center', 96);
    tag(g, 344, 96, engDX ? 'DirectX (-Y)' : 'OpenGL (+Y)', engDX ? gold : blue, 'center', 96);
    pill(g, 300, 113, 88, 17, match ? 'OK · NO FLIP' : 'INVERT G', tone, ink, 7.3);

    return `${mapDX ? 'DX -Y' : 'GL +Y'} map in ${engDX ? 'DX' : 'GL'}: ${match ? 'matched convex' : 'inverted concave'}`;
  },
);

// 9. Stencil Buffer
add(
  'Stencil Buffer|Stencil mask|Portal masking',
  'Write an integer mask in pass one to restrict where pass two draws pixels',
  'Explain stencil buffer mask and portal rendering in 3D graphics',
  'The stencil buffer stores a small integer (usually 8 bits) per pixel alongside depth. A first pass writes a reference value like 1 inside a portal silhouette; the second pass tests stencil == 1 (or != 1) to draw a separate scene only where the mask passes.',
  'How do portals, mirrors, and silhouettes clip a second render pass? Switch the stencil comparison and slide the portal mask across the frame.',
  [P('Stencil test', 'Equal 1|Not equal 1|Off', 0), R('Portal X', -30, 30, 0, 'px', 5)],
  (g, rawTest, rawPx) => {
    const mode = clamp(Math.round(rawTest), 0, 2); // 0 eq 1, 1 neq 1, 2 off
    const pxOff = clamp(Math.round(rawPx), -30, 30);
    const labels = ['stencil == 1', 'stencil != 1', 'test off'];
    const tone = mode === 0 ? mint : mode === 1 ? lilac : gold;
    const { ctx } = g;

    frame(g, 'Two-pass stencil portal', labels[mode], tone, 94);

    // Pass 1: Stencil mask buffer
    const lx = 20;
    const ly = 36;
    const pw = 166;
    const ph = 104;
    const mCx = lx + pw / 2 + pxOff * 0.9;
    const mCy = ly + 52;
    card(g, lx, ly, pw, ph, fade(muted, 0.25), '#0a0f1c', 6);

    // Grid of 0s and 1s
    for (let r = 0; r < 5; r++) {
      for (let c = 0; c < 9; c++) {
        const gx = lx + 16 + c * 17;
        const gy = ly + 18 + r * 16;
        const inArch =
          (gx >= mCx - 17 && gx <= mCx + 17 && gy >= mCy - 6 && gy <= mCy + 22) ||
          (gx - mCx) * (gx - mCx) + (gy - (mCy - 6)) * (gy - (mCy - 6)) <= 17 * 17;
        tag(g, gx, gy, inArch ? '1' : '0', inArch ? gold : fade(muted, 0.28), 'center', 12);
      }
    }
    ctx.save();
    portalPath(ctx, mCx, mCy, 17, 25);
    ctx.fillStyle = fade(gold, 0.16);
    ctx.fill();
    ctx.strokeStyle = gold;
    ctx.lineWidth = 1.4;
    ctx.stroke();
    ctx.restore();
    g.txt('Pass 1: write mask = 1', lx + pw / 2, 130, gold, 7.2, 'center', 150);

    // Connector arrow
    miniArrow(g, 192, 86, 208, 86, tone, 1.8, 5);

    // Pass 2: Final masked scene
    const rx = 214;
    const rCx = rx + pw / 2 + pxOff * 0.9;
    const rCy = mCy;

    const drawRoom = () => {
      g.r(rx, ly, pw, ph, '#1b2334');
      for (let y = ly + 16; y < ly + ph; y += 16) {
        g.p(
          [
            [rx, y],
            [rx + pw, y],
          ],
          fade(muted, 0.14),
          1,
        );
      }
    };
    const drawAlien = () => {
      g.r(rx, ly, pw, ph, g.grad(rx, ly, rx, ly + ph, '#27174d', '#113a4a'));
      // Ringed planet
      g.d(rx + pw / 2 + 12, ly + 46, 15, lilac);
      g.p(
        [
          [rx + pw / 2 - 12, ly + 50],
          [rx + pw / 2 + 36, ly + 42],
        ],
        mint,
        2,
      );
      // Stars
      [
        [24, 20],
        [52, 34],
        [136, 24],
        [44, 72],
        [128, 70],
        [88, 22],
      ].forEach(([dx, dy]) => g.d(rx + dx, ly + dy, 1.6, white));
    };

    clip(
      g,
      rx,
      ly,
      pw,
      ph,
      () => {
        if (mode === 0) {
          drawRoom();
          ctx.save();
          portalPath(ctx, rCx, rCy, 17, 25);
          ctx.clip();
          drawAlien();
          ctx.restore();
        } else if (mode === 1) {
          drawAlien();
          ctx.save();
          portalPath(ctx, rCx, rCy, 17, 25);
          ctx.clip();
          drawRoom();
          ctx.restore();
        } else {
          drawAlien();
        }
        // Portal rim
        ctx.save();
        portalPath(ctx, rCx, rCy, 17, 25);
        ctx.setLineDash(mode === 2 ? [3, 3] : []);
        ctx.strokeStyle = mode === 2 ? fade(white, 0.65) : tone;
        ctx.lineWidth = mode === 2 ? 1.2 : 2;
        ctx.stroke();
        ctx.restore();
        // Bottom caption strip inside pass 2
        g.r(rx, 121, pw, 19, fade(ink, 0.8));
      },
      6,
    );
    g.r(rx, ly, pw, ph, null, 6, fade(muted, 0.35), 1);
    g.txt(`Pass 2: ${labels[mode]}`, rx + pw / 2, 130, tone, 7.2, 'center', 150);

    const desc = mode === 0 ? 'drawn inside portal' : mode === 1 ? 'cutout outside portal' : 'fills whole frame';
    return `Stencil ${labels[mode]} (x ${pxOff >= 0 ? '+' : ''}${pxOff}): ${desc}`;
  },
);

// 10. Forward vs Deferred Rendering
add(
  'Forward vs Deferred Rendering|G-buffer pipeline|Shading path',
  'Decouple geometry from dynamic lighting with a G-buffer to scale to many lights',
  'Explain forward versus deferred rendering and G buffer',
  'Forward rendering shades every mesh against every affecting light, scaling roughly as O(objects × lights). Deferred rendering splits work in two: one geometry pass writes albedo, normal, and depth into screen-space G-buffers, then a lighting pass shades each light once per pixel.',
  'When does a G-buffer beat shading every object per light? Raise the light count and compare forward and deferred shading costs.',
  [R('Light count', 1, 32, 12, '', 1), P('Path', 'Forward|Deferred', 1)],
  (g, rawLights, rawPath) => {
    const lights = clamp(Math.round(rawLights), 1, 32);
    const deferred = clamp(Math.round(rawPath), 0, 1) === 1;
    const meshes = 20;
    const fwdCost = meshes * lights;
    const defCost = 40 + lights * 6;
    const tone = deferred ? mint : pink;

    frame(g, 'Lighting path architecture', deferred ? 'Deferred · O(N+M)' : 'Forward · O(N×M)', tone, 114);

    // Top pipeline strip
    card(g, 20, 36, 380, 52, fade(muted, 0.25), WELL, 6);
    // Meshes node
    g.r(28, 46, 62, 32, fade(blue, 0.16), 5, blue, 1);
    g.txt('20 Meshes', 59, 58, white, 7.6, 'center', 54);
    tag(g, 59, 70, 'Geo', blue, 'center', 40);
    miniArrow(g, 92, 62, 108, 62, muted, 1.3, 4);

    if (deferred) {
      // 3 G-buffer thumbnails
      const gbX = 112;
      g.r(gbX, 42, 124, 40, fade(mint, 0.08), 5, fade(mint, 0.45), 0.9);
      const thumbs = [
        ['Albedo', mint, 'albedo'],
        ['Normal', lilac, 'normal'],
        ['Depth', white, 'depth'],
      ];
      thumbs.forEach(([name, col, kind], i) => {
        const tx = gbX + 6 + i * 39;
        g.r(tx, 46, 34, 24, '#090e1a', 3, fade(col, 0.5), 0.7);
        if (kind === 'albedo') g.d(tx + 17, 58, 7, '#57d1ad');
        else if (kind === 'normal') sphere(g, tx + 17, 58, 7, '#9b7dff', 0.35);
        else sphere(g, tx + 17, 58, 7, '#cbd5e1', 0.2);
        g.txt(name, tx + 17, 76, muted, 6.2, 'center', 34);
      });
      miniArrow(g, 238, 62, 252, 62, mint, 1.3, 4);

      // Screen-space lights box
      g.r(256, 46, 68, 32, fade(gold, 0.16), 5, gold, 1);
      g.txt(`+ ${lights} Lights`, 290, 57, gold, 7.6, 'center', 60);
      g.txt('Screen pass', 290, 69, muted, 6.5, 'center', 60);
      miniArrow(g, 326, 62, 340, 62, mint, 1.3, 4);
    } else {
      // Forward N x M shaded loop
      g.r(112, 44, 212, 36, fade(pink, 0.14), 5, pink, 1);
      g.txt(`Shade each mesh × ${lights} lights`, 218, 54, white, 7.8, 'center', 198);
      // Light pips
      const shown = Math.min(lights, 16);
      const startX = 218 - ((shown - 1) * 10 + (lights > 16 ? 24 : 0)) / 2;
      for (let i = 0; i < shown; i++) {
        g.d(startX + i * 10, 68, 2.8, gold);
      }
      if (lights > 16) tag(g, startX + shown * 10 + 10, 68, `+${lights - 16}`, gold, 'center', 24);
      miniArrow(g, 326, 62, 340, 62, pink, 1.3, 4);
    }

    // Output frame
    g.r(344, 46, 48, 32, fade(tone, 0.2), 5, tone, 1.1);
    sphere(g, 368, 59, 6.5, blue, 0.28);
    g.txt('Frame', 368, 72, white, 6.4, 'center', 42);

    // Bottom cost comparison bars
    card(g, 20, 94, 380, 46, fade(muted, 0.25), WELL, 6);
    const maxC = 640;
    const bx = 94;
    const bw = 200;

    g.txt('Forward', 30, 108, !deferred ? white : muted, 7.8, 'left', 58);
    meter(g, bx, 104, bw, 8, fwdCost / maxC, !deferred ? pink : fade(pink, 0.45));
    tag(g, 302, 108, `${fwdCost} ops`, !deferred ? pink : muted, 'left', 48);

    g.txt('Deferred', 30, 126, deferred ? white : muted, 7.8, 'left', 58);
    meter(g, bx, 122, bw, 8, defCost / maxC, deferred ? mint : fade(mint, 0.45));
    tag(g, 302, 126, `${defCost} ops`, deferred ? mint : muted, 'left', 48);

    const defWins = defCost < fwdCost;
    const ratio = (defWins ? fwdCost / defCost : defCost / fwdCost).toFixed(1);
    g.txt(defWins ? 'Deferred' : 'Forward', 372, 111, defWins ? mint : pink, 7.4, 'center', 48);
    tag(g, 372, 123, `${ratio}× less`, white, 'center', 48);

    return `${deferred ? 'Deferred' : 'Forward'} (${lights} lights): ${deferred ? defCost : fwdCost} vs ${deferred ? fwdCost : defCost} ops`;
  },
);
