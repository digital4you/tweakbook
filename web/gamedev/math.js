import {
  collection,
  R,
  P,
  seq,
  clamp,
  mix,
  tau,
  sin,
  cos,
  exp,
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
  segToggle,
  meter,
  dashLine,
  circle,
  handle,
  clip,
  sphere,
} from './kit.js';

const add = collection('gamedev', 'Game math & spatial');

const { atan2, acos, max, min } = Math;
const DEG = tau / 360;

function frame(g, title, status, tone, statusW = 116) {
  card(g, 10, 8, 400, 142, fade(muted, 0.34), '#101729', 9);
  g.txt(title, 19, 21, white, 9.4, 'left', 372 - statusW);
  pill(g, 401 - statusW, 13, statusW, 16, status, tone, ink, 7.5);
}

function plotGrid(g, x, y, w, h, px, py, pw, ph, cols = 4, rows = 4) {
  card(g, x, y, w, h, fade(muted, 0.28), '#0b1120', 7);
  for (let i = 0; i <= cols; i++) {
    const gx = px + (pw * i) / cols;
    g.r(gx, py, 0.6, ph, fade(muted, i === 0 || i === cols ? 0.22 : 0.1));
  }
  for (let j = 0; j <= rows; j++) {
    const gy = py + (ph * j) / rows;
    g.r(px, gy, pw, 0.6, fade(muted, j === 0 || j === rows ? 0.22 : 0.1));
  }
}

function vecArrow(g, x1, y1, x2, y2, color, lw = 2, head = 6.2) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = sqrt(dx * dx + dy * dy);
  if (len < 1.5) return;
  const h = min(head, len * 0.55);
  const a = atan2(dy, dx);
  const sx = x2 - cos(a) * h * 0.65;
  const sy = y2 - sin(a) * h * 0.65;
  g.p(
    [
      [x1, y1],
      [sx, sy],
    ],
    color,
    lw,
  );
  g.p(
    [
      [x2, y2],
      [x2 - h * cos(a + 0.48), y2 - h * sin(a + 0.48)],
      [x2 - h * cos(a - 0.48), y2 - h * sin(a - 0.48)],
    ],
    color,
    0,
  );
}

function bipolarBar(g, x, y, w, h, value, color) {
  const v = clamp(value, -1, 1);
  const mid = x + w / 2;
  g.r(x, y, w, h, '#202a42', h / 2);
  if (abs(v) > 0.015) {
    const span = max(2, abs(v) * (w / 2));
    g.r(v >= 0 ? mid : mid - span, y, span, h, color, h / 2);
  }
  g.r(mid - 0.6, y - 1.5, 1.2, h + 3, fade(white, 0.7), 0.6);
}

function signed(n, digits = 2) {
  const v = abs(n) < 0.5 * pow(10, -digits) ? 0 : n;
  return (v > 0 ? '+' : '') + v.toFixed(digits);
}

function fixed(n, digits = 2) {
  const v = abs(n) < 0.5 * pow(10, -digits) ? 0 : n;
  return v.toFixed(digits);
}

function parseHex(hex) {
  return [parseInt(hex.slice(1, 3), 16), parseInt(hex.slice(3, 5), 16), parseInt(hex.slice(5, 7), 16)];
}

function blendHex(a, b, t) {
  const k = clamp(t);
  return shade(mix(a[0], b[0], k), mix(a[1], b[1], k), mix(a[2], b[2], k));
}

function arcPts(cx, cy, r, a0, a1, n = 28) {
  return seq(n + 1, (i) => {
    const a = mix(a0, a1, i / n);
    return [cx + r * cos(a), cy + r * sin(a)];
  });
}

// 3D rotation helpers (quaternions + Euler XYZ as Rz * Ry * Rx)
function rotX([x, y, z], a) {
  const c = cos(a);
  const s = sin(a);
  return [x, y * c - z * s, y * s + z * c];
}

function rotY([x, y, z], a) {
  const c = cos(a);
  const s = sin(a);
  return [x * c + z * s, y, -x * s + z * c];
}

function rotZ([x, y, z], a) {
  const c = cos(a);
  const s = sin(a);
  return [x * c - y * s, x * s + y * c, z];
}

function eulerToQuat(rx, ry, rz) {
  const cx = cos(rx * 0.5);
  const sx = sin(rx * 0.5);
  const cy = cos(ry * 0.5);
  const sy = sin(ry * 0.5);
  const cz = cos(rz * 0.5);
  const sz = sin(rz * 0.5);
  return [
    sx * cy * cz - cx * sy * sz,
    cx * sy * cz + sx * cy * sz,
    cx * cy * sz - sx * sy * cz,
    cx * cy * cz + sx * sy * sz,
  ];
}

function qDot(a, b) {
  return a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3];
}

function qSlerp(a, b, t) {
  let d = qDot(a, b);
  let bx = b[0];
  let by = b[1];
  let bz = b[2];
  let bw = b[3];
  if (d < 0) {
    d = -d;
    bx = -bx;
    by = -by;
    bz = -bz;
    bw = -bw;
  }
  if (d > 0.9995) {
    const x = mix(a[0], bx, t);
    const y = mix(a[1], by, t);
    const z = mix(a[2], bz, t);
    const w = mix(a[3], bw, t);
    const inv = 1 / sqrt(x * x + y * y + z * z + w * w);
    return [x * inv, y * inv, z * inv, w * inv];
  }
  const th = acos(clamp(d, -1, 1));
  const invS = 1 / sin(th);
  const w0 = sin((1 - t) * th) * invS;
  const w1 = sin(t * th) * invS;
  return [a[0] * w0 + bx * w1, a[1] * w0 + by * w1, a[2] * w0 + bz * w1, a[3] * w0 + bw * w1];
}

function qRotVec([qx, qy, qz, qw], [vx, vy, vz]) {
  const tx = 2 * (qy * vz - qz * vy);
  const ty = 2 * (qz * vx - qx * vz);
  const tz = 2 * (qx * vy - qy * vx);
  return [
    vx + qw * tx + qy * tz - qz * ty,
    vy + qw * ty + qz * tx - qx * tz,
    vz + qw * tz + qx * ty - qy * tx,
  ];
}

// 1. Dot Product
add(
  'Dot Product|Scalar product|Vector alignment',
  'Measure how closely two vectors point in the same direction',
  'How does the dot product test if an enemy is in front of a player',
  'The dot product maps two unit vectors to cos(θ), returning +1 when aligned, 0 when perpendicular, and -1 when directly opposite. Games use it for field-of-view checks, diffuse lighting, backface culling, and projecting velocity onto a surface.',
  'Is the target ahead, beside, or behind? Rotate vector B and compare its sign with the projection along forward vector A.',
  [R('Angle', 0, 360, 45, '°', 5), P('View', 'Vectors|Projection', 0)],
  (g, rawAngle, rawView) => {
    const angle = Math.round(rawAngle);
    const projMode = Math.round(rawView) === 1;
    const rad = angle * DEG;
    const rawDot = cos(rad);
    const rawSy = sin(rad);
    const dot = abs(rawDot) < 1e-9 ? 0 : rawDot;
    const sy = abs(rawSy) < 1e-9 ? 0 : rawSy;
    const shortDeg = min(angle, 360 - angle);

    const tone = dot > 0.12 ? mint : dot < -0.12 ? pink : gold;
    const zone =
      dot > 0.995
        ? 'Aligned'
        : dot > 0.12
          ? 'In front'
          : dot >= -0.12
            ? 'Perpendicular'
            : dot > -0.995
              ? 'Behind'
              : 'Opposite';
    const status = `${signed(dot, 2)} · ${zone}`;

    frame(g, 'Unit-circle alignment (A · B)', status, tone, 118);

    // Left diagram stage
    const sx = 17;
    const stY = 35;
    const sw = 194;
    const sh = 108;
    const cx = 114;
    const cy = 89;
    const r = 35;
    card(g, sx, stY, sw, sh, fade(muted, 0.28), '#0b1120', 7);

    // Subtle front half-plane tint and perpendicular divider
    clip(
      g,
      sx + 1,
      stY + 1,
      sw - 2,
      sh - 2,
      () => {
        g.r(cx, stY, sw / 2, sh, fade(mint, projMode ? 0.04 : 0.07));
        g.r(sx, stY, sw / 2, sh, fade(pink, projMode ? 0.03 : 0.05));
      },
      6,
    );
    dashLine(g, cx, stY + 7, cx, stY + sh - 7, fade(muted, 0.35), 1, [3, 3]);
    dashLine(g, cx - r - 22, cy, cx + r + 22, cy, fade(muted, projMode ? 0.48 : 0.22), 1, [3, 3]);
    g.p(circle(cx, cy, r, 60), fade(muted, 0.3), 1);

    const bx = cx + r * dot;
    const by = cy - r * sy;
    const px = cx + r * dot;

    if (projMode) {
      // Axis ruler ticks (-1, 0, +1) away from circle
      for (const [tx, lbl] of [
        [cx - r, '-1'],
        [cx, '0'],
        [cx + r, '+1'],
      ]) {
        g.r(tx - 0.5, cy - 3.5, 1, 7, fade(muted, 0.65));
        if (abs(dot) > 0.18 || lbl !== '0') {
          g.txt(lbl, tx, cy + (sy >= 0 ? 11 : -11), fade(muted, 0.72), 6.8, 'center', 20, 'monospace');
        }
      }
      // Subtle perpendicular drop line & right-angle marker
      if (abs(sy) > 0.06) {
        dashLine(g, bx, by, px, cy, fade(tone, 0.85), 1.3, [3, 2]);
        const sq = 5.5;
        const dxSign = dot >= 0 ? -1 : 1;
        const dySign = sy >= 0 ? -1 : 1;
        if (abs(by - cy) > 8) {
          g.p(
            [
              [px + dxSign * sq, cy],
              [px + dxSign * sq, cy + dySign * sq],
              [px, cy + dySign * sq],
            ],
            fade(white, 0.65),
            1,
          );
        }
      }
      // Dim reference vector B and dim unit A
      vecArrow(g, cx, cy, cx + r, cy, fade(blue, 0.42), 1.6, 5);
      vecArrow(g, cx, cy, bx, by, fade(tone, 0.52), 1.6, 5.2);
      // Glowing orthogonal projection shadow along A
      g.glow(mix(cx, px, 0.5), cy, max(10, abs(px - cx) * 0.65), fade(tone, 0.35));
      if (abs(px - cx) > 1.5) {
        g.p(
          [
            [cx, cy],
            [px, cy],
          ],
          tone,
          4.8,
        );
      }
      g.d(px, cy, 3.6, white);
      g.d(px, cy, 2.1, tone);
      // Corner hint labels
      g.txt('back', sx + 22, stY + 11, fade(pink, 0.7), 6.8, 'center', 34);
      g.txt('front', sx + sw - 22, stY + 11, fade(mint, 0.75), 6.8, 'center', 34);
    } else {
      // Shortest angle sector wedge & arc
      const arcRad = shortDeg * DEG;
      const aEnd = angle <= 180 ? -arcRad : arcRad;
      if (shortDeg > 3) {
        const arc = arcPts(cx, cy, 15, 0, aEnd, 24);
        g.p([[cx, cy], ...arc, [cx, cy]], fade(tone, 0.18), 0);
        g.p(arc, fade(tone, 0.85), 1.4);
      }
      // Faint projection shadow tick for continuity
      if (abs(px - cx) > 2) {
        g.p(
          [
            [cx, cy],
            [px, cy],
          ],
          fade(tone, 0.35),
          2.6,
        );
        dashLine(g, bx, by, px, cy, fade(muted, 0.25), 0.9, [2, 3]);
      }
      vecArrow(g, cx, cy, cx + r, cy, blue, 2.2, 6.2);
      vecArrow(g, cx, cy, bx, by, tone, 2.3, 6.4);
      g.txt('- behind', sx + 29, stY + 11, fade(pink, 0.7), 6.8, 'center', 48);
      g.txt('+ front', sx + sw - 26, stY + 11, fade(mint, 0.75), 6.8, 'center', 44);
    }

    g.d(cx, cy, 2.6, white);
    handle(g, bx, by, tone);

    // Non-overlapping A and B labels
    const nearZero = angle <= 22 || angle >= 338;
    const axLbl = nearZero ? cx + r * 0.56 : cx + r + 14;
    const ayLbl = nearZero ? cy + (sy >= 0 ? 12 : -12) : cy;
    g.txt('A', axLbl, ayLbl, blue, 8.8, 'center', 18);

    const bxLbl = clamp(cx + (r + 13) * dot, sx + 14, sx + sw - 14);
    let byLbl = clamp(cy - (r + 13) * sy, stY + 12, stY + sh - 10);
    if (abs(bxLbl - axLbl) < 12 && abs(byLbl - ayLbl) < 12) {
      byLbl = sy >= 0 ? ayLbl - 13 : ayLbl + 13;
    }
    g.txt('B', bxLbl, byLbl, tone, 8.8, 'center', 18);

    // Right readout panel
    card(g, 219, 35, 184, 108, fade(muted, 0.28), '#0e1526', 7);
    segToggle(g, 229, 41, 164, 16, ['Vectors', 'Projection'], projMode ? 1 : 0, tone, 7.6);

    g.txt('A · B', 230, 70, muted, 8.4, 'left', 60);
    g.txt(signed(dot, 2), 392, 70, tone, 14.5, 'right', 80, 'monospace');

    g.txt(`= cos(${shortDeg}°)`, 230, 84, muted, 7.6, 'left', 82, 'monospace');
    g.txt(zone, 392, 84, white, 7.8, 'right', 78);

    bipolarBar(g, 230, 96, 162, 10, dot, tone);
    g.txt('-1.0', 230, 114, fade(pink, 0.85), 7.1, 'left', 30, 'monospace');
    g.txt('0', 311, 114, muted, 7.1, 'center', 20, 'monospace');
    g.txt('+1.0', 392, 114, fade(mint, 0.85), 7.1, 'right', 30, 'monospace');

    if (projMode) {
      g.txt(`proj = (${signed(dot, 2)}, 0) · θ=${angle}°`, 311, 130, blue, 7.4, 'center', 164, 'monospace');
    } else {
      g.txt(`|A|=1  |B|=1  θ=${angle}°`, 311, 130, muted, 7.4, 'center', 164, 'monospace');
    }

    return `A·B = ${signed(dot, 2)} (θ=${shortDeg}°) · ${zone.toLowerCase()} · ${projMode ? 'projection' : 'vectors'}`;
  },
);

