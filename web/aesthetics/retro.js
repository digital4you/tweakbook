import {
  collection,
  R,
  P,
  pct,
  seq,
  clamp,
  mix,
  tau,
  sin,
  cos,
  pow,
  fade,
  clip,
  dashLine,
} from './kit.js';

const add = collection('aesthetics', 'Retro & futurist');

const SX = 12;
const SY = 8;
const SW = 396;
const SH = 138;

const pickIdx = (v, n) => clamp(Math.round(v), 0, n - 1);

function stageBox(g, draw, r = 10, border = null, lw = 1) {
  clip(g, SX, SY, SW, SH, draw, r);
  if (border) g.r(SX, SY, SW, SH, null, r, border, lw);
}

function styledTxt(g, str, x, y, color, size, align = 'center', maxW = 360, weight = 700, font = 'DM, sans-serif') {
  const { ctx } = g;
  ctx.save();
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.font = `${weight} ${size}px ${font}`;
  ctx.fillText(String(str), x, y, maxW);
  ctx.restore();
}

function glowTxt(g, str, x, y, color, size, glow, blur = 6, align = 'left', maxW = 360, weight = 700, font = 'monospace') {
  const { ctx } = g;
  ctx.save();
  ctx.shadowColor = glow;
  ctx.shadowBlur = blur;
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.font = `${weight} ${size}px ${font}`;
  ctx.fillText(String(str), x, y, maxW);
  ctx.restore();
}

function radGrad(ctx, x0, y0, r0, x1, y1, r1, stops) {
  const grad = ctx.createRadialGradient(x0, y0, Math.max(0.01, r0), x1, y1, Math.max(0.02, r1));
  for (const [at, col] of stops) grad.addColorStop(at, col);
  return grad;
}

function chamferPts(x, y, w, h, tl, tr, br, bl) {
  return [
    [x + tl, y],
    [x + w - tr, y],
    [x + w, y + tr],
    [x + w, y + h - br],
    [x + w - br, y + h],
    [x + bl, y + h],
    [x, y + h - bl],
    [x, y + tl],
  ];
}

function sparkle4(g, cx, cy, rOuter, rInner, color) {
  const { ctx } = g;
  ctx.save();
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(cx, cy - rOuter);
  ctx.quadraticCurveTo(cx + rInner, cy - rInner, cx + rOuter, cy);
  ctx.quadraticCurveTo(cx + rInner, cy + rInner, cx, cy + rOuter);
  ctx.quadraticCurveTo(cx - rInner, cy + rInner, cx - rOuter, cy);
  ctx.quadraticCurveTo(cx - rInner, cy - rInner, cx, cy - rOuter);
  ctx.fill();
  ctx.restore();
}

function winBevel(g, x, y, w, h, fill = '#c0c0c0') {
  g.r(x, y, w, h, fill);
  g.p([[x, y + h - 0.5], [x, y], [x + w - 0.5, y]], '#ffffff', 1.2);
  g.p([[x + 1, y + h - 1.5], [x + w - 1.5, y + h - 1.5], [x + w - 1.5, y + 1]], '#808080', 1.2);
  g.p([[x, y + h], [x + w, y + h], [x + w, y]], '#111111', 1);
}

// 1. Terminal CRT Aesthetic
add(
  'Terminal CRT Aesthetic|TUI aesthetic|Phosphor scanlines',
  'Glowing monochrome phosphor tube with ASCII box framing and scanline texture',
  'Create a retro Terminal CRT aesthetic with phosphor scanlines',
  'Terminal CRT aesthetics evoke vintage cathode-ray monitors with a dark molded bezel, glowing monochrome phosphor text, box-drawing ASCII frames, a solid block cursor, and subtle horizontal scanlines with a curved-glass edge vignette.',
  'Designing a hacker, dev-tool, or retro console UI that stays readable? Pair a single high-contrast phosphor hue on deep tinted charcoal with crisp monospace rules, restrained bloom, and subtle scanlines.',
  [P('Phosphor', 'Green|Amber|Ice', 0), pct('Scanlines', 65)],
  (g, rawPh, rawScan) => {
    const ph = [
      { name: 'Green', bg: '#041209', mid: '#0b2615', fg: '#42ff82', dim: '#1f9e4c', glow: '#22ff66' },
      { name: 'Amber', bg: '#140c02', mid: '#261705', fg: '#ffba3b', dim: '#b07012', glow: '#ff9d00' },
      { name: 'Ice', bg: '#041018', mid: '#092233', fg: '#63e8ff', dim: '#1e8aa8', glow: '#00d9ff' },
    ][pickIdx(rawPh, 3)];
    const scan = clamp(Math.round(rawScan), 0, 100);
    const sf = scan / 100;
    const { ctx } = g;

    const tx = 24;
    const ty = 17;
    const tw = 372;
    const th = 114;

    stageBox(
      g,
      () => {
        // Dark molded monitor bezel
        g.r(SX, SY, SW, SH, g.grad(SX, SY, SX, SY + SH, '#262a31', '#14171c'));
        g.r(SX + 1, SY + 1, SW - 2, 1.5, 'rgba(255,255,255,0.08)');
        g.r(tx - 2, ty - 2, tw + 4, th + 4, '#07090b', 15, '#353a44', 1);

        // Glowing phosphor glass tube
        clip(
          g,
          tx,
          ty,
          tw,
          th,
          () => {
            g.r(
              tx,
              ty,
              tw,
              th,
              radGrad(ctx, tx + tw / 2, ty + th / 2, 16, tx + tw / 2, ty + th / 2, 230, [
                [0, ph.mid],
                [0.72, ph.bg],
                [1, '#020503'],
              ]),
            );

            // ASCII single-line frame
            g.r(tx + 12, ty + 11, tw - 24, th - 22, null, 0, fade(ph.dim, 0.85), 1);
            g.r(tx + 24, ty + 5, 118, 12, ph.mid);
            glowTxt(g, 'SYS // TTY0', tx + 30, ty + 11, ph.fg, 8.2, ph.glow, 4, 'left', 110, 700);
            glowTxt(g, '60HZ', tx + tw - 22, ty + 23, ph.dim, 7.6, ph.glow, 2, 'right', 60, 700);

            // Monospace terminal output
            glowTxt(g, '$ uname -sr', tx + 24, ty + 27, ph.fg, 9.2, ph.glow, 4, 'left', 260, 700);
            glowTxt(g, 'TWEAK-OS 4.2.0-crt (vt220)', tx + 24, ty + 42, fade(ph.fg, 0.85), 8.8, ph.glow, 3, 'left', 320, 600);
            glowTxt(g, '$ status --core', tx + 24, ty + 59, ph.fg, 9.2, ph.glow, 4, 'left', 260, 700);
            glowTxt(g, 'CPU [||||||||--] 80%   MEM 412K', tx + 24, ty + 74, ph.dim, 8.6, ph.glow, 3, 'left', 320, 700);
            const cmd = '$ run_demo --phosphor';
            glowTxt(g, cmd, tx + 24, ty + 90, ph.fg, 9.2, ph.glow, 5, 'left', 260, 700);

            // Solid block cursor aligned after command text
            ctx.save();
            ctx.font = '700 9.2px monospace';
            const curX = tx + 24 + ctx.measureText(`${cmd} `).width;
            ctx.shadowColor = ph.glow;
            ctx.shadowBlur = 7;
            g.r(Math.min(curX, tx + tw - 30), ty + 84.5, 6.8, 11, ph.fg);
            ctx.restore();

            // Subtle faint refresh sweep band
            if (sf > 0.15) {
              g.r(
                tx,
                ty + 48,
                tw,
                18,
                g.grad(tx, ty + 48, tx, ty + 66, 'rgba(255,255,255,0)', fade(ph.fg, 0.08 * sf), 'rgba(255,255,255,0)'),
              );
            }

            // Horizontal CRT scanlines
            if (sf > 0.01) {
              const lineCol = `rgba(0,0,0,${0.62 * sf})`;
              for (let y = ty; y < ty + th; y += 3) {
                g.r(tx, y, tw, 1.35, lineCol);
              }
            }

            // Curved glass vignette & top reflection
            g.r(
              tx,
              ty,
              tw,
              th,
              radGrad(ctx, tx + tw / 2, ty + th / 2, 110, tx + tw / 2, ty + th / 2, 235, [
                [0, 'rgba(0,0,0,0)'],
                [1, 'rgba(0,0,0,0.56)'],
              ]),
            );
            g.p(
              [
                [tx, ty],
                [tx + 170, ty],
                [tx + 85, ty + 42],
                [tx, ty + 52],
              ],
              'rgba(255,255,255,0.045)',
              0,
            );
          },
          13,
        );

        // Lower bezel micro-badge & power LED
        styledTxt(g, 'CRT-84', 210, 138.5, '#646c78', 6.4, 'center', 60, 700, 'monospace');
        g.d(380, 138.5, 2.5, ph.fg);
        g.glow(380, 138.5, 7, fade(ph.glow, 0.65));
      },
      12,
      '#323741',
      1.2,
    );

    return `${ph.name} phosphor · ${scan}% scanline intensity`;
  },
);

