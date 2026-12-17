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
  fade,
  white,
  clip,
} from './kit.js';

const add = collection('aesthetics', 'Modern & tactile UI');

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

function shadowTxt(g, str, x, y, color, size, shadow, blur = 4, dy = 1, align = 'center', maxW = 360, weight = 700) {
  const { ctx } = g;
  ctx.save();
  ctx.shadowColor = shadow;
  ctx.shadowBlur = blur;
  ctx.shadowOffsetX = 0;
  ctx.shadowOffsetY = dy;
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.font = `${weight} ${size}px DM, sans-serif`;
  ctx.fillText(String(str), x, y, maxW);
  ctx.restore();
}

function shadowRect(g, x, y, w, h, r, fill, sx, sy, blur, color, stroke = null, lw = 1) {
  const { ctx } = g;
  ctx.save();
  ctx.shadowColor = color;
  ctx.shadowBlur = blur;
  ctx.shadowOffsetX = sx;
  ctx.shadowOffsetY = sy;
  g.r(x, y, w, h, fill, r, stroke, lw);
  ctx.restore();
}

function radGrad(ctx, x0, y0, r0, x1, y1, r1, stops) {
  const grad = ctx.createRadialGradient(x0, y0, Math.max(0.01, r0), x1, y1, Math.max(0.02, r1));
  for (const [at, col] of stops) grad.addColorStop(at, col);
  return grad;
}

function insetShadow(g, x, y, w, h, r, dx, dy, blur, color) {
  const { ctx } = g;
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.clip();
  ctx.shadowColor = color;
  ctx.shadowBlur = blur;
  ctx.shadowOffsetX = dx;
  ctx.shadowOffsetY = dy;
  ctx.fillStyle = '#000000';
  ctx.beginPath();
  ctx.rect(x - 60, y - 60, w + 120, h + 120);
  ctx.roundRect(x, y, w, h, r);
  ctx.fill('evenodd');
  ctx.restore();
}

function neuRect(g, x, y, w, h, r, fill, light, dark, elev, pressed) {
  const blur = elev * 1.85;
  if (pressed) {
    g.r(x, y, w, h, fill, r);
    insetShadow(g, x, y, w, h, r, elev * 0.72, elev * 0.72, blur * 0.9, dark);
    insetShadow(g, x, y, w, h, r, -elev * 0.72, -elev * 0.72, blur * 0.9, light);
    g.r(x, y, w, h, null, r, fade(light, 0.22), 0.7);
    return;
  }
  shadowRect(g, x, y, w, h, r, fill, elev, elev, blur, dark);
  shadowRect(g, x, y, w, h, r, fill, -elev, -elev, blur, light);
  g.r(x, y, w, h, fill, r);
}

// 1. Neo-Brutalism
add(
  'Neo-Brutalism|Neubrutalism|Brutalist UI',
  'Stark ink borders, unblurred offset shadows, and bold flat accent blocks',
  'Style a card with Neo-Brutalism borders and hard offset shadows',
  'Neo-Brutalism pairs thick solid black outlines with hard, unblurred offset drop shadows and flat high-saturation accent blocks. It rejects soft gradients and subtle depth cues in favor of raw graphic contrast and playful poster-like clarity.',
  'Should the interface feel punchy and unapologetically graphic instead of soft? Use heavy uniform borders, zero-blur offset shadows, and restrained high-contrast accent fills with generous spacing.',
  [R('Shadow offset', 0, 10, 6, 'px', 1), P('Palette', 'Acid|Cyber|Paper', 0)],
  (g, rawOff, rawPal) => {
    const off = clamp(Math.round(rawOff), 0, 10);
    const pal = [
      {
        name: 'Acid',
        bg: '#fff4c4',
        dot: '#e3d184',
        card: '#ffffff',
        badge: '#ff5ca8',
        badgeFg: '#111111',
        cta: '#c8ff2e',
        ctaFg: '#111111',
        chip: '#5ce1e6',
        strip: '#ffd43b',
      },
      {
        name: 'Cyber',
        bg: '#e5f0ff',
        dot: '#b8d0f5',
        card: '#ffffff',
        badge: '#00e5ff',
        badgeFg: '#111111',
        cta: '#ffde00',
        ctaFg: '#111111',
        chip: '#c49bff',
        strip: '#ff6b9d',
      },
      {
        name: 'Paper',
        bg: '#f4f0e8',
        dot: '#d4cdc0',
        card: '#fffdf9',
        badge: '#ff5733',
        badgeFg: '#ffffff',
        cta: '#111111',
        ctaFg: '#ffffff',
        chip: '#ffe066',
        strip: '#d9f99d',
      },
    ][pickIdx(rawPal, 3)];

    const inkCol = '#111111';
    const hardBox = (x, y, w, h, fill, lw = 2.5, scale = 1) => {
      const d = Math.round(off * scale);
      if (d > 0) g.r(x + d, y + d, w, h, inkCol, 2);
      g.r(x, y, w, h, fill, 2, inkCol, lw);
    };

    stageBox(
      g,
      () => {
        g.r(SX, SY, SW, SH, pal.bg);
        for (let y = SY + 10; y < SY + SH; y += 14) {
          for (let x = SX + 10; x < SX + SW; x += 14) {
            g.d(x, y, 1.15, pal.dot);
          }
        }

        // Top sticker badges
        hardBox(26, 17, 78, 18, pal.badge, 2, 0.5);
        styledTxt(g, 'NEW DROP', 65, 26.2, pal.badgeFg, 8, 'center', 70, 900);

        hardBox(316, 17, 74, 18, pal.chip, 2, 0.5);
        styledTxt(g, 'RAW · 01', 353, 26.2, inkCol, 8, 'center', 66, 900, 'monospace');

        // Main chunky window card
        hardBox(26, 44, 224, 86, pal.card, 3, 1);
        g.r(27.5, 45.5, 221, 16, pal.strip, 0);
        g.p(
          [
            [26, 61.5],
            [250, 61.5],
          ],
          inkCol,
          2,
        );
        styledTxt(g, 'INDEX.HTML', 35, 53.5, inkCol, 7, 'left', 120, 800, 'monospace');
        seq(3, (i) => g.r(218 + i * 9, 50.5, 5.5, 5.5, i === 2 ? inkCol : pal.card, 0, inkCol, 1.2));

        styledTxt(g, 'SHIP LOUD.', 40, 82, inkCol, 18, 'left', 196, 900);
        styledTxt(g, 'Zero blur. Heavy solid ink.', 40, 100, '#262626', 9.2, 'left', 196, 600);
        g.r(40, 110, 52, 13, pal.badge, 1, inkCol, 1.4);
        styledTxt(g, 'NO BLUR', 66, 116.7, pal.badgeFg, 6.8, 'center', 46, 800);
        g.r(98, 110, 44, 13, pal.strip, 1, inkCol, 1.4);
        styledTxt(g, '3PX INK', 120, 116.7, inkCol, 6.8, 'center', 38, 800);

        // Right stat & CTA stack
        hardBox(266, 44, 124, 38, pal.chip, 2.5, 1);
        styledTxt(g, '$29', 280, 63.5, inkCol, 17, 'left', 48, 900);
        styledTxt(g, 'PRO KIT', 330, 59, inkCol, 8, 'left', 52, 900);
        styledTxt(g, 'ONE-TIME', 330, 69, '#1f2937', 6.4, 'left', 52, 700, 'monospace');

        hardBox(266, 94, 124, 36, pal.cta, 3, 1);
        styledTxt(g, 'GET IT NOW →', 328, 112.5, pal.ctaFg, 10.2, 'center', 110, 900);
      },
      5,
      inkCol,
      2.4,
    );

    return `${off}px hard shadow · 0px blur · ${pal.name} palette`;
  },
);