// 2. Cross Product
add(
  'Cross Product|Vector product|Surface perpendicular',
  'Compute the perpendicular normal and signed area of two vectors',
  'How does the cross product find a surface normal in 3D games',
  'The cross product A × B creates a vector perpendicular to both inputs whose length equals the area of their parallelogram, |A||B| sin(θ). Swapping operand order flips the normal sign from +Z (counter-clockwise) to -Z (clockwise) by the right-hand rule.',
  'Which way does the surface normal point? Swing vector B and flip the operand order to watch the normal reverse.',
  [R('Angle B', -180, 180, 60, '°', 5), P('Order', 'A × B|B × A', 0)],
  (g, rawAngle, rawOrder) => {
    const angle = Math.round(rawAngle);
    const flip = Math.round(rawOrder) === 1;
    const rad = angle * DEG;
    const bx3 = cos(rad);
    const by3 = sin(rad);
    const z = flip ? -by3 : by3;
    const area = abs(z);
    const expr = flip ? 'B × A' : 'A × B';
    const tone = z > 0.04 ? mint : z < -0.04 ? pink : gold;
    const status = z > 0.04 ? '+Z · Up (CCW)' : z < -0.04 ? '-Z · Down (CW)' : '0 · Collinear';

    frame(g, 'Right-hand normal & area', status, tone, 114);

    // Pseudo-3D right-handed projection (X right-down, Y right-up-back => X×Y = +Z up)
    const sx = 17;
    const stY = 35;
    const sw = 206;
    const sh = 108;
    const ox = 114;
    const oy = 90;
    const proj = (x, y, zv = 0) => [ox + x * 40 + y * 18, oy + x * 7 - y * 16 - zv * 37];

    card(g, sx, stY, sw, sh, fade(muted, 0.28), '#0b1120', 7);

    const pO = proj(0, 0, 0);
    const pA = proj(1, 0, 0);
    const pB = proj(bx3, by3, 0);
    const pAB = proj(1 + bx3, by3, 0);
    const pN = proj(0, 0, z);

    clip(
      g,
      sx + 1,
      stY + 1,
      sw - 2,
      sh - 2,
      () => {
        // Subtle ground XY grid
        for (let i = -2; i <= 2; i++) {
          const t = i * 0.5;
          g.p([proj(-1.2, t), proj(1.8, t)], fade(muted, i === 0 ? 0.24 : 0.1), 0.7);
          g.p([proj(t + 0.3, -1.2), proj(t + 0.3, 1.2)], fade(muted, 0.1), 0.7);
        }
        // Z axis guide
        dashLine(g, ox, oy - 44, ox, oy + 44, fade(muted, 0.25), 0.9, [2, 3]);

        // If normal points down, draw it before the translucent parallelogram
        if (z < -0.04) {
          g.glow(pN[0], pN[1], 14, fade(pink, 0.4));
          vecArrow(g, pO[0], pO[1], pN[0], pN[1], pink, 2.5, 6.8);
        }

        // Shaded parallelogram spanned by A and B
        g.p([pO, pA, pAB, pB], fade(tone, 0.22), 0);
        dashLine(g, pA[0], pA[1], pAB[0], pAB[1], fade(tone, 0.65), 1, [3, 2]);
        dashLine(g, pB[0], pB[1], pAB[0], pAB[1], fade(tone, 0.65), 1, [3, 2]);

        // Sweep arc on XY plane from first operand to second operand
        if (abs(angle) > 8 && abs(angle) < 172) {
          const a0 = flip ? rad : 0;
          const a1 = flip ? 0 : rad;
          const sweep = seq(20, (i) => {
            const a = mix(a0, a1, i / 19);
            return proj(0.38 * cos(a), 0.38 * sin(a), 0);
          });
          g.p(sweep, fade(white, 0.62), 1.2);
          const tip = sweep[sweep.length - 1];
          const prev = sweep[sweep.length - 2];
          vecArrow(g, prev[0], prev[1], tip[0], tip[1], fade(white, 0.75), 1.2, 4);
        }

        // Input vectors A and B
        vecArrow(g, pO[0], pO[1], pA[0], pA[1], blue, 2.2, 6);
        vecArrow(g, pO[0], pO[1], pB[0], pB[1], gold, 2.2, 6);
        handle(g, pB[0], pB[1], gold);

        // If normal points up, draw on top of parallelogram
        if (z > 0.04) {
          g.glow(pN[0], pN[1], 14, fade(mint, 0.42));
          vecArrow(g, pO[0], pO[1], pN[0], pN[1], mint, 2.5, 6.8);
        } else if (z < -0.04) {
          // Crisp dashed hint where downward normal pierces the plane
          dashLine(g, pO[0], pO[1], pN[0], pN[1], fade(pink, 0.55), 1.2, [2, 2]);
        }

        // Small perpendicular brace when normal is visible
        if (area > 0.25) {
          const s = z > 0 ? 0.16 : -0.16;
          g.p([proj(0.18, 0, 0), proj(0.18, 0, s), proj(0, 0, s)], fade(white, 0.5), 0.9);
        }

        g.d(pO[0], pO[1], 2.5, white);
      },
      6,
    );

    // Non-overlapping vector labels
    const aLx = pA[0] + 10;
    const aLy = pA[1] + (abs(angle) < 25 ? (angle >= 0 ? 9 : -9) : 0);
    g.txt('A', aLx, aLy, blue, 8.4, 'center', 16);

    const bLx = clamp(pB[0] + (pB[0] >= ox ? 11 : -11), sx + 12, sx + sw - 12);
    let bLy = clamp(pB[1] + (pB[1] <= oy ? -8 : 9), stY + 12, stY + sh - 10);
    if (abs(bLx - aLx) < 13 && abs(bLy - aLy) < 12) {
      bLy = angle >= 0 ? aLy - 12 : aLy + 12;
    }
    g.txt('B', bLx, bLy, gold, 8.4, 'center', 16);

    if (area > 0.18) {
      const nLy = clamp(pN[1] + (z > 0 ? -4 : 6), stY + 11, stY + sh - 10);
      const putLeft = bLx >= ox - 6 && (z < 0 || nLy > stY + 22);
      g.txt(expr, putLeft ? pN[0] - 7 : pN[0] + 7, nLy, tone, 7.5, putLeft ? 'right' : 'left', 44, 'monospace');
    } else {
      g.txt('N = 0', ox + 7, oy - 13, gold, 7.3, 'left', 40, 'monospace');
    }
    g.txt('+Z', ox - 7, stY + 10, fade(muted, 0.55), 6.6, 'right', 18, 'monospace');

    // Right readout card
    card(g, 231, 35, 172, 108, fade(muted, 0.28), '#0e1526', 7);
    segToggle(g, 241, 41, 152, 16, ['A × B', 'B × A'], flip ? 1 : 0, tone, 7.6);

    g.txt('Normal Z', 242, 71, muted, 8, 'left', 68);
    g.txt(signed(z, 2), 392, 71, tone, 14, 'right', 76, 'monospace');

    g.txt('Area |sin θ|', 242, 85, muted, 7.6, 'left', 80);
    g.txt(fixed(area, 2), 392, 85, white, 8.2, 'right', 64, 'monospace');

    bipolarBar(g, 242, 97, 150, 9, z, tone);
    g.txt('-Z', 242, 114, fade(pink, 0.85), 7.1, 'left', 24, 'monospace');
    g.txt('0', 317, 114, muted, 7.1, 'center', 16, 'monospace');
    g.txt('+Z', 392, 114, fade(mint, 0.85), 7.1, 'right', 24, 'monospace');

    g.txt(
      flip ? `B=${signed(angle, 0)}° · negated` : `B=${signed(angle, 0)}° · standard`,
      317,
      130,
      muted,
      7.4,
      'center',
      154,
      'monospace',
    );

    const dir = z > 0.04 ? 'up (+Z)' : z < -0.04 ? 'down (-Z)' : 'zero (collinear)';
    return `${expr} = (0, 0, ${signed(z, 2)}) · area ${fixed(area, 2)} · ${dir}`;
  },
);