// 2. Frutiger Aero
add(
  'Frutiger Aero|Glossy aqua|Web 2.0 glass',
  'Sunlit cerulean skies, rolling lime hills, floating bubbles, and aqua gel UI',
  'Design a glossy Frutiger Aero Web 2.0 aqua button and bubbles',
  'Frutiger Aero blends optimistic mid-2000s nature photography cues—cerulean skies, lush rolling hills, sunlight bokeh, and soap bubbles—with hyper-glossy aqua gel buttons topped by crisp curved white glass reflections.',
  'Channeling bright, optimistic Web 2.0 gloss? Layer a vivid sky-to-horizon gradient and soft green hill under a vibrant rounded gel button with a crisp upper-half specular reflection and floating translucent bubbles.',
  [pct('Gloss & bubbles', 75), P('Sky', 'Daylight|Aqua', 0)],
  (g, rawGloss, rawSky) => {
    const gloss = clamp(Math.round(rawGloss), 0, 100);
    const gl = gloss / 100;
    const sky = [
      {
        name: 'Daylight',
        grad: ['#0284c7', '#38bdf8', '#bae6fd', '#f0f9ff'],
        hillBack: ['#4ade80', '#16a34a'],
        hillFront: ['#a3e635', '#22c55e', '#15803d'],
        btn: ['#025f99', '#0284c7', '#0ea5e9', '#67e8f9'],
        btnGlow: '#38bdf8',
        chipBg: 'rgba(12,74,110,0.42)',
      },
      {
        name: 'Aqua',
        grad: ['#0f766e', '#06b6d4', '#99f6e4', '#ecfeff'],
        hillBack: ['#34d399', '#059669'],
        hillFront: ['#bef264', '#10b981', '#047857'],
        btn: ['#115e70', '#0891b2', '#06b6d4', '#a5f3fc'],
        btnGlow: '#22d3ee',
        chipBg: 'rgba(17,94,89,0.44)',
      },
    ][pickIdx(rawSky, 2)];

    const { ctx } = g;
    const bubble = (cx, cy, r, alpha) => {
      if (alpha <= 0.02) return;
      ctx.save();
      ctx.globalAlpha = alpha;
      g.d(
        cx,
        cy,
        r,
        radGrad(ctx, cx - r * 0.2, cy - r * 0.2, r * 0.1, cx, cy, r, [
          [0, 'rgba(255,255,255,0.08)'],
          [0.68, 'rgba(186,242,255,0.22)'],
          [0.92, 'rgba(255,255,255,0.72)'],
          [1, 'rgba(196,181,253,0.45)'],
        ]),
      );
      g.d(cx - r * 0.34, cy - r * 0.34, r * 0.34, 'rgba(255,255,255,0.82)', r * 0.2);
      g.d(cx + r * 0.36, cy + r * 0.38, r * 0.12, 'rgba(255,255,255,0.55)');
      ctx.restore();
    };

    stageBox(
      g,
      () => {
        // Sky gradient
        g.r(SX, SY, SW, SH, g.grad(SX, SY, SX, SY + SH, ...sky.grad));

        // Sunlit bokeh glow & wispy light wave
        g.glow(82, 34, 78, fade('#ffffff', 0.45 + 0.35 * gl));
        ctx.save();
        ctx.fillStyle = `rgba(255,255,255,${0.18 + 0.2 * gl})`;
        ctx.beginPath();
        ctx.moveTo(SX, 62);
        ctx.bezierCurveTo(130, 14, 270, 88, SX + SW, 32);
        ctx.lineTo(SX + SW, 54);
        ctx.bezierCurveTo(268, 108, 130, 38, SX, 82);
        ctx.closePath();
        ctx.fill();
        ctx.restore();

        // Back rolling hill
        ctx.save();
        ctx.fillStyle = g.grad(210, 86, 210, 146, ...sky.hillBack);
        ctx.beginPath();
        ctx.moveTo(SX, 146);
        ctx.lineTo(SX, 114);
        ctx.bezierCurveTo(140, 82, 260, 112, SX + SW, 90);
        ctx.lineTo(SX + SW, 146);
        ctx.closePath();
        ctx.fill();

        // Front fresh lime-green hill
        ctx.fillStyle = g.grad(210, 96, 210, 146, ...sky.hillFront);
        ctx.beginPath();
        ctx.moveTo(SX, 146);
        ctx.lineTo(SX, 102);
        ctx.bezierCurveTo(125, 92, 225, 130, SX + SW, 108);
        ctx.lineTo(SX + SW, 146);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,0.52)';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(SX, 102);
        ctx.bezierCurveTo(125, 92, 225, 130, SX + SW, 108);
        ctx.stroke();
        ctx.restore();

        // Floating bubbles (thresholded + faded smoothly by gloss)
        const bubbles = [
          [62, 66, 18, 0.05],
          [352, 58, 21, 0.05],
          [94, 116, 11, 0.18],
          [322, 108, 13, 0.18],
          [140, 32, 9, 0.3],
          [282, 28, 8, 0.3],
          [42, 102, 7.5, 0.48],
          [378, 96, 8.5, 0.48],
          [298, 126, 6.5, 0.68],
        ];
        bubbles.forEach(([bx, by, br, th]) => {
          const a = clamp((gl - th) * 2.2) * mix(0.45, 0.95, gl);
          bubble(bx, by, br * mix(0.75, 1.05, gl), a);
        });

        // Glossy aqua gel pill button
        const bx = 108;
        const by = 48;
        const bw = 204;
        const bh = 48;
        g.d(210, 104, 86, 'rgba(7,89,133,0.22)', 6);
        ctx.save();
        ctx.shadowColor = fade(sky.btnGlow, 0.4 + 0.45 * gl);
        ctx.shadowBlur = 8 + 14 * gl;
        ctx.shadowOffsetY = 4;
        g.r(bx, by, bw, bh, sky.btn[1], 24);
        ctx.restore();

        g.r(bx, by, bw, bh, g.grad(bx, by, bx, by + bh, ...sky.btn), 24, 'rgba(255,255,255,0.85)', 1.8);

        // Iconic curved upper specular glass reflection
        if (gl > 0.02) {
          clip(
            g,
            bx + 2,
            by + 2,
            bw - 4,
            bh - 4,
            () => {
              ctx.save();
              ctx.fillStyle = g.grad(
                bx,
                by + 2,
                bx,
                by + 27,
                `rgba(255,255,255,${0.86 * gl})`,
                `rgba(255,255,255,${0.18 * gl})`,
              );
              ctx.beginPath();
              ctx.moveTo(bx + 10, by + 2);
              ctx.lineTo(bx + bw - 10, by + 2);
              ctx.quadraticCurveTo(bx + bw - 2, by + 14, bx + bw - 12, by + 22);
              ctx.quadraticCurveTo(210, by + 29, bx + 12, by + 22);
              ctx.quadraticCurveTo(bx + 2, by + 14, bx + 10, by + 2);
              ctx.fill();
              ctx.restore();
            },
            22,
          );
        }

        // Button text with crisp drop shadow
        ctx.save();
        ctx.shadowColor = 'rgba(3,48,78,0.68)';
        ctx.shadowBlur = 3;
        ctx.shadowOffsetY = 1.2;
        styledTxt(g, 'Get Started', 210, 72.5, '#ffffff', 15, 'center', 170, 800);
        ctx.restore();

        // Top-right translucent aero tag
        g.r(318, 18, 74, 18, sky.chipBg, 9, 'rgba(255,255,255,0.55)', 1);
        styledTxt(g, 'AERO 2.0', 355, 27.2, '#ffffff', 7.4, 'center', 64, 700, 'monospace');
      },
      12,
      'rgba(255,255,255,0.45)',
      1.2,
    );

    return `${sky.name} sky · ${gloss}% aqua gloss & bubbles`;
  },
);