// 2. Neumorphism
add(
  'Neumorphism|Soft UI|Extruded shadow UI',
  'Monochrome matte controls sculpted with opposing light and dark soft shadows',
  'Build a soft UI Neumorphism button with dual shadows',
  'Neumorphism treats interactive elements as extruded directly out of a single matte surface rather than floating above it. Paired opposing light and dark blurred shadows imply raised or pressed relief while keeping contrast inherently subtle.',
  'Are you shaping tactile controls on a single-tone surface without hurting legibility? Pair opposite highlight and shadow offsets, then reinforce active states with a crisp accent tint or icon.',
  [R('Elevation', 2, 10, 6, 'px', 1), P('Surface', 'Raised|Pressed|Dark', 0)],
  (g, rawElev, rawSurf) => {
    const elev = clamp(Math.round(rawElev), 2, 10);
    const surf = [
      {
        name: 'Raised',
        bg: '#dfe5ef',
        light: '#ffffff',
        dark: '#b3bdd0',
        text: '#334155',
        sub: '#64748b',
        accent: '#5b6ef5',
        accentEnd: '#8b9bff',
        pressed: false,
      },
      {
        name: 'Pressed',
        bg: '#dfe5ef',
        light: '#ffffff',
        dark: '#aeb9ce',
        text: '#334155',
        sub: '#64748b',
        accent: '#4f46e5',
        accentEnd: '#818cf8',
        pressed: true,
      },
      {
        name: 'Dark',
        bg: '#232936',
        light: '#31394a',
        dark: '#141820',
        text: '#e2e8f0',
        sub: '#94a3b8',
        accent: '#7c93ff',
        accentEnd: '#a5b4fc',
        pressed: false,
      },
    ][pickIdx(rawSurf, 3)];

    stageBox(
      g,
      () => {
        g.r(SX, SY, SW, SH, surf.bg);

        // Circular play dial
        const dx = 94;
        const dy = 77;
        neuRect(g, dx - 40, dy - 40, 80, 80, 40, surf.bg, surf.light, surf.dark, elev, surf.pressed);
        neuRect(
          g,
          dx - 24,
          dy - 24,
          48,
          48,
          24,
          surf.bg,
          surf.light,
          surf.dark,
          Math.max(2, Math.round(elev * 0.55)),
          !surf.pressed,
        );
        const shift = surf.pressed ? 0.6 : 0;
        g.p(
          [
            [dx - 5 + shift, dy - 8 + shift],
            [dx + 9 + shift, dy + shift],
            [dx - 5 + shift, dy + 8 + shift],
          ],
          surf.accent,
          0,
        );
        styledTxt(g, surf.pressed ? 'PAUSED' : 'PLAYING', dx, 130, surf.sub, 7.2, 'center', 76, 700, 'monospace');

        // Soft pill toggle button
        neuRect(g, 160, 28, 148, 36, 18, surf.bg, surf.light, surf.dark, elev, surf.pressed);
        g.d(182, 46, 4.2, surf.accent);
        if (surf.pressed) g.glow(182, 46, 11, fade(surf.accent, 0.55));
        styledTxt(g, 'SOFT AUDIO', 240, 46.3, surf.text, 10, 'center', 100, 700);

        // Always-recessed slider track with extruded thumb
        neuRect(g, 160, 82, 148, 14, 7, surf.bg, surf.light, surf.dark, Math.max(2, Math.round(elev * 0.65)), true);
        g.r(163, 85, 92, 8, g.grad(163, 89, 255, 89, surf.accent, surf.accentEnd), 4);
        neuRect(g, 245, 78, 22, 22, 11, surf.bg, surf.light, surf.dark, Math.max(2, Math.round(elev * 0.7)), false);
        g.d(256, 89, 3.2, surf.accent);
        styledTxt(g, `VOLUME 66%  ·  ±${elev}PX`, 234, 115, surf.sub, 7.8, 'center', 150, 600, 'monospace');

        // Right circular icon buttons
        neuRect(g, 336, 29, 38, 38, 19, surf.bg, surf.light, surf.dark, elev, surf.pressed);
        g.r(349, 46.5, 12, 3, surf.text, 1.5);
        g.r(353.5, 42, 3, 12, surf.text, 1.5);

        neuRect(g, 336, 87, 38, 38, 19, surf.bg, surf.light, surf.dark, elev, surf.pressed);
        g.r(349, 104.5, 12, 3, surf.text, 1.5);
      },
      12,
      fade(surf.dark, 0.55),
      1,
    );

    const blur = Math.round(elev * 1.85);
    return `${surf.name} surface · ±${elev}px dual shadow · ${blur}px blur`;
  },
);

