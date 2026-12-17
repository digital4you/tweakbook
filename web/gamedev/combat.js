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
  fade,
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
  segToggle,
  meter,
  tag,
  dashLine,
  circle,
  handle,
  clip,
} from './kit.js';

const add = collection('gamedev', 'Combat & game feel');

const PANEL = '#11192b';
const WELL = '#0c1220';

function frame(g, title, status, tone, statusW = 116) {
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

function lockIcon(g, cx, cy, color, open = false) {
  const { ctx } = g;
  ctx.save();
  ctx.beginPath();
  ctx.strokeStyle = color;
  ctx.lineWidth = 1.3;
  ctx.arc(cx + (open ? 1.2 : 0), cy - 2.6, 2.6, Math.PI, open ? -0.3 : 0);
  ctx.stroke();
  ctx.restore();
  g.r(cx - 3.6, cy - 2, 7.2, 5.4, color, 1.4);
  g.d(cx, cy + 0.7, 0.9, ink);
}

function drawFighter(g, x, y, pose, color, dir = 1) {
  // Simple geometric fighter anchored with feet at y
  let lean = 0;
  let armX = 12;
  let armY = -20;
  let legX = 7;
  let legY = 0;
  let crouch = 0;
  if (pose === 'startup') {
    lean = -5;
    armX = -8;
    armY = -21;
  } else if (pose === 'active') {
    lean = 6;
    armX = 24;
    armY = -23;
  } else if (pose === 'sweep') {
    crouch = 9;
    lean = -4;
    armX = -4;
    armY = -12;
    legX = 24;
    legY = -3;
  } else if (pose === 'recovery') {
    lean = 9;
    armX = 14;
    armY = -12;
  } else if (pose === 'block') {
    lean = -3;
    armX = 9;
    armY = -25;
  } else if (pose === 'hit') {
    lean = -10;
    armX = -10;
    armY = -15;
  }
  const hx = x + dir * lean;
  const hy = y - 34 + crouch;
  const sx = x + dir * (lean * 0.75);
  const sy = y - 24 + crouch;
  const hipX = x + dir * (lean * 0.25);
  const hipY = y - 12 + crouch * 0.6;

  // Back leg
  g.ctx.save();
  g.ctx.globalAlpha *= 0.65;
  g.p(
    [
      [hipX, hipY],
      [x - dir * 7, y],
    ],
    color,
    2.8,
  );
  g.ctx.restore();
  // Front leg
  g.p(
    [
      [hipX, hipY],
      [x + dir * legX, y + legY],
    ],
    color,
    3,
  );
  // Torso
  g.p(
    [
      [hipX, hipY],
      [sx, sy],
    ],
    color,
    4.6,
  );
  // Lead arm
  g.p(
    [
      [sx, sy],
      [sx + dir * armX, y + armY + crouch * 0.5],
    ],
    color,
    2.8,
  );
  // Head
  g.d(hx, hy, 5.4, color);
  g.d(hx + dir * 2, hy - 1, 1.3, ink);
}

// 1. Frame Data
const MOVES = [
  { name: 'Jab', startup: 4, active: 3, recovery: 6, low: false },
  { name: 'Heavy', startup: 9, active: 4, recovery: 10, low: false },
  { name: 'Sweep', startup: 7, active: 5, recovery: 12, low: true },
];

add(
  'Frame Data|Startup active recovery|Attack phases',
  'Break an attack into windup, active hitbox, and vulnerable recovery frames',
  'Explain fighting game frame data startup active recovery',
  'Frame data counts the steps in an attack. Startup frames wind up the move, active frames let the hitbox connect and recovery frames delay the next action. A shorter recovery gives the opponent less time to punish a miss.',
  'How long before a move hits and when can the attacker act again? Inspect startup frames for speed, active frames for hitbox overlap, and recovery frames for punish windows.',
  [R('Scrub frame', 1, 24, 6, 'f', 1), P('Move', 'Jab|Heavy|Sweep', 0)],
  (g, rawFrame, rawMove) => {
    const f = clamp(Math.round(rawFrame), 1, 24);
    const m = MOVES[clamp(Math.round(rawMove), 0, 2)];
    const total = m.startup + m.active + m.recovery;
    let phase = 'Idle';
    let tone = muted;
    let pose = 'idle';
    if (f <= m.startup) {
      phase = 'Startup';
      tone = gold;
      pose = 'startup';
    } else if (f <= m.startup + m.active) {
      phase = 'Active hitbox';
      tone = pink;
      pose = m.low ? 'sweep' : 'active';
    } else if (f <= total) {
      phase = 'Recovery';
      tone = lilac;
      pose = 'recovery';
    }

    if (g.compact) {
      g.ctx.save();
      g.ctx.translate(44, -40);
      g.ctx.scale(1.5, 1.5);
    } else frame(g, `${m.name} frame timeline`, phase, tone, 98);

    // Stage silhouette box
    card(g, 20, 36, 174, 64, fade(muted, 0.25), WELL, 6);
    g.p(
      [
        [28, 86],
        [186, 86],
      ],
      fade(muted, 0.35),
      1.1,
    );
    drawFighter(g, 74, 86, pose, phase === 'Idle' ? blue : tone, 1);

    // Target dummy
    const hitNow = phase === 'Active hitbox';
    drawFighter(g, 146, 86, hitNow ? 'hit' : 'idle', fade(white, hitNow ? 0.95 : 0.45), -1);

    // Active hitbox flash
    if (hitNow) {
      const bx = m.low ? 90 : 96;
      const by = m.low ? 74 : 56;
      const bw = m.name === 'Jab' ? 36 : 44;
      const bh = m.low ? 11 : 15;
      g.glow(bx + bw / 2, by + bh / 2, 18, fade(pink, 0.5));
      g.r(bx, by, bw, bh, fade(pink, 0.35), 3, pink, 1.3);
      if (!g.compact) g.txt('HIT', bx + bw / 2, by + bh / 2 + 0.3, white, 7.2, 'center', bw - 4);
    }
    if (!g.compact) tag(g, 28, 46, `F${String(f).padStart(2, '0')} / ${total}f`, white, 'left', 80);

    if (g.compact) {
      g.ctx.restore();
      g.txt('F' + String(f).padStart(2, '0'), 15, 49, tone, 23, 'left', 54);
      g.legend(['Startup', m.startup + ' frames', gold], ['Active', m.active + ' frames', pink],
        ['Recovery', m.recovery + ' frames', lilac]);
    } else {
      card(g, 204, 36, 196, 64, fade(muted, 0.25), WELL, 6);
      const rows = [
        ['Startup', `${m.startup}f`, gold, 'Windup'],
        ['Active', `${m.active}f`, pink, 'Hitbox on'],
        ['Recovery', `${m.recovery}f`, lilac, 'Vulnerable'],
      ];
      rows.forEach(([label, val, col, note], i) => {
        const ry = 49 + i * 14;
        const cur = phase.startsWith(label);
        if (cur) g.r(209, ry - 6, 186, 12, fade(col, 0.16), 3);
        g.d(216, ry, 3, col);
        g.txt(label, 224, ry, cur ? white : muted, 8.2, 'left', 62);
        tag(g, 294, ry, val, col, 'left', 34);
        g.txt(note, 390, ry, fade(muted, cur ? 0.95 : 0.65), 7.6, 'right', 64);
      });
      g.txt(`Total: ${total}f`, 390, 91, fade(white, 0.8), 7.6, 'right', 80);
    }

    // 24-frame bar
    const tx = 20;
    const ty = 114;
    const gap = 2;
    const cw = (380 - gap * 23) / 24;
    for (let i = 1; i <= 24; i++) {
      const cx = tx + (i - 1) * (cw + gap);
      let col = '#1b2439';
      let a = 1;
      if (i <= m.startup) {
        col = gold;
        a = i === f ? 1 : 0.72;
      } else if (i <= m.startup + m.active) {
        col = pink;
        a = i === f ? 1 : 0.78;
      } else if (i <= total) {
        col = lilac;
        a = i === f ? 1 : 0.72;
      }
      g.r(cx, ty, cw, 16, i <= total ? fade(col, a) : col, 2.5, i === f ? white : null, i === f ? 1.5 : 0);
      if (i === f) {
        const mx = cx + cw / 2;
        g.p(
          [
            [mx, ty - 2],
            [mx - 4, ty - 7],
            [mx + 4, ty - 7],
          ],
          white,
          0,
        );
      }
    }
    if (g.compact) return `${m.name} · Frame ${f} · ${phase} · ${total} frames per attack`;
    [1, 6, 12, 18, 24].forEach((n) => {
      const mx = tx + (n - 1) * (cw + gap) + cw / 2;
      tag(g, mx, 139, `${n}`, n === f ? white : fade(muted, 0.75), 'center', 24);
    });

    const pShort = phase === 'Active hitbox' ? 'active' : phase.toLowerCase();
    return `${m.name} f${f}: ${pShort} (${m.startup}S / ${m.active}A / ${m.recovery}R, ${total}f)`;
  },
  {
    compact: true,
    tip: 'Drag sideways to step through the attack frames and vertically to change the move.',
    prompt: (frame, move) => {
      const m = MOVES[move];
      const end = m.startup + m.active;
      const phase = frame <= m.startup ? 'startup' : frame <= end ? 'active' : frame <= end + m.recovery ? 'recovery' : 'idle';
      return `Time the ${m.name.toLowerCase()} with ${m.startup} startup frames, ${m.active} active frames and ${m.recovery} recovery frames. Enable its hitbox only on frames ${m.startup + 1} to ${end}. Verify that frame ${frame} is ${phase}.`;
    },
  },
);

// 2. Hitstun and Blockstun
add(
  'Hitstun and Blockstun|Stun advantage|Plus on block',
  'Compare remaining attacker recovery against defender stun to find frame advantage',
  'Explain hitstun blockstun and plus or minus frames on block',
  'Frame advantage equals defender stun minus remaining attacker recovery. Positive (plus) frames let the attacker act first to keep pressure; negative (minus) frames let the defender counterattack or punish before recovery finishes.',
  'Who recovers first after contact connects or gets blocked? Subtract attacker recovery from defender stun to see whether the move is plus and safe or minus and punishable.',
  [P('Outcome', 'Blocked|Hit', 0), R('Recovery frames', 6, 20, 12, 'f', 1)],
  (g, rawOut, rawRec) => {
    const isHit = clamp(Math.round(rawOut), 0, 1) === 1;
    const rec = clamp(Math.round(rawRec), 6, 20);
    const stun = isHit ? 16 : 10;
    const adv = stun - rec;
    const sign = adv > 0 ? `+${adv}` : `${adv}`;
    const tone = adv > 0 ? mint : adv === 0 ? gold : adv >= -3 ? blue : pink;
    const verdict = adv > 0 ? `${sign}f Plus` : adv === 0 ? '0f Even' : adv >= -3 ? `${sign}f Safe-ish` : `${sign}f Punish`;

    frame(g, 'Recovery vs stun advantage', verdict, tone, 98);

    // Top mini clash box + equation
    card(g, 20, 36, 98, 36, fade(muted, 0.25), WELL, 6);
    g.p(
      [
        [28, 66],
        [110, 66],
      ],
      fade(muted, 0.3),
      1,
    );
    // Tiny stylized fighters (compact)
    g.r(44, 48, 8, 18, lilac, 3);
    g.d(48, 44, 3.6, lilac);
    g.r(84, 48, 8, 18, isHit ? pink : blue, 3);
    g.d(88, 44, 3.6, isHit ? pink : blue);
    if (isHit) {
      g.glow(68, 54, 10, fade(pink, 0.55));
      g.d(68, 54, 2.8, white);
    } else {
      g.r(74, 43, 3.5, 21, fade(blue, 0.85), 1.5);
    }

    card(g, 128, 36, 272, 36, fade(muted, 0.25), WELL, 6);
    const stunLabel = isHit ? 'Hitstun' : 'Blockstun';
    g.txt(`${stunLabel} ${stun}f  −  Recovery ${rec}f  =  ${sign}f`, 264, 49, white, 9.2, 'center', 258);
    const hint =
      adv > 0
        ? `Attacker acts ${adv}f earlier (keeps turn)`
        : adv === 0
          ? 'Both fighters recover on the same frame'
          : adv >= -3
            ? `Defender leads by ${abs(adv)}f (too tight for 4f jab)`
            : `Defender leads by ${abs(adv)}f (punishable by 4f jab)`;
    g.txt(hint, 264, 63, tone, 7.8, 'center', 258);

    // Dual timeline
    const bx = 94;
    const bw = 296;
    const maxF = 22;
    const fx = (n) => bx + (n / maxF) * bw;

    // Grid lines
    [0, 5, 10, 15, 20].forEach((n) => {
      const gx = fx(n);
      dashLine(g, gx, 80, gx, 130, fade(muted, 0.18), 0.9, [2, 3]);
      tag(g, gx, 139, `${n}f`, fade(muted, 0.72), 'center', 28);
    });

    // Attacker row
    g.txt('Attacker', 22, 91, white, 8.5, 'left', 66);
    g.r(bx, 82, bw, 18, WELL, 4, fade(muted, 0.2), 0.9);
    g.r(bx, 82, fx(rec) - bx, 18, fade(lilac, 0.85), 4);
    g.txt(`Recovery ${rec}f`, bx + (fx(rec) - bx) / 2, 91, ink, 7.6, 'center', Math.max(12, fx(rec) - bx - 6));
    if (fx(rec) + 28 < bx + bw) {
      g.txt('Free →', fx(rec) + 6, 91, fade(mint, 0.8), 7.2, 'left', 44);
    }

    // Defender row
    g.txt('Defender', 22, 117, white, 8.5, 'left', 66);
    g.r(bx, 108, bw, 18, WELL, 4, fade(muted, 0.2), 0.9);
    const sCol = isHit ? pink : blue;
    g.r(bx, 108, fx(stun) - bx, 18, fade(sCol, 0.85), 4);
    g.txt(`${stunLabel} ${stun}f`, bx + (fx(stun) - bx) / 2, 117, ink, 7.6, 'center', Math.max(12, fx(stun) - bx - 6));
    if (fx(stun) + 28 < bx + bw) {
      g.txt('Free →', fx(stun) + 6, 117, fade(mint, 0.8), 7.2, 'left', 44);
    }

    // Advantage highlight band
    const xA = fx(rec);
    const xD = fx(stun);
    if (adv !== 0) {
      const lx = Math.min(xA, xD);
      const rw = abs(xD - xA);
      g.r(lx, 79, rw, 50, fade(tone, 0.14), 2);
      g.p(
        [
          [lx, 104],
          [lx + rw, 104],
        ],
        tone,
        1.5,
      );
      if (rw >= 18) {
        const pw = Math.min(rw, 26);
        g.r(lx + rw / 2 - pw / 2, 99, pw, 10, PANEL, 3);
        g.txt(`${sign}f`, lx + rw / 2, 104, tone, 7.2, 'center', rw + 10);
      }
    } else {
      g.p(
        [
          [xA, 79],
          [xA, 129],
        ],
        gold,
        1.6,
      );
    }

    return `${stunLabel} ${stun}f vs ${rec}f recovery = ${sign}f (${adv > 0 ? 'plus' : adv < 0 ? 'minus' : 'even'})`;
  },
);

// 3. Camera Trauma
add(
  'Camera Trauma|Trauma shake|Squared Perlin shake',
  'Map decaying camera trauma through a squared curve for snappy, readable shake',
  'Explain camera trauma squared Perlin screen shake in games',
  'Instead of adding random screen offsets directly, games store a trauma scalar in [0, 1] that decays linearly over time, then compute shake as trauma² (or trauma³). Small bumps barely twitch the camera while heavy impacts slam dramatically and settle cleanly.',
  'Why does squaring trauma feel better than raw linear shake? Compare linear and squared curves so tiny hits stay calm and big hits pack dramatic punch.',
  [R('Trauma', 0, 100, 60, '%', 5), P('Curve', 'Linear t|Squared t²', 1)],
  (g, rawT, rawCurve) => {
    const tPct = clamp(Math.round(rawT), 0, 100);
    const t = tPct / 100;
    const isSq = clamp(Math.round(rawCurve), 0, 1) === 1;
    const shake = isSq ? t * t : t;
    const other = isSq ? t : t * t;
    const tone = isSq ? mint : gold;

    frame(g, 'Trauma-to-shake response', isSq ? 'Squared t²' : 'Linear t', tone, 92);

    // Left plot
    card(g, 20, 36, 188, 104, fade(muted, 0.25), WELL, 6);
    const px = 38;
    const py = 50;
    const pw = 156;
    const ph = 70;
    g.p(
      [
        [px, py],
        [px, py + ph],
        [px + pw, py + ph],
      ],
      fade(muted, 0.45),
      1,
    );
    [0.5, 1].forEach((v) => {
      const gy = py + ph - v * ph;
      dashLine(g, px, gy, px + pw, gy, fade(muted, 0.16), 0.8, [2, 3]);
    });

    const linPts = seq(32, (i) => {
      const u = i / 31;
      return [px + u * pw, py + ph - u * ph];
    });
    const sqPts = seq(32, (i) => {
      const u = i / 31;
      return [px + u * pw, py + ph - u * u * ph];
    });
    g.p(isSq ? linPts : sqPts, fade(isSq ? gold : mint, 0.35), 1.3, [3, 3]);
    g.p(isSq ? sqPts : linPts, tone, 2.2);

    const mx = px + t * pw;
    const my = py + ph - shake * ph;
    const oy = py + ph - other * ph;
    dashLine(g, mx, py + ph, mx, Math.min(my, oy), fade(white, 0.25), 0.9, [2, 2]);
    g.d(mx, oy, 3, fade(isSq ? gold : mint, 0.55));
    handle(g, mx, my, tone);

    g.txt('Shake', px + 2, py - 6, fade(muted, 0.85), 7.2, 'left', 44);
    g.txt('t²', px + pw - 22, py + 32, fade(mint, isSq ? 1 : 0.45), 7.8, 'left', 20);
    g.txt('t', px + pw - 42, py + 12, fade(gold, isSq ? 0.45 : 1), 7.8, 'left', 16);
    g.txt(`Trauma ${tPct}%`, px + pw / 2, 132, muted, 7.6, 'center', 120);
    tag(g, 34, py + ph, '0', fade(muted, 0.6), 'right', 12);
    tag(g, 34, py, '1', fade(muted, 0.6), 'right', 12);

    // Right viewport preview
    card(g, 218, 36, 182, 104, fade(muted, 0.25), WELL, 6);
    const vx = 238;
    const vy = 48;
    const vw = 142;
    const vh = 68;
    // Resting frame outline
    g.r(vx, vy, vw, vh, '#090e1a', 5, fade(muted, 0.35), 1);

    // Deterministic Perlin-like offset & roll from shake
    const maxPx = 11;
    const maxDeg = 8;
    const ox = shake * maxPx * 0.72 * (tPct > 0 ? cos(tPct * 0.37) >= 0 ? 1 : -1 : 0);
    const oyOff = -shake * maxPx * 0.52;
    const angDeg = shake * maxDeg * (tPct % 10 === 0 ? 1 : -0.85);
    const ang = (angDeg * Math.PI) / 180;

    const { ctx } = g;
    clip(g, 222, 39, 174, 86, () => {
      ctx.save();
      ctx.translate(vx + vw / 2 + ox, vy + vh / 2 + oyOff);
      ctx.rotate(ang);
      g.r(-vw / 2, -vh / 2, vw, vh, '#16223a', 4, tone, 1.4);
      // Horizon + silhouette inside camera
      g.r(-vw / 2 + 2, 6, vw - 4, vh / 2 - 8, '#10182b', 2);
      g.p(
        [
          [-vw / 2 + 4, 6],
          [-24, -14],
          [0, 6],
        ],
        fade(blue, 0.45),
        0,
      );
      g.p(
        [
          [-8, 6],
          [22, -18],
          [52, 6],
        ],
        fade(lilac, 0.4),
        0,
      );
      g.r(-12, -4, 16, 14, fade(gold, 0.75), 2);
      // Center reticle
      g.p(
        [
          [-5, 0],
          [5, 0],
        ],
        fade(white, 0.75),
        1,
      );
      g.p(
        [
          [0, -5],
          [0, 5],
        ],
        fade(white, 0.75),
        1,
      );
      ctx.restore();
    });

    const shakePct = Math.round(shake * 100);
    const pxDisp = (shake * maxPx).toFixed(1);
    const degDisp = (shake * maxDeg).toFixed(1);
    g.txt(`Shake ${shakePct}%  ·  ±${pxDisp}px  ±${degDisp}°`, 309, 130, white, 7.8, 'center', 170);

    const feel = shakePct < 15 ? 'calm' : shakePct < 50 ? 'gentle' : shakePct < 80 ? 'punchy' : 'violent';
    return `${isSq ? 'Squared t²' : 'Linear t'} at ${tPct}% -> ${shakePct}% shake (${feel})`;
  },
);

// 4. Aim Assist
add(
  'Aim Assist|Target magnetism|Reticle slowdown',
  'Tune friction slowdown and bullet magnetism inside a target assist bubble',
  'Explain aim assist reticle slowdown versus target magnetism',
  'Aim assist helps analog sticks stay on small moving targets. Reticle slowdown lowers turn sensitivity inside a friction bubble around the target, while magnetism subtly bends the outgoing aim ray toward the target center.',
  'Should the reticle slow down on target or bend shots inward? Compare unassisted aiming with sensitivity slowdown and subtle ray magnetism.',
  [R('Assist strength', 0, 100, 60, '%', 10), P('Mode', 'Off|Slowdown|Magnetism', 2)],
  (g, rawStr, rawMode) => {
    const str = clamp(Math.round(rawStr), 0, 100);
    const mode = clamp(Math.round(rawMode), 0, 2); // 0 Off, 1 Slow, 2 Mag
    const labels = ['Off', 'Slowdown', 'Magnetism'];
    const tones = [muted, blue, mint];
    const tone = tones[mode];
    const s = str / 100;

    frame(g, 'Target bubble & aim ray', labels[mode], tone, 88);

    // Arena
    card(g, 20, 36, 244, 104, fade(muted, 0.25), WELL, 6);
    const tx = 186;
    const ty = 86;
    const bubbleR = 24 + s * 22;

    // Friction bubble (ghost when Off so strength slider still visibly changes arena)
    g.d(tx, ty, bubbleR, fade(mode === 0 ? muted : blue, mode === 0 ? 0.06 : 0.14));
    g.p(circle(tx, ty, bubbleR, 40), fade(mode === 0 ? muted : blue, mode === 0 ? 0.28 : 0.7), 1.1, [3, 3]);

    // Target core
    g.d(tx, ty, 13, fade(pink, 0.25));
    g.p(circle(tx, ty, 13, 32), pink, 1.3);
    g.d(tx, ty, 4, pink);

    // Raw aim ray (slightly above target)
    const sx = 34;
    const sy = 108;
    const ex = 248;
    const rawEy = 54;
    dashLine(g, sx, sy, ex, rawEy, fade(muted, 0.55), 1.2, [4, 3]);
    g.txt('Raw aim', 72, 88, fade(muted, 0.75), 7.2, 'center', 54);

    // Actual ray / sweep
    const pull = mode === 2 ? s : 0;
    const bentY = mix(rawEy, ty, pull * 0.88);
    if (mode === 2 && str > 0) {
      const curvePts = seq(28, (i) => {
        const u = i / 27;
        const x = mix(sx, ex, u);
        const yRaw = mix(sy, rawEy, u);
        const weight = clamp((u - 0.42) / 0.58);
        const y = mix(yRaw, ty + (yRaw - ty) * (1 - pull * 0.9), weight * weight);
        return [x, y];
      });
      g.p(curvePts, mint, 2.2);
      const rawAtT = mix(sy, rawEy, (tx - sx) / (ex - sx));
      miniArrow(g, tx, rawAtT + 3, tx, mix(rawAtT, ty, pull * 0.65), mint, 1.2, 3.8);
      if (str >= 60) g.glow(tx, ty, 14, fade(mint, 0.45));
    } else {
      g.p(
        [
          [sx, sy],
          [ex, rawEy],
        ],
        mode === 1 ? blue : white,
        1.8,
      );
    }

    // Reticle sweep ticks showing slowdown spacing across bubble
    const tickY = 126;
    g.p(
      [
        [38, tickY],
        [244, tickY],
      ],
      fade(muted, 0.25),
      1,
    );
    const slowFactor = mode === 1 ? 1 - s * 0.65 : 1;
    for (let i = 0; i <= 10; i++) {
      let u = i / 10;
      if (mode === 1 && str > 0) {
        // Compress ticks toward target x (~0.72)
        const d = u - 0.72;
        u = 0.72 + d * mix(1, abs(d) * 1.45, s * 0.75);
      }
      const rx = mix(42, 240, clamp(u));
      const inZone = abs(rx - tx) < bubbleR;
      g.d(rx, tickY, inZone && mode === 1 ? 2.5 : 2, inZone && mode === 1 ? blue : fade(white, 0.6));
    }
    g.txt(mode === 1 ? 'Sweep ticks bunch inside ring' : 'Uniform reticle sweep', 141, 134, muted, 7, 'center', 210);

    // Crosshair at ray end
    const cy = mode === 2 ? bentY : rawEy;
    g.d(ex - 4, cy, 4.5, fade(tone, 0.3));
    g.p(circle(ex - 4, cy, 4.5, 20), mode === 0 ? white : tone, 1.2);
    g.d(sx, sy, 3.5, white);

    // Right telemetry card
    card(g, 274, 36, 126, 104, fade(muted, 0.25), WELL, 6);
    segToggle(g, 282, 44, 110, 17, ['Off', 'Slow', 'Mag'], mode, tone, 7.2);

    g.txt(mode === 0 ? 'Strength (off)' : 'Assist strength', 284, 70, muted, 7.4, 'left', 106);
    meter(g, 284, 79, 80, 6, s, mode === 0 ? fade(muted, 0.5) : tone);
    tag(g, 392, 82, `${str}%`, white, 'right', 28);

    const sens = Math.round(slowFactor * 100);
    g.txt('Sensitivity', 284, 100, muted, 7.6, 'left', 66);
    tag(g, 392, 100, `${sens}%`, mode === 1 ? blue : white, 'right', 42);

    const pullDeg = (pull * 8.4).toFixed(1);
    g.txt('Ray pull', 284, 116, muted, 7.6, 'left', 66);
    tag(g, 392, 116, `${pullDeg}°`, mode === 2 ? mint : white, 'right', 42);

    g.txt(mode === 2 && str >= 60 ? 'Hits core' : 'Misses high', 337, 131, mode === 2 && str >= 60 ? mint : pink, 7.5, 'center', 106);

    if (mode === 0) return `Aim assist off (${str}% configured, bypassed)`;
    if (mode === 1) return `Slowdown ${str}%: ${sens}% stick speed inside bubble`;
    return `Magnetism ${str}%: ray bends ${pullDeg}° toward center`;
  },
);

// 5. Pseudo-Random Distribution
add(
  'Pseudo-Random Distribution|PRD|Bad-luck protection',
  'Ramp proc probability after consecutive misses to eliminate extreme dry streaks',
  'Explain pseudo random distribution PRD bad luck protection in games',
  'In true RNG, a 25% critical hit stays 25% on every swing, allowing frustratingly long dry streaks. Pseudo-random distribution (PRD) starts lower and adds a fixed increment C after each miss (P = C × n) until a proc fires and resets, keeping the same long-run average.',
  'How does PRD prevent endless unlucky misses without raising the average hit rate? Compare flat 25% RNG against ramping C × n probability.',
  [R('Miss streak', 1, 10, 4, '', 1), P('Model', 'True RNG|PRD', 1)],
  (g, rawN, rawModel) => {
    const n = clamp(Math.round(rawN), 1, 10);
    const isPrd = clamp(Math.round(rawModel), 0, 1) === 1;
    const C = 0.085; // ~25% true long-run average (0.08474 exact)
    const tone = isPrd ? mint : pink;

    frame(g, 'Proc chance vs attempt', isPrd ? 'PRD (C×n)' : 'True RNG', tone, 88);

    // Chart area
    card(g, 20, 36, 246, 104, fade(muted, 0.25), WELL, 6);
    const px = 38;
    const py = 50;
    const pw = 216;
    const ph = 70;
    g.p(
      [
        [px, py],
        [px, py + ph],
        [px + pw, py + ph],
      ],
      fade(muted, 0.4),
      1,
    );
    tag(g, 34, py, '100', fade(muted, 0.6), 'right', 18);
    tag(g, 34, py + ph * 0.75, '25', fade(muted, 0.6), 'right', 18);
    tag(g, 34, py + ph, '0', fade(muted, 0.6), 'right', 18);

    // Bars 1..12
    const bw = 13;
    const stepX = pw / 12;
    for (let k = 1; k <= 12; k++) {
      const pRng = 0.25;
      const pPrd = Math.min(1, C * k);
      const val = isPrd ? pPrd : pRng;
      const bx = px + (k - 0.5) * stepX - bw / 2 + 1;
      const bh = val * ph;
      const active = k === n;
      const isCap = isPrd && k === 12;
      g.r(
        bx,
        py + ph - bh,
        bw,
        bh,
        fade(active ? gold : isCap ? blue : tone, active ? 0.95 : k <= n ? 0.65 : 0.32),
        2,
        active ? white : null,
        active ? 1.2 : 0,
      );
      if (k % 2 === 1 || k === n || k === 12) {
        tag(g, bx + bw / 2, 130, `${k}`, active ? white : fade(muted, 0.65), 'center', 18);
      }
    }

    // Reference comparison line
    if (isPrd) {
      dashLine(g, px, py + ph * 0.75, px + pw, py + ph * 0.75, fade(pink, 0.75), 1.1, [3, 3]);
      g.txt('RNG 25%', px + 44, py + ph * 0.75 - 7, fade(pink, 0.85), 7, 'left', 48);
    } else {
      const rampPts = seq(12, (i) => {
        const k = i + 1;
        return [px + (k - 0.5) * stepX + 1, py + ph - Math.min(1, C * k) * ph];
      });
      g.p(rampPts, fade(mint, 0.65), 1.3, [3, 3]);
      g.txt('PRD ramp', px + pw - 48, py + 8, fade(mint, 0.85), 7, 'center', 54);
    }
    g.txt('12 = cap', px + pw - 4, py - 4, fade(blue, isPrd ? 0.9 : 0.4), 6.8, 'right', 46);

    // Right stats card
    card(g, 276, 36, 124, 104, fade(muted, 0.25), WELL, 6);
    const curP = isPrd ? Math.min(1, C * n) : 0.25;
    let missAll = 1;
    for (let k = 1; k <= n; k++) missAll *= 1 - (isPrd ? Math.min(1, C * k) : 0.25);

    g.txt(`Try #${n} (${n - 1} missed)`, 338, 49, muted, 7.8, 'center', 110);
    g.txt(`${Math.round(curP * 100)}%`, 338, 69, gold, 18, 'center', 100);
    g.txt('Next-hit chance', 338, 84, fade(muted, 0.8), 7.2, 'center', 106);

    g.txt('Still dry odds', 286, 102, muted, 7.2, 'left', 74);
    tag(g, 390, 102, `${(missAll * 100).toFixed(1)}%`, tone, 'right', 36);
    meter(g, 286, 110, 104, 6, missAll, tone);
    g.txt('Mean rate: ~25%', 338, 128, fade(white, 0.78), 7.3, 'center', 106);

    return `${isPrd ? 'PRD' : 'True RNG'} try ${n}: ${Math.round(curP * 100)}% chance (${(missAll * 100).toFixed(1)}% dry)`;
  },
);

// 6. Pity Timer
add(
  'Pity Timer|Guaranteed drop|Hard pity soft pity',
  'Cap worst-case loot streaks with a soft-pity ramp and hard-pity guarantee',
  'Explain pity timer soft pity and hard pity in gacha or loot systems',
  'A pity timer tracks consecutive failed pulls and eliminates unbounded bad luck. Soft pity sharply climbs the drop rate near the cap (for example after pull 65), while hard pity forces a 100% guaranteed rare drop at the cap (pull 80) and resets.',
  'How do loot tables guarantee a rare drop before players burn out? Track pull count across soft-pity ramp and the hard-pity cap.',
  [R('Pulls since hit', 0, 80, 50, '', 5), P('Pity', 'None|Soft + hard', 1)],
  (g, rawPulls, rawPity) => {
    const pulls = clamp(Math.round(rawPulls), 0, 80);
    const hasPity = clamp(Math.round(rawPity), 0, 1) === 1;
    const rateAt = (p) => {
      if (!hasPity) return 0.8;
      if (p < 65) return 0.8;
      if (p >= 80) return 100;
      return 0.8 + ((p - 64) / 16) * 99.2;
    };
    const rate = rateAt(pulls);
    const guaranteed = hasPity && pulls >= 80;
    const inSoft = hasPity && pulls >= 65 && pulls < 80;
    const tone = guaranteed ? gold : inSoft ? mint : hasPity ? blue : pink;
    const status = guaranteed ? 'Guaranteed!' : inSoft ? 'Soft pity' : hasPity ? 'Tracking' : 'No pity';

    frame(g, 'Drop counter & pity curve', status, tone, 92);

    // Top progress bar
    const mx = 22;
    const mw = 376;
    g.r(mx, 40, mw, 12, WELL, 6, fade(muted, 0.25), 0.9);
    if (hasPity) {
      const sx = mx + (65 / 80) * mw;
      g.r(sx, 41, mx + mw - sx - 1, 10, fade(gold, 0.2), 4);
    }
    if (pulls > 0) {
      g.r(mx, 40, Math.max(8, (pulls / 80) * mw), 12, tone, 6);
    }
    tag(g, mx, 60, '0', fade(muted, 0.65), 'left', 20);
    tag(g, mx + (65 / 80) * mw, 60, '65 soft', hasPity ? gold : fade(muted, 0.45), 'center', 48);
    tag(g, mx + mw, 60, '80 cap', hasPity ? white : fade(muted, 0.45), 'right', 42);
    g.txt(`Pulls: ${pulls} / 80`, 210, 60, white, 7.6, 'center', 90);

    // Bottom-left rate curve
    card(g, 20, 70, 232, 70, fade(muted, 0.25), WELL, 6);
    const px = 38;
    const py = 80;
    const pw = 202;
    const ph = 42;
    g.p(
      [
        [px, py],
        [px, py + ph],
        [px + pw, py + ph],
      ],
      fade(muted, 0.4),
      1,
    );
    tag(g, 34, py, '100', fade(muted, 0.6), 'right', 18);
    tag(g, 34, py + ph, '0', fade(muted, 0.6), 'right', 18);

    const flatPts = [
      [px, py + ph - 0.008 * ph],
      [px + pw, py + ph - 0.008 * ph],
    ];
    const pityPts = seq(41, (i) => {
      const p = i * 2;
      const r = p < 65 ? 0.8 : p >= 80 ? 100 : 0.8 + ((p - 64) / 16) * 99.2;
      return [px + (p / 80) * pw, py + ph - (r / 100) * ph];
    });
    g.p(hasPity ? flatPts : pityPts, fade(hasPity ? pink : gold, 0.35), 1.1, [3, 3]);
    g.p(hasPity ? pityPts : flatPts, tone, 2.2);

    const cx = px + (pulls / 80) * pw;
    const cy = py + ph - (rate / 100) * ph;
    dashLine(g, cx, py, cx, py + ph, fade(white, 0.25), 0.9, [2, 2]);
    handle(g, cx, cy, tone);
    g.txt('Drop rate (%)', 139, 132, muted, 7.2, 'center', 90);

    // Bottom-right drop badge card
    card(g, 262, 70, 138, 70, guaranteed ? gold : fade(muted, 0.25), guaranteed ? fade(gold, 0.14) : WELL, 6);
    if (guaranteed) {
      g.glow(331, 98, 28, fade(gold, 0.45));
      pill(g, 280, 78, 102, 16, '5★ GUARANTEED', gold, ink, 7.6);
      g.txt('100%', 331, 108, gold, 15, 'center', 90);
      g.txt('Hard pity reached', 331, 126, white, 7.2, 'center', 120);
    } else {
      g.txt('Next-pull rate', 331, 82, muted, 7.4, 'center', 110);
      g.txt(`${rate < 10 ? rate.toFixed(1) : Math.round(rate)}%`, 331, 103, tone, 17, 'center', 100);
      const rem = hasPity ? `${80 - pulls} left to hard cap` : 'Unbounded streak risk';
      g.txt(rem, 331, 125, hasPity ? muted : pink, 7.2, 'center', 126);
    }

    if (guaranteed) return 'Pull 80/80: hard pity reached · 100% guaranteed!';
    return `Pull ${pulls}/80 (${hasPity ? 'pity on' : 'no pity'}): ${rate < 10 ? rate.toFixed(1) : Math.round(rate)}% drop rate`;
  },
);

// 7. Diminishing Returns
add(
  'Diminishing Returns|DR scaling|Soft cap curve',
  'Bend raw stat growth along a hyperbolic curve so stacking never reaches immunity',
  'Explain diminishing returns armor scaling formula x divided by x plus k',
  'Diminishing returns (such as armor reduction x / (x + k)) give steep early gains and progressively smaller percentage-point gains as you stack more stat. Unlike linear scaling, which breaks at 100% immunity, a soft cap rewards balanced builds.',
  'Why stop stacking one stat past its soft cap? Compare linear scaling with x / (x + k) and inspect the marginal gain of the next +100 points.',
  [R('Raw stat', 0, 500, 200, 'pts', 25), P('Curve', 'Linear|Soft cap', 1)],
  (g, rawX, rawCurve) => {
    const x = clamp(Math.round(rawX), 0, 500);
    const isSoft = clamp(Math.round(rawCurve), 0, 1) === 1;
    const k = 200;
    const soft = (v) => (100 * v) / (v + k);
    const lin = (v) => Math.min(100, v * 0.5); // matches initial slope 100/k = 0.5%/pt
    const fn = isSoft ? soft : lin;
    const val = fn(x);
    const nextVal = fn(x + 100);
    const delta = nextVal - val;
    const tone = isSoft ? mint : pink;

    frame(g, 'Armor damage reduction curve', isSoft ? 'Soft cap' : 'Linear', tone, 82);

    // Left plot
    card(g, 20, 36, 228, 104, fade(muted, 0.25), WELL, 6);
    const px = 40;
    const py = 50;
    const pw = 194;
    const ph = 68;
    g.p(
      [
        [px, py],
        [px, py + ph],
        [px + pw, py + ph],
      ],
      fade(muted, 0.45),
      1,
    );
    dashLine(g, px, py, px + pw, py, fade(pink, 0.28), 0.9, [2, 3]);
    dashLine(g, px, py + ph / 2, px + pw, py + ph / 2, fade(muted, 0.16), 0.8, [2, 3]);
    tag(g, 36, py, '100', fade(muted, 0.65), 'right', 20);
    tag(g, 36, py + ph / 2, '50', fade(muted, 0.65), 'right', 20);
    tag(g, 36, py + ph, '0', fade(muted, 0.65), 'right', 20);

    const sx = (v) => px + (Math.min(500, v) / 500) * pw;
    const sy = (p) => py + ph - (p / 100) * ph;

    const linPts = seq(41, (i) => {
      const v = i * 12.5;
      return [sx(v), sy(lin(v))];
    });
    const softPts = seq(41, (i) => {
      const v = i * 12.5;
      return [sx(v), sy(soft(v))];
    });
    g.p(isSoft ? linPts : softPts, fade(isSoft ? pink : mint, 0.32), 1.2, [3, 3]);
    g.p(isSoft ? softPts : linPts, tone, 2.2);

    // Highlight +100 bracket if within 500
    const x2 = Math.min(500, x + 100);
    if (x2 > x) {
      g.r(sx(x), sy(fn(x2)), sx(x2) - sx(x), sy(val) - sy(fn(x2)), fade(gold, 0.25), 1);
      dashLine(g, sx(x2), sy(fn(x2)), sx(x2), py + ph, fade(gold, 0.45), 0.9, [2, 2]);
      g.d(sx(x2), sy(fn(x2)), 2.8, gold);
    }
    dashLine(g, sx(x), sy(val), sx(x), py + ph, fade(white, 0.3), 0.9, [2, 2]);
    handle(g, sx(x), sy(val), tone);

    g.txt('100% cap', px + pw - 2, py + 8, fade(pink, isSoft ? 0.5 : 0.9), 6.8, 'right', 54);
    g.txt(`Stat: ${x} pts`, px + pw / 2, 130, muted, 7.6, 'center', 100);

    // Right readout card
    card(g, 258, 36, 142, 104, fade(muted, 0.25), WELL, 6);
    tag(g, 329, 48, isSoft ? 'x / (x + 200)' : 'min(100%, 0.5x)', fade(muted, 0.9), 'center', 124);
    g.txt(`${val.toFixed(1)}% DR`, 329, 69, tone, 15, 'center', 126);
    meter(g, 270, 82, 118, 6, val / 100, tone);

    g.txt('Next +100 pts', 270, 101, muted, 7.4, 'left', 74);
    tag(g, 388, 101, `+${delta.toFixed(1)}%`, gold, 'right', 44);
    meter(g, 270, 109, 118, 5, delta / 50, gold);

    const note = isSoft ? 'Never hits 100% immune' : x >= 200 ? 'Broken: 100% immune!' : 'Hits immunity at 200';
    g.txt(note, 329, 128, !isSoft && x >= 200 ? pink : muted, 7.3, 'center', 128);

    return `${isSoft ? 'Soft cap' : 'Linear'} ${x} pts -> ${val.toFixed(1)}% DR (+${delta.toFixed(1)}% / +100)`;
  },
);

// 8. Diegetic UI
add(
  'Diegetic UI|In-world HUD|World-space meter',
  'Embed status meters directly inside the game world instead of floating corner overlays',
  'Explain diegetic UI versus non-diegetic corner HUD in games',
  'Diegetic UI displays player status (such as health, oxygen, or ammo) on objects that exist inside the fictional world, like a glowing suit spine or weapon gauge. Both the player and the character can read it, keeping eyes on the action instead of screen corners.',
  'Should status float in screen corners or live on the character gear? Toggle between a corner HUD and a diegetic rig meter to compare eye focus.',
  [P('Style', 'Corner HUD|Diegetic', 1), R('Charge', 0, 100, 75, '%', 5)],
  (g, rawStyle, rawCharge) => {
    const diegetic = clamp(Math.round(rawStyle), 0, 1) === 1;
    const ch = clamp(Math.round(rawCharge), 0, 100);
    const tone = ch >= 50 ? mint : ch >= 25 ? gold : pink;

    frame(g, 'Viewport status presentation', diegetic ? 'Diegetic rig' : 'Corner HUD', diegetic ? mint : blue, 96);

    // Viewport
    const vx = 20;
    const vy = 36;
    const vw = 252;
    const vh = 104;
    clip(
      g,
      vx,
      vy,
      vw,
      vh,
      () => {
        g.r(vx, vy, vw, vh, g.grad(vx, vy, vx, vy + vh, '#0c1324', '#18243e'));
        // Perspective corridor lines
        const cx = vx + 126;
        const cy = vy + 46;
        [
          [vx, vy],
          [vx + vw, vy],
          [vx, vy + vh],
          [vx + vw, vy + vh],
        ].forEach(([ex, ey]) => {
          g.p(
            [
              [cx, cy],
              [ex, ey],
            ],
            fade(blue, 0.16),
            1,
          );
        });
        g.r(cx - 28, cy - 22, 56, 44, '#0a101d', 3, fade(blue, 0.25), 1);
        g.glow(cx, cy, 24, fade(blue, 0.18));

        // Character silhouette (back-3/4 view holding rifle)
        const px = vx + 124;
        const py = vy + 104;
        // Legs
        g.r(px - 14, py - 24, 11, 24, '#1b2640', 3);
        g.r(px + 3, py - 24, 11, 24, '#1b2640', 3);
        // Armored torso
        g.r(px - 18, py - 60, 36, 40, '#223050', 8, fade(blue, 0.35), 1);
        // Helmet
        g.d(px, py - 69, 12, '#28385c');
        g.r(px - 8, py - 73, 16, 4, fade(blue, 0.55), 2);
        // Rifle angled right
        g.r(px + 14, py - 48, 34, 8, '#2b3a5c', 2.5, fade(muted, 0.35), 0.9);
        g.r(px + 44, py - 47, 10, 5, '#1b253d', 1.5);

        // Diegetic glowing spine + rifle strip (lit only in diegetic mode)
        const segs = 5;
        const lit = Math.ceil((ch / 100) * segs);
        if (diegetic && ch > 0) g.glow(px, py - 42, 22, fade(tone, 0.32));
        for (let i = 0; i < segs; i++) {
          const on = diegetic && i < lit;
          const sy = py - 28 - i * 6.4;
          g.r(px - 3.5, sy - 4, 7, 4.4, on ? tone : '#101829', 1.2, fade(on ? white : muted, on ? 0.5 : 0.2), 0.6);
        }
        // Rifle ammo strip
        const rw = diegetic ? (ch / 100) * 20 : 0;
        g.r(px + 20, py - 46, 20, 3.2, '#0f1626', 1.2);
        if (rw > 0) g.r(px + 20, py - 46, Math.max(2, rw), 3.2, tone, 1.2);

        if (diegetic) {
          // Focus ring right around center action
          g.p(circle(px + 8, py - 44, 34, 36), fade(mint, 0.35), 1, [3, 3]);
          g.txt('Eyes stay here', px + 8, vy + 18, fade(mint, 0.9), 7.2, 'center', 90);
        } else {
          // Floating corner HUD overlays
          g.r(vx + 8, vy + 8, 78, 22, fade(ink, 0.85), 4, fade(blue, 0.55), 0.9);
          g.txt('RIG', vx + 14, vy + 15, muted, 6.4, 'left', 24);
          tag(g, vx + 80, vy + 15, `${ch}%`, tone, 'right', 30);
          meter(g, vx + 14, vy + 21, 66, 4.5, ch / 100, tone);

          const ammo = Math.round((ch / 100) * 20);
          g.r(vx + vw - 70, vy + vh - 26, 62, 18, fade(ink, 0.85), 4, fade(blue, 0.55), 0.9);
          tag(g, vx + vw - 39, vy + vh - 17, `${ammo} / 20`, tone, 'center', 54);

          // Gaze jump dashed lines from center to corners
          dashLine(g, px, py - 46, vx + 52, vy + 31, fade(pink, 0.55), 1, [2, 3]);
          dashLine(g, px + 18, py - 42, vx + vw - 46, vy + vh - 27, fade(pink, 0.55), 1, [2, 3]);
          g.txt('Gaze jump', vx + 68, vy + 52, fade(pink, 0.85), 6.8, 'center', 52);
        }
      },
      6,
    );
    g.r(vx, vy, vw, vh, null, 6, fade(muted, 0.35), 1);

    // Right comparison card
    card(g, 282, 36, 118, 104, fade(muted, 0.25), WELL, 6);
    g.txt('Charge level', 341, 49, muted, 7.6, 'center', 100);
    g.txt(`${ch}%`, 341, 67, tone, 15, 'center', 90);
    meter(g, 294, 79, 94, 5.5, ch / 100, tone);

    g.txt('Gaze:', 292, 98, muted, 7.3, 'left', 36);
    g.txt(diegetic ? 'On rig' : 'Corners', 390, 98, diegetic ? mint : pink, 7.3, 'right', 62);
    g.txt('Edges:', 292, 113, muted, 7.3, 'left', 38);
    g.txt(diegetic ? 'Clean' : 'Overlaid', 390, 113, diegetic ? mint : blue, 7.3, 'right', 62);
    g.txt('Read:', 292, 128, muted, 7.3, 'left', 36);
    g.txt(diegetic ? 'Glance' : 'Exact #', 390, 128, white, 7.3, 'right', 62);

    return `${diegetic ? 'Diegetic' : 'Corner HUD'} at ${ch}% charge: ${diegetic ? 'clean edges, on-rig' : 'exact overlay'}`;
  },
);

// 9. Dynamic Difficulty Adjustment
add(
  'Dynamic Difficulty Adjustment|DDA|Adaptive difficulty|Director AI',
  'Adjust enemy pressure and supply drops to keep players inside the flow band',
  'Explain dynamic difficulty adjustment DDA and AI director in games',
  'Dynamic difficulty adjustment (DDA) monitors player telemetry such as health, misses, or deaths and quietly tunes spawn intensity and pickups. Its goal is to steer players out of boredom or frustration and back into the engaged middle flow band.',
  'How does a Director AI prevent boredom and overload? Compare fixed pacing against adaptive DDA as player health rises or falls.',
  [R('Player HP', 10, 100, 35, '%', 5), P('Director', 'Fixed|Adaptive DDA', 1)],
  (g, rawHp, rawDir) => {
    const hp = clamp(Math.round(rawHp), 10, 100);
    const adaptive = clamp(Math.round(rawDir), 0, 1) === 1;
    const rawStress = clamp(108 - hp * 0.96, 8, 96);
    const jitter = [0, 4, -3, 5, -2, 3];
    const fixedPts = seq(6, (i) => clamp(rawStress + jitter[i], 8, 96));
    const ddaPts = seq(6, (i) => clamp(mix(fixedPts[i], 50, (i / 5) * 0.85), 8, 96));
    const activePts = adaptive ? ddaPts : fixedPts;
    const endStress = activePts[5];
    const inFlow = endStress >= 35 && endStress <= 65;

    const enemies = adaptive ? clamp(Math.round(1 + (hp / 100) * 5), 1, 6) : 4;
    const medkits = adaptive ? (hp <= 30 ? 3 : hp <= 55 ? 2 : hp <= 80 ? 1 : 0) : 1;
    const tone = inFlow ? mint : endStress > 65 ? pink : blue;
    const status = inFlow ? 'In flow' : endStress > 65 ? 'Overload' : 'Boredom';

    frame(g, '6-encounter stress pacing', status, tone, 88);

    // Graph card
    card(g, 20, 36, 236, 104, fade(muted, 0.25), WELL, 6);
    const px = 38;
    const py = 50;
    const pw = 204;
    const ph = 68;

    // Flow band [35..65]
    const sy = (v) => py + ph - (v / 100) * ph;
    g.r(px, sy(65), pw, sy(35) - sy(65), fade(mint, 0.14), 2);
    dashLine(g, px, sy(65), px + pw, sy(65), fade(mint, 0.45), 0.9, [3, 3]);
    dashLine(g, px, sy(35), px + pw, sy(35), fade(mint, 0.45), 0.9, [3, 3]);
    g.txt('Flow band', px + pw - 4, sy(50), fade(mint, 0.7), 7, 'right', 56);
    g.txt('Overload', px + 4, py + 6, fade(pink, 0.65), 6.8, 'left', 48);
    g.txt('Boredom', px + 4, py + ph - 6, fade(blue, 0.65), 6.8, 'left', 48);

    g.p(
      [
        [px, py],
        [px, py + ph],
        [px + pw, py + ph],
      ],
      fade(muted, 0.4),
      1,
    );

    const toXY = (arr) => arr.map((v, i) => [px + 10 + (i / 5) * (pw - 20), sy(v)]);
    g.p(toXY(adaptive ? fixedPts : ddaPts), fade(muted, 0.35), 1.2, [3, 3]);
    const lineXY = toXY(activePts);
    g.p(lineXY, tone, 2.2);
    lineXY.forEach(([x, y], i) => {
      g.d(x, y, i === 5 ? 3.8 : 2.6, i === 5 ? white : tone);
      tag(g, x, 130, `E${i + 1}`, fade(muted, 0.7), 'center', 20);
    });

    // Right Director AI card
    card(g, 266, 36, 134, 104, fade(muted, 0.25), WELL, 6);
    g.txt('Player HP', 276, 48, muted, 7.3, 'left', 56);
    tag(g, 390, 48, `${hp}%`, hp <= 30 ? pink : hp <= 60 ? gold : mint, 'right', 36);
    meter(g, 276, 55, 114, 5.5, hp / 100, hp <= 30 ? pink : hp <= 60 ? gold : mint);

    g.txt('Enemy spawn', 276, 74, muted, 7.3, 'left', 70);
    tag(g, 390, 74, `${enemies} / 6`, enemies >= 5 ? pink : blue, 'right', 36);
    for (let i = 0; i < 6; i++) {
      g.r(276 + i * 19.5, 81, 15, 7, i < enemies ? (enemies >= 5 ? pink : blue) : '#1a2338', 2);
    }

    g.txt('Medkit drops', 276, 102, muted, 7.3, 'left', 70);
    tag(g, 390, 102, `${medkits}`, mint, 'right', 20);
    for (let i = 0; i < 3; i++) {
      const kx = 286 + i * 24;
      const ky = 114;
      const on = i < medkits;
      g.r(kx - 7, ky - 5, 14, 10, on ? fade(mint, 0.22) : '#141c2e', 2, on ? mint : fade(muted, 0.25), 0.9);
      if (on) {
        g.r(kx - 1.2, ky - 3, 2.4, 6, mint, 0.5);
        g.r(kx - 3, ky - 1.2, 6, 2.4, mint, 0.5);
      }
    }

    const action = !adaptive ? 'Fixed pacing' : hp <= 40 ? 'Easing pressure' : hp >= 70 ? 'Ramping tension' : 'Steady pace';
    g.txt(action, 333, 130, adaptive ? tone : muted, 7.3, 'center', 118);

    return `${adaptive ? 'Adaptive DDA' : 'Fixed'} at ${hp}% HP: ${enemies} enemies, ${medkits} medkits`;
  },
);

// 10. Metroidvania Gating
add(
  'Metroidvania Gating|Ability gating|Lock-and-key progression',
  'Unlock interconnected map loops as new movement abilities clear environmental gates',
  'Explain metroidvania ability gating and lock and key level design',
  'Metroidvania maps use movement abilities (like double jump or dash) as permanent keys. Players see blocked ledges and gaps early, explore side branches to earn an ability, then backtrack to open deeper zones and shortcut loops.',
  'How do new abilities transform dead ends into an interconnected loop? Toggle unlocked abilities and highlight reachable rooms on the mini-map.',
  [P('Unlocked ability', 'None|Double jump|Dash + jump', 0), P('Highlight', 'Map|Reachable', 1)],
  (g, rawAb, rawHi) => {
    const ab = clamp(Math.round(rawAb), 0, 2); // 0 none, 1 jump, 2 dash+jump
    const hiReach = clamp(Math.round(rawHi), 0, 1) === 1;
    const abNames = ['No abilities', 'Double jump', 'Dash + jump'];

    const rooms = [
      { id: 'hub', name: 'Hub', x: 108, y: 98, w: 58, h: 28, req: 0, col: blue },
      { id: 'crypt', name: 'Crypt', x: 30, y: 98, w: 58, h: 28, req: 0, col: lilac },
      { id: 'garden', name: 'Garden', x: 186, y: 98, w: 58, h: 28, req: 0, col: mint },
      { id: 'belfry', name: 'Belfry', x: 108, y: 48, w: 58, h: 28, req: 1, col: gold },
      { id: 'spire', name: 'Spire', x: 30, y: 48, w: 58, h: 28, req: 1, col: blue },
      { id: 'vault', name: 'Vault', x: 186, y: 48, w: 58, h: 28, req: 2, col: pink },
    ];
    const openCount = rooms.filter((r) => ab >= r.req).length;
    const tone = ab === 2 ? mint : ab === 1 ? gold : blue;

    frame(g, 'Interconnected room graph', `${openCount} / 6 open`, tone, 86);

    // Map card
    card(g, 20, 36, 236, 104, fade(muted, 0.25), WELL, 6);

    // Edges: [x1, y1, x2, y2, req, gateLabel]
    const edges = [
      [88, 112, 108, 112, 0, ''], // Crypt - Hub
      [166, 112, 186, 112, 0, ''], // Hub - Garden
      [137, 98, 137, 76, 1, 'J'], // Hub - Belfry (high ledge)
      [88, 62, 108, 62, 1, ''], // Spire - Belfry
      [59, 76, 59, 98, 1, ''], // Spire - Crypt (west loop)
      [166, 62, 186, 62, 2, 'D'], // Belfry - Vault (lava gap)
      [215, 76, 215, 98, 2, 'D'], // Vault - Garden (east shortcut)
    ];

    edges.forEach(([x1, y1, x2, y2, req, badge]) => {
      const unlocked = ab >= req;
      const col = unlocked ? (hiReach ? mint : fade(white, 0.7)) : fade(muted, hiReach ? 0.22 : 0.4);
      g.p(
        [
          [x1, y1],
          [x2, y2],
        ],
        col,
        unlocked ? 2.6 : 1.4,
        unlocked ? [] : [3, 2],
      );
      if (badge) {
        const mx = (x1 + x2) / 2;
        const my = (y1 + y2) / 2;
        const gCol = req === 1 ? gold : pink;
        if (!unlocked) {
          g.d(mx, my, 6.2, WELL);
          lockIcon(g, mx, my + 0.4, gCol, false);
        } else {
          g.d(mx, my, 5.2, gCol);
          tag(g, mx, my + 0.3, badge, ink, 'center', 10);
        }
      }
    });

    // Rooms
    rooms.forEach((rm) => {
      const ok = ab >= rm.req;
      let fill = fade(rm.col, 0.22);
      let stroke = fade(rm.col, 0.85);
      let fg = white;
      if (hiReach) {
        fill = ok ? fade(mint, 0.2) : '#101624';
        stroke = ok ? mint : fade(muted, 0.25);
        fg = ok ? white : fade(muted, 0.45);
      } else if (!ok) {
        fill = fade(rm.col, 0.1);
        stroke = fade(rm.col, 0.4);
        fg = fade(muted, 0.7);
      }
      g.r(rm.x, rm.y, rm.w, rm.h, fill, 5, stroke, ok ? 1.3 : 0.9);
      g.txt(rm.name, rm.x + rm.w / 2, rm.y + rm.h / 2 + 0.3, fg, 8, 'center', rm.w - 10);
      if (rm.id === 'hub') {
        g.d(rm.x + 8, rm.y + 8, 2.4, white);
      }
    });

    g.txt(hiReach ? 'Reachable filter on' : 'Zone biome view', 138, 134, muted, 6.9, 'center', 130);

    // Right status card
    card(g, 266, 36, 134, 104, fade(muted, 0.25), WELL, 6);
    g.txt(abNames[ab], 333, 49, white, 8.6, 'center', 118);
    meter(g, 278, 59, 110, 6, openCount / 6, tone);

    const gates = [
      ['High ledge', 'J · Jump', ab >= 1, gold],
      ['Lava / wall', 'D · Dash', ab >= 2, pink],
    ];
    gates.forEach(([name, key, ok, col], i) => {
      const gy = 80 + i * 20;
      g.r(276, gy - 8, 114, 16, fade(ok ? col : muted, ok ? 0.14 : 0.08), 4, fade(ok ? col : muted, ok ? 0.6 : 0.22), 0.8);
      g.txt(name, 284, gy, ok ? white : muted, 7.2, 'left', 58);
      tag(g, 384, gy, ok ? 'OPEN' : key, ok ? mint : col, 'right', 48);
    });

    const loopTxt = ab === 0 ? 'Loops: dead ends' : ab === 1 ? 'Loops: west loop' : 'Loops: full shortcut';
    g.txt(loopTxt, 333, 128, tone, 7.3, 'center', 120);

    return `${abNames[ab]}: ${openCount}/6 rooms open (${ab === 2 ? 'full loop' : ab === 1 ? 'Vault locked' : 'gated'})`;
  },
);