// 3. Y2K Aesthetic
add(
  'Y2K Aesthetic|Chrome millennium|Liquid metal UI',
  'Metallic horizon-band chrome pills, orbital swooshes, and four-point sparkles',
  'Create a Y2K aesthetic liquid-chrome metallic pill and sparkles',
  'Y2K aesthetics capture turn-of-the-millennium cyber-optimism with reflective liquid-chrome surfaces, sharp dark-to-white horizon reflection bands, tilted orbital rings, four-point vector sparkle stars, and crisp pixel-style badges.',
  'Want unmistakable year-2000 metallic gleam? Build chrome with a sharp dark-to-white horizon transition inside the gradient, flank the capsule with four-point sparkles, and anchor it with one bold cyber accent.',
  [pct('Chrome shine', 80), P('Accent', 'Silver blue|Hot pink|Acid lime', 0)],
  (g, rawShine, rawAcc) => {
    const shine = clamp(Math.round(rawShine), 0, 100);
    const sh = shine / 100;
    const acc = [
      {
        name: 'Silver blue',
        bg: ['#0d204d', '#3361b5', '#c8d8f2', '#4b6ca8'],
        tint: '#60a5fa',
        accent: '#38bdf8',
        badgeFg: '#071426',
      },
      {
        name: 'Hot pink',
        bg: ['#290938', '#9d174d', '#f2c4df', '#6b2357'],
        tint: '#f472b6',
        accent: '#ff3ea5',
        badgeFg: '#ffffff',
      },
      {
        name: 'Acid lime',
        bg: ['#0c2419', '#1f5e40', '#c9e8d2', '#264a3a'],
        tint: '#a3e635',
        accent: '#b8ff2e',
        badgeFg: '#081a0f',
      },
    ][pickIdx(rawAcc, 3)];

    const { ctx } = g;

    stageBox(
      g,
      () => {
        g.r(SX, SY, SW, SH, g.grad(SX, SY, SX, SY + SH, ...acc.bg));

        // Subtle metallic orbital swoosh ellipses behind capsule
        ctx.save();
        ctx.translate(210, 76);
        ctx.rotate(-0.22);
        ctx.strokeStyle = `rgba(255,255,255,${0.32 + 0.35 * sh})`;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.ellipse(0, 0, 174, 38, 0, 0, tau);
        ctx.stroke();
        ctx.rotate(0.4);
        ctx.strokeStyle = fade(acc.accent, 0.55);
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.ellipse(0, 2, 152, 28, 0, 0, tau);
        ctx.stroke();
        ctx.restore();

        // Pixel-like tech badge & corner timestamp
        g.r(26, 18, 70, 16, acc.accent, 0, '#ffffff', 1);
        styledTxt(g, 'Y2K // 00', 61, 26.2, acc.badgeFg, 7.6, 'center', 62, 800, 'monospace');
        styledTxt(g, '2000.01', 392, 26.2, '#ffffff', 7.8, 'right', 64, 700, 'monospace');

        // Liquid-chrome metallic pill capsule
        const px = 82;
        const py = 46;
        const pw = 256;
        const ph = 54;
        ctx.save();
        ctx.shadowColor = 'rgba(6,10,24,0.48)';
        ctx.shadowBlur = 14;
        ctx.shadowOffsetY = 6;
        g.r(px, py, pw, ph, '#1e293b', 27);
        ctx.restore();

        // Sharp horizon-band reflection gradient scaled by chrome shine
        const cg = ctx.createLinearGradient(px, py, px, py + ph);
        const darkMix = Math.round(mix(125, 18, sh));
        const darkHex = `#${darkMix.toString(16).padStart(2, '0').repeat(3)}`;
        cg.addColorStop(0.0, '#ffffff');
        cg.addColorStop(0.24, mix(0.6, 1, sh) > 0.7 ? '#d9e3f2' : '#c0cad9');
        cg.addColorStop(0.46, darkHex);
        cg.addColorStop(0.51, '#ffffff');
        cg.addColorStop(0.68, acc.tint);
        cg.addColorStop(0.86, darkHex);
        cg.addColorStop(1.0, '#eef4ff');
        g.r(px, py, pw, ph, cg, 27, '#ffffff', 1.8);

        // Sweeping diagonal specular glint clipped inside capsule
        clip(
          g,
          px + 2,
          py + 2,
          pw - 4,
          ph - 4,
          () => {
            g.p(
              [
                [px + 42, py],
                [px + 86, py],
                [px + 54, py + ph],
                [px + 18, py + ph],
              ],
              `rgba(255,255,255,${0.12 + 0.42 * sh})`,
              0,
            );
            g.r(px + 2, py + 2, pw - 4, 2.5, `rgba(255,255,255,${0.35 + 0.55 * sh})`, 2);
          },
          25,
        );

        // Flanking chrome ball bearings
        [px + 27, px + pw - 27].forEach((bx) => {
          g.d(
            bx,
            py + ph / 2,
            7.2,
            radGrad(ctx, bx - 2.5, py + ph / 2 - 2.5, 0.5, bx, py + ph / 2, 7.2, [
              [0, '#ffffff'],
              [0.5, acc.tint],
              [0.82, '#111827'],
              [1, '#e2e8f0'],
            ]),
          );
        });

        // Bold outlined chrome headline for high legibility over horizon band
        ctx.save();
        ctx.font = 'italic 900 17px DM, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.lineJoin = 'round';
        ctx.lineWidth = 3.8;
        ctx.strokeStyle = '#0b1224';
        ctx.strokeText('MILLENNIUM', 210, 73.5, 178);
        ctx.fillStyle = '#ffffff';
        ctx.fillText('MILLENNIUM', 210, 73.5, 178);
        ctx.restore();

        // Four-point vector sparkle stars
        const spScale = mix(0.45, 1.15, sh);
        const spCol = `rgba(255,255,255,${0.4 + 0.6 * sh})`;
        sparkle4(g, 88, 46, 13 * spScale, 2.2 * spScale, spCol);
        sparkle4(g, 330, 44, 15 * spScale, 2.4 * spScale, spCol);
        sparkle4(g, 348, 86, 8 * spScale, 1.4 * spScale, spCol);
        sparkle4(g, 64, 92, 9 * spScale, 1.5 * spScale, spCol);

        // Bottom pill caption
        g.r(150, 114, 120, 17, 'rgba(9,14,28,0.72)', 8.5, acc.accent, 1.1);
        styledTxt(g, 'LIQUID CHROME', 210, 122.7, '#ffffff', 7.3, 'center', 106, 700, 'monospace');
      },
      12,
      'rgba(255,255,255,0.38)',
      1.2,
    );

    return `${acc.name} chrome · ${shine}% horizon reflection`;
  },
);