// 3. Claymorphism
add(
  'Claymorphism|Clay UI|Inflated 3D card',
  'Puffy rounded pastel cards sculpted with creamy inner rims and warm shadows',
  'Design an inflated 3D Claymorphism card with inner shadows',
  'Claymorphism gives UI cards the soft, inflated volume of molded modeling clay. Generous corner radii combine with a bright creamy inner highlight, a deeper colored inner underside shadow, and a buoyant tinted outer drop shadow.',
  'Want a friendly, tactile, toy-like feel for playful cards and pills? Combine heavily rounded corners with paired warm inner highlights, tinted inner shadows, and a soft colored drop shadow.',
  [R('Puffiness', 12, 34, 24, 'px', 2), P('Tone', 'Peach|Mint|Lilac', 0)],
  (g, rawRad, rawTone) => {
    const rad = clamp(Math.round(rawRad), 12, 34);
    const puff = (rad - 12) / 22;
    const tone = [
      {
        name: 'Peach',
        bgA: '#e7e2ff',
        bgB: '#f7e6f5',
        mainA: '#ffa987',
        mainB: '#ff7062',
        drop: '#d14b3f',
        inHi: '#fff0e6',
        inLo: '#b8352a',
        pillA: '#6ee7d2',
        pillB: '#28bfa9',
        pillDrop: '#198070',
        pillHi: '#dcfff8',
        pillLo: '#11695c',
        orbA: '#ffe07d',
        orbB: '#f7b538',
        orbDrop: '#b57814',
        orbHi: '#fff9e0',
        orbLo: '#9c620a',
        orbInk: '#4a2e04',
        dot: '#d4c8ff',
      },
      {
        name: 'Mint',
        bgA: '#dff3ff',
        bgB: '#e6f9ef',
        mainA: '#6ee7b7',
        mainB: '#22b588',
        drop: '#137859',
        inHi: '#e0fff3',
        inLo: '#0c6147',
        pillA: '#ffa6ca',
        pillB: '#eb639b',
        pillDrop: '#a63363',
        pillHi: '#ffe5ef',
        pillLo: '#8c224e',
        orbA: '#fde68a',
        orbB: '#f5b83d',
        orbDrop: '#ad7710',
        orbHi: '#fffbeb',
        orbLo: '#915f05',
        orbInk: '#472d03',
        dot: '#bfe8dc',
      },
      {
        name: 'Lilac',
        bgA: '#fce7f3',
        bgB: '#e7e2ff',
        mainA: '#b794f6',
        mainB: '#7c4dff',
        drop: '#4c26b5',
        inHi: '#f1e8ff',
        inLo: '#381599',
        pillA: '#ffd670',
        pillB: '#f29f29',
        pillDrop: '#ad650b',
        pillHi: '#fff6db',
        pillLo: '#8f4f03',
        orbA: '#8ce0ff',
        orbB: '#38bdf8',
        orbDrop: '#1674a6',
        orbHi: '#e8f9ff',
        orbLo: '#0e5b85',
        orbInk: '#0a334a',
        dot: '#f5cce2',
      },
    ][pickIdx(rawTone, 3)];

    const clay = (x, y, w, h, topC, botC, dropC, inHi, inLo, rScale = 1) => {
      const r = clamp(rad * rScale, 8, Math.min(w, h) / 2);
      const dy = mix(5, 15, puff);
      const blur = mix(9, 24, puff);
      shadowRect(g, x, y, w, h, r, botC, 0, dy, blur, fade(dropC, 0.42));
      g.r(x, y, w, h, g.grad(x, y, x + w * 0.3, y + h, topC, botC), r);
      insetShadow(g, x, y, w, h, r, -mix(3, 8, puff), -mix(5, 13, puff), mix(6, 15, puff), fade(inLo, 0.52));
      insetShadow(g, x, y, w, h, r, mix(2.5, 7, puff), mix(4, 11, puff), mix(4, 12, puff), fade(inHi, 0.88));
      clip(
        g,
        x,
        y,
        w,
        h,
        () => {
          const sx = x + Math.max(12, r * 0.85);
          const sy = y + mix(7, 11, puff);
          g.d(sx, sy, Math.min(w * 0.16, 18), fade('#ffffff', mix(0.28, 0.5, puff)), mix(3.2, 5.2, puff));
        },
        r,
      );
    };

    stageBox(
      g,
      () => {
        g.r(SX, SY, SW, SH, g.grad(SX, SY, SX + SW, SY + SH, tone.bgA, tone.bgB));
        g.glow(80, 34, 90, fade(tone.dot, 0.8));
        g.glow(346, 118, 95, fade(tone.mainA, 0.35));

        // Main puffy card
        clay(34, 24, 206, 98, tone.mainA, tone.mainB, tone.drop, tone.inHi, tone.inLo, 1);
        g.d(69, 58, 16, 'rgba(255,255,255,0.28)');
        g.d(69, 58, 10, '#ffffff');
        g.d(69, 58, 4.5, tone.mainB);
        shadowTxt(g, 'PLAYFUL', 96, 51, '#ffffff', 14.5, fade(tone.inLo, 0.4), 4, 1, 'left', 130, 800);
        shadowTxt(g, 'Soft inflated 3D', 96, 67, 'rgba(255,255,255,0.92)', 9.2, fade(tone.inLo, 0.3), 2, 1, 'left', 130, 600);
        g.r(52, 91, 170, 12, 'rgba(255,255,255,0.26)', 6);
        g.r(54, 93, 112, 8, '#ffffff', 4);

        // Floating pill CTA
        clay(262, 30, 120, 42, tone.pillA, tone.pillB, tone.pillDrop, tone.pillHi, tone.pillLo, 0.9);
        shadowTxt(g, 'EXPLORE →', 322, 51.5, '#ffffff', 10.5, fade(tone.pillLo, 0.42), 3, 1, 'center', 102, 800);

        // Bottom-right puffy badge & floating mini sphere
        clay(262, 84, 62, 38, tone.orbA, tone.orbB, tone.orbDrop, tone.orbHi, tone.orbLo, 0.85);
        styledTxt(g, '★ 4.9', 293, 103.5, tone.orbInk, 10.5, 'center', 50, 800);

        clay(338, 82, 42, 42, '#ffffff', '#e6e8f5', tone.drop, '#ffffff', '#b8bed9', 1);
        g.d(359, 103, 7, tone.mainB);
      },
      14,
      fade(tone.drop, 0.2),
      1,
    );

    return `${rad}px radius · ${tone.name} clay · inner + outer soft rim`;
  },
);