// 3. Smoothstep
add(
  'Smoothstep|Smootherstep|Hermite blend',
  'Ease smoothly between two edges with zero slope at both ends',
  'Difference between linear, smoothstep, and smootherstep in shaders',
  'Smoothstep remaps x between edge0 and edge1 through the cubic Hermite curve 3t² - 2t³, flattening slope to zero at both endpoints to remove harsh shading creases. Ken Perlin’s smootherstep (6t⁵ - 15t⁴ + 10t³) also flattens second-derivative curvature.',
  'Where do hard shading kinks disappear? Adjust the transition edge width and switch curves to compare endpoint slopes.',
  [R('Edge width', 10, 100, 60, '%', 5), P('Curve', 'Linear|Smoothstep|Smootherstep', 1)],
  (g, rawWidth, rawCurve) => {
    const widthPct = Math.round(rawWidth);
    const mode = Math.round(rawCurve);
    const wFrac = widthPct / 100;
    const e0 = 0.5 - wFrac * 0.5;
    const e1 = 0.5 + wFrac * 0.5;

    const evalCurve = (m, t) => {
      const u = clamp(t);
      if (m === 0) return u;
      if (m === 1) return u * u * (3 - 2 * u);
      return u * u * u * (u * (6 * u - 15) + 10);
    };
    const remap = (x) => clamp((x - e0) / (e1 - e0));

    const names = ['Linear', 'Smoothstep', 'Smootherstep'];
    const tones = [gold, mint, lilac];
    const conts = ['C⁰ kink', 'C¹ flat', 'C² silky'];
    const tone = tones[mode];

    frame(g, 'Hermite ramp & gradient', `${names[mode]} · ${conts[mode]}`, tone, 126);

    // Plot box
    const px = 36;
    const py = 45;
    const pw = 196;
    const ph = 56;
    plotGrid(g, 17, 35, 230, 82, px, py, pw, ph, 4, 2);

    const xe0 = px + e0 * pw;
    const xe1 = px + e1 * pw;
    g.r(xe0, py, xe1 - xe0, ph, fade(tone, 0.08));
    dashLine(g, xe0, py, xe0, py + ph, fade(tone, 0.55), 1, [3, 2]);
    dashLine(g, xe1, py, xe1, py + ph, fade(tone, 0.55), 1, [3, 2]);

    const toPt = (m, x) => [px + x * pw, py + (1 - evalCurve(m, remap(x))) * ph];
    // Draw inactive curves first
    for (const m of [0, 1, 2]) {
      if (m === mode) continue;
      const pts = seq(97, (i) => toPt(m, i / 96));
      g.p(pts, fade(tones[m], m === 0 ? 0.45 : 0.3), m === 0 ? 1.2 : 1.1, m === 0 ? [3, 3] : []);
    }
    // Active curve
    const activePts = seq(97, (i) => toPt(mode, i / 96));
    g.p(activePts, tone, 2.5);

    // Endpoint continuity markers
    if (mode === 0) {
      g.d(xe0, py + ph, 3.2, pink);
      g.d(xe1, py, 3.2, pink);
    } else {
      g.p(
        [
          [max(px, xe0 - 7), py + ph],
          [min(px + pw, xe0 + 7), py + ph],
        ],
        white,
        1.6,
      );
      g.p(
        [
          [max(px, xe1 - 7), py],
          [min(px + pw, xe1 + 7), py],
        ],
        white,
        1.6,
      );
    }

    // Moving sample dot at t = 0.75 inside the transition band
    const tS = 0.75;
    const xS = mix(e0, e1, tS);
    const yS = evalCurve(mode, tS);
    const sx = px + xS * pw;
    const sy = py + (1 - yS) * ph;
    dashLine(g, sx, sy, sx, py + ph, fade(white, 0.35), 0.9, [2, 2]);
    handle(g, sx, sy, tone);

    // Axes ticks (spaced to avoid overlaps at narrow/wide edges)
    g.txt('1', 30, py, muted, 6.9, 'right', 14, 'monospace');
    g.txt('0', 30, py + ph, muted, 6.9, 'right', 14, 'monospace');
    if (widthPct <= 20) {
      g.txt('0', px, 110, muted, 6.8, 'center', 14, 'monospace');
      g.txt('e0·e1', px + pw * 0.5, 110, tone, 6.8, 'center', 34, 'monospace');
      g.txt('1', px + pw, 110, muted, 6.8, 'center', 14, 'monospace');
    } else if (widthPct >= 85) {
      g.txt('e0', xe0, 110, tone, 6.8, 'left', 18, 'monospace');
      g.txt('0.5', px + pw * 0.5, 110, muted, 6.8, 'center', 22, 'monospace');
      g.txt('e1', xe1, 110, tone, 6.8, 'right', 18, 'monospace');
    } else {
      g.txt('0', px, 110, muted, 6.8, 'center', 14, 'monospace');
      g.txt('e0', xe0, 110, tone, 6.8, 'center', 18, 'monospace');
      g.txt('e1', xe1, 110, tone, 6.8, 'center', 18, 'monospace');
      g.txt('1', px + pw, 110, muted, 6.8, 'center', 14, 'monospace');
    }

    // Live gradient ramp strip beneath plot
    card(g, 17, 122, 230, 21, fade(muted, 0.28), '#0b1120', 6);
    g.txt('0→1', 27, 132.5, muted, 6.4, 'center', 18, 'monospace');
    const cLo = parseHex('#0c1324');
    const cHi = parseHex(tone);
    const { ctx } = g;
    const slices = 98;
    const swSlice = pw / slices;
    for (let i = 0; i < slices; i++) {
      const u = (i + 0.5) / slices;
      ctx.fillStyle = blendHex(cLo, cHi, evalCurve(mode, remap(u)));
      ctx.fillRect(px + i * swSlice, 126, swSlice + 0.5, 13);
    }
    g.r(px, 126, pw, 13, null, 2.5, fade(muted, 0.35), 0.8);
    g.r(xe0 - 0.5, 124.5, 1, 16, fade(white, 0.55));
    g.r(xe1 - 0.5, 124.5, 1, 16, fade(white, 0.55));
    g.d(sx, 132.5, 2.6, ink);
    g.d(sx, 132.5, 1.5, white);

    // Right readout panel
    card(g, 255, 35, 148, 108, fade(muted, 0.28), '#0e1526', 7);
    const rows = [
      ['Linear', 't', gold],
      ['Smooth', '3t²-2t³', mint],
      ['Smoother', '6t⁵-15t⁴+10t³', lilac],
    ];
    rows.forEach(([label, eq, col], i) => {
      const ry = 42 + i * 18;
      const on = i === mode;
      g.r(262, ry, 134, 15, on ? fade(col, 0.2) : '#131b2e', 4, on ? fade(col, 0.85) : null, 1);
      g.d(269, ry + 7.5, 2.5, on ? col : fade(col, 0.45));
      g.txt(label, 276, ry + 7.5, on ? white : muted, 7.2, 'left', 48);
      g.txt(eq, 391, ry + 7.5, on ? col : fade(muted, 0.7), 6.6, 'right', 64, 'monospace');
    });

    g.txt('Edges', 263, 103, muted, 7.5, 'left', 50);
    g.txt(`${e0.toFixed(2)}..${e1.toFixed(2)}`, 394, 103, white, 7.5, 'right', 76, 'monospace');

    g.txt('Slope f′', 263, 118, muted, 7.5, 'left', 54);
    g.txt(mode === 0 ? 'Hard jump' : '0 at edges', 394, 118, tone, 7.5, 'right', 74);

    g.txt('f(0.75)', 263, 133, muted, 7.5, 'left', 54, 'monospace');
    g.txt(yS.toFixed(3), 394, 133, white, 7.8, 'right', 68, 'monospace');

    return `${names[mode]} [${e0.toFixed(2)}, ${e1.toFixed(2)}] · ${conts[mode]} · f(0.75)=${yS.toFixed(2)}`;
  },
);