// 4. Synthwave
add(
  'Synthwave|Retrowave|Outrun neon grid',
  'Sliced sunset sun over dark mountains and a glowing cyan perspective grid',
  'Render a Synthwave outrun neon sunset and perspective grid',
  'Synthwave draws on 1980s sci-fi album covers and arcade flyers: a deep violet-to-magenta twilight sky, a glowing gradient sun sliced by horizontal scanline stripes, jagged silhouetted peaks, and a neon cyan perspective grid racing toward the horizon.',
  'Setting an energetic 1980s retro-futurist mood? Lock every receding floor line to one horizon vanishing point, pair warm sliced-sun gradients against cool neon cyan, and keep glow restrained around readable labels.',
  [pct('Neon glow', 75), pct('Sun height', 60)],
  (g, rawGlow, rawSun) => {
    const glow = clamp(Math.round(rawGlow), 0, 100);
    const sunH = clamp(Math.round(rawSun), 0, 100);
    const gf = glow / 100;
    const sf = sunH / 100;
    const { ctx } = g;
    const hy = 88;

    stageBox(
      g,
      () => {
        // Twilight sky
        g.r(SX, SY, SW, hy - SY, g.grad(SX, SY, SX, hy, '#09031c', '#2a094f', '#7a106e', '#e11d74'));

        // Stars
        for (let i = 0; i < 26; i++) {
          const sx = SX + 10 + ((i * 67 + 13) % (SW - 20));
          const sy = SY + 6 + ((i * 29 + 5) % 42);
          g.d(sx, sy, i % 3 === 0 ? 1.1 : 0.7, 'rgba(255,245,255,0.72)');
        }

        // Sliced glowing retro sunset sun clipped above horizon
        const sunR = 34;
        const sunY = mix(108, 46, sf);
        clip(g, SX, SY, SW, hy - SY, () => {
          g.glow(210, sunY, sunR * mix(1.4, 2.5, gf), fade('#ff2a85', 0.25 + 0.5 * gf));
          g.d(210, sunY, sunR, g.grad(210, sunY - sunR, 210, sunY + sunR, '#fff36b', '#ff9e2c', '#ff2a85', '#9d174d'));

          // Iconic dark scanline slices across lower half of sun
          const skyGrad = g.grad(SX, SY, SX, hy, '#09031c', '#2a094f', '#7a106e', '#e11d74');
          const slices = [
            [0.12, 1.8],
            [0.28, 2.5],
            [0.44, 3.2],
            [0.61, 4.0],
            [0.78, 4.8],
          ];
          slices.forEach(([frac, h]) => {
            g.r(210 - sunR - 2, sunY + sunR * frac, sunR * 2 + 4, h, skyGrad);
          });
        });

        // Jagged mountain silhouettes
        const mtnL = [
          [SX, hy],
          [38, 62],
          [68, 76],
          [98, 52],
          [134, 78],
          [158, 68],
          [184, hy],
        ];
        const mtnR = [
          [236, hy],
          [264, 67],
          [290, 77],
          [322, 50],
          [354, 73],
          [380, 60],
          [SX + SW, hy],
        ];
        g.p(mtnL, '#120526', 0);
        g.p(mtnR, '#120526', 0);
        g.p(mtnL.slice(1, -1), fade('#ff5cc8', 0.35 + 0.45 * gf), 1.1);
        g.p(mtnR.slice(1, -1), fade('#ff5cc8', 0.35 + 0.45 * gf), 1.1);

        // Ground plane & glowing cyan perspective grid
        g.r(SX, hy, SW, SY + SH - hy, g.grad(SX, hy, SX, SY + SH, '#160430', '#070214'));
        clip(g, SX, hy, SW, SY + SH - hy, () => {
          ctx.save();
          ctx.shadowColor = '#00f5ff';
          ctx.shadowBlur = 12 * gf;
          ctx.strokeStyle = fade('#00f5ff', 0.45 + 0.55 * gf);
          ctx.lineWidth = 1.15;

          const vpX = 210;
          const vpY = hy - 14;
          for (let i = -7; i <= 7; i++) {
            const bx = 210 + i * 52;
            const t = (hy - vpY) / (SY + SH - vpY);
            const hx = mix(vpX, bx, t);
            ctx.beginPath();
            ctx.moveTo(hx, hy);
            ctx.lineTo(bx, SY + SH);
            ctx.stroke();
          }

          for (let i = 1; i <= 8; i++) {
            const t = pow(i / 8, 1.75);
            const y = mix(hy, SY + SH, t);
            ctx.beginPath();
            ctx.moveTo(SX, y);
            ctx.lineTo(SX + SW, y);
            ctx.stroke();
          }
          ctx.restore();
        });

        // Glowing horizon bar
        ctx.save();
        ctx.shadowColor = '#ff2a85';
        ctx.shadowBlur = 10 * gf;
        g.r(SX, hy - 1, SW, 2, g.grad(SX, hy, SX + SW, hy, '#ff2a85', '#ff99df', '#00f5ff', '#ff2a85'));
        ctx.restore();

        glowTxt(g, 'OUTRUN // 86', 24, 21, '#ff9de2', 8.2, '#ff2a85', 8 * gf, 'left', 120, 800);
        glowTxt(g, 'GRID 01', 396, 21, '#7cf7ff', 7.8, '#00f5ff', 8 * gf, 'right', 90, 700);
      },
      10,
      fade('#ff2a85', 0.45),
      1.2,
    );

    return `${glow}% neon glow · sun at ${sunH}% altitude`;
  },
);