// 4. Skeuomorphism
add(
  'Skeuomorphism|Realistic UI|Physical metaphor UI',
  'Physical textures, beveled glossy buttons, and analog hardware gauges',
  'Recreate Skeuomorphism brushed metal and glossy beveled controls',
  'Skeuomorphism borrows real-world materials, lighting, and mechanical metaphors—such as brushed metal, stitched leather, glass-covered gauges, and beveled switches—so controls communicate how they work through familiar physical affordances.',
  'Need unmistakable tactile affordance inspired by real instruments or craft? Match material grain, consistent top-down bevel lighting, recessed wells, and restrained specular gloss.',
  [pct('Gloss & bevel', 70), P('Material', 'Brushed metal|Warm leather', 0)],
  (g, rawGloss, rawMat) => {
    const glossPct = clamp(Math.round(rawGloss), 0, 100);
    const gl = glossPct / 100;
    const isLeather = pickIdx(rawMat, 2) === 1;
    const { ctx } = g;

    const screw = (cx, cy) => {
      g.d(cx, cy + 0.8, 5.2, isLeather ? 'rgba(0,0,0,0.5)' : 'rgba(0,0,0,0.32)');
      g.d(cx, cy, 4.8, g.grad(cx - 4, cy - 4, cx + 4, cy + 4, isLeather ? '#f0d28c' : '#f1f5f9', isLeather ? '#7d5a1c' : '#64748b'));
      g.p(
        [
          [cx - 2.6, cy - 2.2],
          [cx + 2.6, cy + 2.2],
        ],
        isLeather ? '#4a320c' : '#334155',
        1.2,
      );
    };

    stageBox(
      g,
      () => {
        if (isLeather) {
          g.r(
            SX,
            SY,
            SW,
            SH,
            radGrad(ctx, 210, 68, 20, 210, 77, 250, [
              [0, '#78492b'],
              [0.65, '#59331c'],
              [1, '#3b2010'],
            ]),
          );
          for (let i = 0; i < 190; i++) {
            const px = SX + ((i * 73 + 19) % SW);
            const py = SY + ((i * 41 + 11) % SH);
            g.d(px, py, 1.1, i % 2 ? 'rgba(255,215,175,0.055)' : 'rgba(15,6,2,0.14)');
          }
          ctx.save();
          ctx.setLineDash([5, 4]);
          g.r(SX + 7, SY + 7, SW - 14, SH - 14, null, 7, 'rgba(18,8,2,0.55)', 1.5);
          g.r(SX + 7, SY + 6, SW - 14, SH - 14, null, 7, '#e8c991', 1.1);
          ctx.restore();
        } else {
          g.r(SX, SY, SW, SH, g.grad(SX, SY, SX + SW, SY + SH, '#cfd4db', '#aeb5bf', '#d5dae0', '#9ea6b0'));
          for (let y = SY; y < SY + SH; y += 2) {
            const alpha = ((y * 17) % 10) * 0.008 + 0.015;
            g.r(SX, y, SW, 0.9, y % 4 === 0 ? `rgba(255,255,255,${alpha})` : `rgba(20,28,38,${alpha * 0.9})`);
          }
          g.r(SX + 1, SY + 1, SW - 2, 1.5, `rgba(255,255,255,${0.2 + 0.45 * gl})`);
        }

        screw(27, 23);
        screw(393, 23);
        screw(27, 131);
        screw(393, 131);

        // Recessed analog VU meter
        const vx = 44;
        const vy = 26;
        const vw = 144;
        const vh = 88;
        g.r(vx - 3, vy - 3, vw + 6, vh + 6, '#1a1f26', 10, isLeather ? '#8f6932' : '#eef2f6', 1.2);
        g.r(vx, vy, vw, vh, g.grad(vx, vy, vx, vy + vh, '#fff9e6', '#f2dfb3', '#e2c588'), 7);
        insetShadow(g, vx, vy, vw, vh, 7, 0, 3, 8, 'rgba(20,14,6,0.55)');

        const mcx = vx + vw / 2;
        const mcy = vy + vh + 10;
        ctx.save();
        ctx.beginPath();
        ctx.arc(mcx, mcy, 62, -Math.PI * 0.78, -Math.PI * 0.36);
        ctx.strokeStyle = '#2b2418';
        ctx.lineWidth = 1.6;
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(mcx, mcy, 62, -Math.PI * 0.36, -Math.PI * 0.22);
        ctx.strokeStyle = '#c81e1e';
        ctx.lineWidth = 2.6;
        ctx.stroke();
        ctx.restore();

        for (let i = 0; i <= 10; i++) {
          const a = mix(-Math.PI * 0.78, -Math.PI * 0.22, i / 10);
          const len = i % 2 === 0 ? 9 : 5;
          g.p(
            [
              [mcx + cos(a) * 57, mcy + sin(a) * 57],
              [mcx + cos(a) * (57 + len), mcy + sin(a) * (57 + len)],
            ],
            i >= 8 ? '#c81e1e' : '#2b2418',
            i % 2 === 0 ? 1.5 : 1,
          );
        }
        styledTxt(g, '-20', vx + 22, vy + 24, '#3d3322', 7.2, 'left', 26, 700, 'monospace');
        styledTxt(g, '0', mcx + 12, vy + 18, '#3d3322', 7.2, 'center', 20, 700, 'monospace');
        styledTxt(g, '+3', vx + vw - 18, vy + 25, '#c81e1e', 7.2, 'right', 24, 800, 'monospace');
        styledTxt(g, 'VU', mcx, vy + 66, '#4a3d28', 11, 'center', 40, 800, 'Georgia, serif');

        // Needle
        const na = -Math.PI * 0.37;
        g.p(
          [
            [mcx + 1.5, mcy],
            [mcx + cos(na) * 68 + 1.5, mcy + sin(na) * 68 + 1],
          ],
          'rgba(0,0,0,0.22)',
          2,
        );
        g.p(
          [
            [mcx, mcy],
            [mcx + cos(na) * 68, mcy + sin(na) * 68],
          ],
          '#b91c1c',
          1.7,
        );
        g.d(mcx, vy + vh - 3, 7, '#1f242b');
        g.d(mcx, vy + vh - 3, 3.2, '#b08b4f');

        // Curved glass reflection on VU face
        if (gl > 0.02) {
          clip(
            g,
            vx,
            vy,
            vw,
            vh,
            () => {
              g.p(
                [
                  [vx, vy],
                  [vx + vw, vy],
                  [vx + vw, vy + 20],
                  [vx, vy + 40],
                ],
                g.grad(vx, vy, vx, vy + 40, `rgba(255,255,255,${0.48 * gl})`, 'rgba(255,255,255,0.0)'),
                0,
              );
            },
            7,
          );
        }

        const lblCol = isLeather ? '#f5e1ba' : '#1e2530';
        const embCol = isLeather ? 'rgba(0,0,0,0.65)' : 'rgba(255,255,255,0.75)';
        shadowTxt(g, 'INPUT LEVEL', mcx, 126, lblCol, 8, embCol, 0, 1, 'center', 120, 700);

        // Beveled glossy push button
        const bx = 214;
        const by = 30;
        const bw = 152;
        const bh = 42;
        g.r(bx - 3, by - 3, bw + 6, bh + 6, 'rgba(0,0,0,0.34)', 24);
        shadowRect(g, bx, by, bw, bh, 21, '#126b26', 0, mix(2, 6, gl), mix(3, 11, gl), 'rgba(0,0,0,0.45)');
        g.r(
          bx,
          by,
          bw,
          bh,
          g.grad(bx, by, bx, by + bh, '#4ee365', '#1ba337', '#137828', '#2ac249'),
          21,
          `rgba(255,255,255,${0.12 + 0.35 * gl})`,
          1.2,
        );
        if (gl > 0.02) {
          g.r(
            bx + 5,
            by + 3,
            bw - 10,
            bh * 0.44,
            g.grad(bx, by + 3, bx, by + bh * 0.47, `rgba(255,255,255,${0.72 * gl})`, `rgba(255,255,255,${0.08 * gl})`),
            12,
          );
        }
        g.d(bx + 26, by + bh / 2, 5.2, radGrad(ctx, bx + 24, by + bh / 2 - 2, 0.5, bx + 26, by + bh / 2, 5.2, [[0, '#ffffff'], [0.4, '#ff6b6b'], [1, '#991b1b']]));
        shadowTxt(g, 'ENGAGE', bx + bw / 2 + 6, by + bh / 2 + 0.5, '#ffffff', 12.5, 'rgba(0,40,10,0.75)', 2, 1, 'center', 100, 800);

        // Recessed physical toggle switch
        shadowTxt(g, 'OFF', 228, 106, lblCol, 8, embCol, 0, 1, 'center', 34, 800);
        shadowTxt(g, 'ON', 352, 106, lblCol, 8, embCol, 0, 1, 'center', 34, 800);
        const tx = 250;
        const ty = 94;
        const tw = 80;
        const th = 24;
        g.r(tx, ty, tw, th, g.grad(tx, ty, tx, ty + th, '#10151c', '#29323d'), 12, isLeather ? '#8f6932' : '#e2e8f0', 1);
        insetShadow(g, tx, ty, tw, th, 12, 0, 3, 6, 'rgba(0,0,0,0.7)');
        g.r(tx + 3, ty + 3, 46, th - 6, g.grad(tx, ty, tx + 46, ty, '#15803d', '#4ade80'), 9);
        const kx = tx + tw - 14;
        const ky = ty + th / 2;
        shadowRect(g, kx - 13, ky - 13, 26, 26, 13, '#cbd5e1', -1, mix(1, 4, gl), mix(2, 7, gl), 'rgba(0,0,0,0.55)');
        g.d(
          kx,
          ky,
          13,
          radGrad(ctx, kx - 4, ky - 4, 1, kx, ky, 13, [
            [0, `rgba(255,255,255,${0.55 + 0.45 * gl})`],
            [0.55, '#cbd5e1'],
            [1, '#64748b'],
          ]),
        );
        g.d(kx, ky, 5, '#e2e8f0');
        shadowTxt(g, 'PHANTOM 48V', 290, 128, lblCol, 7.5, embCol, 0, 1, 'center', 110, 700);
      },
      10,
      isLeather ? '#2b160a' : '#64748b',
      1.6,
    );

    return `${isLeather ? 'Warm leather' : 'Brushed metal'} · ${glossPct}% gloss & bevel`;
  },
);