// 4. Exponential Damp
add(
  'Exponential Damp|Frame-rate independent lerp|Decay smoothing',
  'Keep camera and motion smoothing identical across any frame rate',
  'How to make lerp frame rate independent in a game loop',
  'Calling lerp(a, b, alpha) each frame advances faster at 120 FPS than 30 FPS because it applies more steps per second. Replacing alpha with 1 - exp(-k * dt) solves exact exponential decay so every frame rate follows the identical continuous curve.',
  'Does smoothing speed change with frame rate? Smooth toward the target using a blend factor of 1 − exp(−k × elapsed seconds). Check for equal progress after one second at 30, 60 and 120 FPS.',
  [P('Formula', 'Naive lerp|1 - exp(-k·dt)', 0), R('Stiffness k', 2, 16, 6, '', 1)],
  (g, rawFormula, rawK) => {
    const exact = Math.round(rawFormula) === 1;
    const k = Math.round(rawK);
    const alpha60 = 1 - exp(-k / 60);
    const T = 0.8;
    const tProbe = 0.25;

    const simulate = (fps) => {
      const dt = 1 / fps;
      const a = exact ? 1 - exp(-k * dt) : alpha60;
      const pts = [[0, 0]];
      let y = 0;
      const steps = Math.ceil(T * fps);
      for (let i = 1; i <= steps; i++) {
        const t = i * dt;
        y += (1 - y) * a;
        pts.push([min(t, T), y]);
      }
      return pts;
    };

    const atProbe = (fps) => {
      const a = exact ? 1 - exp(-k / fps) : alpha60;
      return 1 - pow(1 - a, tProbe * fps);
    };

    const s30 = simulate(30);
    const s60 = simulate(60);
    const s120 = simulate(120);
    const v30 = atProbe(30);
    const v60 = atProbe(60);
    const v120 = atProbe(120);
    const spreadPct = exact ? 0 : Math.round((v120 - v30) * 100);
    const tone = exact ? mint : pink;

    frame(
      g,
      '30 vs 60 vs 120 FPS step follow',
      exact ? 'FPS-independent' : `Drifts +${spreadPct}%`,
      tone,
      116,
    );

    const px = 38;
    const py = 46;
    const pw = 200;
    const ph = 78;
    plotGrid(g, 17, 35, 232, 108, px, py, pw, ph, 4, 2);

    const toX = (t) => px + (t / T) * pw;
    const toY = (v) => py + (1 - v) * ph;

    // Target line
    dashLine(g, px, py, px + pw, py, fade(white, 0.45), 1, [3, 3]);
    g.txt('target', px + pw - 2, py - 5.5, fade(muted, 0.7), 6.5, 'right', 36);

    if (exact) {
      // Exact continuous curve underneath layered frame-rate ticks
      const exactPts = seq(81, (i) => {
        const t = (T * i) / 80;
        return [toX(t), toY(1 - exp(-k * t))];
      });
      g.p(exactPts, mint, 2.4);
      // Sample dots showing all 3 rates land on the same curve
      for (let i = 0; i < s120.length; i += 4) {
        g.d(toX(s120[i][0]), toY(s120[i][1]), 1.6, blue);
      }
      for (let i = 0; i < s60.length; i += 3) {
        g.d(toX(s60[i][0]), toY(s60[i][1]), 2.2, gold);
      }
      for (let i = 0; i < s30.length; i += 2) {
        g.d(toX(s30[i][0]), toY(s30[i][1]), 2.9, fade(pink, 0.9));
        g.d(toX(s30[i][0]), toY(s30[i][1]), 1.3, ink);
      }
    } else {
      // Shaded drift ribbon between 120 FPS and 30 FPS
      const top = s120.map(([t, v]) => [toX(t), toY(v)]);
      const bot = [...s30].reverse().map(([t, v]) => [toX(t), toY(v)]);
      g.p([...top, ...bot], fade(pink, 0.14), 0);
      g.p(
        s120.map(([t, v]) => [toX(t), toY(v)]),
        blue,
        2,
      );
      g.p(
        s60.map(([t, v]) => [toX(t), toY(v)]),
        gold,
        1.9,
      );
      g.p(
        s30.map(([t, v]) => [toX(t), toY(v)]),
        pink,
        2,
      );
    }

    // Vertical probe line at t = 0.25s
    const xp = toX(tProbe);
    dashLine(g, xp, py, xp, py + ph, fade(white, 0.35), 1, [2, 2]);
    g.d(xp, toY(v120), 2.8, blue);
    g.d(xp, toY(v60), 2.8, gold);
    g.d(xp, toY(v30), 2.8, pink);
    if (!exact && abs(toY(v30) - toY(v120)) > 10) {
      g.p(
        [
          [xp, toY(v120)],
          [xp, toY(v30)],
        ],
        fade(white, 0.75),
        1.4,
      );
    }

    // Axes labels
    g.txt('1.0', 33, py, muted, 6.7, 'right', 20, 'monospace');
    g.txt('0.5', 33, py + ph * 0.5, muted, 6.7, 'right', 20, 'monospace');
    g.txt('0.0', 33, py + ph, muted, 6.7, 'right', 20, 'monospace');
    g.txt('0s', px, 134, muted, 6.8, 'center', 20, 'monospace');
    g.txt('0.25s', xp, 134, white, 6.7, 'center', 30, 'monospace');
    g.txt('0.8s', px + pw, 134, muted, 6.8, 'right', 24, 'monospace');

    // Right readout panel
    card(g, 257, 35, 146, 108, fade(muted, 0.28), '#0e1526', 7);
    segToggle(g, 265, 41, 130, 16, ['Naive', 'Exp damp'], exact ? 1 : 0, tone, 7.6);

    g.txt('At t=0.25s', 266, 68, muted, 7.3, 'left', 66);
    g.txt(exact ? `k = ${k}` : `α=${alpha60.toFixed(2)}`, 394, 68, white, 7.4, 'right', 56, 'monospace');

    const rows = [
      ['120 FPS', v120, blue],
      ['60 FPS', v60, gold],
      ['30 FPS', v30, pink],
    ];
    rows.forEach(([lbl, val, col], i) => {
      const ry = 83 + i * 14.5;
      g.d(269, ry, 2.4, col);
      g.txt(lbl, 276, ry, white, 7.1, 'left', 40, 'monospace');
      meter(g, 318, ry - 2.5, 44, 5, val, col);
      g.txt(`${Math.round(val * 100)}%`, 394, ry, col, 7.2, 'right', 30, 'monospace');
    });

    g.txt('Spread Δ', 266, 129, muted, 7.5, 'left', 58);
    g.txt(exact ? '0% (match)' : `+${spreadPct}% drift`, 394, 129, tone, 7.6, 'right', 68, 'monospace');

    return exact
      ? `1 - exp(-${k}·dt) · all rates match at ${Math.round(v60 * 100)}% (t=0.25s)`
      : `Naive α=${alpha60.toFixed(2)}/tick · 120 FPS +${spreadPct}% ahead of 30 FPS`;
  },
);

// 5. Quaternions vs Euler Angles
add(
  'Quaternions vs Euler Angles|Rotation representation|Slerp vs Euler',
  'Interpolate 3D orientations along the shortest arc without wobble',
  'Why use quaternion slerp instead of Euler angles in games',
  'Interpolating Euler pitch, yaw, and roll independently bends an object along an uneven, wobbling curve that depends on axis order. Quaternion spherical linear interpolation (slerp) rotates around one fixed axis at constant angular speed along the shortest great-circle arc.',
  'Why does the spaceship dip and wobble mid-turn? Use quaternion slerp for a constant-speed turn along the shorter rotation path. Check the midpoint against interpolating Euler angles independently.',
  [R('Progress t', 0, 100, 50, '%', 5), P('Method', 'Euler XYZ|Quaternion Slerp', 0)],
  (g, rawT, rawMethod) => {
    const pctVal = Math.round(rawT);
    const t = pctVal / 100;
    const isSlerp = Math.round(rawMethod) === 1;
    const tone = isSlerp ? mint : pink;

    // Start and end Euler orientations (Rz * Ry * Rx) that stay on the front hemisphere
    // while Euler's roll sweep loops downward and Slerp cuts across the upper geodesic.
    const eA = [45 * DEG, 15 * DEG, -125 * DEG];
    const eB = [45 * DEG, -15 * DEG, 125 * DEG];
    const qA = eulerToQuat(...eA);
    const qB = eulerToQuat(...eB);

    const eulerQuatAt = (u) => eulerToQuat(mix(eA[0], eB[0], u), mix(eA[1], eB[1], u), mix(eA[2], eB[2], u));

    // Exact SO(3) geodesic lengths
    const totalSlerpDeg = Math.round((2 * acos(clamp(abs(qDot(qA, qB)), 0, 1))) / DEG);
    const N = 64;
    let eulerArc = 0;
    let prevQ = eulerQuatAt(0);
    for (let i = 1; i <= N; i++) {
      const curQ = eulerQuatAt(i / N);
      eulerArc += 2 * acos(clamp(abs(qDot(prevQ, curQ)), 0, 1));
      prevQ = curQ;
    }
    const totalEulerDeg = Math.round(eulerArc / DEG);
    const detourDeg = max(0, totalEulerDeg - totalSlerpDeg);

    const qE = eulerQuatAt(t);
    const qS = qSlerp(qA, qB, t);
    const qActive = isSlerp ? qS : qE;

    // Instantaneous angular speed relative to constant slerp speed
    const eps = 0.01;
    const t0 = clamp(t - eps);
    const t1 = clamp(t + eps);
    const dq = 2 * acos(clamp(abs(qDot(eulerQuatAt(t0), eulerQuatAt(t1))), 0, 1)) / (t1 - t0);
    const slerpOmega = 2 * acos(clamp(abs(qDot(qA, qB)), 0, 1));
    const speedRatio = isSlerp ? 1 : dq / max(0.001, slerpOmega);

    frame(
      g,
      'Orientation sphere: Slerp vs Euler',
      isSlerp ? `Shortest · ${totalSlerpDeg}°` : `Wobble · +${detourDeg}°`,
      tone,
      116,
    );

    // Left 3D sphere stage
    const cx = 120;
    const cy = 89;
    const r = 43;
    card(g, 17, 35, 206, 108, fade(muted, 0.28), '#0b1120', 7);
    sphere(g, cx, cy, r, '#24375a', 0.26, -0.32);

    // Subtle latitude & longitude wireframes
    const proj = ([x, y]) => [cx + x * r, cy - y * r];
    g.ctx.save();
    g.ctx.strokeStyle = fade(muted, 0.2);
    g.ctx.lineWidth = 0.8;
    for (const ryScale of [0.32, 0.72]) {
      g.ctx.beginPath();
      g.ctx.ellipse(cx, cy, r, r * ryScale, 0, 0, tau);
      g.ctx.stroke();
    }
    g.ctx.beginPath();
    g.ctx.ellipse(cx, cy, r * 0.36, r, 0, 0, tau);
    g.ctx.stroke();
    g.ctx.beginPath();
    g.ctx.arc(cx, cy, r, 0, tau);
    g.ctx.strokeStyle = fade(muted, 0.38);
    g.ctx.stroke();
    g.ctx.restore();

    const eulerPath = seq(49, (i) => proj(qRotVec(eulerQuatAt(i / 48), [0, 0, 1])));
    const slerpPath = seq(49, (i) => proj(qRotVec(qSlerp(qA, qB, i / 48), [0, 0, 1])));

    // Draw inactive path dashed, active path glowing & solid
    if (isSlerp) {
      g.p(eulerPath, fade(pink, 0.42), 1.3, [3, 3]);
      g.p(slerpPath, fade(mint, 0.28), 5);
      g.p(slerpPath, mint, 2.3);
    } else {
      g.p(slerpPath, fade(mint, 0.45), 1.3, [3, 3]);
      g.p(eulerPath, fade(pink, 0.28), 5);
      g.p(eulerPath, pink, 2.3);
    }

    // Start and End markers
    const pStart = proj(qRotVec(qA, [0, 0, 1]));
    const pEnd = proj(qRotVec(qB, [0, 0, 1]));
    g.d(pStart[0], pStart[1], 3.8, blue);
    g.d(pEnd[0], pEnd[1], 3.8, gold);
    g.txt('Start', pStart[0] - 20, pStart[1], blue, 7.2, 'center', 30);
    g.txt('End', pEnd[0] + 19, pEnd[1], gold, 7.2, 'center', 28);

    // Path micro-labels inside top/bottom corners of stage
    g.txt('Slerp', cx, cy - r - 5.5, fade(mint, isSlerp ? 0.95 : 0.5), 6.6, 'center', 34);
    g.txt('Euler XYZ', cx, cy + r + 5.5, fade(pink, isSlerp ? 0.5 : 0.95), 6.6, 'center', 44);

    // Ghost marker on inactive path at t
    const ghostPt = proj(qRotVec(isSlerp ? qE : qS, [0, 0, 1]));
    g.d(ghostPt[0], ghostPt[1], 3, fade(isSlerp ? pink : mint, 0.45));

    // Active 3D spaceship dart oriented by actual rotated local basis
    const fwd = qRotVec(qActive, [0, 0, 1]);
    const right = qRotVec(qActive, [1, 0, 0]);
    const up = qRotVec(qActive, [0, 1, 0]);
    const pos = proj(fwd);
    g.p([[cx, cy], pos], fade(tone, 0.45), 1.2);
    g.glow(pos[0], pos[1], 11, fade(tone, 0.45));

    const ship = [
      [pos[0] + up[0] * 7.5 + fwd[0] * 3, pos[1] - up[1] * 7.5 - fwd[1] * 3],
      [pos[0] + right[0] * 5.8 - up[0] * 4.2, pos[1] - right[1] * 5.8 + up[1] * 4.2],
      [pos[0] - up[0] * 1.5, pos[1] + up[1] * 1.5],
      [pos[0] - right[0] * 5.8 - up[0] * 4.2, pos[1] + right[1] * 5.8 + up[1] * 4.2],
    ];
    g.p(ship, tone, 0);
    g.p([...ship, ship[0]], white, 0.9);
    g.d(cx, cy, 2, fade(white, 0.6));

    // Right readout panel
    card(g, 231, 35, 172, 108, fade(muted, 0.28), '#0e1526', 7);
    segToggle(g, 240, 41, 154, 16, ['Euler XYZ', 'Slerp'], isSlerp ? 1 : 0, tone, 7.6);

    g.txt('Total arc', 241, 70, muted, 7.6, 'left', 66);
    g.txt(`${isSlerp ? totalSlerpDeg : totalEulerDeg}°`, 393, 70, tone, 10.5, 'right', 64, 'monospace');

    g.txt('Detour', 241, 84, muted, 7.6, 'left', 66);
    g.txt(isSlerp ? '0° (min)' : `+${detourDeg}° extra`, 393, 84, isSlerp ? mint : pink, 7.6, 'right', 78, 'monospace');

    g.txt('Speed ω', 241, 98, muted, 7.6, 'left', 66);
    g.txt(
      isSlerp ? '1.00× const' : `${speedRatio.toFixed(2)}× slerp`,
      393,
      98,
      white,
      7.5,
      'right',
      78,
      'monospace',
    );

    g.txt(`Progress t = ${pctVal}%`, 241, 112, muted, 7.2, 'left', 110, 'monospace');
    meter(g, 241, 120, 152, 6, t, tone);

    g.txt(
      isSlerp ? 'Single axis · no dip' : '3 axes · dips & rolls',
      317,
      134,
      muted,
      7.2,
      'center',
      152,
    );

    return isSlerp
      ? `Slerp t=${pctVal}% · shortest ${totalSlerpDeg}° arc at constant speed`
      : `Euler XYZ t=${pctVal}% · ${totalEulerDeg}° path (+${detourDeg}° wobble)`;
  },
);