// 5. Vaporwave
add(
  'Vaporwave|Pastel 90s retro|Aesthetic vapor',
  'Pastel sunset skies, checkered perspective floors, and beveled 90s dialogs',
  'Style a Vaporwave scene with a pastel sky and Win95 dialog window',
  'Vaporwave remixes nostalgic 1990s desktop chrome—gray beveled dialog windows, crisp OK and Cancel buttons, and checkered perspective floors—with dreamy pastel pink-to-teal gradients, classical columns, and calm palm silhouettes.',
  'Blending dreamy retro nostalgia with playful irony? Float a crisp high-contrast 1990s beveled window above a soft pastel gradient sky and checkered perspective floor without cluttering the dialog body.',
  [P('Palette', 'Sunset|Mallsoft', 0), R('Grid density', 4, 10, 6, '×', 1)],
  (g, rawPal, rawDens) => {
    const pal = [
      {
        name: 'Sunset',
        sky: ['#ff9aa2', '#fecfef', '#a1c4fd', '#80ffdb'],
        floorA: '#fdf4ff',
        floorB: '#3b1d60',
        sun: '#fff3b0',
        barA: '#1d3b99',
        barB: '#a855f7',
        sil: '#2e1a47',
        gem: '#ff6ec7',
      },
      {
        name: 'Mallsoft',
        sky: ['#d8b4fe', '#fbcfe8', '#bae6fd', '#99f6e4'],
        floorA: '#ecfeff',
        floorB: '#115e59',
        sun: '#fef08a',
        barA: '#0e7490',
        barB: '#f472b6',
        sil: '#164e63',
        gem: '#38bdf8',
      },
    ][pickIdx(rawPal, 2)];
    const dens = clamp(Math.round(rawDens), 4, 10);
    const hy = 92;
    const { ctx } = g;

    stageBox(
      g,
      () => {
        // Pastel sky & dreamy sun
        g.r(SX, SY, SW, hy - SY, g.grad(SX, SY, SX, hy, ...pal.sky));
        g.d(92, 54, 21, fade(pal.sun, 0.9));

        // Checkered perspective floor
        const rows = dens;
        const cols = dens * 2 + 2;
        const vpX = 210;
        const vpY = hy - 22;
        const projectX = (u, y) => {
          const t = (y - vpY) / (SY + SH - vpY);
          return mix(vpX, 210 + u * 340, t);
        };
        for (let r = 0; r < rows; r++) {
          const y0 = mix(hy, SY + SH, pow(r / rows, 1.55));
          const y1 = mix(hy, SY + SH, pow((r + 1) / rows, 1.55));
          for (let c = -cols; c < cols; c++) {
            const u0 = c / dens;
            const u1 = (c + 1) / dens;
            const isDark = (r + c) % 2 === 0;
            g.p(
              [
                [projectX(u0, y0), y0],
                [projectX(u1, y0), y0],
                [projectX(u1, y1), y1],
                [projectX(u0, y1), y1],
              ],
              isDark ? pal.floorB : pal.floorA,
              0,
            );
          }
        }

        // Minimal classical column silhouette on left
        g.r(44, 52, 18, 44, pal.sil);
        g.r(40, 48, 26, 5, pal.sil);
        g.r(40, 94, 26, 5, pal.sil);
        seq(3, (i) => g.r(48 + i * 4.5, 55, 1.4, 37, fade('#ffffff', 0.22)));

        // Minimal palm silhouette on right
        ctx.save();
        ctx.strokeStyle = pal.sil;
        ctx.lineWidth = 4.5;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(366, 98);
        ctx.quadraticCurveTo(362, 70, 352, 46);
        ctx.stroke();
        const fronds = [
          [-26, -10],
          [-28, 6],
          [-10, -22],
          [16, -18],
          [28, -2],
          [24, 12],
        ];
        ctx.lineWidth = 2.6;
        fronds.forEach(([dx, dy]) => {
          ctx.beginPath();
          ctx.moveTo(352, 46);
          ctx.quadraticCurveTo(352 + dx * 0.6, 46 + dy * 0.25 - 6, 352 + dx, 46 + dy);
          ctx.stroke();
        });
        ctx.restore();

        // Retro Win95 beveled floating dialog window
        const wx = 108;
        const wy = 24;
        const ww = 204;
        const wh = 96;
        g.r(wx + 4, wy + 4, ww, wh, 'rgba(20,10,40,0.28)');
        winBevel(g, wx, wy, ww, wh, '#c0c0c0');

        // Title bar
        g.r(wx + 3, wy + 3, ww - 6, 17, g.grad(wx + 3, wy, wx + ww - 3, wy, pal.barA, pal.barB));
        styledTxt(g, 'AESTHETIC.EXE', wx + 9, wy + 11.7, '#ffffff', 7.8, 'left', 132, 800, 'monospace');
        ['_', '□', '×'].forEach((sym, i) => {
          const bx = wx + ww - 44 + i * 13;
          winBevel(g, bx, wy + 5.5, 11.5, 11.5, '#c0c0c0');
          styledTxt(g, sym, bx + 5.8, wy + 11.5, '#111111', 7.5, 'center', 10, 800, 'monospace');
        });

        // Dialog icon & copy
        g.p(
          [
            [wx + 28, wy + 34],
            [wx + 39, wy + 45],
            [wx + 28, wy + 56],
            [wx + 17, wy + 45],
          ],
          pal.gem,
          0,
        );
        g.p(
          [
            [wx + 28, wy + 34],
            [wx + 39, wy + 45],
            [wx + 28, wy + 56],
            [wx + 17, wy + 45],
            [wx + 28, wy + 34],
          ],
          '#111111',
          1,
        );
        styledTxt(g, 'Enter the virtual', wx + 49, wy + 40, '#111111', 9.2, 'left', 142, 600);
        styledTxt(g, 'plaza lounge?', wx + 49, wy + 52, '#111111', 9.2, 'left', 142, 600);

        // OK / Cancel buttons
        winBevel(g, wx + 40, wy + 68, 56, 19, '#c0c0c0');
        ctx.save();
        ctx.setLineDash([1.5, 1.5]);
        g.r(wx + 43.5, wy + 71.5, 49, 12, null, 0, '#111111', 0.8);
        ctx.restore();
        styledTxt(g, 'OK', wx + 68, wy + 77.7, '#111111', 8.5, 'center', 44, 700);

        winBevel(g, wx + 108, wy + 68, 56, 19, '#c0c0c0');
        styledTxt(g, 'Cancel', wx + 136, wy + 77.7, '#111111', 8.5, 'center', 44, 700);
      },
      6,
      fade(pal.floorB, 0.5),
      1.2,
    );

    return `${pal.name} vapor · ${dens}× perspective checker floor`;
  },
);