// 5. Flat Design
add(
  'Flat Design|Flat 2.0|Semi-flat UI',
  'Compare strict zero-shadow flat blocks against layered Flat 2.0 depth cues',
  'Compare pure flat design versus Flat 2.0 elevation shadows',
  'Pure flat design removes shadows, bevels, and gradients entirely, relying on solid color blocks, geometry, and crisp typography. Flat 2.0 (popularized by Material Design) keeps that clean simplicity while reintroducing subtle layered elevation shadows to clarify clickability and stacking.',
  'Are users struggling to tell interactive cards from static backgrounds? Keep surfaces clean and unornamented, then introduce subtle Flat 2.0 elevation shadows only where hierarchy needs a depth cue.',
  [P('Era', 'Pure flat|Flat 2.0', 0), P('Contrast', 'Bold|Muted', 0)],
  (g, rawEra, rawCon) => {
    const is2 = pickIdx(rawEra, 2) === 1;
    const mutedTone = pickIdx(rawCon, 2) === 1;
    const pal = mutedTone
      ? {
          name: 'Muted',
          bg: '#f0efe9',
          bar: '#47505c',
          primary: '#5f738a',
          primaryHi: '#6f859e',
          accent: '#bf7263',
          secondary: '#628a7a',
          card: '#fbfaf6',
          border: '#d3cfc7',
          text: '#292524',
          sub: '#6b655e',
          chipBg: '#e4e1d8',
        }
      : {
          name: 'Bold',
          bg: '#edf2f7',
          bar: '#1e293b',
          primary: '#2563eb',
          primaryHi: '#3b82f6',
          accent: '#ef4444',
          secondary: '#10b981',
          card: '#ffffff',
          border: '#cbd5e1',
          text: '#0f172a',
          sub: '#475569',
          chipBg: '#dbeafe',
        };

    const rad = is2 ? 8 : 0;
    const surface = (x, y, w, h, fill, elev = 1, r = rad) => {
      if (is2) {
        shadowRect(g, x, y, w, h, r, fill, 0, elev * 4, elev * 9, 'rgba(15,23,42,0.16)');
        shadowRect(g, x, y, w, h, r, fill, 0, elev, elev * 2.5, 'rgba(15,23,42,0.10)');
        g.r(x, y, w, h, fill, r, 'rgba(255,255,255,0.55)', 0.7);
      } else {
        g.r(x, y, w, h, fill, r);
      }
    };

    stageBox(
      g,
      () => {
        g.r(SX, SY, SW, SH, pal.bg);

        // Top app bar
        if (is2) shadowRect(g, SX, SY, SW, 28, 0, pal.bar, 0, 2, 7, 'rgba(15,23,42,0.22)');
        g.r(SX, SY, SW, 28, pal.bar);
        g.r(24, 17, 10, 2, '#ffffff', 1);
        g.r(24, 21, 10, 2, '#ffffff', 1);
        g.r(24, 25, 7, 2, '#ffffff', 1);
        styledTxt(g, 'WORKSPACE', 42, 22.3, '#ffffff', 9.5, 'left', 120, 700);
        g.r(310, 14, 84, 16, 'rgba(255,255,255,0.16)', is2 ? 8 : 0);
        styledTxt(g, is2 ? 'ELEVATED' : '0PX SHADOW', 352, 22.2, '#ffffff', 7.2, 'center', 76, 700, 'monospace');

        // Primary task card
        surface(26, 48, 200, 84, pal.card, 1.4, rad);
        if (!is2) g.r(26, 48, 200, 84, null, 0, pal.border, 1.2);
        g.r(26, 48, 5, 84, pal.primary, is2 ? [rad, 0, 0, rad] : 0);

        g.r(42, 58, 46, 14, pal.chipBg, is2 ? 7 : 0);
        styledTxt(g, 'TODAY', 65, 65.2, is2 ? pal.primary : pal.text, 6.8, 'center', 40, 800);
        if (is2) styledTxt(g, '6dp', 214, 65.2, pal.sub, 7, 'right', 30, 600, 'monospace');

        styledTxt(g, 'Design System', 42, 85, pal.text, 13.5, 'left', 170, 800);

        // Two clean checklist rows
        g.r(42, 100, 9, 9, pal.secondary, is2 ? 4.5 : 0);
        styledTxt(g, 'Audit color tokens', 57, 104.5, pal.sub, 8.6, 'left', 150, 600);
        g.r(42, 115, 9, 9, pal.border, is2 ? 4.5 : 0);
        styledTxt(g, 'Ship button states', 57, 119.5, pal.sub, 8.6, 'left', 150, 600);

        // Right tiles
        const topFill = is2 ? g.grad(240, 48, 240, 84, pal.primaryHi, pal.primary) : pal.primary;
        surface(240, 48, 152, 36, topFill, 1, rad);
        styledTxt(g, '12', 256, 66.5, '#ffffff', 16.5, 'left', 40, 800);
        styledTxt(g, 'OPEN TASKS', 284, 66.5, 'rgba(255,255,255,0.92)', 8.5, 'left', 94, 700);

        surface(240, 96, 106, 36, pal.secondary, 1, rad);
        styledTxt(g, '84%', 256, 114.5, '#ffffff', 14.5, 'left', 46, 800);
        styledTxt(g, 'DONE', 298, 114.5, 'rgba(255,255,255,0.92)', 8.2, 'left', 42, 700);

        // Square flat tile vs floating circular FAB
        if (is2) {
          surface(356, 96, 36, 36, pal.accent, 2.2, 18);
        } else {
          g.r(356, 96, 36, 36, pal.accent, 0);
        }
        g.r(368, 112.8, 12, 2.4, '#ffffff', is2 ? 1.2 : 0);
        g.r(372.8, 108, 2.4, 12, '#ffffff', is2 ? 1.2 : 0);
      },
      is2 ? 10 : 4,
      pal.border,
      1.2,
    );

    return `${is2 ? 'Flat 2.0 · layered elevation' : 'Pure flat · zero shadows'} · ${pal.name}`;
  },
);

// 6. Bento UI
add(
  'Bento UI|Bento grid|Modular tile layout',
  'Asymmetric rounded grid tiles tied together by one uniform gutter and radius',
  'Arrange a dashboard using a Bento UI modular grid layout',
  'Bento UI organizes varied highlights—metrics, sparklines, avatars, icons, and status bars—into a tight asymmetric mosaic of rounded tiles. A single consistent gutter width and shared corner radius keep heterogeneous content feeling calm and cohesive.',
  'Grouping several unrelated summary widgets on one screen? Lock every tile to a shared outer margin, uniform inner gap, and matched corner radius, then give one hero tile the largest span.',
  [R('Gap', 4, 14, 8, 'px', 2), R('Radius', 4, 22, 12, 'px', 2)],
  (g, rawGap, rawRad) => {
    const gap = clamp(Math.round(rawGap), 4, 14);
    const rad = clamp(Math.round(rawRad), 4, 22);
    const pad = clamp(gap, 6, 12);
    const ix = SX + pad;
    const iy = SY + pad;
    const iw = SW - pad * 2;
    const ih = SH - pad * 2;

    const c1 = Math.round((iw - gap * 2) * 0.41);
    const c2 = Math.round((iw - gap * 2) * 0.34);
    const c3 = iw - gap * 2 - c1 - c2;
    const x1 = ix;
    const x2 = x1 + c1 + gap;
    const x3 = x2 + c2 + gap;

    const l1 = Math.round((ih - gap) * 0.67);
    const l2 = ih - gap - l1;
    const m1 = Math.round((ih - gap) * 0.56);
    const m2 = ih - gap - m1;
    const r1 = Math.round((ih - gap) * 0.45);
    const r2 = ih - gap - r1;

    const tile = (x, y, w, h, fill, stroke = '#28334d') => {
      const rr = Math.min(rad, w / 2, h / 2);
      g.r(x, y, w, h, fill, rr, stroke, 1);
      return rr;
    };

    stageBox(
      g,
      () => {
        g.r(SX, SY, SW, SH, '#090d18');

        // 1. Hero metric tile
        const hr = tile(x1, iy, c1, l1, g.grad(x1, iy, x1 + c1, iy + l1, '#251e4a', '#13182b'), '#5b4fd666');
        clip(
          g,
          x1,
          iy,
          c1,
          l1,
          () => {
            g.glow(x1 + c1 * 0.85, iy + 8, 56, '#7c6eff33');
          },
          hr,
        );
        styledTxt(g, 'UPTIME', x1 + 12, iy + 14, '#a5b4fc', 7.2, 'left', c1 - 24, 700, 'monospace');
        styledTxt(g, '99.98%', x1 + 12, iy + l1 * 0.52, '#ffffff', 20, 'left', c1 - 24, 800);
        g.r(x1 + 12, iy + l1 - 20, 48, 12, '#64ecc722', 6);
        styledTxt(g, '+0.12%', x1 + 36, iy + l1 - 14, '#64ecc7', 6.8, 'center', 42, 700, 'monospace');

        // 2. Status bar tile
        tile(x1, iy + l1 + gap, c1, l2, '#131a2b');
        const sy2 = iy + l1 + gap + l2 / 2;
        g.d(x1 + 14, sy2, 3.6, '#34d399');
        styledTxt(g, 'All systems live', x1 + 24, sy2 + 0.3, '#cbd5e1', 8.2, 'left', c1 - 34, 600);

        // 3. Sparkline tile
        tile(x2, iy, c2, m1, '#12192b');
        styledTxt(g, 'REQ/S', x2 + 10, iy + 13, '#94a3b8', 7, 'left', 52, 700, 'monospace');
        styledTxt(g, '24.8K', x2 + c2 - 10, iy + 13, '#64ecc7', 7.5, 'right', 52, 700, 'monospace');
        const vals = [0.22, 0.45, 0.34, 0.62, 0.52, 0.78, 0.68, 0.92];
        const pts = vals.map((v, i) => [
          mix(x2 + 10, x2 + c2 - 10, i / (vals.length - 1)),
          mix(iy + m1 - 10, iy + 25, v),
        ]);
        g.p(
          [...pts, [x2 + c2 - 10, iy + m1 - 7], [x2 + 10, iy + m1 - 7]],
          g.grad(x2, iy + 25, x2, iy + m1 - 7, '#64ecc744', '#64ecc700'),
          0,
        );
        g.p(pts, '#64ecc7', 1.8);

        // 4. Avatar pill tile
        tile(x2, iy + m1 + gap, c2, m2, '#141b2e');
        const ay = iy + m1 + gap + m2 / 2;
        const avCols = ['#60a5fa', '#f472b6', '#fbbf24'];
        avCols.forEach((col, i) => {
          const ax = x2 + 17 + i * 12;
          g.d(ax, ay, 8.8, '#141b2e');
          g.d(ax, ay, 7.2, col);
        });
        styledTxt(g, 'TEAM +9', x2 + c2 - 10, ay + 0.3, '#e2e8f0', 7.8, 'right', c2 - 58, 700);

        // 5. Accent icon square tile
        tile(x3, iy, c3, r1, g.grad(x3, iy, x3 + c3, iy + r1, '#6366f1', '#a855f7'), '#c4b5fd66');
        const lx = x3 + c3 / 2;
        const ly = iy + r1 / 2;
        g.p(
          [
            [lx + 2, ly - 10],
            [lx - 6, ly + 1],
            [lx, ly + 1],
            [lx - 2, ly + 10],
            [lx + 6, ly - 1],
            [lx, ly - 1],
          ],
          '#ffffff',
          0,
        );

        // 6. Mini progress ring tile
        tile(x3, iy + r1 + gap, c3, r2, '#131a2b');
        const rx = x3 + c3 / 2;
        const ry = iy + r1 + gap + r2 / 2;
        const ringR = Math.min(14, r2 * 0.32, c3 * 0.24);
        const { ctx } = g;
        ctx.save();
        ctx.lineWidth = 3.2;
        ctx.lineCap = 'round';
        ctx.strokeStyle = '#24304a';
        ctx.beginPath();
        ctx.arc(rx, ry, ringR, 0, tau);
        ctx.stroke();
        ctx.strokeStyle = '#38bdf8';
        ctx.beginPath();
        ctx.arc(rx, ry, ringR, -Math.PI / 2, -Math.PI / 2 + tau * 0.78);
        ctx.stroke();
        ctx.restore();
        styledTxt(g, '78%', rx, ry + 0.4, '#f8fafc', 7.2, 'center', ringR * 2, 700, 'monospace');
      },
      Math.min(16, rad + 2),
      '#24304a',
      1,
    );

    return `6 modular tiles · ${gap}px gap · ${rad}px corner radius`;
  },
);