// 6. Gimbal Lock
add(
  'Gimbal Lock|Euler lock|Lost rotation axis',
  'Watch two Euler gimbal rings align and collapse a rotation axis',
  'What causes gimbal lock at 90 degrees pitch',
  'Gimbal lock happens when two rotation axes line up. In this yaw, pitch and roll sequence, pitching to 90° makes yaw and roll act along the same axis. Only two independent rotation directions remain.',
  'When do two rotation controls collapse into one? Store orientation as a unit quaternion and compose rotation increments directly. Verify that pitch near 90° does not disable a rotation control.',
  [R('Pitch', 0, 90, 30, '°', 5), R('Yaw/Roll spin', -90, 90, 20, '°', 5)],
  (g, rawPitch, rawSpin) => {
    const pitchDeg = Math.round(rawPitch);
    const spinDeg = Math.round(rawSpin);
    const yaw = spinDeg * DEG;
    const pitch = -pitchDeg * DEG; // positive pitch = nose up (+Z toward +Y)
    const roll = spinDeg * DEG;

    const locked = pitchDeg >= 88;
    const nearLock = !locked && pitchDeg >= 70;
    const sepDeg = 90 - pitchDeg;
    const align = sin(pitchDeg * DEG);
    const tone = locked ? pink : nearLock ? gold : mint;

    frame(
      g,
      '3-axis nested Euler gimbals',
      locked ? 'LOCKED · 3 → 2 DOF' : nearLock ? `Near lock · ${sepDeg}°` : 'Free · 3 DOF',
      tone,
      122,
    );

    // Camera tilt so XZ, YZ, XY rings are all cleanly open ellipses
    const cx = 122;
    const cy = 89;
    const camYaw = 26 * DEG;
    const camPitch = 25 * DEG;
    const toCam = (v) => rotX(rotY(v, camYaw), camPitch);
    const proj = (v) => {
      const c = toCam(v);
      return [cx + c[0], cy - c[1], c[2]];
    };

    card(g, 17, 35, 210, 108, fade(muted, 0.28), '#0b1120', 7);

    // Ring sampler with back/front depth shading
    const drawRing = (pts3, color, lw, dashed = false) => {
      const pts = pts3.map(proj);
      for (let i = 0; i < pts.length - 1; i++) {
        const p0 = pts[i];
        const p1 = pts[i + 1];
        const front = (p0[2] + p1[2]) * 0.5 >= 0;
        g.p(
          [
            [p0[0], p0[1]],
            [p1[0], p1[1]],
          ],
          front ? color : fade(color, 0.34),
          front ? lw : lw * 0.78,
          dashed ? [3, 2] : [],
        );
      }
    };

    const segs = 56;
    const R1 = 44; // Yaw (XZ plane, spins around Y)
    const R2 = 34; // Pitch (YZ plane, spins around local X)
    const R3 = 24; // Roll (XY plane, spins around local Z -> aligns with XZ at pitch=90°)

    const yawPts = seq(segs + 1, (i) => {
      const a = (tau * i) / segs;
      return rotY([R1 * cos(a), 0, R1 * sin(a)], yaw);
    });
    const pitchPts = seq(segs + 1, (i) => {
      const a = (tau * i) / segs;
      return rotY(rotX([0, R2 * sin(a), R2 * cos(a)], pitch), yaw);
    });
    const rollPts = seq(segs + 1, (i) => {
      const a = (tau * i) / segs;
      return rotY(rotX(rotZ([R3 * cos(a), R3 * sin(a), 0], roll), pitch), yaw);
    });

    // Subtle vertical yaw axis rod (fixed world Y)
    const yTop = proj([0, 48, 0]);
    const yBot = proj([0, -48, 0]);
    dashLine(g, yBot[0], yBot[1], yTop[0], yTop[1], fade(blue, 0.55), 1.1, [3, 3]);

    // When locked, add soft coplanar halo inside yaw/roll plane
    if (locked) {
      g.p(
        yawPts.map((v) => {
          const p = proj(v);
          return [p[0], p[1]];
        }),
        fade(pink, 0.1),
        0,
      );
    }

    drawRing(yawPts, blue, 2.3);
    drawRing(pitchPts, gold, 2);
    drawRing(rollPts, pink, 2.3);

    // Rotation axle arrows: world Y (Yaw) and local Z (Roll)
    const pC = proj([0, 0, 0]);
    const pYawAx = proj([0, 42, 0]);
    const pRollAx = proj(rotY(rotX([0, 0, 36], pitch), yaw));
    vecArrow(g, pC[0], pC[1], pYawAx[0], pYawAx[1], blue, 1.8, 5.5);
    vecArrow(g, pC[0], pC[1], pRollAx[0], pRollAx[1], pink, 1.9, 5.5);

    // Spinning marker beads on each ring so Yaw/Roll spin clearly animates all rings
    const yawBead = proj(rotY([R1, 0, 0], yaw));
    const pitchBead = proj(rotY(rotX([0, 0, R2], pitch), yaw));
    const rollBead = proj(rotY(rotX(rotZ([R3, 0, 0], roll), pitch), yaw));
    g.d(yawBead[0], yawBead[1], 3.4, blue);
    g.d(pitchBead[0], pitchBead[1], 3, gold);
    g.d(rollBead[0], rollBead[1], 3.4, pink);

    // Tiny center nose/wing craft
    const wingL = proj(rotY(rotX(rotZ([-12, 0, -2], roll), pitch), yaw));
    const wingR = proj(rotY(rotX(rotZ([12, 0, -2], roll), pitch), yaw));
    const nose = proj(rotY(rotX(rotZ([0, 0, 14], roll), pitch), yaw));
    g.p(
      [
        [nose[0], nose[1]],
        [wingL[0], wingL[1]],
        [pC[0], pC[1]],
        [wingR[0], wingR[1]],
      ],
      white,
      0,
    );

    if (locked) {
      g.txt('YAW = ROLL', cx, 43, pink, 7.2, 'center', 72, 'monospace');
      g.txt('coplanar!', 201, 134, fade(pink, 0.9), 6.7, 'right', 56);
    } else {
      g.txt('Y (yaw)', yTop[0] + 22, 43, fade(blue, 0.85), 6.6, 'center', 40);
      g.txt(`gap ${sepDeg}°`, 201, 134, fade(muted, 0.78), 6.7, 'right', 46, 'monospace');
    }

    // Right readout panel
    card(g, 235, 35, 168, 108, fade(muted, 0.28), '#0e1526', 7);
    pill(
      g,
      245,
      41,
      148,
      17,
      locked ? 'DOF: 3 → 2 (LOCKED)' : nearLock ? 'DOF: 3 (NARROWING)' : 'DOF: 3 (INDEPENDENT)',
      tone,
      ink,
      7.4,
    );

    const rows = [
      ['Yaw (Y)', `${signed(spinDeg, 0)}°`, blue],
      ['Pitch (X)', `${pitchDeg}°`, gold],
      ['Roll (Z)', `${signed(spinDeg, 0)}°`, pink],
    ];
    rows.forEach(([lbl, val, col], i) => {
      const ry = 69 + i * 13;
      g.d(249, ry, 2.4, col);
      g.txt(lbl, 256, ry, white, 7.4, 'left', 72);
      g.txt(val, 392, ry, col, 7.8, 'right', 48, 'monospace');
    });

    g.txt('Yaw/Roll gap', 246, 109, muted, 7.3, 'left', 78);
    g.txt(`${sepDeg}°`, 392, 109, tone, 7.8, 'right', 40, 'monospace');

    meter(g, 246, 118, 146, 6, align, tone);
    g.txt(
      locked ? `Net Y spin: ${signed(spinDeg * 2, 0)}° (merged)` : '0° free · 90° locked',
      319,
      133,
      locked ? pink : muted,
      7,
      'center',
      148,
      'monospace',
    );

    return locked
      ? 'Pitch 90° · Yaw & Roll aligned · lost 1 axis (3 → 2 DOF)'
      : `Pitch ${pitchDeg}° · Yaw/Roll gap ${sepDeg}° · ${nearLock ? 'approaching lock' : '3 free axes'}`;
  },
);