// 6. Cyberpunk UI
add(
  'Cyberpunk UI|High-tech neon|HUD industrial',
  'Obsidian HUD panels with 45° chamfered corners, neon accents, and barcodes',
  'Build a Cyberpunk UI tactical HUD panel with chamfered corners',
  'Cyberpunk UI fuses dark industrial telemetry with razor-sharp 45-degree chamfered corners, electric neon accent bars, micro-barcode ticks, and terse monospace status tags to make interfaces feel like combat or netrunner HUDs.',
  'Crafting a high-tech sci-fi HUD or tactical dashboard? Cut consistent 45-degree corner chamfers on dark obsidian panels, pair one punchy neon accent with a secondary telemetry hue, and keep micro-labels crisp.',
  [P('Accent', 'Acid yellow|Neon cyan|Crimson', 0), R('Chamfer', 0, 18, 12, 'px', 2)],
  (g, rawAcc, rawCh) => {
    const acc = [
      { name: 'Acid yellow', bg: '#0a0d16', panel: '#111726', pri: '#fcee09', sec: '#00f0ff', priInk: '#0a0d16', dim: '#7585a3' },
      { name: 'Neon cyan', bg: '#070d16', panel: '#0e1929', pri: '#00f0ff', sec: '#ff2a6d', priInk: '#070d16', dim: '#6d8ca8' },
      { name: 'Crimson', bg: '#12070d', panel: '#1f0e17', pri: '#ff2a6d', sec: '#fcee09', priInk: '#ffffff', dim: '#9e6b80' },
    ][pickIdx(rawAcc, 3)];
    const ch = clamp(Math.round(rawCh), 0, 18);
    const { ctx } = g;

    const drawChamfer = (x, y, w, h, tl, tr, br, bl, fill, stroke = null, lw = 1.4, glow = null) => {
      const pts = chamferPts(x, y, w, h, tl, tr, br, bl);
      ctx.save();
      if (glow) {
        ctx.shadowColor = glow;
        ctx.shadowBlur = 8;
      }
      ctx.beginPath();
      pts.forEach(([px, py], i) => (i ? ctx.lineTo(px, py) : ctx.moveTo(px, py)));
      ctx.closePath();
      if (fill) {
        ctx.fillStyle = fill;
        ctx.fill();
      }
      if (stroke) {
        ctx.strokeStyle = stroke;
        ctx.lineWidth = lw;
        ctx.stroke();
      }
      ctx.restore();
    };

    stageBox(
      g,
      () => {
        g.r(SX, SY, SW, SH, acc.bg);

        // Subtle tactical grid
        for (let x = SX + 16; x < SX + SW; x += 20) g.r(x, SY, 0.5, SH, 'rgba(255,255,255,0.045)');
        for (let y = SY + 14; y < SY + SH; y += 20) g.r(SX, y, SW, 0.5, 'rgba(255,255,255,0.045)');

        // Main chamfered tactical HUD panel
        drawChamfer(26, 20, 240, 114, ch, Math.round(ch * 0.4), ch, 0, acc.panel, acc.pri, 1.8, fade(acc.pri, 0.35));
        g.r(26, 54, 4, 62, acc.pri);

        // Top panel strip
        styledTxt(g, 'NET // 2077', 48, 34, acc.pri, 7.8, 'left', 110, 800, 'monospace');
        g.r(194, 27, 56, 14, acc.pri, 0);
        styledTxt(g, 'ARMED', 222, 34.2, acc.priInk, 7.4, 'center', 48, 900, 'monospace');

        // Headline
        styledTxt(g, 'NEURAL LINK', 42, 60, '#f8fafc', 16.5, 'left', 206, 900);
        styledTxt(g, 'NODE 09 · ENCRYPTED BUS', 42, 74, acc.dim, 7, 'left', 206, 700, 'monospace');

        // Segmented telemetry bar
        for (let i = 0; i < 14; i++) {
          const lit = i < 11;
          const col = !lit ? '#20293d' : i >= 9 ? acc.sec : acc.pri;
          g.r(42 + i * 14.5, 84, 11.2, 10, col, 0);
        }

        // Micro-telemetry barcode ticks
        const widths = [2, 1, 3, 1, 2, 1, 1, 3, 2, 1, 2, 3, 1, 2, 1, 3];
        let bx = 42;
        widths.forEach((bw) => {
          g.r(bx, 104, bw, 17, fade(acc.pri, 0.8));
          bx += bw + 2.6;
        });
        styledTxt(g, 'SYNC 88.4%', 242, 113, acc.sec, 8.2, 'right', 96, 800, 'monospace');

        // Right secondary module
        const ch2 = Math.round(ch * 0.85);
        drawChamfer(278, 20, 116, 60, 0, ch2, 0, ch2, acc.panel, acc.sec, 1.3, fade(acc.sec, 0.28));
        styledTxt(g, 'THREAT LVL', 290, 34, acc.dim, 7, 'left', 82, 700, 'monospace');
        styledTxt(g, 'LOW-02', 290, 54, acc.sec, 14, 'left', 92, 900, 'monospace');
        g.r(296, 67, 84, 3, '#1e293b');
        g.r(296, 67, 26, 3, acc.sec);

        // Right chamfered primary CTA tag
        drawChamfer(278, 90, 116, 44, ch2, 0, ch2, 0, acc.pri, null, 0, fade(acc.pri, 0.35));
        styledTxt(g, 'ENGAGE >>', 336, 112.3, acc.priInk, 10.8, 'center', 94, 900, 'monospace');
      },
      4,
      fade(acc.pri, 0.45),
      1.1,
    );

    return `${acc.name} HUD · ${ch}px 45° chamfered corners`;
  },
);

