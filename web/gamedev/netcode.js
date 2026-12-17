import {
  collection,
  R,
  P,
  clamp,
  mix,
  seq,
  tau,
  cos,
  sin,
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
  meter,
  dashLine,
  circle,
  clip,
} from './kit.js';

const add = collection('gamedev', 'Multiplayer & netcode');

function frame(g, title, status, tone, statusW = 124) {
  card(g, 10, 8, 400, 140, fade(muted, 0.35), '#11192b', 9);
  g.txt(title, 20, 22, white, 9.6, 'left', 370 - statusW);
  pill(g, 400 - statusW, 14, statusW, 16, status, tone, ink, 7.4);
}

function miniArrow(g, x1, y1, x2, y2, color, w = 1.5, head = 4.8) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  if (dx * dx + dy * dy < 1) return;
  g.p(
    [
      [x1, y1],
      [x2, y2],
    ],
    color,
    w,
  );
  const a = Math.atan2(dy, dx);
  g.p(
    [
      [x2, y2],
      [x2 - head * cos(a + 0.52), y2 - head * sin(a + 0.52)],
      [x2 - head * cos(a - 0.52), y2 - head * sin(a - 0.52)],
    ],
    color,
    0,
  );
}

function dashArrow(g, x1, y1, x2, y2, color, w = 1.2, head = 4.4) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  if (dx * dx + dy * dy < 1) return;
  dashLine(g, x1, y1, x2, y2, color, w, [3, 3]);
  const a = Math.atan2(dy, dx);
  g.p(
    [
      [x2, y2],
      [x2 - head * cos(a + 0.52), y2 - head * sin(a + 0.52)],
      [x2 - head * cos(a - 0.52), y2 - head * sin(a - 0.52)],
    ],
    color,
    0,
  );
}

function dashRect(g, x, y, w, h, color, fill = null, r = 5, lw = 1.1, dash = [3, 3]) {
  if (fill) g.r(x, y, w, h, fill, r);
  const { ctx } = g;
  ctx.save();
  ctx.setLineDash(dash);
  g.r(x, y, w, h, null, r, color, lw);
  ctx.restore();
}

function crossMark(g, cx, cy, r, color, w = 1.7) {
  g.d(cx, cy, r + 2.4, '#0b1020');
  g.p(
    [
      [cx - r, cy - r],
      [cx + r, cy + r],
    ],
    color,
    w,
  );
  g.p(
    [
      [cx + r, cy - r],
      [cx - r, cy + r],
    ],
    color,
    w,
  );
}

function checkMark(g, cx, cy, r, color, w = 1.6) {
  g.p(
    [
      [cx - r, cy + 0.2],
      [cx - r * 0.25, cy + r * 0.8],
      [cx + r, cy - r * 0.75],
    ],
    color,
    w,
  );
}

function avatar(g, x, y, r, color, ghost = false) {
  if (ghost) {
    g.p(circle(x, y, r, 24), color, 1.3, [3, 2]);
    return;
  }
  g.glow(x, y, r + 7, fade(color, 0.35));
  g.d(x, y, r, color);
  g.d(x, y, r * 0.42, ink);
}