// 7. PID Controller
add(
  'PID Controller|Proportional integral derivative|Feedback controller',
  'Tune proportional pull and derivative damping to settle smoothly',
  'How does a PID controller stop overshoot and oscillation in games',
  'A PID controller steers a value toward a target using error (P pulls harder when far), accumulated error (I trims steady-state drift), and error velocity (D brakes fast motion to stop overshoot). Balancing P and D turns wild ringing into a crisp settle.',
  'How do you reach the target fast without ringing? Raise proportional P for speed and derivative D to damp overshoot.',
  [R('Proportional P', 4, 48, 24, '', 2), R('Derivative D', 0, 16, 4, '', 1)],
  (g, rawP, rawD) => {
    const kp = Math.round(rawP);
    const kd = Math.round(rawD);
    const target = 1.0;
    const load = 0.24; // tiny constant disturbance to show steady-state offset without I
    const T = 4.0;
    const dt = 0.01;
    const steps = Math.round(T / dt);

    let x = 0;
    let v = 0;
    let peak = 0;
    let peakT = 0;
    let lastOut = 0;
    const trace = [[0, 0]];

    for (let i = 1; i <= steps; i++) {
      const t = i * dt;
      // RK2 midpoint integration for accurate harmonic behavior even at D = 0
      const a1 = kp * (target - x) - kd * v - load;
      const xm = x + v * dt * 0.5;
      const vm = v + a1 * dt * 0.5;
      const a2 = kp * (target - xm) - kd * vm - load;
      x += vm * dt;
      v += a2 * dt;
      if (i % 2 === 0) trace.push([t, x]);
      if (x > peak) {
        peak = x;
        peakT = t;
      }
      if (abs(x - target) > 0.03) lastOut = t;
    }

    const zeta = kd / (2 * sqrt(kp));
    const dCrit = 2 * sqrt(kp);
    const overshootPct = max(0, (peak - target) * 100);
    const ssErr = x - target;
    const settled = lastOut < T - 0.15;
    const state =
      kd === 0 ? 'Undamped' : zeta < 0.82 ? 'Underdamped' : zeta <= 1.22 ? 'Critical' : 'Overdamped';
    const tone = zeta < 0.25 ? pink : zeta < 0.82 ? gold : zeta <= 1.22 ? mint : blue;

    frame(g, 'Step response & damping ratio', `${state} · ζ=${zeta.toFixed(2)}`, tone, 122);

    // Plot card
    const px = 36;
    const py = 45;
    const pw = 192;
    const ph = 78;
    const yMin = -0.05;
    const yMax = 2.05;
    plotGrid(g, 17, 35, 234, 108, px, py, pw, ph, 4, 4);

    const toX = (t) => px + (t / T) * pw;
    const toY = (val) => py + (1 - clamp((val - yMin) / (yMax - yMin))) * ph;
    const yTgt = toY(target);

    // ±3% settle band around target
    const yHi = toY(target + 0.03);
    const yLo = toY(target - 0.03);
    g.r(px, yHi, pw, yLo - yHi, fade(mint, 0.16));
    dashLine(g, px, yTgt, px + pw, yTgt, fade(mint, 0.72), 1, [3, 3]);

    // Response curve
    const curvePts = trace.map(([t, val]) => [toX(t), toY(val)]);
    g.p(curvePts, fade(tone, 0.22), 4.2);
    g.p(curvePts, tone, 2);

    // Peak overshoot marker
    if (overshootPct >= 3) {
      const pkX = toX(peakT);
      const pkY = toY(peak);
      dashLine(g, pkX, pkY, pkX, yTgt, fade(pink, 0.55), 0.9, [2, 2]);
      g.d(pkX, pkY, 2.8, peak > 1.25 ? pink : gold);
    }

    // Tiny vertical steady-state puck indicator on right edge of plot
    const trackX = 239;
    g.r(trackX - 1.5, py, 3, ph, '#1f2940', 1.5);
    g.r(trackX - 4.5, yTgt - 0.6, 9, 1.2, mint);
    const yEnd = toY(x);
    g.d(trackX, yEnd, 3.8, tone);
    g.d(trackX, yEnd, 1.6, ink);

    // Axes labels
    g.txt('2.0', 32, toY(2), muted, 6.6, 'right', 18, 'monospace');
    g.txt('1.0', 32, yTgt, mint, 6.6, 'right', 18, 'monospace');
    g.txt('0.0', 32, toY(0), muted, 6.6, 'right', 18, 'monospace');
    g.txt('0s', px, 134, muted, 6.7, 'center', 18, 'monospace');
    g.txt('2s', px + pw * 0.5, 134, muted, 6.7, 'center', 18, 'monospace');
    g.txt('4s', px + pw, 134, muted, 6.7, 'center', 18, 'monospace');
    g.txt('target', px + pw - 2, yTgt - 6, fade(mint, 0.78), 6.2, 'right', 32);

    // Right readout panel
    card(g, 259, 35, 144, 108, fade(muted, 0.28), '#0e1526', 7);

    g.txt('Damping ζ', 268, 48, muted, 7.5, 'left', 62);
    g.txt(zeta.toFixed(2), 394, 48, tone, 10, 'right', 48, 'monospace');

    g.txt('Overshoot', 268, 62, muted, 7.5, 'left', 62);
    g.txt(`${Math.round(overshootPct)}%`, 394, 62, overshootPct > 15 ? pink : white, 7.8, 'right', 48, 'monospace');

    g.txt('Settle ±3%', 268, 76, muted, 7.5, 'left', 66);
    g.txt(settled ? `${lastOut.toFixed(2)}s` : '> 4.0s', 394, 76, settled ? mint : gold, 7.8, 'right', 48, 'monospace');

    const ssOk = abs(ssErr) < 0.03;
    g.txt('Steady (I=0)', 268, 90, muted, 7.3, 'left', 70);
    g.txt(`${signed(ssErr * 100, 1)}%`, 394, 90, ssOk ? mint : gold, 7.6, 'right', 48, 'monospace');

    g.txt(`Sweet spot D ≈ ${dCrit.toFixed(1)}`, 331, 104, fade(muted, 0.85), 7, 'center', 128, 'monospace');

    // Damping spectrum bar (Under | Crit | Over)
    const bx = 268;
    const bw = 126;
    const by = 117;
    g.r(bx, by, bw * 0.41, 6, fade(gold, 0.55), 3);
    g.r(bx + bw * 0.41, by, bw * 0.2, 6, fade(mint, 0.8));
    g.r(bx + bw * 0.61, by, bw * 0.39, 6, fade(blue, 0.55), 3);
    const mx = bx + clamp(zeta / 2, 0, 1) * bw;
    g.d(mx, by + 3, 4, white);
    g.d(mx, by + 3, 2.2, tone);

    g.txt('Under', bx, 133, fade(gold, 0.85), 6.5, 'left', 34);
    g.txt('Crit', bx + bw * 0.51, 133, fade(mint, 0.9), 6.5, 'center', 28);
    g.txt('Over', bx + bw, 133, fade(blue, 0.85), 6.5, 'right', 32);

    return `P=${kp}, D=${kd} · ζ=${zeta.toFixed(2)} (${state.toLowerCase()}) · peak +${Math.round(overshootPct)}%`;
  },
);

// 8. Quadtree
const QT_POINTS = [
  // Dense left cluster
  [0.14, 0.3],
  [0.18, 0.36],
  [0.12, 0.43],
  [0.21, 0.45],
  [0.16, 0.51],
  [0.24, 0.33],
  [0.2, 0.56],
  [0.09, 0.36],
  // Sparse mid-top & bottom outliers
  [0.42, 0.16],
  [0.48, 0.42],
  [0.37, 0.68],
  [0.46, 0.78],
  [0.54, 0.84],
  [0.34, 0.22],
  [0.52, 0.27],
  // Dense right-mid cluster
  [0.68, 0.38],
  [0.73, 0.44],
  [0.77, 0.35],
  [0.82, 0.47],
  [0.71, 0.53],
  [0.79, 0.56],
  [0.85, 0.4],
  [0.75, 0.62],
  // Far corners
  [0.89, 0.18],
  [0.92, 0.78],
  [0.11, 0.82],
  [0.25, 0.86],
  [0.63, 0.14],
];

function buildQuadtree(pts, x, y, w, h, cap, depth = 0) {
  if (pts.length <= cap || depth >= 5) {
    return { x, y, w, h, pts, children: null, depth, visited: false };
  }
  const hw = w * 0.5;
  const hh = h * 0.5;
  const mx = x + hw;
  const my = y + hh;
  const buckets = [[], [], [], []];
  for (const pt of pts) {
    const idx = (pt[0] >= mx ? 1 : 0) + (pt[1] >= my ? 2 : 0);
    buckets[idx].push(pt);
  }
  return {
    x,
    y,
    w,
    h,
    pts: [],
    depth,
    visited: false,
    children: [
      buildQuadtree(buckets[0], x, y, hw, hh, cap, depth + 1),
      buildQuadtree(buckets[1], mx, y, hw, hh, cap, depth + 1),
      buildQuadtree(buckets[2], x, my, hw, hh, cap, depth + 1),
      buildQuadtree(buckets[3], mx, my, hw, hh, cap, depth + 1),
    ],
  };
}

add(
  'Quadtree|Spatial subdivision|2D region tree',
  'Recursively split 2D space so range queries skip empty regions',
  'How does a quadtree speed up 2D collision detection and queries',
  'A quadtree starts as one bounding box and splits into four equal quadrants whenever a node holds more points than its capacity. Range queries prune entire branches whose boxes miss the search rectangle, skipping brute-force checks against distant objects.',
  'How many points can a spatial query skip? Lower cell capacity to split dense clusters and slide the query box.',
  [R('Cell capacity', 1, 6, 3, '', 1), R('Query region X', 0, 100, 35, '%', 5)],
  (g, rawCap, rawQx) => {
    const cap = Math.round(rawCap);
    const qPct = Math.round(rawQx);
    const total = QT_POINTS.length;
    const root = buildQuadtree(QT_POINTS, 0, 0, 1, 1, cap);

    const qw = 0.28;
    const qh = 0.38;
    const qx = (qPct / 100) * (1 - qw);
    const qy = 0.28;
    const overlaps = (n) => n.x <= qx + qw && n.x + n.w >= qx && n.y <= qy + qh && n.y + n.h >= qy;

    let leafCount = 0;
    let visitedLeaves = 0;
    let maxDepth = 0;
    let checked = 0;
    let hits = 0;

    const visit = (n) => {
      if (n.depth > maxDepth) maxDepth = n.depth;
      const hitBox = overlaps(n);
      if (hitBox) n.visited = true;
      if (!n.children) {
        leafCount++;
        if (hitBox) {
          visitedLeaves++;
          for (const [px, py] of n.pts) {
            checked++;
            if (px >= qx && px <= qx + qw && py >= qy && py <= qy + qh) hits++;
          }
        }
        return;
      }
      for (const ch of n.children) visit(ch);
    };
    visit(root);

    const savedPct = Math.round(((total - checked) / total) * 100);
    const tone = savedPct >= 50 ? mint : savedPct >= 25 ? gold : pink;

    frame(g, 'Adaptive 2D spatial tree', `Skipped ${savedPct}%`, tone, 108);

    // Left 2D quadtree stage
    const bx = 18;
    const by = 36;
    const bw = 184;
    const bh = 106;
    card(g, bx, by, bw, bh, fade(muted, 0.34), '#0b1120', 6);

    const drawNode = (n) => {
      const rx = bx + n.x * bw;
      const ry = by + n.y * bh;
      const rw = n.w * bw;
      const rh = n.h * bh;
      if (!n.children) {
        if (n.visited) {
          g.r(rx, ry, rw, rh, fade(gold, 0.14), 0, fade(gold, 0.52), 0.75);
        } else {
          g.r(rx, ry, rw, rh, null, 0, fade(blue, 0.24), 0.65);
        }
        for (const [px, py] of n.pts) {
          const sx = bx + px * bw;
          const sy = by + py * bh;
          const inside = px >= qx && px <= qx + qw && py >= qy && py <= qy + qh;
          if (inside) {
            g.glow(sx, sy, 6.5, fade(mint, 0.5));
            g.d(sx, sy, 2.7, mint);
          } else if (n.visited) {
            g.d(sx, sy, 2.3, gold);
          } else {
            g.d(sx, sy, 1.9, fade(muted, 0.45));
          }
        }
        return;
      }
      for (const ch of n.children) drawNode(ch);
    };

    clip(
      g,
      bx + 1,
      by + 1,
      bw - 2,
      bh - 2,
      () => {
        drawNode(root);
        // Query rectangle
        const qsx = bx + qx * bw;
        const qsy = by + qy * bh;
        const qsw = qw * bw;
        const qsh = qh * bh;
        g.r(qsx, qsy, qsw, qsh, fade(mint, 0.09), 2, mint, 1.5);
        g.txt('Q', qsx + qsw - 7, qsy + 8, mint, 7.2, 'center', 14, 'monospace');
      },
      5,
    );

    // Right readout panel
    card(g, 212, 36, 191, 106, fade(muted, 0.28), '#0e1526', 7);

    g.txt('Brute force', 222, 48, muted, 7.6, 'left', 78);
    g.txt(`${total} checks`, 394, 48, pink, 7.8, 'right', 72, 'monospace');
    meter(g, 222, 56, 172, 6, 1, pink);

    g.txt('Quadtree', 222, 72, muted, 7.6, 'left', 78);
    g.txt(`${checked} checks`, 394, 72, tone, 7.8, 'right', 72, 'monospace');
    meter(g, 222, 80, 172, 6, checked / total, tone);

    g.txt('Leaves', 222, 100, muted, 7.3, 'left', 48);
    g.txt(`${leafCount}`, 298, 100, white, 7.8, 'right', 30, 'monospace');
    g.txt('Depth', 314, 100, muted, 7.3, 'left', 42);
    g.txt(`${maxDepth}`, 394, 100, blue, 7.8, 'right', 26, 'monospace');

    g.txt('Visited', 222, 115, muted, 7.3, 'left', 48);
    g.txt(`${visitedLeaves}/${leafCount}`, 298, 115, gold, 7.6, 'right', 42, 'monospace');
    g.txt('Hits', 314, 115, muted, 7.3, 'left', 42);
    g.txt(`${hits}`, 394, 115, mint, 7.8, 'right', 26, 'monospace');

    // Compact legend
    g.d(226, 131, 2.5, mint);
    g.txt('hit', 233, 131, mint, 7, 'left', 30);
    g.d(274, 131, 2.3, gold);
    g.txt('tested', 281, 131, gold, 7, 'left', 42);
    g.d(334, 131, 2, fade(muted, 0.55));
    g.txt('skipped', 341, 131, muted, 7, 'left', 48);

    return `Cap ${cap} · ${leafCount} cells · ${checked}/${total} checked (${savedPct}% skipped)`;
  },
);