// 7. Aurora UI
add(
  'Aurora UI|Ambient mesh glow|Blurred pastel blobs',
  'Luminous overlapping radial color blobs drifting behind minimal frosted copy',
  'Create an Aurora UI ambient mesh gradient background',
  'Aurora UI layers large, softly feathered radial-gradient color blobs over a deep twilight canvas so hues bleed smoothly into one another. The resulting atmospheric backdrop carries crisp minimal typography and a subtle frosted pill without hard dividers.',
  'Want atmospheric color depth behind a minimal hero without sharp geometric noise? Blend three to four harmonious blurred blobs on a dark base and keep foreground type bright and centered.',
  [pct('Glow spread', 70), P('Mood', 'Northern|Sunset|Prism', 0)],
  (g, rawSpread, rawMood) => {
    const spread = clamp(Math.round(rawSpread), 0, 100);
    const sf = spread / 100;
    const mood = [
      {
        name: 'Northern',
        base: '#060a18',
        blobs: ['#22d3ee', '#34d399', '#8b5cf6', '#3b82f6'],
        dot: '#34d399',
      },
      {
        name: 'Sunset',
        base: '#12061a',
        blobs: ['#fb7185', '#fbbf24', '#d946ef', '#f97316'],
        dot: '#fbbf24',
      },
      {
        name: 'Prism',
        base: '#090b1d',
        blobs: ['#38bdf8', '#a855f7', '#f472b6', '#4ade80'],
        dot: '#f472b6',
      },
    ][pickIdx(rawMood, 3)];

    const spots = [
      [96, 44, 128],
      [212, 26, 134],
      [328, 60, 130],
      [188, 126, 140],
    ];
    const { ctx } = g;

    stageBox(
      g,
      () => {
        g.r(SX, SY, SW, SH, mood.base);
        ctx.save();
        ctx.globalCompositeOperation = 'screen';
        const alpha = mix(0.28, 0.84, sf);
        spots.forEach(([bx, by, br], i) => {
          const r = br * mix(0.38, 1.38, sf);
          const col = mood.blobs[i];
          g.d(
            bx,
            by,
            r,
            radGrad(ctx, bx, by, 0, bx, by, r, [
              [0, fade(col, alpha)],
              [0.5, fade(col, alpha * 0.42)],
              [1, fade(col, 0)],
            ]),
          );
        });
        ctx.restore();

        // Delicate ambient specks
        for (let i = 0; i < 14; i++) {
          const sx = SX + 18 + ((i * 59) % (SW - 36));
          const sy = SY + 14 + ((i * 37) % (SH - 28));
          g.d(sx, sy, 0.8, 'rgba(255,255,255,0.28)');
        }

        // Minimal foreground glass UI
        g.r(154, 24, 112, 18, 'rgba(255,255,255,0.12)', 9, 'rgba(255,255,255,0.34)', 0.9);
        g.d(167, 33, 2.8, mood.dot);
        styledTxt(g, 'AMBIENT MESH', 214, 33.2, '#f8fafc', 7.3, 'center', 82, 700, 'monospace');

        shadowTxt(g, 'Soft light, no edges', 210, 66, '#ffffff', 20.5, 'rgba(6,10,24,0.55)', 10, 2, 'center', 340, 700);
        shadowTxt(
          g,
          'Layered radial gradients drifting in harmony',
          210,
          89,
          'rgba(241,245,249,0.9)',
          9.4,
          'rgba(6,10,24,0.5)',
          6,
          1,
          'center',
          330,
          500,
        );

        g.r(152, 107, 116, 24, 'rgba(255,255,255,0.16)', 12, 'rgba(255,255,255,0.48)', 1);
        g.r(160, 108.5, 100, 1.4, 'rgba(255,255,255,0.42)', 1);
        styledTxt(g, 'Explore palette', 210, 119.3, '#ffffff', 9.2, 'center', 100, 700);
      },
      12,
      'rgba(255,255,255,0.18)',
      1,
    );

    return `${mood.name} mesh · ${spread}% glow spread · 4 blobs`;
  },
);