function arcArrow(g, x1, y1, cx, cy, x2, y2, color, w = 1.4, dash = [], head = 4.6) {
  const pts = seq(20, (i) => {
    const t = i / 19;
    const u = 1 - t;
    return [u * u * x1 + 2 * u * t * cx + t * t * x2, u * u * y1 + 2 * u * t * cy + t * t * y2];
  });
  g.p(pts, color, w, dash);
  const a = Math.atan2(y2 - cy, x2 - cx);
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

// 1. Client-Side Prediction
add(
  'Client-Side Prediction|Local prediction|Input prediction',
  'Move the local avatar immediately instead of waiting a full round trip',
  'How does client-side prediction hide network latency in multiplayer games',
  'Client-side prediction runs local movement logic as soon as the player presses a key instead of stalling for the server reply. The avatar leads the last confirmed server state by up to one round-trip time, preserving crisp controls while awaiting authority.',
  'Does the player wait for a server reply before moving on screen? Apply local input immediately to the avatar while tracking unconfirmed lead for later validation.',
  [R('Latency (RTT)', 20, 240, 120, 'ms', 20), P('Prediction', 'Off|On', 1)],
  (g, rawRtt, rawPred) => {
    const rtt = Math.round(rawRtt);
    const pred = Math.round(rawPred) === 1;
    const frac = (rtt - 20) / 220;
    const leadU = Math.round(rtt * 0.4);
    const tone = pred ? mint : pink;

    frame(
      g,
      'Input-to-motion responsiveness',
      pred ? '0 ms local feel' : rtt + ' ms input lag',
      tone,
      112,
    );

    // Top world lane
    card(g, 18, 37, 384, 52, fade(muted, 0.3), '#0d1424', 7);
    g.r(26, 52, 26, 20, '#1b2640', 4, fade(blue, 0.7), 1);
    g.txt('->', 39, 62, blue, 8.6, 'center', 20, 'monospace');
    g.txt('hold', 39, 80, muted, 7, 'center', 28);

    const trackY = 64;
    g.r(68, trackY - 2, 318, 4, '#222c44', 2);
    const serverX = 112;
    const predX = mix(142, 352, frac);

    if (pred) {
      g.r(serverX, trackY - 2, predX - serverX, 4, fade(mint, 0.55), 2);
      avatar(g, serverX, trackY, 7, fade(blue, 0.8), true);
      avatar(g, predX, trackY, 7.5, mint, false);
      g.txt('Server ACK', serverX, 47, blue, 7.1, 'center', 64);
      g.txt('Predicted now', clamp(predX, 194, 344), 47, mint, 7.2, 'center', 84);
      g.txt('+' + leadU + ' u lead', clamp((serverX + predX) / 2, 168, 330), 80, mint, 6.8, 'center', 68);
    } else {
      dashLine(g, serverX, trackY, predX, trackY, fade(pink, 0.7), 1.4, [4, 3]);
      avatar(g, predX, trackY, 7, fade(muted, 0.65), true);
      avatar(g, serverX, trackY, 7.5, pink, false);
      g.txt('Frozen', serverX, 47, pink, 7.1, 'center', 54);
      g.txt('Intended pos', clamp(predX, 194, 344), 47, muted, 7.2, 'center', 80);
      g.txt('stalled ' + rtt + ' ms', clamp((serverX + predX) / 2, 168, 330), 80, pink, 6.8, 'center', 76);
    }

    // Bottom RTT timeline
    card(g, 18, 95, 384, 45, fade(muted, 0.3), '#0d1424', 7);
    g.txt('Perceived delay', 28, 111, muted, 7.2, 'left', 72);
    g.txt(pred ? '0 ms' : rtt + ' ms', 28, 125, tone, 9.2, 'left', 72, 'monospace');

    const barX = 112;
    const barW = 268;
    const barY = 117;
    const rttW = (rtt / 260) * barW;
    const halfW = rttW * 0.5;
    g.r(barX, barY - 3, barW, 6, '#222c44', 3);
    g.r(barX, barY - 3, halfW, 6, fade(blue, 0.75), 3);
    g.r(barX + halfW, barY - 3, halfW, 6, fade(gold, 0.75), 3);

    g.d(barX, barY, 3.6, white);
    g.d(barX + halfW, barY, 3, blue);
    g.d(barX + rttW, barY, 3.6, gold);

    g.txt('Press 0', barX, 105, white, 7, 'left', 44);
    g.txt('ACK ' + rtt + ' ms', clamp(barX + rttW, 178, 360), 105, gold, 7, 'center', 64);

    const renderX = pred ? barX : barX + rttW;
    g.d(renderX, barY, 5, tone);
    g.txt('Moves here', clamp(renderX, 134, 356), 131, tone, 7.1, 'center', 64);
    if (rtt >= 140) {
      g.txt('Srv ' + rtt / 2, barX + halfW, 131, blue, 6.6, 'center', 44);
    }

    return pred
      ? `RTT ${rtt} ms · moves in 0 ms, lead ${leadU} u awaiting ACK`
      : `RTT ${rtt} ms · avatar stalls ${rtt} ms until server ACK`;
  },
);

// 2. Server Reconciliation
add(
  'Server Reconciliation|State reconciliation|Rewind and replay',
  'Rewind to an authoritative snapshot and replay unacknowledged inputs',
  'How does server reconciliation fix misprediction without snapping back',
  'Server reconciliation corrects stale client predictions without throwing away recent player input. When an authoritative state arrives for an earlier tick, the client resets to it and immediately replays every newer buffered command forward to the present.',
  'Are unacknowledged inputs discarded when a server correction arrives? Store sequence-numbered inputs in a ring buffer, reset to the ACK tick, and replay newer entries.',
  [R('Mispredict drift', 10, 80, 40, 'px', 10), P('Mode', 'Snap|Reconcile', 1)],
  (g, rawDrift, rawMode) => {
    const drift = Math.round(rawDrift);
    const rec = Math.round(rawMode) === 1;
    const tone = rec ? mint : pink;

    frame(
      g,
      'Late ACK at T-3 · input replay',
      rec ? 'Replayed 3 inputs' : 'Lost 3 inputs',
      tone,
      110,
    );

    // Top input queue strip
    card(g, 18, 37, 384, 36, fade(muted, 0.3), '#0d1424', 7);
    g.txt('Input buffer', 28, 55, muted, 7.4, 'left', 58);

    const ticks = ['T-3', 'T-2', 'T-1', 'T0'];
    ticks.forEach((label, i) => {
      const bx = 94 + i * 62;
      const isAck = i === 0;
      const col = isAck ? gold : rec ? mint : pink;
      const bg = isAck ? fade(gold, 0.16) : rec ? fade(mint, 0.14) : fade(pink, 0.1);
      g.r(bx, 44, 48, 22, bg, 5, fade(col, isAck || rec ? 0.85 : 0.45), 1.1);
      g.txt(label + (isAck ? ' ACK' : ' ->'), bx + 24, 55, col, 7.2, 'center', 42, 'monospace');
      if (!isAck && !rec) {
        g.p(
          [
            [bx + 6, 48],
            [bx + 42, 62],
          ],
          fade(pink, 0.85),
          1.3,
        );
      }
      if (i < 3) {
        if (rec) miniArrow(g, bx + 49, 55, bx + 61, 55, mint, 1.3, 4);
        else dashLine(g, bx + 49, 55, bx + 61, 55, fade(muted, 0.4), 1, [2, 2]);
      }
    });

    g.txt(rec ? 're-applied' : 'discarded', 364, 49, tone, 7.1, 'center', 58);
    g.txt('drift ' + drift + ' px', 364, 61, gold, 6.9, 'center', 58, 'monospace');

    // Position track
    card(g, 18, 79, 384, 61, fade(muted, 0.3), '#0d1424', 7);
    const axisY = 113;
    g.r(34, axisY - 2, 352, 4, '#222c44', 2);

    const predT3 = 186;
    const hop = 52;
    const oldT0 = predT3 + hop * 3; // 342
    const authT3 = predT3 - drift * 1.15; // 174.5 down to 94

    // Ghost predicted T-3 and drift span
    avatar(g, predT3, axisY, 4.5, fade(muted, 0.55), true);
    g.r(authT3, axisY - 2, predT3 - authT3, 4, fade(gold, 0.7), 2);
    g.d(authT3, axisY, 5.5, gold);
    avatar(g, oldT0, axisY, 6.5, fade(blue, 0.75), true);

    if (rec) {
      arcArrow(g, oldT0, axisY - 7, (oldT0 + authT3) / 2, 82, authT3, axisY - 7, fade(gold, 0.85), 1.3, [3, 2]);
      for (let s = 0; s < 3; s++) {
        const sx = authT3 + s * hop;
        const ex = sx + hop;
        arcArrow(g, sx + 3, axisY - 1, (sx + ex) / 2, axisY - 16, ex - 3, axisY - 1, mint, 1.4, [], 3.8);
      }
      const finalX = authT3 + hop * 3;
      avatar(g, finalX, axisY, 7, mint, false);
      g.txt('Reconciled T0', clamp(finalX, 178, 344), 130, mint, 7.2, 'center', 76);
    } else {
      arcArrow(g, oldT0, axisY - 7, (oldT0 + authT3) / 2, 82, authT3, axisY - 7, pink, 1.7, [], 5);
      avatar(g, authT3, axisY, 7, pink, false);
      g.txt('Snapped back', clamp(authT3, 62, 220), 130, pink, 7.2, 'center', 74);
    }

    g.txt('Auth T-3', clamp(authT3, 52, 168), 91, gold, 7.1, 'center', 54);
    g.txt('Old T0', oldT0, 91, blue, 7.1, 'center', 48);

    return rec
      ? `Drift ${drift} px · rewound to T-3 and replayed 3 inputs`
      : `Drift ${drift} px · snapped to T-3, 3 inputs thrown away`;
  },
);

// 3. Entity Interpolation
add(
  'Entity Interpolation|Snapshot interpolation|Remote interpolation',
  'Smooth jerky remote entity updates by rendering slightly in the past',
  'Why does entity interpolation delay remote players by a snapshot buffer',
  'Servers broadcast snapshots at a low fixed rate such as 20 Hz, which makes raw remote motion teleport between ticks. Entity interpolation renders remote actors slightly behind the newest packet so the client can smoothly blend between two known snapshots.',
  'Are remote entities snapping on every incoming snapshot? Buffer incoming snapshots and render slightly in the past to interpolate between the two bracketing ticks.',
  [R('Buffer delay', 20, 140, 80, 'ms', 20), P('Mode', 'Raw snapshots|Interpolated', 1)],
  (g, rawDelay, rawMode) => {
    const delay = Math.round(rawDelay);
    const interp = Math.round(rawMode) === 1;
    const thin = delay < 50;
    const tone = !interp ? pink : thin ? gold : mint;

    frame(
      g,
      '20 Hz remote snapshots (50 ms)',
      !interp ? 'Staircase jumps' : thin ? 'Thin buffer (<1 tick)' : 'Smooth ' + delay + ' ms lag',
      tone,
      118,
    );

    // Graph card
    card(g, 18, 37, 260, 103, fade(muted, 0.3), '#0d1424', 7);
    const gx = 32;
    const gw = 232;
    const gyTop = 52;
    const gyBot = 120;
    const tMax = 250;
    const truePos = (t) => {
      const u = t / tMax;
      return clamp(0.08 + 0.82 * u + 0.1 * sin(u * tau * 0.9), 0.04, 0.96);
    };
    const toX = (t) => gx + (t / tMax) * gw;
    const toY = (p) => gyBot - p * (gyBot - gyTop);

    // Subtle horizontal grid
    [0.25, 0.5, 0.75].forEach((f) => {
      dashLine(g, gx, toY(f), gx + gw, toY(f), fade(muted, 0.14), 0.8, [2, 3]);
    });

    // Buffer window [now - delay, now]
    const renderT = tMax - delay;
    const winX = toX(renderT);
    const winW = toX(tMax) - winX;
    g.r(winX, gyTop - 2, winW, gyBot - gyTop + 4, fade(tone, interp ? 0.13 : 0.07), 2);
    dashLine(g, winX, gyTop - 2, winX, gyBot + 2, fade(tone, 0.85), 1.2, [3, 2]);

    // True curve (faint)
    const truePts = seq(40, (i) => {
      const t = (i / 39) * tMax;
      return [toX(t), toY(truePos(t))];
    });
    g.p(truePts, fade(muted, 0.32), 1.1, [3, 3]);

    // Discrete 50 ms snapshots
    const snaps = seq(6, (i) => i * 50);
    if (!interp) {
      const stair = [];
      for (let i = 0; i < snaps.length - 1; i++) {
        const y0 = toY(truePos(snaps[i]));
        const y1 = toY(truePos(snaps[i + 1]));
        stair.push([toX(snaps[i]), y0], [toX(snaps[i + 1]), y0], [toX(snaps[i + 1]), y1]);
      }
      g.p(stair, pink, 1.8);
    } else {
      const poly = snaps.map((t) => [toX(t), toY(truePos(t))]);
      g.p(poly, fade(mint, 0.45), 1.4);
      const renderedPts = seq(36, (i) => {
        const t = (i / 35) * renderT;
        const k = Math.min(4, Math.floor(t / 50));
        const f = (t - k * 50) / 50;
        const p = mix(truePos(k * 50), truePos((k + 1) * 50), f);
        return [toX(t), toY(p)];
      });
      g.p(renderedPts, tone, 2.2);
      const k = Math.min(4, Math.floor(renderT / 50));
      const f = (renderT - k * 50) / 50;
      const rp = mix(truePos(k * 50), truePos((k + 1) * 50), f);
      g.d(winX, toY(rp), 4.6, tone);
      g.d(winX, toY(rp), 1.8, ink);
    }

    snaps.forEach((t, i) => {
      g.d(toX(t), toY(truePos(t)), 2.8, blue);
      if (i % 2 === 0 || i === 5) {
        g.txt('S' + i, toX(t), 131, muted, 6.6, 'center', 20, 'monospace');
      }
    });

    g.txt('pos', gx + 2, 44, muted, 6.8, 'left', 26);
    g.txt('render -' + delay + 'ms', clamp(winX, 74, 224), 44, tone, 6.9, 'center', 72);

    // Right panel
    card(g, 286, 37, 116, 103, fade(muted, 0.3), '#0d1424', 7);
    g.txt('Motion trail', 344, 48, white, 7.6, 'center', 96);
    if (!interp) {
      seq(5, (i) => {
        g.d(302 + i * 21, 63, i === 4 ? 4.2 : 2.6, fade(pink, 0.35 + i * 0.16));
      });
    } else {
      const steps = thin ? 8 : 16;
      seq(steps, (i) => {
        const u = i / (steps - 1);
        g.d(302 + u * 84, 63, 2.2 + u * 2, fade(tone, 0.15 + u * 0.85));
      });
    }

    g.txt('Buffered ticks', 296, 82, muted, 7, 'left', 96);
    g.txt((delay / 50).toFixed(1) + ' ticks', 296, 95, blue, 8.8, 'left', 96, 'monospace');
    g.txt('Smoothness', 296, 110, muted, 7, 'left', 96);
    meter(g, 296, 119, 96, 6, !interp ? 0.18 : thin ? 0.56 : 0.94, tone);
    g.txt(interp ? 'between S_k, S_k+1' : 'holds latest snap', 344, 132, muted, 6.5, 'center', 102);

    return !interp
      ? `Raw 20 Hz snaps · teleports every 50 ms (${delay} ms unused)`
      : thin
        ? `Delay ${delay} ms < 50 ms tick · risks extrapolation stutter`
        : `Interpolated ${delay} ms behind · ${(delay / 50).toFixed(1)} ticks buffered`;
  },
);

// 4. Lag Compensation
add(
  'Lag Compensation|Server rewind|Hitbox rewind',
  'Rewind target hitboxes to the shooter view timestamp for fair hits',
  'How does server-side lag compensation validate shots on high-ping clients',
  'When a high-ping player fires at a moving target, the enemy has already moved ahead on the server. Lag compensation keeps a short ring buffer of past hitbox transforms, rewinds them to the shooter timestamp, tests the ray, and restores live positions.',
  'Do on-target shots miss moving enemies when player ping climbs? Record timestamped hitbox snapshots on the server and rewind them to the shot time during raycasts.',
  [R('Shooter ping', 20, 200, 100, 'ms', 20), P('Server rewind', 'Off|On', 1)],
  (g, rawPing, rawRewind) => {
    const ping = Math.round(rawPing);
    const rewind = Math.round(rawRewind) === 1;
    const tone = rewind ? mint : pink;
    const ticksBack = Math.round(ping / 20);

    frame(
      g,
      'Top-down hitscan · hitbox rewind',
      rewind ? 'HIT · rewound ' + ping + ' ms' : 'MISS · fired behind',
      tone,
      126,
    );

    // Top-down shooting range
    card(g, 18, 37, 384, 70, fade(muted, 0.3), '#0d1424', 7);
    const laneY = 58;
    const aimX = 148;
    const dx = (ping / 200) * 172;
    const nowX = aimX + dx;

    // Target motion track
    dashLine(g, 92, laneY, 370, laneY, fade(muted, 0.25), 1, [3, 3]);

    // History breadcrumb hitboxes
    for (let i = 1; i < ticksBack; i++) {
      const gx = aimX + (dx * i) / ticksBack;
      dashRect(g, gx - 9, laneY - 7, 18, 14, fade(muted, 0.35), null, 3, 0.9, [2, 2]);
    }

    // Client-seen / rewound hitbox at aimX
    if (rewind) {
      g.r(aimX - 11, laneY - 8, 22, 16, fade(mint, 0.26), 3, mint, 1.5);
      arcArrow(g, nowX, laneY + 9, (nowX + aimX) / 2, laneY + 26, aimX + 2, laneY + 9, mint, 1.3, [3, 2], 4.2);
    } else {
      dashRect(g, aimX - 11, laneY - 8, 22, 16, fade(gold, 0.7), fade(gold, 0.08), 3, 1.1, [3, 2]);
    }

    // Live server hitbox at nowX
    g.r(nowX - 11, laneY - 8, 22, 16, fade(blue, rewind ? 0.18 : 0.32), 3, fade(blue, rewind ? 0.65 : 1), 1.4);

    // Side labels (never overlap even at ping=20)
    g.txt(rewind ? 'Rewound' : 'Client view', aimX - 16, laneY, rewind ? mint : gold, 7.2, 'right', 64);
    g.txt('Server now', nowX + 16, laneY, blue, 7.2, 'left', 62);

    // Shooter and vertical shot beam
    const shootY = 96;
    g.p(
      [
        [aimX, shootY - 6],
        [aimX - 7, shootY + 5],
        [aimX + 7, shootY + 5],
      ],
      white,
      0,
    );
    g.txt('Shooter', aimX - 14, shootY, muted, 7, 'right', 46);

    if (rewind) {
      g.p(
        [
          [aimX, shootY - 6],
          [aimX, laneY + 8],
        ],
        mint,
        2,
      );
      g.glow(aimX, laneY + 8, 10, fade(mint, 0.7));
      g.d(aimX, laneY + 8, 3, white);
    } else {
      g.p(
        [
          [aimX, shootY - 6],
          [aimX, 41],
        ],
        pink,
        1.7,
        [4, 2],
      );
      crossMark(g, aimX, laneY, 4.2, pink, 1.7);
    }

    // Ring buffer bar
    card(g, 18, 113, 384, 27, fade(muted, 0.3), '#0d1424', 7);
    g.txt('History ring', 28, 126.5, muted, 7.2, 'left', 58);
    const slotW = 24;
    const gap = 3;
    const startX = 96;
    const targetSlot = 10 - ticksBack;
    seq(11, (i) => {
      const sx = startX + i * (slotW + gap);
      const isNow = i === 10;
      const isTarget = i === targetSlot;
      const col = isNow ? blue : isTarget ? (rewind ? mint : gold) : muted;
      const bg = isNow ? fade(blue, 0.25) : isTarget ? fade(col, 0.25) : '#131c31';
      g.r(sx, 118, slotW, 17, bg, 3.5, fade(col, isNow || isTarget ? 0.95 : 0.3), isTarget ? 1.3 : 0.9);
      const lbl = i === 10 ? 'T0' : '-' + (10 - i);
      g.txt(lbl, sx + slotW / 2, 126.5, isNow || isTarget ? white : muted, 6.4, 'center', 20, 'monospace');
    });

    return rewind
      ? `Ping ${ping} ms · rewound ${ticksBack} ticks to confirm fair hit`
      : `Ping ${ping} ms · no rewind, shot misses ${Math.round(dx * 0.4)} cm behind`;
  },
);

// 5. Rollback Netcode
add(
  'Rollback Netcode|GGPO|Speculative netcode',
  'Predict remote inputs and silently resimulate when packets disagree',
  'How does rollback netcode keep fighting games responsive online',
  'Rollback netcode runs local inputs with zero added delay while predicting that remote players repeat their last input. When a late packet reveals a different input, the engine loads an earlier saved state, applies the real input, and resimulates forward within one frame.',
  'Are you freezing local play whenever remote packets arrive late? Save lightweight frame states, predict remote inputs immediately, and rewind-resimulate only on mispredicts.',
  [R('Rollback depth', 1, 5, 3, 'fr', 1), P('Remote input', 'Matched|Changed', 1)],
  (g, rawDepth, rawMode) => {
    const depth = Math.round(rawDepth);
    const changed = Math.round(rawMode) === 1;
    const divIdx = 7 - depth; // 0-based index of frame F1..F8 whose actual input arrived at F8
    const tone = changed ? gold : mint;

    frame(
      g,
      'Speculative frame timeline (F1-F8)',
      changed ? 'Rollback ' + depth + ' fr' : 'Prediction hit · 0 fr',
      tone,
      118,
    );

    card(g, 18, 37, 384, 103, fade(muted, 0.3), '#0d1424', 7);
    const startX = 94;
    const cw = 34;
    const gap = 3;
    const colX = (i) => startX + i * (cw + gap);

    // Frame header
    seq(8, (i) => {
      g.txt('F' + (i + 1), colX(i) + cw / 2, 46, i === 7 ? white : muted, 6.8, 'center', 28, 'monospace');
    });

    // Row 1: P1 Local (0 added delay)
    g.txt('P1 Local', 26, 61, mint, 7.2, 'left', 60);
    seq(8, (i) => {
      g.r(colX(i), 53, cw, 16, fade(mint, 0.16), 3.5, fade(mint, 0.75), 1);
      g.txt('run', colX(i) + cw / 2, 61, mint, 6.5, 'center', 28, 'monospace');
    });

    // Row 2: P2 Predicted
    g.txt('P2 Predict', 26, 82, lilac, 7.2, 'left', 60);
    seq(8, (i) => {
      const confirmed = i < divIdx;
      const inWindow = i >= divIdx && i < 7;
      const col = confirmed ? blue : changed && inWindow ? gold : lilac;
      const bg = fade(col, confirmed ? 0.18 : 0.14);
      if (confirmed) g.r(colX(i), 74, cw, 16, bg, 3.5, fade(col, 0.8), 1);
      else dashRect(g, colX(i), 74, cw, 16, fade(col, 0.85), bg, 3.5, 1, [3, 2]);
      g.txt(confirmed ? '-> ok' : '-> ?', colX(i) + cw / 2, 82, col, 6.3, 'center', 30, 'monospace');
    });

    // Row 3: P2 Actual
    g.txt('P2 Actual', 26, 103, blue, 7.2, 'left', 60);
    seq(8, (i) => {
      const sx = colX(i);
      if (i < divIdx) {
        g.r(sx, 95, cw, 16, fade(blue, 0.18), 3.5, fade(blue, 0.75), 1);
        g.txt('-> ok', sx + cw / 2, 103, blue, 6.3, 'center', 30, 'monospace');
      } else if (i === divIdx) {
        const col = changed ? pink : mint;
        g.r(sx, 95, cw, 16, fade(col, 0.25), 3.5, col, 1.4);
        g.txt(changed ? '^ !' : '-> =', sx + cw / 2, 103, col, 6.6, 'center', 30, 'monospace');
      } else if (changed) {
        g.r(sx, 95, cw, 16, fade(gold, 0.16), 3.5, fade(gold, 0.85), 1);
        g.txt('resim', sx + cw / 2, 103, gold, 6.2, 'center', 30, 'monospace');
      } else {
        g.r(sx, 95, cw, 16, '#121a2d', 3.5, fade(muted, 0.22), 0.9);
        g.txt('...', sx + cw / 2, 103, muted, 6.4, 'center', 28, 'monospace');
      }
    });

    // Bottom rollback arc / summary
    const fromX = colX(7) + cw / 2;
    const toX = colX(divIdx) + cw / 2;
    if (changed) {
      arcArrow(g, fromX, 113, (fromX + toX) / 2, 132, toX, 113, gold, 1.5, [], 4.4);
      g.txt('Load F' + (divIdx + 1), 26, 128, gold, 7, 'left', 62);
      g.txt('Rewind F8 -> F' + (divIdx + 1) + ', resim ' + depth + ' fr', 240, 132, gold, 6.9, 'center', 220);
    } else {
      dashLine(g, toX, 119, fromX, 119, fade(mint, 0.65), 1.3, [3, 2]);
      g.d(toX, 119, 2.8, mint);
      g.d(fromX, 119, 2.8, mint);
      g.txt('0 rewind', 26, 128, mint, 7, 'left', 62);
      g.txt('F' + (divIdx + 1) + ' matched · ' + depth + ' fr window kept', 240, 131, mint, 6.9, 'center', 220);
    }

    return changed
      ? `Mismatch at F${divIdx + 1} · rolled back and resimulated ${depth} fr`
      : `Match at F${divIdx + 1} · ${depth} fr prediction kept, 0 local lag`;
  },
);

// 6. Delay-Based Netcode
add(
  'Delay-Based Netcode|Input delay netcode|Lockstep delay',
  'Hold local inputs in a fixed queue until all peer packets arrive',
  'Why does delay-based netcode feel sluggish or freeze on jitter spikes',
  'Delay-based lockstep buffers every local button press for a fixed number of frames so remote inputs can arrive for the same tick. Raising the delay adds constant input lag, while a jitter spike exceeding the queue stalls the simulation mid-frame.',
  'Does a single packet spike pause the entire game for every peer? Size the delay buffer for expected RTT and display stall warnings, or switch to rollback netcode.',
  [R('Input delay', 1, 6, 3, 'fr', 1), P('Network jitter', 'Calm|Spike', 0)],
  (g, rawDelay, rawJitter) => {
    const delay = Math.round(rawDelay);
    const spike = Math.round(rawJitter) === 1;
    const peerNeed = spike ? 7 : 2;
    const stallFr = Math.max(0, peerNeed - delay);
    const margin = Math.max(0, delay - peerNeed);
    const tone = stallFr > 0 ? pink : delay >= 5 ? gold : mint;

    frame(
      g,
      'Lockstep input queue & pacing',
      stallFr > 0 ? 'STALL · ' + stallFr + ' fr freeze' : 'Steady · ' + delay + ' fr lag',
      tone,
      118,
    );

    // Top input delay queue
    card(g, 18, 37, 384, 44, fade(muted, 0.3), '#0d1424', 7);
    g.r(26, 48, 28, 22, fade(blue, 0.18), 5, blue, 1.2);
    g.txt('A', 40, 59, white, 9, 'center', 18, 'monospace');
    miniArrow(g, 56, 59, 68, 59, blue, 1.4, 4);

    // 6-slot queue area
    const qx = 72;
    const sw = 28;
    const gap = 4;
    seq(6, (i) => {
      const sx = qx + i * (sw + gap);
      const active = i < delay;
      const col = active ? gold : muted;
      g.r(sx, 49, sw, 20, active ? fade(gold, 0.18) : '#121a2d', 4, fade(col, active ? 0.85 : 0.25), 1);
      g.txt(active ? 'F+' + (i + 1) : '-', sx + sw / 2, 59, active ? gold : fade(muted, 0.4), 6.6, 'center', 24, 'monospace');
    });

    const endQ = qx + delay * (sw + gap) - gap;
    miniArrow(g, endQ + 3, 59, 272, 59, stallFr > 0 ? pink : mint, 1.3, 4);

    // Execution gate
    g.r(274, 45, 52, 28, fade(tone, 0.16), 5, tone, 1.2);
    g.txt(stallFr > 0 ? 'WAIT' : 'RUN', 300, 53, tone, 7.2, 'center', 44, 'monospace');
    g.txt('F+' + delay, 300, 66, white, 6.8, 'center', 44, 'monospace');

    // Peer ETA badge
    const pCol = spike ? pink : blue;
    g.r(334, 45, 60, 28, fade(pCol, 0.16), 5, pCol, 1.1);
    g.txt('Peer ETA', 364, 53, muted, 6.6, 'center', 52);
    g.txt(peerNeed + ' fr', 364, 66, pCol, 7.6, 'center', 52, 'monospace');

    // Bottom 12-frame pacing bar
    card(g, 18, 87, 384, 53, fade(muted, 0.3), '#0d1424', 7);
    g.txt('Frame pace', 26, 102, white, 7.4, 'left', 56);
    g.txt('16.7 ms ea', 26, 114, muted, 6.7, 'left', 56);

    const fx = 88;
    const fw = 23;
    const fgap = 2.5;
    seq(12, (i) => {
      const sx = fx + i * (fw + fgap);
      const isStall = i >= 3 && i < 3 + stallFr;
      const col = isStall ? pink : mint;
      g.r(sx, 96, fw, 22, fade(col, isStall ? 0.24 : 0.15), 3.5, fade(col, 0.8), 1);
      g.txt(isStall ? '||' : 'OK', sx + fw / 2, 107, col, 6.5, 'center', 18, 'monospace');
    });

    const lagMs = Math.round(delay * 16.67);
    const stallMs = Math.round(stallFr * 16.67);
    g.txt('Local lag: ' + lagMs + ' ms (' + delay + ' fr)', 88, 130, gold, 7, 'left', 148);
    g.txt(
      stallFr > 0 ? 'Stall: ' + stallMs + ' ms (' + stallFr + ' fr)' : 'Jitter margin: +' + margin + ' fr',
      392,
      130,
      stallFr > 0 ? pink : mint,
      7,
      'right',
      148,
    );

    return stallFr > 0
      ? `Delay ${delay} fr < peer ${peerNeed} fr · stalls ${stallFr} fr (${stallMs} ms)`
      : `Delay ${delay} fr (${lagMs} ms lag) · +${margin} fr headroom, 0 stalls`;
  },
);

// 7. Authoritative Server
add(
  'Authoritative Server|Server authority|Anti-cheat authority',
  'Validate movement deltas on the server and clamp illegal positions',
  'Why should multiplayer games use an authoritative server instead of trusting clients',
  'In an authoritative model, clients send inputs or claims while the server owns canonical game state. If a modified client claims a teleport or speed-hack step beyond the allowed maximum delta, the server rejects the excess and clamps the actor back.',
  'Can a client write arbitrary coordinates directly into shared world state? Treat client packets as untrusted requests and validate every position delta on the server.',
  [R('Claimed speed', 2, 24, 16, 'm/s', 2), P('Authority', 'Client-trusted|Authoritative', 1)],
  (g, rawSpeed, rawAuth) => {
    const speed = Math.round(rawSpeed);
    const auth = Math.round(rawAuth) === 1;
    const maxSpeed = 10;
    const over = speed > maxSpeed;
    const applied = auth ? Math.min(speed, maxSpeed) : speed;
    const tone = !over ? mint : auth ? gold : pink;

    frame(
      g,
      'Movement gate · max 10 m/s',
      !over ? 'Valid move' : auth ? 'Clamped to 10 m/s' : 'EXPLOIT accepted',
      tone,
      118,
    );

    // Arena strip
    card(g, 18, 37, 384, 64, fade(muted, 0.3), '#0d1424', 7);
    const startX = 48;
    const scale = 13;
    const maxX = startX + maxSpeed * scale; // 178
    const claimX = startX + speed * scale; // 74..360
    const laneY = 72;

    // Legal vs illegal shaded zones
    g.r(startX, 55, maxX - startX, 32, fade(mint, 0.1), 4);
    g.r(maxX, 55, 392 - maxX, 32, fade(pink, 0.06), 4);
    dashLine(g, maxX, 53, maxX, 89, auth ? gold : fade(muted, 0.55), 1.4, [3, 2]);

    g.r(startX, laneY - 2, 340, 4, '#222c44', 2);
    g.d(startX, laneY, 4, white);

    if (!over) {
      g.r(startX, laneY - 2, claimX - startX, 4, fade(mint, 0.7), 2);
      avatar(g, claimX, laneY, 6.8, mint, false);
    } else if (auth) {
      g.r(startX, laneY - 2, maxX - startX, 4, fade(mint, 0.7), 2);
      dashArrow(g, maxX, laneY, claimX - 7, laneY, fade(pink, 0.65), 1.2, 4);
      avatar(g, claimX, laneY, 6.5, fade(pink, 0.8), true);
      crossMark(g, claimX, laneY, 3.6, pink, 1.5);
      arcArrow(g, claimX - 4, laneY - 7, (claimX + maxX) / 2, 49, maxX + 4, laneY - 7, gold, 1.4, [], 4.4);
      avatar(g, maxX, laneY, 7, gold, false);
    } else {
      g.r(startX, laneY - 2, claimX - startX, 4, fade(pink, 0.75), 2);
      avatar(g, claimX, laneY, 7.2, pink, false);
    }

    g.txt('Start', startX, 46, muted, 7, 'center', 36);
    g.txt(auth ? 'Max 10 m/s (shield)' : 'Max 10 (unchecked)', maxX, 46, auth ? gold : muted, 7, 'center', 96);
    g.txt(
      'Claim: ' + speed + ' m/s',
      clamp(claimX, 82, 348),
      93,
      over ? pink : mint,
      7,
      'center',
      78,
    );

    // Bottom validation pipeline
    card(g, 18, 107, 384, 33, fade(muted, 0.3), '#0d1424', 7);
    g.r(26, 113, 98, 21, fade(blue, 0.14), 5, fade(blue, 0.7), 1);
    g.txt('Client: ' + speed + ' m/s', 75, 123.5, blue, 7.4, 'center', 88, 'monospace');
    miniArrow(g, 126, 123.5, 140, 123.5, blue, 1.3, 4);

    const gateCol = auth ? mint : pink;
    pill(
      g,
      142,
      113,
      134,
      21,
      auth ? 'VERIFY delta <= 10' : 'BYPASS (trust client)',
      fade(gateCol, 0.2),
      gateCol,
      7.2,
      gateCol,
    );
    miniArrow(g, 278, 123.5, 292, 123.5, tone, 1.3, 4);

    g.r(294, 113, 100, 21, fade(tone, 0.16), 5, tone, 1.1);
    g.txt('World: ' + applied + ' m/s', 344, 123.5, tone, 7.4, 'center', 90, 'monospace');

    return !over
      ? `Claimed ${speed} m/s <= 10 m/s · ${auth ? 'verified' : 'accepted'}`
      : auth
        ? `Claimed ${speed} m/s · rejected excess, clamped to 10 m/s`
        : `Claimed ${speed} m/s · client trusted, ${speed - 10} m/s speed hack`;
  },
);

// 8. Tick Rate vs Frame Rate
add(
  'Tick Rate vs Frame Rate|Simulation tick|Server Hz',
  'Separate fixed simulation tick rate from client render frame rate',
  'What is the difference between server tick rate Hz and render FPS',
  'Tick rate (Hz) sets how often the server or simulation advances physics and network state. Frame rate (FPS) sets how often the GPU draws a new image. High FPS can stay silky even at 20 Hz ticks by interpolating between snapshots, though lower ticks add reaction delay.',
  'Is game physics speed or responsiveness tied directly to monitor FPS? Decouple fixed server ticks from render frames and interpolate visual transforms between snapshots.',
  [P('Server tick', '20 Hz|60 Hz|128 Hz', 1), P('Render FPS', '30 FPS|60 FPS|144 FPS', 2)],
  (g, rawTick, rawFps) => {
    const tIdx = Math.round(rawTick);
    const fIdx = Math.round(rawFps);
    const ticks = [20, 60, 128][tIdx];
    const fps = [30, 60, 144][fIdx];
    const tickMs = 1000 / ticks;
    const fpsMs = 1000 / fps;
    const ratio = fps / ticks;
    const tone = ticks === fps ? mint : fps > ticks ? blue : gold;

    frame(
      g,
      '100 ms timeline · sim vs render',
      ticks === fps ? '1:1 lockstep' : fps > ticks ? 'Interp ' + ratio.toFixed(1) + 'x' : 'Sub-sampled',
      tone,
      106,
    );

    // Timeline card
    card(g, 18, 37, 384, 69, fade(muted, 0.3), '#0d1424', 7);
    const x0 = 96;
    const w = 294;
    const winMs = 100;
    const toX = (ms) => x0 + (ms / winMs) * w;

    // Axis markers
    g.txt('0 ms', x0, 47, muted, 6.7, 'left', 32);
    g.txt('50 ms', toX(50), 47, muted, 6.7, 'center', 36);
    g.txt('100 ms', x0 + w, 47, muted, 6.7, 'right', 38);

    // Left row labels (>= 12px spacing)
    g.txt('Server sim', 26, 58, white, 7.3, 'left', 62);
    g.txt(ticks + ' Hz', 26, 70, gold, 7.8, 'left', 62, 'monospace');
    g.txt('Client GPU', 26, 84, white, 7.3, 'left', 62);
    g.txt(fps + ' FPS', 26, 96, blue, 7.8, 'left', 62, 'monospace');

    const simY = 64;
    const renY = 90;
    g.r(x0, simY - 1.5, w, 3, '#222c44', 1.5);
    g.r(x0, renY - 1.5, w, 3, '#222c44', 1.5);

    // Server ticks
    for (let t = 0; t <= winMs + 0.01; t += tickMs) {
      const tx = toX(t);
      dashLine(g, tx, simY + 6, tx, renY - 6, fade(gold, 0.25), 0.9, [2, 2]);
      g.p(
        [
          [tx, simY - 8],
          [tx, simY + 6],
        ],
        gold,
        1.8,
      );
      g.d(tx, simY, 2.8, gold);
    }

    // Render frames
    for (let t = 0; t <= winMs + 0.01; t += fpsMs) {
      const fx = toX(t);
      g.p(
        [
          [fx, renY - 6],
          [fx, renY + 8],
        ],
        blue,
        1.5,
      );
      g.d(fx, renY, 2.3, blue);
    }

    // Bottom readout row
    const boxes = [
      { k: 'Tick step', v: tickMs.toFixed(1) + ' ms', c: gold },
      { k: 'Frame step', v: fpsMs.toFixed(1) + ' ms', c: blue },
      { k: 'Frames / tick', v: ratio.toFixed(2) + 'x', c: tone },
    ];
    boxes.forEach((b, i) => {
      const bx = 18 + i * 131;
      card(g, bx, 112, 122, 28, fade(b.c, 0.45), '#0d1424', 6);
      g.txt(b.k, bx + 10, 126, muted, 7, 'left', 56);
      g.txt(b.v, bx + 112, 126, b.c, 8, 'right', 54, 'monospace');
    });

    return `${ticks} Hz (${tickMs.toFixed(1)} ms) · ${fps} FPS (${fpsMs.toFixed(1)} ms) · ${ratio.toFixed(2)} fr/tick`;
  },
);

// 9. Interest Management
add(
  'Interest Management|Network relevancy|Area of interest',
  'Replicate only entities inside a player relevancy radius to save bandwidth',
  'How does interest management reduce multiplayer server bandwidth',
  'Broadcasting every entity to every player scales quadratically as worlds grow. Interest management computes an area of interest around each client and replicates only nearby or relevant actors, slashing bandwidth while hiding distant entities from wallhacks.',
  'Is your server sending updates for distant off-screen entities to every client? Partition the world spatially and replicate only entities inside each player relevancy zone.',
  [R('Relevancy radius', 30, 120, 60, 'm', 10), P('Mode', 'Broadcast all|Scoped', 1)],
  (g, rawRad, rawMode) => {
    const rad = Math.round(rawRad);
    const scoped = Math.round(rawMode) === 1;
    const cx = 135;
    const cy = 89;
    const pxR = mix(24, 98, (rad - 30) / 90);

    // 16 deterministic entities at varied radii (px from player)
    const entities = [
      [14, -10],
      [-22, 14],
      [28, 18],
      [-12, -33],
      [42, -16],
      [-45, -18],
      [18, 44],
      [-52, 22],
      [58, 14],
      [-32, -52],
      [66, -30],
      [-72, -6],
      [44, 56],
      [-78, 34],
      [88, 18],
      [94, -28],
    ];

    let inCount = 0;
    const flags = entities.map(([dx, dy]) => {
      const inside = dx * dx + dy * dy <= pxR * pxR;
      if (inside) inCount++;
      return inside;
    });
    const total = entities.length;
    const sent = scoped ? inCount : total;
    const savedPct = Math.round(((total - sent) / total) * 100);
    const tone = !scoped ? pink : savedPct >= 40 ? mint : gold;

    frame(
      g,
      '2D area-of-interest filtering',
      scoped ? 'Saved ' + savedPct + '% traffic' : 'All ' + total + ' broadcast',
      tone,
      118,
    );

    // Arena box
    card(g, 18, 37, 234, 103, fade(muted, 0.3), '#0d1424', 7);
    clip(
      g,
      19,
      38,
      232,
      101,
      () => {
        // Subtle spatial grid
        for (let x = 45; x < 250; x += 30) {
          g.p(
            [
              [x, 38],
              [x, 139],
            ],
            fade(muted, 0.1),
            0.8,
          );
        }
        for (let y = 59; y < 139; y += 30) {
          g.p(
            [
              [19, y],
              [251, y],
            ],
            fade(muted, 0.1),
            0.8,
          );
        }

        // Relevancy ring
        if (scoped) {
          g.p(circle(cx, cy, pxR, 48), fade(mint, 0.1), 0);
          g.p(circle(cx, cy, pxR, 48), fade(mint, 0.85), 1.3, [4, 3]);
        } else {
          g.p(circle(cx, cy, pxR, 48), fade(muted, 0.45), 1, [3, 3]);
        }

        // Entities + links
        entities.forEach(([dx, dy], i) => {
          const ex = cx + dx;
          const ey = cy + dy;
          const replicated = !scoped || flags[i];
          if (replicated) {
            const col = scoped ? mint : pink;
            g.p(
              [
                [cx, cy],
                [ex, ey],
              ],
              fade(col, scoped ? 0.38 : 0.24),
              1,
            );
            g.d(ex, ey, 3.2, col);
          } else {
            g.p(circle(ex, ey, 3, 14), fade(muted, 0.45), 1.1);
          }
        });

        // Player center
        g.glow(cx, cy, 11, fade(white, 0.35));
        g.d(cx, cy, 4.8, white);
        g.d(cx, cy, 2, ink);
      },
      6,
    );

    // Right metrics panel
    card(g, 260, 37, 142, 103, fade(muted, 0.3), '#0d1424', 7);
    g.txt('Replicated actors', 270, 50, muted, 7, 'left', 120);
    g.txt(sent + ' / ' + total, 270, 64, tone, 9.6, 'left', 120, 'monospace');
    g.txt('Traffic (20 Hz)', 270, 81, muted, 7, 'left', 120);
    g.txt(sent * 20 + ' upd/s', 270, 95, blue, 9, 'left', 120, 'monospace');
    meter(g, 270, 108, 122, 7, sent / total, tone);
    g.txt(
      scoped ? 'r = ' + rad + ' m · ' + (total - sent) + ' culled' : 'r = ' + rad + ' m ignored',
      270,
      127,
      muted,
      6.9,
      'left',
      122,
    );

    return scoped
      ? `Radius ${rad} m · ${sent}/${total} replicated (${savedPct}% saved)`
      : `Broadcast all · ${total}/${total} sent (${total * 20} upd/s)`;
  },
);

// 10. Network Desync
add(
  'Network Desync|Simulation desync|Rubber-banding netcode',
  'Detect diverging lockstep timelines with periodic state checksums',
  'What causes network desync in lockstep games and how is it detected',
  'Deterministic lockstep expects every peer to compute identical states from identical inputs. Floating-point differences, unordered iteration, or a missed event cause timelines to silently diverge. Periodic state checksums catch the exact tick where hashes split.',
  'How quickly do you detect when two peers diverge onto different worlds? Hash deterministic simulation state every few ticks, compare checksums, and log the first mismatch.',
  [R('Divergence tick', 2, 7, 4, '', 1), P('Cause', 'Float drift|Missed event|In sync', 0)],
  (g, rawTick, rawCause) => {
    const divTick = Math.round(rawTick); // 2..7
    const cause = Math.round(rawCause); // 0=float, 1=missed, 2=sync
    const inSync = cause === 2;
    const tone = inSync ? mint : pink;

    frame(
      g,
      'Lockstep state checksum audit',
      inSync ? 'SYNC · T' + divTick + ' match' : 'DESYNC @ T' + divTick,
      tone,
      116,
    );

    // Trajectory & checksum plot
    card(g, 18, 37, 254, 103, fade(muted, 0.3), '#0d1424', 7);
    const tx = (t) => 38 + (t - 1) * 30;
    const hostY = (t) => 96 - (t - 1) * 3.8 + sin(t * 0.9) * 5;
    const peerY = (t) => {
      const base = hostY(t);
      if (inSync || t < divTick) return base;
      const dt = t - divTick;
      if (cause === 0) return clamp(base + 3 + dt * dt * 2.1, 56, 110);
      return clamp(base - 19, 54, 110);
    };

    // Legend row
    g.d(30, 47, 2.6, blue);
    g.txt('Host', 36, 47, blue, 6.8, 'left', 32);
    g.d(68, 47, 2.6, tone);
    g.txt('Peer', 74, 47, tone, 6.8, 'left', 32);
    g.txt(inSync ? 'identical' : cause === 0 ? 'gradual drift' : 'step jump', 260, 47, tone, 6.8, 'right', 80);

    // Vertical inspect marker
    const ix = tx(divTick);
    dashLine(g, ix, 53, ix, 113, fade(inSync ? mint : gold, 0.8), 1.2, [3, 2]);

    // Curves
    const hPts = seq(8, (i) => [tx(i + 1), hostY(i + 1)]);
    const pPts = seq(8, (i) => [tx(i + 1), peerY(i + 1)]);
    g.p(hPts, blue, 2);
    g.p(pPts, tone, inSync ? 1.6 : 2, inSync ? [4, 3] : []);

    // Shaded divergence wedge
    if (!inSync) {
      const wedge = [];
      for (let t = divTick; t <= 8; t++) wedge.push([tx(t), hostY(t)]);
      for (let t = 8; t >= divTick; t--) wedge.push([tx(t), peerY(t)]);
      g.p(wedge, fade(pink, 0.16), 0);
    }

    // Checksum dots & tick labels
    seq(8, (i) => {
      const t = i + 1;
      const x = tx(t);
      const bad = !inSync && t >= divTick;
      if (bad) crossMark(g, x, 119, 2.8, pink, 1.3);
      else checkMark(g, x, 119, 3, mint, 1.3);
      g.txt('T' + t, x, 131, t === divTick ? white : muted, 6.6, 'center', 20, 'monospace');
    });

    // Right checksum inspector
    const hashes = ['#4a1f', '#8c30', '#b7e2', '#19d4', '#f06b', '#52a8'];
    const floatBad = ['#4a1e', '#8c31', '#b7e3', '#19d5', '#f06a', '#52a9'];
    const missBad = ['#e910', '#d24c', '#91ab', '#c408', '#33fe', '#a771'];
    const hHash = hashes[divTick - 2];
    const pHash = inSync ? hHash : cause === 0 ? floatBad[divTick - 2] : missBad[divTick - 2];
    const driftU = Math.abs(peerY(8) - hostY(8)).toFixed(1);

    card(g, 280, 37, 122, 103, fade(muted, 0.3), '#0d1424', 7);
    g.txt('Tick T' + divTick + ' hashes', 341, 49, white, 7.6, 'center', 106);

    g.r(290, 58, 102, 22, fade(blue, 0.14), 5, fade(blue, 0.7), 1);
    g.txt('Host', 298, 69, muted, 7, 'left', 34);
    g.txt(hHash, 384, 69, blue, 8.2, 'right', 50, 'monospace');

    g.r(290, 85, 102, 22, fade(tone, 0.15), 5, tone, 1.1);
    g.txt('Peer', 298, 96, muted, 7, 'left', 34);
    g.txt(pHash, 384, 96, tone, 8.2, 'right', 50, 'monospace');

    g.txt(inSync ? 'T8 drift: 0.0 u' : 'T8 drift: ' + driftU + ' u', 341, 118, tone, 7.2, 'center', 106);
    g.txt(
      inSync ? 'Hashes match' : 'Rollback/resync',
      341,
      130,
      muted,
      6.6,
      'center',
      106,
    );

    return inSync
      ? `T${divTick} verified · ${hHash} == ${pHash}, worlds in sync`
      : `T${divTick} ${cause === 0 ? 'float drift' : 'missed event'} · ${hHash} != ${pHash}`;
  },
);