// 7. Solarpunk
add(
  'Solarpunk|Eco-futurism|Organic bright tech',
  'Sunlit cream-and-brass conservatory arches, lush botanicals, and clean eco UI',
  'Design a Solarpunk eco-futurist UI with brass arches and foliage',
  'Solarpunk imagines an optimistic, regenerative future where clean technology lives inside sunlit botanical architecture. Warm cream plaster, graceful Art Nouveau brass-and-glass arches, layered leaves, and organic rounded cards replace sterile dark sci-fi.',
  'Designing a warm, sustainable tech interface instead of cold dystopian neon? Pair sunlit cream surfaces with slender brass curves, leafy organic framing, and a calm rounded card showing live eco telemetry.',
  [pct('Sunlight', 75), P('Foliage', 'Light|Lush', 1)],
  (g, rawSun, rawFol) => {
    const sun = clamp(Math.round(rawSun), 0, 100);
    const sf = sun / 100;
    const lush = pickIdx(rawFol, 2) === 1;
    const kw = (1.2 + sf * 7.6).toFixed(1);
    const { ctx } = g;

    const leaf = (x, y, len, wid, angle, fill, vein) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(angle);
      ctx.fillStyle = fill;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(len * 0.48, -wid, len, 0);
      ctx.quadraticCurveTo(len * 0.48, wid, 0, 0);
      ctx.fill();
      ctx.strokeStyle = vein;
      ctx.lineWidth = 0.85;
      ctx.beginPath();
      ctx.moveTo(2, 0);
      ctx.lineTo(len * 0.86, 0);
      ctx.stroke();
      ctx.restore();
    };

    stageBox(
      g,
      () => {
        // Warm sunlit cream conservatory wall
        g.r(
          SX,
          SY,
          SW,
          SH,
          g.grad(SX, SY, SX + SW, SY + SH, sf > 0.4 ? '#fbf4e1' : '#e9efe9', sf > 0.4 ? '#ede0c0' : '#d6e3da'),
        );

        // Glass-and-brass Art Nouveau arch window on left
        const ax = 28;
        const aw = 168;
        const acx = ax + aw / 2;
        const ar = aw / 2;
        const acy = 92;
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(ax, SY + SH);
        ctx.lineTo(ax, acy);
        ctx.arc(acx, acy, ar, Math.PI, 0, false);
        ctx.lineTo(ax + aw, SY + SH);
        ctx.closePath();
        ctx.clip();

        // Sky inside arch
        g.r(
          ax,
          SY,
          aw,
          SH,
          g.grad(
            acx,
            SY,
            acx,
            SY + SH,
            sf > 0.35 ? '#7dd3e8' : '#7ea8b8',
            sf > 0.35 ? '#dff5d8' : '#c7ded9',
            sf > 0.35 ? '#fff2bf' : '#e8edd8',
          ),
        );

        // Golden sun disc & warm radiance
        const sr = mix(13, 23, sf);
        g.glow(acx, 54, mix(36, 98, sf), fade('#ffd966', 0.25 + 0.65 * sf));
        g.d(acx, 54, sr, g.grad(acx, 54 - sr, acx, 54 + sr, '#fffbeb', '#fcd34d', '#f59e0b'));

        // Distant soft terraced eco-dome skyline
        ctx.fillStyle = fade('#f8f6ee', 0.88);
        ctx.beginPath();
        ctx.arc(acx - 28, 128, 28, Math.PI, 0);
        ctx.arc(acx + 26, 132, 34, Math.PI, 0);
        ctx.fill();
        g.r(ax, 120, aw, 28, '#84b882', 0);

        // Radial slender brass mullions
        ctx.strokeStyle = 'rgba(184,137,51,0.58)';
        ctx.lineWidth = 1.1;
        for (let i = 1; i <= 4; i++) {
          const a = mix(Math.PI, 0, i / 5);
          ctx.beginPath();
          ctx.moveTo(acx, acy + 22);
          ctx.lineTo(acx + cos(a) * ar, acy + sin(a) * ar);
          ctx.stroke();
        }
        ctx.beginPath();
        ctx.arc(acx, acy, ar * 0.62, Math.PI, 0);
        ctx.stroke();
        ctx.restore();

        // Outer brass arch rim
        ctx.save();
        ctx.strokeStyle = '#b88933';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(ax, SY + SH);
        ctx.lineTo(ax, acy);
        ctx.arc(acx, acy, ar, Math.PI, 0, false);
        ctx.lineTo(ax + aw, SY + SH);
        ctx.stroke();
        ctx.strokeStyle = '#ebd088';
        ctx.lineWidth = 0.9;
        ctx.beginPath();
        ctx.arc(acx, acy, ar - 3, Math.PI, 0, false);
        ctx.stroke();
        ctx.restore();

        // Volumetric diagonal sunlight shafts
        if (sf > 0.1) {
          g.p(
            [
              [120, 26],
              [190, 12],
              [370, 146],
              [260, 146],
            ],
            fade('#fff3b0', 0.28 * sf),
            0,
          );
        }

        // Botanical leaves (Light vs Lush)
        leaf(14, 138, 48, 12, -0.58, '#2d6a4f', '#74c69d');
        leaf(18, 142, 40, 10, -0.18, '#52b788', '#b7e4c7');
        leaf(18, 22, 36, 9, 0.55, '#40916c', '#95d5b2');
        leaf(396, 138, 38, 9.5, -2.5, '#40916c', '#95d5b2');
        leaf(392, 22, 34, 8.5, 2.5, '#52b788', '#b7e4c7');
        if (lush) {
          leaf(12, 92, 44, 11, -0.35, '#1b4332', '#52b788');
          leaf(28, 146, 52, 13, -0.95, '#74c69d', '#d8f3dc');
          leaf(62, 146, 42, 10.5, -1.25, '#2d6a4f', '#74c69d');
          leaf(150, 146, 44, 11, -2.0, '#40916c', '#95d5b2');
          leaf(182, 146, 50, 12.5, -1.45, '#52b788', '#b7e4c7');
          leaf(40, 10, 42, 10, 0.85, '#2d6a4f', '#74c69d');
          leaf(178, 10, 40, 10, 2.25, '#40916c', '#95d5b2');
          leaf(352, 10, 44, 11, 2.05, '#2d6a4f', '#74c69d');
          leaf(366, 146, 46, 11.5, -2.15, '#1b4332', '#74c69d');
          g.d(42, 114, 3.2, '#fbbf24');
          g.d(172, 118, 3, '#fda4af');
        }

        // Organic rounded UI card on right
        const cx = 212;
        const cy = 28;
        const cw = 176;
        const ch = 96;
        ctx.save();
        ctx.shadowColor = 'rgba(72,56,22,0.16)';
        ctx.shadowBlur = 14;
        ctx.shadowOffsetY = 5;
        g.r(cx, cy, cw, ch, 'rgba(255,253,246,0.92)', 18);
        ctx.restore();
        g.r(cx, cy, cw, ch, 'rgba(255,253,246,0.92)', 18, '#c99c43', 1.4);

        // Card header & live solar output
        g.d(cx + 22, cy + 20, 6.2, '#f59e0b');
        g.d(cx + 22, cy + 20, 3.6, '#fde68a');
        styledTxt(g, 'SOLAR CANOPY', cx + 35, cy + 20.3, '#6b5320', 8, 'left', 120, 800, 'monospace');

        styledTxt(g, `${kw} kW`, cx + 16, cy + 47, '#1b4332', 19.5, 'left', 96, 800);
        g.r(cx + 112, cy + 39, 48, 15, '#d8f3dc', 7.5);
        styledTxt(g, 'CLEAN', cx + 136, cy + 46.7, '#1b4332', 7.2, 'center', 40, 800);

        // Organic solar output bar
        g.r(cx + 16, cy + 68, 144, 10, '#e8e0c8', 5);
        g.r(
          cx + 16,
          cy + 68,
          144 * (0.12 + 0.88 * sf),
          10,
          g.grad(cx + 16, cy + 68, cx + 160, cy + 68, '#f59e0b', '#52b788', '#1b7a4e'),
          5,
        );
        styledTxt(g, `Irradiance · ${sun}%`, cx + 16, cy + 86, '#5c5542', 7.6, 'left', 140, 600);
      },
      14,
      '#c2a463',
      1.2,
    );

    return `${sun}% sunlight (${kw} kW) · ${lush ? 'Lush' : 'Light'} foliage`;
  },
);