// 8. Liquid Glass
add(
  'Liquid Glass|Refractive glass|Speculative frosted UI',
  'Translucent pills over vivid backdrops with curved specular rims and tint',
  'Design a Liquid Glass translucent pill and dock with rim sheen',
  'Liquid Glass wraps floating pills and toolbars in a curved, refractive-looking lens rather than a flat frosted rectangle. A vivid underlying wallpaper, slight edge distortion, subtle chromatic tint, and a bright specular rim highlight establish the watery glass feel.',
  'Floating controls over colorful media or wallpaper? Pair translucency with a curved top specular rim, delicate chromatic edge tint, and strong foreground label contrast so chrome stays airy yet readable.',
  [pct('Rim sheen', 75), P('Backdrop', 'Vibrant|Pastel|Dark', 0)],
  (g, rawSheen, rawBd) => {
    const sheen = clamp(Math.round(rawSheen), 0, 100);
    const sh = sheen / 100;
    const bd = [
      {
        name: 'Vibrant',
        bg: ['#0284c7', '#6366f1', '#ec4899', '#f97316'],
        stripes: ['#fde047', '#22d3ee', '#f43f5e', '#a855f7', '#34d399'],
        veil: 'rgba(255,255,255,0.20)',
        veilBot: 'rgba(255,255,255,0.08)',
        fg: '#ffffff',
        fgShadow: 'rgba(15,23,42,0.55)',
      },
      {
        name: 'Pastel',
        bg: ['#bae6fd', '#ddd6fe', '#fbcfe8', '#fef08a'],
        stripes: ['#38bdf8', '#f472b6', '#34d399', '#a78bfa', '#fbbf24'],
        veil: 'rgba(255,255,255,0.40)',
        veilBot: 'rgba(255,255,255,0.22)',
        fg: '#1e1b4b',
        fgShadow: 'rgba(255,255,255,0.65)',
      },
      {
        name: 'Dark',
        bg: ['#070b18', '#1e1b4b', '#3b0764', '#0f172a'],
        stripes: ['#06b6d4', '#ec4899', '#8b5cf6', '#f59e0b', '#10b981'],
        veil: 'rgba(255,255,255,0.11)',
        veilBot: 'rgba(180,220,255,0.04)',
        fg: '#ffffff',
        fgShadow: 'rgba(0,0,0,0.7)',
      },
    ][pickIdx(rawBd, 3)];

    const { ctx } = g;
    const drawWallpaper = () => {
      g.r(SX - 20, SY - 20, SW + 40, SH + 40, g.grad(SX, SY, SX + SW, SY + SH, ...bd.bg));
      ctx.save();
      ctx.translate(210, 77);
      ctx.rotate(-0.42);
      bd.stripes.forEach((col, i) => {
        const y = -115 + i * 48;
        g.r(-260, y, 520, 22, fade(col, 0.72), 11);
      });
      ctx.restore();
      g.glow(104, 108, 72, fade(bd.stripes[0], 0.55));
      g.glow(324, 44, 78, fade(bd.stripes[1], 0.52));
    };

    const glassPill = (x, y, w, h, r) => {
      shadowRect(g, x, y, w, h, r, 'rgba(10,16,32,0.12)', 0, 8, 18, 'rgba(10,14,28,0.28)');
      clip(
        g,
        x,
        y,
        w,
        h,
        () => {
          // Slightly shifted & magnified wallpaper simulates lens refraction
          ctx.save();
          const cx = x + w / 2;
          const cy = y + h / 2;
          ctx.translate(cx, cy);
          ctx.scale(1.1 + 0.08 * sh, 1.16 + 0.1 * sh);
          ctx.translate(-cx + 5, -cy - 4);
          drawWallpaper();
          ctx.restore();

          g.r(x, y, w, h, g.grad(x, y, x, y + h, bd.veil, bd.veilBot));
          // Subtle chromatic dispersion edge tints
          if (sh > 0.02) {
            g.glow(x + r, y + r * 0.6, r * 1.6, fade('#7df9ff', 0.32 * sh));
            g.glow(x + w - r, y + h - r * 0.6, r * 1.6, fade('#ff94e8', 0.34 * sh));
            // Curved liquid top specular ribbon
            g.r(
              x + 6,
              y + 2,
              w - 12,
              h * 0.36,
              g.grad(x, y + 2, x, y + h * 0.38, `rgba(255,255,255,${0.62 * sh})`, 'rgba(255,255,255,0)'),
              Math.max(4, r - 3),
            );
            // Bottom inner caustic bounce
            g.r(
              x + r * 0.9,
              y + h - 4,
              w - r * 1.8,
              2.6,
              `rgba(255,255,255,${0.46 * sh})`,
              1.3,
            );
          }
        },
        r,
      );
      const rim = g.grad(
        x,
        y,
        x + w,
        y + h,
        `rgba(255,255,255,${0.18 + 0.78 * sh})`,
        `rgba(186,238,255,${0.1 + 0.32 * sh})`,
        `rgba(255,212,246,${0.16 + 0.56 * sh})`,
      );
      g.r(x, y, w, h, null, r, rim, 1.5);
    };

    stageBox(
      g,
      () => {
        drawWallpaper();

        // Floating glass status / search pill
        glassPill(88, 22, 244, 38, 19);
        ctx.save();
        ctx.strokeStyle = bd.fg;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(112, 40, 4.8, 0, tau);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(115.6, 43.6);
        ctx.lineTo(119.5, 47.5);
        ctx.stroke();
        ctx.restore();
        shadowTxt(g, 'Now Playing · Horizon', 208, 41.5, bd.fg, 10.6, bd.fgShadow, 4, 1, 'center', 154, 700);
        seq(3, (i) => {
          const bh = [7, 13, 9][i];
          g.r(298 + i * 4.5, 41 - bh / 2, 2.5, bh, bd.fg, 1.2);
        });

        // Floating Liquid Glass dock bar
        glassPill(52, 76, 316, 52, 26);
        const icons = [
          { a: '#38bdf8', b: '#0284c7', kind: 'compass' },
          { a: '#4ade80', b: '#16a34a', kind: 'chat' },
          { a: '#fb7185', b: '#e11d48', kind: 'play' },
          { a: '#fbbf24', b: '#ea580c', kind: 'sun' },
          { a: '#c084fc', b: '#7c3aed', kind: 'lens' },
        ];
        icons.forEach((ic, i) => {
          const ix = 79 + i * 58;
          const iy = 87;
          shadowRect(g, ix, iy, 30, 30, 8, ic.b, 0, 3, 6, 'rgba(10,14,28,0.28)');
          g.r(ix, iy, 30, 30, g.grad(ix, iy, ix, iy + 30, ic.a, ic.b), 8, 'rgba(255,255,255,0.45)', 0.8);
          g.r(ix + 3, iy + 2, 24, 9, `rgba(255,255,255,${0.25 + 0.25 * sh})`, 5);
          const cx = ix + 15;
          const cy = iy + 15;
          if (ic.kind === 'compass') {
            g.d(cx, cy, 7, 'rgba(255,255,255,0.92)');
            g.p([[cx, cy - 5], [cx + 2.5, cy], [cx, cy + 5], [cx - 2.5, cy]], '#0284c7', 0);
          } else if (ic.kind === 'chat') {
            g.r(cx - 7, cy - 5, 14, 9, '#ffffff', 4);
            g.p([[cx - 3, cy + 3], [cx - 5, cy + 7], [cx + 1, cy + 3]], '#ffffff', 0);
          } else if (ic.kind === 'play') {
            g.p([[cx - 4, cy - 6], [cx + 6, cy], [cx - 4, cy + 6]], '#ffffff', 0);
          } else if (ic.kind === 'sun') {
            g.d(cx, cy, 5.8, '#ffffff');
          } else {
            g.d(cx, cy, 7, 'rgba(255,255,255,0.92)');
            g.d(cx, cy, 3.6, '#7c3aed');
          }
        });
        g.d(210, 122.5, 2, bd.fg);
      },
      12,
      'rgba(255,255,255,0.28)',
      1,
    );

    return `${bd.name} backdrop · ${sheen}% curved rim sheen`;
  },
);