// 9. Separating Axis Theorem
function makeRect(cx, cy, hw, hh, deg) {
  const r = deg * DEG;
  const c = cos(r);
  const s = sin(r);
  return [
    [-hw, -hh],
    [hw, -hh],
    [hw, hh],
    [-hw, hh],
  ].map(([x, y]) => [cx + x * c - y * s, cy + x * s + y * c]);
}

function makeTri(cx, cy, rad) {
  return [-92, 24, 152].map((deg) => {
    const r = deg * DEG;
    return [cx + rad * cos(r), cy + rad * sin(r)];
  });
}

function projectPoly(pts, ux, uy) {
  let lo = Infinity;
  let hi = -Infinity;
  let pLo = pts[0];
  let pHi = pts[0];
  for (const pt of pts) {
    const d = pt[0] * ux + pt[1] * uy;
    if (d < lo) {
      lo = d;
      pLo = pt;
    }
    if (d > hi) {
      hi = d;
      pHi = pt;
    }
  }
  return { lo, hi, pLo, pHi };
}

function edgeNormal(p0, p1) {
  const ex = p1[0] - p0[0];
  const ey = p1[1] - p0[1];
  const len = sqrt(ex * ex + ey * ey) || 1;
  let ux = -ey / len;
  let uy = ex / len;
  if (ux < -0.001 || (abs(ux) <= 0.001 && uy < 0)) {
    ux = -ux;
    uy = -uy;
  }
  return [ux, uy];
}

add(
  'Separating Axis Theorem|SAT collision|Convex overlap test',
  'Test convex polygon overlap by projecting shadows onto edge normals',
  'How does the Separating Axis Theorem detect convex polygon collisions',
  'The separating axis theorem tests whether two convex polygons overlap. Project both shapes onto a line perpendicular to each edge in turn. A gap between the two projected intervals on any line proves the polygons are separate.',
  'Can a line of light slip between the two shapes? Project both convex polygons onto each edge normal. Report separation as soon as the intervals on any axis have a gap.',
  [R('Shape B offset X', -36, 60, 24, 'px', 2), P('Mode', 'Best axis|Overlap test', 0)],
  (g, rawOff, rawMode) => {
    const offX = Math.round(rawOff);
    const allMode = Math.round(rawMode) === 1;

    const ax = 96;
    const ay = 75;
    const bx = 132 + offX;
    const by = 74;
    const polyA = makeRect(ax, ay, 18, 12, 18);
    const polyB = makeTri(bx, by, 19);

    // 5 unique candidate edge normals (2 for box A, 3 for triangle B)
    const rawAxes = [
      ['A1', polyA[0], polyA[1], blue],
      ['A2', polyA[1], polyA[2], blue],
      ['B1', polyB[0], polyB[1], gold],
      ['B2', polyB[1], polyB[2], gold],
      ['B3', polyB[2], polyB[0], gold],
    ];
    const axes = rawAxes.map(([label, e0, e1, col]) => {
      const [ux, uy] = edgeNormal(e0, e1);
      const pA = projectPoly(polyA, ux, uy);
      const pB = projectPoly(polyB, ux, uy);
      const overlap = min(pA.hi, pB.hi) - max(pA.lo, pB.lo);
      const deg = Math.round(atan2(uy, ux) / DEG);
      return { label, e0, e1, col, ux, uy, pA, pB, overlap, deg };
    });

    let best = axes[0];
    let worst = axes[0];
    let gapCount = 0;
    for (const axis of axes) {
      if (axis.overlap < best.overlap) best = axis;
      if (axis.overlap > worst.overlap) worst = axis;
      if (axis.overlap <= 0) gapCount++;
    }
    const separated = best.overlap <= 0;
    const shown = allMode ? worst : best;
    const statusTone = separated ? mint : pink;

    frame(
      g,
      'Convex 1D shadow projection (SAT)',
      separated ? 'No collision (gap)' : 'Colliding (overlap)',
      statusTone,
      120,
    );

    // Left geometry stage
    const sx = 17;
    const stY = 35;
    const sw = 230;
    const sh = 108;
    card(g, sx, stY, sw, sh, fade(muted, 0.28), '#0b1120', 7);

    clip(
      g,
      sx + 1,
      stY + 1,
      sw - 2,
      sh - 2,
      () => {
        const { ux, uy, pA, pB, overlap } = shown;
        const axisSep = overlap <= 0;
        const axisTone = axisSep ? mint : pink;

        // Subtle candidate axis fan in Overlap test mode
        if (allMode) {
          const midX = (ax + bx) * 0.5;
          const midY = (ay + by) * 0.5;
          for (const a of axes) {
            if (a === shown) continue;
            dashLine(
              g,
              midX - a.ux * 52,
              midY - a.uy * 52,
              midX + a.ux * 52,
              midY + a.uy * 52,
              fade(a.overlap <= 0 ? mint : muted, 0.18),
              0.8,
              [2, 3],
            );
          }
        }

        // Place the projection axis cleanly away from polygon centroids
        let nx = -uy;
        let ny = ux;
        if (abs(uy) < 0.72) {
          if (ny < 0) {
            nx = -nx;
            ny = -ny;
          }
        } else if (nx > 0) {
          nx = -nx;
          ny = -ny;
        }
        const anchorDist = abs(uy) < 0.72 ? 39 : 48;
        const midX = (ax + bx) * 0.5;
        const midY = (ay + by) * 0.5;
        const anchorX = clamp(midX + nx * anchorDist, sx + 22, sx + sw - 22);
        const anchorY = clamp(midY + ny * anchorDist, stY + 20, stY + sh - 16);
        const baseProj = anchorX * ux + anchorY * uy;
        const onAxis = (d) => [anchorX + (d - baseProj) * ux, anchorY + (d - baseProj) * uy];

        const spanLo = min(pA.lo, pB.lo) - 18;
        const spanHi = max(pA.hi, pB.hi) + 18;
        g.p([onAxis(spanLo), onAxis(spanHi)], fade(muted, 0.45), 1.1);

        // Drop lines from polygon extremes to projection axis
        for (const [pt, d, col] of [
          [pA.pLo, pA.lo, blue],
          [pA.pHi, pA.hi, blue],
          [pB.pLo, pB.lo, gold],
          [pB.pHi, pB.hi, gold],
        ]) {
          dashLine(g, pt[0], pt[1], ...onAxis(d), fade(col, 0.36), 0.9, [2, 2]);
        }

        // Projected 1D shadow intervals
        g.p([onAxis(pA.lo), onAxis(pA.hi)], fade(blue, 0.9), 4);
        g.p([onAxis(pB.lo), onAxis(pB.hi)], fade(gold, 0.85), 4);

        // Gap or overlap highlight along the axis
        const ovLo = max(pA.lo, pB.lo);
        const ovHi = min(pA.hi, pB.hi);
        if (axisSep) {
          const gLo = min(pA.hi, pB.hi);
          const gHi = max(pA.lo, pB.lo);
          g.p([onAxis(gLo), onAxis(gHi)], mint, 5.2);
          // Dashed separating hyperplane right through the middle of the gap
          const gMid = (gLo + gHi) * 0.5;
          const gm = onAxis(gMid);
          dashLine(g, gm[0] - nx * 88, gm[1] - ny * 88, gm[0] + nx * 12, gm[1] + ny * 12, fade(mint, 0.72), 1.2, [3, 3]);
        } else {
          g.p([onAxis(ovLo), onAxis(ovHi)], pink, 5.2);
        }

        // Draw polygons A and B
        g.p(polyA, fade(blue, 0.22), 0);
        g.p([...polyA, polyA[0]], blue, 1.8);
        g.p(polyB, fade(separated ? gold : pink, 0.22), 0);
        g.p([...polyB, polyB[0]], separated ? gold : pink, 1.8);

        // Highlight the edge whose normal produced the shown axis
        g.p([shown.e0, shown.e1], white, 2.4);

        // MTV push arrow in Best axis mode when colliding
        if (!allMode && !separated && best.overlap > 1) {
          const dir = (bx - ax) * best.ux + (by - ay) * best.uy >= 0 ? 1 : -1;
          const push = best.overlap * dir;
          vecArrow(g, bx, by, bx + best.ux * push, by + best.uy * push, pink, 2, 5.5);
        }

        // Axis micro-badge inside stage corner
        g.txt(
          `${shown.label}: ${axisSep ? 'GAP' : 'OVERLAP'}`,
          sx + sw - 8,
          stY + 10,
          axisTone,
          6.9,
          'right',
          96,
          'monospace',
        );
      },
      6,
    );

    // Non-overlapping A and B polygon labels
    const close = abs(bx - ax) < 16;
    g.txt('A', close ? ax - 10 : ax, ay, white, 8.2, 'center', 14);
    g.txt('B', close ? bx + 10 : bx, close ? by + 8 : by, white, 8.2, 'center', 14);

    // Right readout panel
    card(g, 255, 35, 148, 108, fade(muted, 0.28), '#0e1526', 7);
    segToggle(g, 263, 41, 132, 16, ['Best axis', 'All 5 axes'], allMode ? 1 : 0, statusTone, 7.5);

    if (!allMode) {
      g.txt('Result', 265, 72, muted, 7.6, 'left', 54);
      g.txt(separated ? 'No collision' : 'Colliding', 394, 72, statusTone, 8.4, 'right', 76);

      g.txt('Axis', 265, 86, muted, 7.6, 'left', 54);
      g.txt(`${best.label} (${best.deg}°)`, 394, 86, white, 7.7, 'right', 76, 'monospace');

      g.txt(separated ? 'Gap' : 'MTV depth', 265, 100, muted, 7.6, 'left', 62);
      g.txt(`${abs(best.overlap).toFixed(1)} px`, 394, 100, statusTone, 8, 'right', 66, 'monospace');

      // Zoomed horizontal 1D interval strip
      const tx = 265;
      const tw = 129;
      const ty = 114;
      const loAll = min(best.pA.lo, best.pB.lo) - 4;
      const hiAll = max(best.pA.hi, best.pB.hi) + 4;
      const span = max(1, hiAll - loAll);
      const mapX = (d) => tx + ((d - loAll) / span) * tw;
      g.r(tx, ty, tw, 8, '#1a2338', 4);
      g.r(mapX(best.pA.lo), ty + 1, mapX(best.pA.hi) - mapX(best.pA.lo), 3, blue, 1.5);
      g.r(mapX(best.pB.lo), ty + 4, mapX(best.pB.hi) - mapX(best.pB.lo), 3, gold, 1.5);
      if (separated) {
        const x1 = mapX(min(best.pA.hi, best.pB.hi));
        const x2 = mapX(max(best.pA.lo, best.pB.lo));
        g.r(x1, ty, max(2, x2 - x1), 8, fade(mint, 0.7), 2);
      } else {
        const x1 = mapX(max(best.pA.lo, best.pB.lo));
        const x2 = mapX(min(best.pA.hi, best.pB.hi));
        g.r(x1, ty, max(2, x2 - x1), 8, fade(pink, 0.75), 2);
      }

      g.txt(
        separated ? '1 gap proves no collision' : '0/5 gaps · all overlap',
        329,
        133,
        muted,
        7.1,
        'center',
        132,
      );
    } else {
      // 5 candidate axis mini projection strips
      axes.forEach((a, i) => {
        const ry = 67 + i * 13.5;
        const isGap = a.overlap <= 0;
        g.txt(a.label, 264, ry, a === shown ? white : a.col, 7, 'left', 18, 'monospace');
        const tx = 283;
        const tw = 74;
        const loAll = min(a.pA.lo, a.pB.lo) - 3;
        const hiAll = max(a.pA.hi, a.pB.hi) + 3;
        const span = max(1, hiAll - loAll);
        const mapX = (d) => tx + ((d - loAll) / span) * tw;
        g.r(tx, ry - 3, tw, 6, a === shown ? '#24304c' : '#182034', 3);
        g.r(mapX(a.pA.lo), ry - 2.2, max(2, mapX(a.pA.hi) - mapX(a.pA.lo)), 2.2, blue, 1);
        g.r(mapX(a.pB.lo), ry, max(2, mapX(a.pB.hi) - mapX(a.pB.lo)), 2.2, gold, 1);
        if (isGap) {
          const x1 = mapX(min(a.pA.hi, a.pB.hi));
          const x2 = mapX(max(a.pA.lo, a.pB.lo));
          g.r(x1, ry - 3, max(1.5, x2 - x1), 6, fade(mint, 0.72), 1.5);
        }
        g.txt(isGap ? 'GAP' : 'HIT', 394, ry, isGap ? mint : pink, 6.8, 'right', 28, 'monospace');
      });
      g.txt(
        `${gapCount}/5 axes separate`,
        329,
        136,
        statusTone,
        7,
        'center',
        132,
        'monospace',
      );
    }

    return separated
      ? `Gap ${abs(best.overlap).toFixed(0)}px on ${best.label} · no collision (${gapCount}/5 clear)`
      : `All 5 axes overlap · collision! MTV ${best.overlap.toFixed(0)}px (${best.label})`;
  },
);