// 8. Blueprint Schematic
add(
  'Blueprint Schematic|Technical drawing|Cyanotype grid',
  'Dual major-minor hairline grids, crosshairs, dimension arrows, and title block',
  'Create a Blueprint Schematic cyanotype technical drawing layout',
  'Blueprint Schematic aesthetics draw on architectural cyanotype prints: a deep cobalt sheet layered with dual major and minor hairline grids, crisp single-weight geometry, dashed centerlines, crosshairs, dimension arrows, and a boxed corner title block.',
  'Presenting engineering specs or spatial diagrams with precision? Pair a quiet major-minor drafting grid with consistent hairline strokes, dashed centerlines, exact dimension callouts, and a crisp title block.',
  [R('Grid density', 4, 10, 6, '×', 1), P('Tint', 'Cyanotype|Midnight|Invert', 0)],
  (g, rawDens, rawTint) => {
    const dens = clamp(Math.round(rawDens), 4, 10);
    const tint = [
      {
        name: 'Cyanotype',
        bg: '#0c3d82',
        edge: '#072757',
        major: 'rgba(255,255,255,0.30)',
        minor: 'rgba(255,255,255,0.10)',
        line: '#f0f7ff',
        dim: '#b8d8ff',
        soft: 'rgba(255,255,255,0.10)',
      },
      {
        name: 'Midnight',
        bg: '#091428',
        edge: '#040a16',
        major: 'rgba(125,211,252,0.28)',
        minor: 'rgba(125,211,252,0.09)',
        line: '#e0f2fe',
        dim: '#7dd3fc',
        soft: 'rgba(56,189,248,0.10)',
      },
      {
        name: 'Invert',
        bg: '#f5f7fa',
        edge: '#e4e9f0',
        major: 'rgba(12,61,130,0.25)',
        minor: 'rgba(12,61,130,0.09)',
        line: '#0c3d82',
        dim: '#2b5ca6',
        soft: 'rgba(12,61,130,0.08)',
      },
    ][pickIdx(rawTint, 3)];

    const majorStep = Math.round(240 / dens);
    const minorStep = majorStep / 4;
    const { ctx } = g;

    const dimArrow = (x1, y1, x2, y2) => {
      g.p([[x1, y1], [x2, y2]], tint.dim, 0.9);
      const a = Math.atan2(y2 - y1, x2 - x1);
      const head = 4.2;
      g.p(
        [
          [x1, y1],
          [x1 + head * cos(a + 0.45), y1 + head * sin(a + 0.45)],
          [x1 + head * cos(a - 0.45), y1 + head * sin(a - 0.45)],
        ],
        tint.dim,
        0,
      );
      g.p(
        [
          [x2, y2],
          [x2 - head * cos(a + 0.45), y2 - head * sin(a + 0.45)],
          [x2 - head * cos(a - 0.45), y2 - head * sin(a - 0.45)],
        ],
        tint.dim,
        0,
      );
    };

    stageBox(
      g,
      () => {
        g.r(
          SX,
          SY,
          SW,
          SH,
          radGrad(ctx, 210, 77, 24, 210, 77, 250, [
            [0, tint.bg],
            [1, tint.edge],
          ]),
        );

        // Dual minor & major hairline grid
        for (let x = SX; x <= SX + SW; x += minorStep) {
          g.r(x, SY, 0.45, SH, tint.minor);
        }
        for (let y = SY; y <= SY + SH; y += minorStep) {
          g.r(SX, y, SW, 0.45, tint.minor);
        }
        for (let x = SX; x <= SX + SW; x += majorStep) {
          g.r(x, SY, 0.85, SH, tint.major);
        }
        for (let y = SY; y <= SY + SH; y += majorStep) {
          g.r(SX, y, SW, 0.85, tint.major);
        }

        // Double-line drafting sheet border
        g.r(20, 16, 380, 122, null, 0, tint.line, 1.1);
        g.r(22.5, 18.5, 375, 117, null, 0, tint.major, 0.6);

        // Left technical module: concentric flange with crosshairs
        const cx = 104;
        const cy = 78;
        g.d(cx, cy, 34, tint.soft);
        ctx.save();
        ctx.strokeStyle = tint.line;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(cx, cy, 34, 0, tau);
        ctx.stroke();
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(cx, cy, 15, 0, tau);
        ctx.stroke();
        ctx.setLineDash([4, 3]);
        ctx.strokeStyle = tint.dim;
        ctx.lineWidth = 0.85;
        ctx.beginPath();
        ctx.arc(cx, cy, 24.5, 0, tau);
        ctx.stroke();
        ctx.restore();

        seq(4, (i) => {
          const a = Math.PI / 4 + (i * Math.PI) / 2;
          const bx = cx + cos(a) * 24.5;
          const by = cy + sin(a) * 24.5;
          g.d(bx, by, 3, tint.bg);
          ctx.save();
          ctx.strokeStyle = tint.line;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.arc(bx, by, 3, 0, tau);
          ctx.stroke();
          ctx.restore();
        });

        // Crosshairs
        dashLine(g, cx - 44, cy, cx + 44, cy, tint.dim, 0.85, [6, 3, 1.5, 3]);
        dashLine(g, cx, cy - 42, cx, cy + 44, tint.dim, 0.85, [6, 3, 1.5, 3]);

        // Top diameter dimension arrow
        g.p([[cx - 34, 42], [cx - 34, 31]], tint.dim, 0.7);
        g.p([[cx + 34, 42], [cx + 34, 31]], tint.dim, 0.7);
        dimArrow(cx - 34, 34, cx + 34, 34);
        styledTxt(g, 'Ø 68.0', cx, 26.5, tint.line, 7.2, 'center', 64, 700, 'monospace');

        // Center side-profile cross-section module
        const bx = 178;
        const by = 50;
        const bw = 96;
        const bh = 56;
        g.r(bx, by, bw, bh, tint.soft, 0, tint.line, 1.5);
        g.r(bx + 16, by + 13, bw - 32, bh - 26, tint.bg, 0, tint.line, 1.2);
        // Subtle 45° section hatch ticks
        clip(g, bx, by, 16, bh, () => {
          for (let y = by - 20; y < by + bh + 20; y += 7) {
            g.p([[bx, y], [bx + 16, y + 16]], tint.major, 0.7);
          }
        });
        clip(g, bx + bw - 16, by, 16, bh, () => {
          for (let y = by - 20; y < by + bh + 20; y += 7) {
            g.p([[bx + bw - 16, y], [bx + bw, y + 16]], tint.major, 0.7);
          }
        });
        dashLine(g, bx - 12, cy, bx + bw + 12, cy, tint.dim, 0.85, [6, 3, 1.5, 3]);

        // Vertical & horizontal dimension arrows on profile
        g.p([[bx + bw + 2, by], [bx + bw + 14, by]], tint.dim, 0.7);
        g.p([[bx + bw + 2, by + bh], [bx + bw + 14, by + bh]], tint.dim, 0.7);
        dimArrow(bx + bw + 10, by, bx + bw + 10, by + bh);
        styledTxt(g, '56', bx + bw + 22, cy, tint.line, 7.2, 'center', 22, 700, 'monospace');

        g.p([[bx, by + bh + 2], [bx, by + bh + 12]], tint.dim, 0.7);
        g.p([[bx + bw, by + bh + 2], [bx + bw, by + bh + 12]], tint.dim, 0.7);
        dimArrow(bx, by + bh + 9, bx + bw, by + bh + 9);
        styledTxt(g, '94.0 MM', bx + bw / 2, by + bh + 18, tint.line, 7.2, 'center', 72, 700, 'monospace');

        // Top-right drawing tag
        styledTxt(g, 'DWG A-01', 390, 27, tint.dim, 7.2, 'right', 68, 700, 'monospace');

        // Bottom-right title block
        g.r(310, 96, 86, 38, tint.bg, 0, tint.line, 1.2);
        g.p([[310, 114], [396, 114]], tint.line, 0.9);
        g.p([[350, 114], [350, 134]], tint.line, 0.9);
        styledTxt(g, 'VALVE-04', 353, 105.2, tint.line, 7.8, 'center', 78, 800, 'monospace');
        styledTxt(g, '1:2', 330, 124, tint.dim, 7, 'center', 34, 700, 'monospace');
        styledTxt(g, 'REV B', 373, 124, tint.dim, 7, 'center', 40, 700, 'monospace');
      },
      4,
      tint.dim,
      1.1,
    );

    return `${tint.name} · ${majorStep}px major grid · ${dens}× density`;
  },
);