// 9. Tactile Hardware UI
add(
  'Tactile Hardware UI|Braun aesthetic|Dieter Rams UI|Teenage Engineering',
  'Matte industrial chassis with precision micro-labels and one bold orange accent',
  'Design a Braun or Teenage Engineering tactile hardware UI panel',
  'Tactile Hardware UI channels Dieter Rams and modern synth design: a matte neutral chassis, disciplined hairline dividers, perforated speaker grids, crisp micro-labels, and one vivid safety-orange focal accent on a rotary encoder or keycap.',
  'Want utility-first controls that feel engineered like a pocket instrument? Keep the chassis matte and quiet, align every micro-label to a strict grid, and reserve bright orange for the primary tactile control.',
  [R('Dial angle', -135, 135, 45, '°', 15), P('Edition', 'Braun light|Studio dark', 0)],
  (g, rawAngle, rawEd) => {
    const angle = clamp(Math.round(rawAngle), -135, 135);
    const frac = (angle + 135) / 270;
    const lvl = Math.round(frac * 100);
    const ed = [
      {
        name: 'Braun light',
        chassis: '#eceae4',
        edgeHi: '#f8f6f2',
        border: '#c7c3b8',
        groove: '#d0ccc2',
        hole: '#2a2a27',
        holeHi: '#ffffffaa',
        text: '#181816',
        sub: '#625f58',
        key: '#f7f5ef',
        keySide: '#c9c5bb',
        lcd: '#212622',
        lcdFg: '#c8f59b',
        lcdOff: '#364038',
        knobShadow: 'rgba(20,18,14,0.28)',
      },
      {
        name: 'Studio dark',
        chassis: '#24262a',
        edgeHi: '#34383e',
        border: '#141619',
        groove: '#373b42',
        hole: '#0b0c0e',
        holeHi: '#3a3e45',
        text: '#eceae4',
        sub: '#969aa1',
        key: '#303339',
        keySide: '#15171a',
        lcd: '#101412',
        lcdFg: '#ffb347',
        lcdOff: '#2b2418',
        knobShadow: 'rgba(0,0,0,0.58)',
      },
    ][pickIdx(rawEd, 2)];

    const orange = '#ff5500';
    const orangeDark = '#c23d00';
    const { ctx } = g;

    stageBox(
      g,
      () => {
        g.r(SX, SY, SW, SH, ed.chassis);
        g.r(SX, SY, SW, 1.5, ed.edgeHi);

        // Top micro-header rule
        styledTxt(g, 'TP-01', 26, 20, ed.text, 8.8, 'left', 44, 800);
        styledTxt(g, 'FIELD SYNTH', 64, 20, ed.sub, 7.2, 'left', 90, 600, 'monospace');
        styledTxt(g, 'CH 01', 376, 20, ed.sub, 7.2, 'right', 50, 600, 'monospace');
        g.d(389, 20, 3, lvl > 0 ? orange : ed.hole);
        g.p([[SX + 12, 29], [SX + SW - 12, 29]], ed.groove, 1);

        // Vertical zone hairlines
        g.p([[142, 36], [142, 134]], ed.groove, 1);
        g.p([[276, 36], [276, 134]], ed.groove, 1);

        // Perforated speaker-dot grid (9 x 6)
        for (let r = 0; r < 6; r++) {
          for (let c = 0; c < 9; c++) {
            const hx = 32 + c * 11.5;
            const hy = 46 + r * 12.2;
            g.d(hx, hy + 0.8, 2.7, ed.holeHi);
            g.d(hx, hy, 2.7, ed.hole);
          }
        }
        styledTxt(g, 'SPEAKER · 2W', 28, 129, ed.sub, 6.8, 'left', 100, 700, 'monospace');

        // Center recessed readout display
        g.r(156, 40, 106, 36, ed.lcd, 3, ed.groove, 1);
        styledTxt(g, `GAIN ${String(lvl).padStart(3, ' ')}%`, 209, 51, ed.lcdFg, 8.2, 'center', 94, 700, 'monospace');
        const litBars = Math.round(frac * 10);
        for (let i = 0; i < 10; i++) {
          g.r(164 + i * 9.2, 62, 6.6, 6.5, i < litBars ? ed.lcdFg : ed.lcdOff, 1);
        }

        // Three tactile square keycaps (one safety-orange)
        const keyDefs = [
          { label: 'STOP', accent: false, kind: 'stop' },
          { label: 'PLAY', accent: false, kind: 'play' },
          { label: 'REC', accent: true, kind: 'rec' },
        ];
        keyDefs.forEach((k, i) => {
          const kx = 156 + i * 38;
          const ky = 88;
          g.r(kx, ky + 2.5, 30, 29, k.accent ? orangeDark : ed.keySide, 4);
          g.r(kx, ky, 30, 28, k.accent ? orange : ed.key, 4, k.accent ? '#ff7c3a' : ed.edgeHi, 0.8);
          const cx = kx + 15;
          const cy = ky + 14;
          if (k.kind === 'stop') {
            g.r(cx - 4, cy - 4, 8, 8, ed.text, 1);
          } else if (k.kind === 'play') {
            g.p([[cx - 3.5, cy - 4.5], [cx + 5, cy], [cx - 3.5, cy + 4.5]], ed.text, 0);
          } else {
            g.d(cx, cy, 4.2, '#ffffff');
          }
          styledTxt(g, k.label, cx, 129, ed.sub, 6.6, 'center', 34, 700, 'monospace');
        });

        // Right rotary encoder knob
        const rx = 342;
        const ry = 82;
        const toRad = (deg) => ((deg - 90) * Math.PI) / 180;

        for (let i = 0; i <= 18; i++) {
          const deg = -135 + i * 15;
          const a = toRad(deg);
          const major = deg % 45 === 0;
          g.p(
            [
              [rx + cos(a) * 32, ry + sin(a) * 32],
              [rx + cos(a) * (major ? 38 : 35.5), ry + sin(a) * (major ? 38 : 35.5)],
            ],
            deg <= angle ? orange : ed.sub,
            major ? 1.5 : 1,
          );
        }

        // Active arc
        if (angle > -135) {
          ctx.save();
          ctx.strokeStyle = fade(orange, 0.55);
          ctx.lineWidth = 2;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.arc(rx, ry, 29.5, toRad(-135), toRad(angle));
          ctx.stroke();
          ctx.restore();
        }

        // Machined orange knob body
        ctx.save();
        ctx.shadowColor = ed.knobShadow;
        ctx.shadowBlur = 10;
        ctx.shadowOffsetX = 0;
        ctx.shadowOffsetY = 5;
        g.d(rx, ry, 25, orangeDark);
        ctx.restore();
        g.d(rx, ry, 25, g.grad(rx - 18, ry - 18, rx + 18, ry + 18, '#ff7733', orange, orangeDark));
        g.d(rx, ry, 20.5, g.grad(rx - 12, ry - 12, rx + 12, ry + 12, '#ff681f', orange));

        // Indicator notch
        const ka = toRad(angle);
        ctx.save();
        ctx.strokeStyle = white;
        ctx.lineWidth = 2.8;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(rx + cos(ka) * 7, ry + sin(ka) * 7);
        ctx.lineTo(rx + cos(ka) * 18, ry + sin(ka) * 18);
        ctx.stroke();
        ctx.restore();

        styledTxt(g, '−', rx - 28, ry + 34, ed.sub, 8.5, 'center', 16, 700, 'monospace');
        styledTxt(g, 'LEVEL', rx, 129, ed.sub, 6.8, 'center', 48, 700, 'monospace');
        styledTxt(g, '+', rx + 28, ry + 34, ed.sub, 8.5, 'center', 16, 700, 'monospace');
      },
      8,
      ed.border,
      1.2,
    );

    const sign = angle > 0 ? '+' : '';
    return `${ed.name} · dial ${sign}${angle}° (${lvl}%)`;
  },
);