// 10. Signed Distance Field
function sdRoundBox(px, py, bx, by, r) {
  const qx = abs(px) - bx + r;
  const qy = abs(py) - by + r;
  const ox = max(qx, 0);
  const oy = max(qy, 0);
  return sqrt(ox * ox + oy * oy) + min(max(qx, qy), 0) - r;
}

function smin(a, b, k) {
  if (k <= 0.001) return min(a, b);
  const h = max(k - abs(a - b), 0) / k;
  return min(a, b) - h * h * k * 0.25;
}

add(
  'Signed Distance Field|SDF primitives|Smooth minimum smin',
  'Blend distance-field shapes smoothly using contour rings and smin',
  'How does polynomial smooth minimum smin blend SDF shapes',
  'A signed distance field gives each point a distance to the nearest surface. Here the value is negative inside, zero on the boundary and positive outside. A smooth minimum blends two shapes together, with k controlling the width of the join.',
  'How do sharp booleans turn into organic metaballs? Switch the operation and increase smooth k to blend the seam.',
  [R('Smooth k', 0, 100, 45, '%', 5), P('Operation', 'Union|Smooth min|Subtract', 1)],
  (g, rawK, rawOp) => {
    const kPct = Math.round(rawK);
    const op = Math.round(rawOp);
    const kPx = (kPct / 100) * 38;

    const opNames = ['Union', 'Smooth min', 'Subtract'];
    const formulas = ['min(a, b)', 'smin(a, b, k)', 'smax(-a, b, k)'];
    const tones = [blue, mint, pink];
    const tone = tones[op];

    const sx = 17;
    const stY = 35;
    const sw = 230;
    const sh = 108;
    const cx = sx + sw * 0.5;
    const cy = stY + sh * 0.5;

    // Circle A & rounded box B (shift cutter A right slightly in Subtract for a crisp crescent)
    const ax = op === 2 ? -8 : -20;
    const ay = 0;
    const ar = 20;
    const bx = 18;
    const by = 0;
    const bhw = 21;
    const bhh = 17;
    const br = 6;

    const evalDist = (px, py) => {
      const dA = sqrt((px - ax) * (px - ax) + (py - ay) * (py - ay)) - ar;
      const dB = sdRoundBox(px - bx, py - by, bhw, bhh, br);
      if (op === 0) return min(dA, dB);
      if (op === 1) return smin(dA, dB, kPx);
      return -smin(dA, -dB, kPx); // smooth subtract A from B
    };

    // Probe point P positioned right above the seam notch
    const pRelX = op === 2 ? 2 : -1;
    const pRelY = -20;
    const dP = evalDist(pRelX, pRelY);

    frame(
      g,
      'Exact SDF isobands & blending',
      `${opNames[op]} · k=${kPx.toFixed(0)}px`,
      tone,
      118,
    );

    card(g, sx, stY, sw, sh, fade(muted, 0.3), '#0b1120', 7);

    // Precompute discrete IQ-style SDF band palette for fast RLE fillRect rendering
    const cTone = parseHex(tone);
    const cBg = parseHex('#0a1020');
    const cIn = parseHex('#111f32');
    const cWhite = parseHex(white);
    const extBase = seq(5, (i) => blendHex(cTone, cBg, 0.72 + i * 0.065));
    const extRing = seq(5, (i) => blendHex(cTone, cBg, 0.4 + i * 0.11));
    const intBase = blendHex(cIn, cTone, 0.28);
    const intRing = blendHex(cIn, cTone, 0.48);
    const edgeCol = blendHex(cTone, cWhite, 0.65);
    const previewCol = blendHex(cBg, parseHex(mint), 0.62);

    const step = 2;
    const { ctx } = g;
    clip(
      g,
      sx + 1,
      stY + 1,
      sw - 2,
      sh - 2,
      () => {
        for (let py = 0; py < sh; py += step) {
          const wy = py + step * 0.5 - sh * 0.5;
          let runCol = null;
          let runX = 0;
          for (let px = 0; px < sw; px += step) {
            const wx = px + step * 0.5 - sw * 0.5;
            const dA = sqrt((wx - ax) * (wx - ax) + (wy - ay) * (wy - ay)) - ar;
            const dB = sdRoundBox(wx - bx, wy - by, bhw, bhh, br);
            const d = op === 0 ? min(dA, dB) : op === 1 ? smin(dA, dB, kPx) : -smin(dA, -dB, kPx);

            let col;
            if (abs(d) < 1.15) {
              col = edgeCol;
            } else if (d < 0) {
              const m = (-d) % 7;
              col = m < 1.2 ? intRing : intBase;
            } else if (op === 0 && kPx > 1.5 && abs(smin(dA, dB, kPx)) < 1.05 && d > 1.5) {
              // Dashed-style smin preview curve in Union mode so Smooth k visibly interacts
              col = ((px + py) & 4) === 0 ? previewCol : extBase[0];
            } else {
              const ringIdx = min(4, Math.floor(d / 12));
              const m = d % 10;
              col = m < 1.15 ? extRing[ringIdx] : extBase[ringIdx];
            }

            if (col !== runCol) {
              if (runCol !== null) {
                ctx.fillStyle = runCol;
                ctx.fillRect(sx + runX, stY + py, px - runX, step);
              }
              runCol = col;
              runX = px;
            }
          }
          if (runCol !== null) {
            ctx.fillStyle = runCol;
            ctx.fillRect(sx + runX, stY + py, sw - runX, step);
          }
        }

        // Show dashed cutter outline in Subtract mode
        if (op === 2) {
          g.p(circle(cx + ax, cy + ay, ar, 40), fade(white, 0.45), 1, [3, 3]);
        }

        // Probe point P and its exact sphere-trace clearance circle
        const ppx = cx + pRelX;
        const ppy = cy + pRelY;
        if (abs(dP) > 2) {
          g.p(circle(ppx, ppy, abs(dP), 32), fade(dP < 0 ? mint : gold, 0.72), 1, [2, 2]);
        }
        g.d(ppx, ppy, 2.8, dP < 0 ? mint : gold);
        g.d(ppx, ppy - 10, 5.2, '#0c1322');
        g.txt('P', ppx, ppy - 10, dP < 0 ? mint : gold, 7, 'center', 14, 'monospace');
      },
      6,
    );

    // Right readout panel
    card(g, 255, 35, 148, 108, fade(muted, 0.28), '#0e1526', 7);
    segToggle(g, 261, 41, 136, 16, ['Union', 'Smin', 'Sub'], op, tone, 7.3);

    g.txt('Op', 264, 70, muted, 7.4, 'left', 36);
    g.txt(formulas[op], 394, 70, tone, 7.5, 'right', 96, 'monospace');

    g.txt('Smooth k', 264, 84, muted, 7.4, 'left', 60);
    g.txt(`${kPx.toFixed(1)} px`, 394, 84, white, 7.8, 'right', 64, 'monospace');

    g.txt('Probe d(P)', 264, 98, muted, 7.4, 'left', 64);
    g.txt(`${signed(dP, 1)} px`, 394, 98, dP < 0 ? mint : gold, 7.8, 'right', 64, 'monospace');

    meter(g, 264, 111, 130, 6, kPct / 100, tone);

    g.txt(
      op === 0 ? 'd<0 in · green = smin' : 'd<0 in · d=0 edge · d>0 out',
      329,
      130,
      muted,
      6.7,
      'center',
      134,
      'monospace',
    );

    if (op === 0) {
      return `min(a, b) · sharp crease (k=${kPx.toFixed(0)} preview) · d(P)=${signed(dP, 1)}`;
    }
    if (op === 1) {
      return `smin(a, b, ${kPx.toFixed(0)}) · ${kPct === 0 ? 'sharp union' : 'organic bridge'} · d(P)=${signed(dP, 1)}`;
    }
    return `smax(-a, b, ${kPx.toFixed(0)}) · ${kPct === 0 ? 'sharp cutout' : 'filleted carve'} · d(P)=${signed(dP, 1)}`;
  },
);
