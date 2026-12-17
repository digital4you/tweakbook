import {
  collection,
  R,
  P,
  clamp,
  mix,
  seq,
  cos,
  sin,
  abs,
  sqrt,
  pow,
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
  dashLine,
  circle,
  clip,
} from './kit.js';

const add = collection('gamedev', 'Engine architecture');

function frame(g, title, status, tone, statusW = 124) {
  card(g, 10, 8, 400, 140, fade(muted, 0.35), '#11192b', 9);
  g.txt(title, 20, 22, white, 9.6, 'left', 370 - statusW);
  pill(g, 400 - statusW, 14, statusW, 16, status, tone, ink, 7.4);
}

function miniArrow(g, x1, y1, x2, y2, color, w = 1.5, head = 4.6) {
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

function dashArrow(g, x1, y1, x2, y2, color, w = 1.2, head = 4.2) {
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

function arcArrow(g, x1, y1, cx, cy, x2, y2, color, w = 1.4, dash = [], head = 4.4) {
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

function crossMark(g, cx, cy, r, color, w = 1.6) {
  g.d(cx, cy, r + 2.2, '#0b1020');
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

// 1. Entity Component System
add(
  'Entity Component System|ECS|Data-oriented game',
  'Pack components into contiguous arrays so systems stream hot data',
  'Why is an entity component system faster than scattered OOP game objects',
  'Object-oriented game hierarchies scatter each entity across the heap and mix hot fields like position beside cold fields like mesh pointers. An Entity Component System stores each component type in its own contiguous array (SoA), letting systems scan packed data with minimal cache misses.',
  'Are tight simulation loops chasing scattered heap pointers and loading unused fields? Store hot components in contiguous per-type arrays and iterate only the arrays each system needs.',
  [P('Layout', 'OOP objects|ECS arrays', 1), R('Active entities', 2, 8, 6, '', 1)],
  (g, rawLayout, rawCount) => {
    const ecs = Math.round(rawLayout) === 1;
    const count = Math.round(rawCount);
    const cacheLines = ecs ? Math.ceil(count / 4) * 2 : count * 2;
    const hitPct = ecs ? 96 : Math.max(28, 60 - count * 4);
    const tone = ecs ? mint : pink;

    frame(
      g,
      'Memory layout · MovementSystem',
      ecs ? 'SoA · ' + cacheLines + ' cache lines' : 'AoS · ' + cacheLines + ' cache lines',
      tone,
      126,
    );

    card(g, 18, 37, 266, 103, fade(muted, 0.3), '#0d1424', 7);

    if (ecs) {
      g.txt('Packed component arrays (SoA)', 28, 45, mint, 7, 'left', 246);
      const rows = [
        { name: 'Pos[]', col: blue, hot: true },
        { name: 'Vel[]', col: mint, hot: true },
        { name: 'HP[]', col: pink, hot: false },
        { name: 'Mesh[]', col: gold, hot: false },
      ];
      rows.forEach((row, rIdx) => {
        const ry = 55 + rIdx * 17;
        g.txt(row.name, 28, ry + 6.5, row.hot ? row.col : fade(muted, 0.6), 7, 'left', 38, 'monospace');
        seq(8, (i) => {
          const sx = 72 + i * 24;
          const active = i < count;
          if (active && row.hot) {
            g.r(sx, ry, 21, 13, fade(row.col, 0.25), 3, row.col, 1);
            g.txt('E' + i, sx + 10.5, ry + 6.5, white, 6.2, 'center', 18, 'monospace');
          } else if (active) {
            g.r(sx, ry, 21, 13, fade(muted, 0.08), 3, fade(muted, 0.3), 0.9);
            g.txt('E' + i, sx + 10.5, ry + 6.5, fade(muted, 0.45), 6.2, 'center', 18, 'monospace');
          } else {
            dashRect(g, sx, ry, 21, 13, fade(muted, 0.2), null, 3, 0.8, [2, 2]);
          }
        });
      });
      // Scan bracket around hot rows
      g.r(69, 52.5, count * 24 + 3, 35, null, 4, fade(mint, 0.65), 1.1);
      g.txt('Hot: Pos, Vel scanned · Cold: HP, Mesh skipped', 28, 131, muted, 6.5, 'left', 246);
    } else {
      g.txt('Scattered heap objects (HP & Mesh waste cache)', 28, 46, pink, 7, 'left', 246);
      const order = [0, 5, 2, 7, 1, 6, 3, 4];
      const slotPos = (idx) => {
        const col = idx % 4;
        const row = Math.floor(idx / 4);
        return [28 + col * 62, 67 + row * 39];
      };

      // Pointer chase line connecting active entities
      const activeCoords = [];
      for (let e = 0; e < count; e++) {
        const [x, y] = slotPos(order[e]);
        activeCoords.push([x + 28, y + 12]);
      }
      if (activeCoords.length > 1) {
        g.p(activeCoords, fade(pink, 0.55), 1.1, [3, 2]);
      }

      seq(8, (slotIdx) => {
        const [x, y] = slotPos(slotIdx);
        const eId = order.indexOf(slotIdx);
        const active = eId < count;
        if (!active) {
          dashRect(g, x, y, 56, 24, fade(muted, 0.2), null, 4, 0.8, [2, 2]);
          return;
        }
        g.r(x, y, 56, 24, '#131d33', 4, fade(pink, 0.6), 1);
        const fields = [
          { k: 'P', c: blue, hot: true },
          { k: 'V', c: mint, hot: true },
          { k: 'H', c: muted, hot: false },
          { k: 'M', c: muted, hot: false },
        ];
        fields.forEach((f, fi) => {
          const fx = x + 2 + fi * 13;
          g.r(fx, y + 9, 12, 12, fade(f.c, f.hot ? 0.3 : 0.1), 2, fade(f.c, f.hot ? 0.85 : 0.3), 0.7);
          g.txt(f.k, fx + 6, y + 15, f.hot ? white : fade(muted, 0.5), 5.8, 'center', 10, 'monospace');
        });
        g.txt('E' + eId, x + 28, y - 5, pink, 5.8, 'center', 24, 'monospace');
      });
    }

    // Right metrics panel
    card(g, 292, 37, 110, 103, fade(muted, 0.3), '#0d1424', 7);
    g.txt('Lines fetched', 302, 50, muted, 7, 'left', 90);
    g.txt(cacheLines + ' lines', 302, 64, tone, 9.2, 'left', 90, 'monospace');
    g.txt('Cache hit rate', 302, 81, muted, 7, 'left', 90);
    g.txt(hitPct + '%', 302, 95, blue, 9.2, 'left', 90, 'monospace');
    meter(g, 302, 108, 90, 6.5, hitPct / 100, tone);
    g.txt(ecs ? '100% hot bytes' : '50% wasted bytes', 302, 127, muted, 6.7, 'left', 92);

    return ecs
      ? `ECS · ${count} entities, ${cacheLines} lines (${hitPct}% cache hit)`
      : `OOP · ${count} entities, ${cacheLines} lines (${hitPct}% cache hit)`;
  },
);

// 2. Object Pooling
add(
  'Object Pooling|Entity pool|Memory pool',
  'Reuse pre-allocated slots instead of allocating and triggering GC spikes',
  'Why do game engines use object pooling for bullets and particles',
  'Object pooling keeps a set of reusable objects, such as projectiles. When one expires, its slot becomes available again. Reusing slots can reduce allocation and garbage collection pauses. This simulation shows 16 slots and illustrative frame times.',
  'Are rapid projectile spawns causing heap fragmentation and frame-time spikes? Pre-allocate a fixed-size object pool and recycle expired instances instead of creating new ones.',
  [P('Strategy', 'Spawn/GC|Object pool', 1), R('Burst rate', 2, 16, 10, '/s', 2)],
  (g, rawStrat, rawBurst) => {
    const pool = Math.round(rawStrat) === 1;
    const burst = Math.round(rawBurst);
    const gcMs = pool ? 0 : burst * 0.75;
    const deadCount = pool ? 0 : Math.max(1, Math.floor(burst * 0.45));
    const liveCount = pool ? burst : burst - deadCount;
    const tone = pool ? mint : gcMs >= 7.5 ? pink : gold;
    const scatter = [1, 10, 4, 14, 7, 0, 12, 3, 15, 6, 9, 2, 13, 5, 11, 8];
    const period = Math.max(3, Math.round(24 / burst));
    const result = pool
      ? `Pool · ${burst}/16 active, ${16 - burst} free, 0 GC spikes`
      : `Spawn/GC · ${burst}/s burst, ${deadCount} dead, ${gcMs.toFixed(1)} ms pause`;
    if (g.compact) {
      for (let i = 0; i < 16; i++) {
        const rank = pool ? i : scatter.indexOf(i);
        const col = rank < liveCount ? (pool ? mint : gold) : rank < burst ? pink : blue;
        const x = 15 + (i % 8) * 49, y = 12 + Math.floor(i / 8) * 42;
        g.r(x, y, 42, 34, fade(col, rank < burst ? 0.25 : 0.06), 7, col, 1.6);
        if (rank < burst) g.d(x + 21, y + 17, 7, col);
      }
      g.txt('Frame time', 16, 124, white, g.labelSize, 'left', 130);
      for (let i = 0; i < 21; i++) {
        const spike = !pool && i && i % period === 0;
        const h = spike ? 15 + gcMs * 3 : 8 + burst * 0.6 + i % 3;
        g.r(151 + i * 12, 140 - h, 8, h, spike ? pink : pool ? mint : blue, 3);
      }
      g.legend([pool ? 'Reused' : 'New', liveCount, pool ? mint : gold],
        pool ? ['Free slots', 16 - burst, blue] : ['Waiting for cleanup', deadCount, pink],
        ['Peak pause', gcMs.toFixed(1) + ' ms', tone]);
      return result;
    }

    frame(
      g,
      '16-slot projectile allocator',
      pool ? '0 allocs · 0 ms GC' : 'GC spike ' + gcMs.toFixed(1) + ' ms',
      tone,
      118,
    );

    // Top-left 16-slot grid
    card(g, 18, 37, 256, 62, fade(muted, 0.3), '#0d1424', 7);
    g.txt(
      pool ? 'Pre-allocated ring (reuse free slots)' : 'Dynamic heap (live + dead garbage)',
      28,
      47,
      pool ? mint : pink,
      6.9,
      'left',
      236,
    );

    const sw = 26;
    const sh = 17;
    const gx = 4;
    const gy = 4;
    seq(16, (idx) => {
      const col = idx % 8;
      const row = Math.floor(idx / 8);
      const sx = 28 + col * (sw + gx);
      const sy = 56 + row * (sh + gy);
      if (pool) {
        const active = idx < burst;
        const c = active ? mint : blue;
        g.r(sx, sy, sw, sh, fade(c, active ? 0.24 : 0.08), 3, fade(c, active ? 0.85 : 0.35), 1);
        g.txt(active ? 'ACT' : 'FREE', sx + sw / 2, sy + sh / 2 + 0.3, active ? mint : muted, 5.7, 'center', 22, 'monospace');
      } else {
        const rank = scatter.indexOf(idx);
        if (rank < liveCount) {
          g.r(sx, sy, sw, sh, fade(gold, 0.24), 3, gold, 1);
          g.txt('NEW', sx + sw / 2, sy + sh / 2 + 0.3, gold, 5.7, 'center', 22, 'monospace');
        } else if (rank < liveCount + deadCount) {
          g.r(sx, sy, sw, sh, fade(pink, 0.24), 3, pink, 1);
          g.txt('DEAD', sx + sw / 2, sy + sh / 2 + 0.3, pink, 5.6, 'center', 22, 'monospace');
        } else {
          dashRect(g, sx, sy, sw, sh, fade(muted, 0.25), null, 3, 0.8, [2, 2]);
        }
      }
    });

    // Bottom-left frame-time graph
    card(g, 18, 105, 256, 35, fade(muted, 0.3), '#0d1424', 7);
    g.txt('Frame ms', 26, 122, muted, 6.8, 'left', 48);
    seq(22, (i) => {
      const bx = 80 + i * 8.4;
      const isSpike = !pool && i > 0 && i % period === 0;
      const h = pool
        ? 4 + (burst / 16) * 3.5 + ((i * 7) % 3) * 0.5
        : isSpike
          ? clamp(7 + gcMs * 1.35, 8, 22)
          : 5 + (burst / 16) * 4;
      const c = pool ? mint : isSpike ? pink : blue;
      g.r(bx, 134 - h, 5.6, h, c, 1.5);
    });

    // Right metrics panel
    card(g, 282, 37, 120, 103, fade(muted, 0.3), '#0d1424', 7);
    g.txt('Heap allocs', 292, 50, muted, 7, 'left', 100);
    g.txt(pool ? '0 / s' : burst + ' / s', 292, 64, tone, 9.2, 'left', 100, 'monospace');
    g.txt('Peak GC pause', 292, 81, muted, 7, 'left', 100);
    g.txt(gcMs.toFixed(1) + ' ms', 292, 95, pool ? mint : pink, 9.2, 'left', 100, 'monospace');
    meter(g, 292, 108, 100, 6.5, pool ? 0.04 : clamp(burst / 16), tone);
    g.txt(
      pool ? 16 - burst + ' free slots left' : deadCount + ' waiting sweep',
      292,
      127,
      muted,
      6.7,
      'left',
      100,
    );

    return result;
  },
  { compact: true },
);

// 3. Fixed Timestep Loop
add(
  'Fixed Timestep Loop|Accumulator loop|Semi-fixed timestep',
  'Drain uneven frame times in constant physics steps plus leftover alpha',
  'Why should a game loop use a fixed timestep accumulator instead of variable dt',
  'Feeding raw frame delta time straight into physics causes jump height and stability to vary with monitor refresh rate or frame spikes. A fixed timestep adds each frame dt into an accumulator, consumes constant 16.6 ms physics ticks, and passes the remainder alpha to interpolate visuals.',
  'Does physics behavior change when frame rate spikes or drops? Accumulate frame delta time, step physics in constant fixed ticks, and interpolate render states using leftover alpha.',
  [R('Frame spike (dt)', 10, 60, 42, 'ms', 2), P('Loop', 'Variable dt|Fixed timestep', 1)],
  (g, rawDt, rawFixed) => {
    const dt = Math.round(rawDt);
    const fixed = Math.round(rawFixed) === 1;
    const STEP = 16.6;
    const steps = Math.floor(dt / STEP);
    const rem = dt - steps * STEP;
    const alpha = rem / STEP;
    const driftPct = Math.round((dt / STEP - 1) * 28);
    const tone = fixed ? mint : dt > 24 ? pink : gold;

    frame(
      g,
      'Accumulator vs variable dt',
      fixed ? steps + ' steps + ' + Math.round(alpha * 100) + '% a' : '1x ' + dt + ' ms raw',
      tone,
      118,
    );

    // Top-left accumulator bar
    card(g, 18, 37, 232, 46, fade(muted, 0.3), '#0d1424', 7);
    g.txt(
      fixed ? 'Drain 16.6 ms chunks + remainder' : 'Single giant integration step',
      28,
      47,
      tone,
      6.9,
      'left',
      212,
    );
    const bx = 28;
    const bw = 210;
    const maxMs = 64;
    const msToPx = (m) => (m / maxMs) * bw;
    g.r(bx, 56, bw, 17, '#131d33', 4, fade(muted, 0.25), 0.9);

    if (fixed) {
      let cur = bx + 1;
      for (let i = 0; i < steps; i++) {
        const cw = msToPx(STEP) - 2;
        g.r(cur, 58, cw, 13, fade(mint, 0.28), 3, mint, 1);
        g.txt('16.6', cur + cw / 2, 64.5, white, 6, 'center', cw - 2, 'monospace');
        cur += cw + 2;
      }
      const rw = Math.max(3, msToPx(rem) - 1);
      g.r(cur, 58, rw, 13, fade(gold, 0.3), 3, gold, 1);
      if (rw > 20) g.txt('a', cur + rw / 2, 64.5, gold, 6.4, 'center', rw - 2, 'monospace');
    } else {
      const vw = msToPx(dt);
      g.r(bx + 1, 58, vw - 2, 13, fade(tone, 0.3), 3, tone, 1);
      if (vw > 34) g.txt(dt + ' ms', bx + vw / 2, 64.5, white, 6.6, 'center', vw - 4, 'monospace');
    }

    // Bottom-left jump arc comparison
    card(g, 18, 89, 232, 51, fade(muted, 0.3), '#0d1424', 7);
    const groundY = 130;
    const ax0 = 32;
    const axW = 200;
    const totalT = 0.8;
    const v0 = 4.0;
    const grav = 10.0; // exact flight = 0.8s, apex = 0.8m
    const toY = (h) => groundY - clamp(h, 0, 1.35) * 26;

    // Exact parabola
    const exact = seq(28, (i) => {
      const t = (i / 27) * totalT;
      return [ax0 + (t / totalT) * axW, toY(v0 * t - 0.5 * grav * t * t)];
    });
    g.p(exact, fade(muted, 0.45), 1.1, [3, 2]);
    g.p(
      [
        [ax0, groundY],
        [ax0 + axW, groundY],
      ],
      fade(muted, 0.25),
      1,
    );

    // Explicit Euler simulation
    const simH = (fixed ? STEP : dt) / 1000;
    const simPts = [[ax0, groundY]];
    let y = 0;
    let v = v0;
    let t = 0;
    while (t < totalT - 1e-4) {
      const stepT = Math.min(simH, totalT - t);
      y += v * stepT;
      v -= grav * stepT;
      t += stepT;
      simPts.push([ax0 + (t / totalT) * axW, toY(y)]);
    }
    g.p(simPts, tone, 1.8);
    simPts.forEach(([px, py], i) => {
      if (!fixed || i % 3 === 0) g.d(px, py, 2.1, tone);
    });

    g.txt(
      fixed ? 'Deterministic jump arc' : 'Explicit Euler drift (' + (driftPct >= 0 ? '+' : '') + driftPct + '%)',
      28,
      98,
      tone,
      6.8,
      'left',
      212,
    );

    // Right info panel
    card(g, 258, 37, 144, 103, fade(muted, 0.3), '#0d1424', 7);
    g.txt('Physics step', 268, 50, muted, 7, 'left', 124);
    g.txt(fixed ? '16.6 ms fixed' : dt + ' ms raw', 268, 64, tone, 8.8, 'left', 124, 'monospace');
    g.txt('Steps / frame', 268, 81, muted, 7, 'left', 124);
    g.txt(
      fixed ? steps + ' (rem ' + rem.toFixed(1) + ')' : '1 (unclamped)',
      268,
      95,
      blue,
      8.2,
      'left',
      124,
      'monospace',
    );
    meter(g, 268, 108, 124, 6.5, fixed ? alpha : 1, fixed ? gold : tone);
    g.txt(fixed ? 'alpha = ' + alpha.toFixed(2) + ' interp' : 'no interp alpha', 268, 127, muted, 6.8, 'left', 124);

    return fixed
      ? `dt ${dt} ms -> ${steps}x 16.6 ms + ${rem.toFixed(1)} ms (a=${alpha.toFixed(2)})`
      : `Variable dt ${dt} ms · 1 step, jump arc drifts ${driftPct >= 0 ? '+' : ''}${driftPct}%`;
  },
);

// 4. Physics Substepping
add(
  'Physics Substepping|Substep simulation|Multi-step physics',
  'Split each physics frame into smaller substeps to stabilize stiff constraints',
  'How does physics substepping prevent stiff springs and stacks from exploding',
  'Coarse integration steps inject artificial energy into stiff springs, joints, and stacked rigid bodies, causing overshoot or numerical explosion. Physics substepping divides each frame dt into N smaller intervals, shrinking step error without raising the render rate.',
  'Are stiff springs, joints, or tall stacks jittering and blowing up? Subdivide each fixed physics tick into multiple smaller integration substeps.',
  [R('Substeps', 1, 8, 4, '×', 1), R('Stiffness', 10, 80, 50, '', 10)],
  (g, rawSub, rawK) => {
    const sub = Math.round(rawSub);
    const stiff = Math.round(rawK);
    const k = stiff * 0.9;
    const damp = 2.2;
    const frameT = 0.085;
    const frames = 26;

    const sim = (nSub) => {
      const h = frameT / nSub;
      let x = 1;
      let v = 0;
      const out = [1];
      let maxAbs = 1;
      for (let f = 0; f < frames; f++) {
        for (let s = 0; s < nSub; s++) {
          const a = -k * x - damp * v;
          x += v * h;
          v += a * h;
          if (abs(x) > maxAbs) maxAbs = abs(x);
          if (abs(x) > 8) {
            x = clamp(x, -8, 8);
            v = clamp(v, -40, 40);
          }
        }
        out.push(x);
      }
      return { out, maxAbs };
    };

    const ref = sim(40).out;
    const cur = sim(sub);
    let peakErr = 0;
    for (let i = 0; i <= frames; i++) {
      const e = abs(cur.out[i] - ref[i]);
      if (e > peakErr) peakErr = e;
    }
    const unstable = cur.maxAbs > 1.28;
    const tone = unstable ? pink : peakErr > 0.22 ? gold : mint;

    frame(
      g,
      'Stiff spring · explicit Euler',
      unstable ? 'UNSTABLE overshoot' : peakErr > 0.22 ? 'Phase drift' : 'Stable convergence',
      tone,
      122,
    );

    // Waveform plot
    card(g, 18, 37, 264, 103, fade(muted, 0.3), '#0d1424', 7);
    const gx = 28;
    const gw = 244;
    const midY = 90;
    const amp = 27;
    const toX = (i) => gx + (i / frames) * gw;
    const toY = (val) => midY - clamp(val, -1.5, 1.5) * amp;

    clip(
      g,
      20,
      52,
      260,
      78,
      () => {
        dashLine(g, gx, midY, gx + gw, midY, fade(muted, 0.28), 0.9, [3, 3]);
        g.p(
          ref.map((val, i) => [toX(i), toY(val)]),
          fade(muted, 0.45),
          1.1,
          [3, 2],
        );
        g.p(
          cur.out.map((val, i) => [toX(i), toY(val)]),
          tone,
          1.9,
        );
        cur.out.forEach((val, i) => {
          if (i % 2 === 0) g.d(toX(i), toY(val), 2.1, tone);
        });
      },
      2,
    );

    g.txt('x(t) vs exact · k=' + stiff, 28, 46, white, 7, 'left', 140);
    g.txt('dt / ' + sub, 272, 46, tone, 7, 'right', 56, 'monospace');

    // Bottom substep tick preview inside 1 frame
    const sx0 = 28;
    const sw = 104;
    g.p(
      [
        [sx0, 132],
        [sx0 + sw, 132],
      ],
      fade(blue, 0.55),
      1.2,
    );
    seq(sub + 1, (i) => {
      const tx = sx0 + (i / sub) * sw;
      g.p(
        [
          [tx, 128],
          [tx, 135],
        ],
        tone,
        1.3,
      );
    });
    g.txt('1 frame = ' + sub + ' substeps', 140, 132, muted, 6.6, 'left', 130);

    // Right spring schematic + stats
    card(g, 290, 37, 112, 103, fade(muted, 0.3), '#0d1424', 7);
    const cx = 346;
    const topY = 47;
    const massY = clamp(68 + (cur.out[4] - ref[4]) * 18, 56, 80);
    g.p(
      [
        [cx - 18, topY],
        [cx + 18, topY],
      ],
      muted,
      1.8,
    );
    const coils = 5;
    const coilPts = [[cx, topY]];
    for (let i = 1; i <= coils; i++) {
      const py = mix(topY + 2, massY - 5, i / (coils + 1));
      coilPts.push([cx + (i % 2 ? -9 : 9), py]);
    }
    coilPts.push([cx, massY - 5]);
    g.p(coilPts, tone, 1.4);
    g.r(cx - 16, massY - 5, 32, 12, fade(tone, 0.25), 3, tone, 1.2);
    g.txt('k=' + stiff, cx, massY + 1, white, 5.8, 'center', 28, 'monospace');

    g.txt('Substep dt', 300, 96, muted, 6.9, 'left', 92);
    g.txt((16.7 / sub).toFixed(1) + ' ms', 300, 108, blue, 8.6, 'left', 92, 'monospace');
    g.txt(
      'Peak err: ' + (peakErr > 1.5 ? '>150%' : Math.round(peakErr * 100) + '%'),
      300,
      127,
      tone,
      7,
      'left',
      94,
    );

    return `${sub}x substeps (${(16.7 / sub).toFixed(1)} ms) · k=${stiff} · ${unstable ? 'unstable' : 'err ' + Math.round(peakErr * 100) + '%'}`;
  },
);

// 5. Continuous Collision Detection
add(
  'Continuous Collision Detection|CCD|Anti-tunneling|Swept collision',
  'Sweep a moving shape along its velocity to find exact time of impact',
  'How does continuous collision detection stop fast bullets from passing through walls',
  'Discrete collision checks only test whether shapes overlap at the end of a tick, so fast projectiles can jump cleanly over thin walls. Continuous collision detection sweeps the collider along its motion path and resolves the hit at the exact fractional time of impact t.',
  'Are fast projectiles skipping through thin geometry between physics ticks? Enable swept continuous collision detection to clamp movement at the first time of impact.',
  [R('Bullet speed', 20, 140, 100, 'm/s', 20), P('Detection', 'Discrete|Swept CCD', 1)],
  (g, rawSpeed, rawCcd) => {
    const speed = Math.round(rawSpeed);
    const ccd = Math.round(rawCcd) === 1;
    const x0 = 58;
    const r = 7;
    const wallX = 196;
    const wallW = 8;
    const x1 = x0 + speed * 2.15; // 101..359
    const reaches = x1 + r >= wallX;
    const discreteHit = x1 + r >= wallX && x1 - r <= wallX + wallW;
    const toi = reaches ? clamp((wallX - r - x0) / (x1 - x0), 0, 1) : 1;
    const hitX = wallX - r;

    let status = 'In flight';
    let tone = blue;
    if (reaches) {
      if (ccd) {
        status = 'STOP · t = ' + toi.toFixed(2);
        tone = mint;
      } else if (discreteHit) {
        status = 'HIT · end overlap';
        tone = mint;
      } else {
        status = 'MISSED · tunneled';
        tone = pink;
      }
    }

    frame(g, 'Fast projectile vs thin wall', status, tone, 118);

    // Arena
    card(g, 18, 37, 384, 70, fade(muted, 0.3), '#0d1424', 7);
    const cy = 72;
    dashLine(g, 42, cy, 384, cy, fade(muted, 0.2), 1, [3, 3]);

    // Thin wall
    g.r(wallX, 46, wallW, 52, fade(lilac, 0.35), 2, lilac, 1.3);
    g.txt('Wall', wallX + wallW / 2, 102, lilac, 6.6, 'center', 34);

    if (ccd) {
      const stopX = reaches ? hitX : x1;
      // Swept capsule from x0 to stopX
      g.r(x0 - r, cy - r, stopX - x0 + r * 2, r * 2, fade(reaches ? mint : blue, 0.2), r, reaches ? mint : blue, 1.3);
      if (reaches) {
        dashLine(g, stopX + r, cy, x1, cy, fade(muted, 0.45), 1.1, [3, 2]);
        g.p(circle(x1, cy, r, 18), fade(muted, 0.45), 1, [2, 2]);
        g.glow(wallX, cy, 11, fade(mint, 0.75));
        g.d(wallX, cy, 2.8, white);
      }
      g.d(x0, cy, r * 0.55, fade(blue, 0.8));
      g.d(stopX, cy, r - 1.5, reaches ? mint : blue);
      g.txt('Swept capsule', clamp((x0 + stopX) / 2, 74, 152), 51, reaches ? mint : blue, 6.8, 'center', 78);
    } else {
      // Discrete: two endpoint checks only
      dashArrow(g, x0 + r + 1, cy, x1 - r - 1, cy, reaches && !discreteHit ? pink : blue, 1.3, 4.4);
      g.p(circle(x0, cy, r, 18), blue, 1.3, [2, 2]);
      g.d(x0, cy, 3, blue);
      g.d(x1, cy, r - 1.2, reaches && !discreteHit ? pink : reaches ? mint : blue);
      if (reaches && !discreteHit) {
        crossMark(g, wallX + wallW / 2, cy, 4, pink, 1.6);
      }
      g.txt('Endpoint checks only', 102, 51, muted, 6.8, 'center', 96);
    }

    g.txt('t=0', x0, 91, muted, 6.6, 'center', 24, 'monospace');
    g.txt('t=1', clamp(x1, 92, 372), 91, muted, 6.6, 'center', 24, 'monospace');
    if (reaches && ccd) {
      g.txt('t=' + toi.toFixed(2), hitX - 6, 51, mint, 6.8, 'right', 38, 'monospace');
    }

    // Bottom parameter t strip [0, 1]
    card(g, 18, 113, 384, 27, fade(muted, 0.3), '#0d1424', 7);
    g.txt('Test interval', 28, 126.5, muted, 6.9, 'left', 62);
    const bx = 98;
    const bw = 228;
    const by = 126.5;
    g.r(bx, by - 3, bw, 6, '#1a233b', 3);
    if (ccd) {
      g.r(bx, by - 3, bw * toi, 6, fade(tone, 0.85), 3);
      if (reaches) g.d(bx + bw * toi, by, 4.2, white);
    } else {
      g.d(bx, by, 4, blue);
      g.d(bx + bw, by, 4, tone);
    }
    g.txt(ccd ? 'continuous [0,' + toi.toFixed(2) + ']' : '2 points {0, 1}', 392, 126.5, tone, 6.7, 'right', 62, 'monospace');

    return !reaches
      ? `Speed ${speed} m/s · short of wall (${ccd ? 'swept' : 'discrete'})`
      : ccd
        ? `CCD · hit wall at t = ${toi.toFixed(2)}, clamped before pass`
        : discreteHit
          ? `Discrete · caught wall overlap at t = 1`
          : `Discrete · skipped wall between t = 0 and t = 1`;
  },
);

// 6. Collision Tunneling
add(
  'Collision Tunneling|Bullet tunneling|Fast object pass-through',
  'See a projectile skip past a thin wall when its step exceeds wall thickness',
  'When does collision tunneling happen in discrete physics engines',
  'Collision tunneling occurs when a discrete step distance v * dt is wider than the barrier it crosses. At tick t0 the object is before the wall and at tick t1 it is already past the far face, so overlap tests never fire.',
  'Can a fast object clear a barrier in a single tick without overlapping it? Keep maximum step distance below minimum wall thickness, thicken colliders, or enable CCD.',
  [R('Step (v·dt)', 16, 80, 56, 'px', 8), R('Wall thickness', 8, 48, 16, 'px', 8)],
  (g, rawStep, rawWall) => {
    const step = Math.round(rawStep);
    const wall = Math.round(rawWall);
    const tunneled = step > wall;
    const tone = tunneled ? pink : mint;

    frame(
      g,
      'Single-tick skip: v·dt vs wall',
      tunneled ? 'TUNNELED · skipped' : 'BLOCKED · overlap',
      tone,
      118,
    );

    // Arena
    card(g, 18, 37, 384, 64, fade(muted, 0.3), '#0d1424', 7);
    const scale = 2.6;
    const wl = 148;
    const wallPx = wall * scale; // 20.8..124.8
    const wr = wl + wallPx;
    const x0 = wl - 8; // 140
    const x1 = x0 + step * scale; // 181.6..348
    const cy = 72;
    const r = 6;

    // Wall block
    g.r(wl, 48, wallPx, 46, fade(tunneled ? pink : blue, 0.2), 3, tunneled ? pink : blue, 1.3);
    // Diagonal hatch inside wall when tunneled
    if (tunneled) {
      clip(
        g,
        wl + 1,
        49,
        wallPx - 2,
        44,
        () => {
          for (let hx = wl - 40; hx < wr + 40; hx += 10) {
            g.p(
              [
                [hx, 94],
                [hx + 34, 48],
              ],
              fade(pink, 0.3),
              1,
            );
          }
        },
        2,
      );
    }

    // Track & start dot
    g.r(36, cy - 1.5, 344, 3, '#222c44', 1.5);
    g.d(x0, cy, r, blue);
    g.d(x0, cy, 2.4, ink);

    if (tunneled) {
      arcArrow(g, x0, cy - r, (x0 + x1) / 2, 34, x1, cy - r, pink, 1.5, [3, 2], 4.6);
      g.glow(x1, cy, 11, fade(pink, 0.45));
      g.d(x1, cy, r, pink);
      g.d(x1, cy, 2.4, ink);
      g.txt('SKIPPED', (wl + wr) / 2, cy, pink, 6.2, 'center', Math.max(16, wallPx - 4), 'monospace');
    } else {
      miniArrow(g, x0 + r, cy, x1 - r, cy, mint, 1.6, 4.4);
      g.glow(x1, cy, 11, fade(mint, 0.5));
      g.d(x1, cy, r, mint);
      g.d(x1, cy, 2.4, ink);
    }

    g.txt('t0', x0 - 12, cy, blue, 6.8, 'right', 20, 'monospace');
    g.txt('t1', x1 + 11, cy, tone, 6.8, 'left', 20, 'monospace');
    g.txt('v·dt = ' + step + ' px', 36, 47, tone, 6.9, 'left', 82);
    g.txt('wall = ' + wall + ' px', (wl + wr) / 2, 43, blue, 6.4, 'center', 72);

    // Bottom comparison panel
    card(g, 18, 107, 384, 33, fade(muted, 0.3), '#0d1424', 7);
    g.txt('v·dt', 28, 117, tone, 6.7, 'left', 28, 'monospace');
    meter(g, 60, 114, 188, 6, step / 80, tone);
    g.txt('wall', 28, 130, blue, 6.7, 'left', 28, 'monospace');
    meter(g, 60, 127, 188, 6, wall / 80, blue);

    pill(
      g,
      264,
      114,
      128,
      19,
      tunneled ? step + ' > ' + wall + ' (tunnel!)' : step + ' <= ' + wall + ' (safe)',
      fade(tone, 0.2),
      tone,
      7.2,
      tone,
    );

    return tunneled
      ? `v·dt ${step} px > wall ${wall} px · passes through undetected`
      : `v·dt ${step} px <= wall ${wall} px · caught inside collider`;
  },
);

// 7. Navigation Mesh
add(
  'Navigation Mesh|NavMesh|Walkable polygon mesh',
  'Cover walkable space with convex polygons for smooth funnel paths',
  'Why is a navigation mesh better than a uniform grid for 3D pathfinding',
  'A uniform grid requires hundreds of cells to cover an open room and produces jagged stair-step paths between cell centers. A navigation mesh partitions free floor space into a handful of convex polygons, letting a funnel algorithm pull a smooth, tight path around corners.',
  'Are AI agents walking in jagged zigzags or searching too many grid tiles? Bake walkable areas into a convex navigation mesh and run A* plus string-pulling over its portals.',
  [P('Pathing', 'Grid A*|NavMesh', 1), P('Layout', 'Corridor|Pillar|Open', 1)],
  (g, rawMode, rawLayout) => {
    const nav = Math.round(rawMode) === 1;
    const layout = Math.round(rawLayout); // 0=corridor, 1=pillar, 2=open
    const tone = nav ? mint : gold;

    const mx = 22;
    const my = 41;
    const mw = 252;
    const mh = 94;

    const configs = [
      {
        name: 'Corridor',
        obstacles: [
          [94, 41, 28, 56],
          [176, 79, 28, 56],
        ],
        polys: [
          [
            [22, 41],
            [94, 41],
            [94, 135],
            [22, 135],
          ],
          [
            [94, 97],
            [122, 97],
            [122, 135],
            [94, 135],
          ],
          [
            [122, 41],
            [176, 41],
            [176, 135],
            [122, 135],
          ],
          [
            [176, 41],
            [204, 41],
            [204, 79],
            [176, 79],
          ],
          [
            [204, 41],
            [274, 41],
            [274, 135],
            [204, 135],
          ],
        ],
        navPath: [
          [38, 118],
          [92, 102],
          [124, 102],
          [174, 74],
          [206, 74],
          [258, 56],
        ],
        gridPath: [
          [38, 118],
          [56, 118],
          [74, 118],
          [92, 118],
          [110, 118],
          [128, 118],
          [146, 118],
          [146, 100],
          [146, 82],
          [146, 64],
          [164, 64],
          [182, 64],
          [200, 64],
          [218, 64],
          [236, 64],
          [254, 64],
          [258, 56],
        ],
        gridNodes: 58,
      },
      {
        name: 'Pillar',
        obstacles: [[120, 67, 56, 42]],
        polys: [
          [
            [22, 41],
            [120, 41],
            [120, 135],
            [22, 135],
          ],
          [
            [120, 41],
            [176, 41],
            [176, 67],
            [120, 67],
          ],
          [
            [120, 109],
            [176, 109],
            [176, 135],
            [120, 135],
          ],
          [
            [176, 41],
            [274, 41],
            [274, 135],
            [176, 135],
          ],
        ],
        navPath: [
          [38, 118],
          [118, 65],
          [258, 56],
        ],
        gridPath: [
          [38, 118],
          [56, 118],
          [56, 100],
          [74, 100],
          [74, 82],
          [92, 82],
          [92, 64],
          [110, 64],
          [110, 52],
          [128, 52],
          [146, 52],
          [164, 52],
          [182, 52],
          [200, 52],
          [218, 52],
          [236, 52],
          [254, 52],
          [258, 56],
        ],
        gridNodes: 62,
      },
      {
        name: 'Open',
        obstacles: [[198, 41, 36, 20]],
        polys: [
          [
            [22, 41],
            [198, 41],
            [198, 135],
            [22, 135],
          ],
          [
            [198, 61],
            [234, 61],
            [234, 135],
            [198, 135],
          ],
          [
            [234, 41],
            [274, 41],
            [274, 135],
            [234, 135],
          ],
        ],
        navPath: [
          [38, 118],
          [258, 56],
        ],
        gridPath: [
          [38, 118],
          [56, 118],
          [74, 118],
          [74, 100],
          [92, 100],
          [110, 100],
          [128, 100],
          [128, 82],
          [146, 82],
          [164, 82],
          [182, 82],
          [182, 68],
          [200, 68],
          [218, 68],
          [236, 68],
          [254, 68],
          [258, 56],
        ],
        gridNodes: 68,
      },
    ];

    const cfg = configs[layout];
    const path = nav ? cfg.navPath : cfg.gridPath;
    let pathLen = 0;
    for (let i = 1; i < path.length; i++) {
      pathLen += sqrt((path[i][0] - path[i - 1][0]) ** 2 + (path[i][1] - path[i - 1][1]) ** 2);
    }

    frame(
      g,
      'Walkable space · ' + cfg.name,
      nav ? cfg.polys.length + ' polys · smooth' : cfg.gridNodes + ' cells · jagged',
      tone,
      118,
    );

    card(g, 18, 37, 260, 103, fade(muted, 0.3), '#0d1424', 7);
    clip(
      g,
      mx,
      my,
      mw,
      mh,
      () => {
        if (nav) {
          cfg.polys.forEach((poly, i) => {
            g.p(poly, fade(blue, 0.12 + (i % 2) * 0.06), 0);
            g.p([...poly, poly[0]], fade(blue, 0.6), 1.1);
          });
        } else {
          const step = 18;
          for (let x = mx; x <= mx + mw; x += step) {
            g.p(
              [
                [x, my],
                [x, my + mh],
              ],
              fade(muted, 0.2),
              0.8,
            );
          }
          for (let y = my; y <= my + mh; y += step) {
            g.p(
              [
                [mx, y],
                [mx + mw, y],
              ],
              fade(muted, 0.2),
              0.8,
            );
          }
        }

        // Obstacles
        cfg.obstacles.forEach(([ox, oy, ow, oh]) => {
          g.r(ox, oy, ow, oh, '#1f2942', 2, fade(pink, 0.65), 1.1);
        });

        // Path
        g.p(path, tone, 2);
        path.forEach(([px, py], i) => {
          if (i > 0 && i < path.length - 1) g.d(px, py, 2.2, tone);
        });

        // Start & Goal
        const [sx, sy] = path[0];
        const [gx, gy] = path[path.length - 1];
        g.d(sx, sy, 5.2, mint);
        g.txt('S', sx, sy + 0.3, ink, 6.4, 'center', 10, 'monospace');
        g.d(gx, gy, 5.2, gold);
        g.txt('G', gx, gy + 0.3, ink, 6.4, 'center', 10, 'monospace');
      },
      4,
    );

    // Right stats panel
    card(g, 286, 37, 116, 103, fade(muted, 0.3), '#0d1424', 7);
    g.txt('Graph nodes', 296, 50, muted, 7, 'left', 96);
    g.txt(nav ? cfg.polys.length + ' polys' : cfg.gridNodes + ' cells', 296, 64, blue, 9, 'left', 96, 'monospace');
    g.txt('Path nodes', 296, 81, muted, 7, 'left', 96);
    g.txt(path.length + ' pts', 296, 95, tone, 9, 'left', 96, 'monospace');
    g.txt('Distance', 296, 112, muted, 7, 'left', 96);
    g.txt((pathLen / 10).toFixed(1) + ' m', 296, 126, white, 8.8, 'left', 96, 'monospace');

    return nav
      ? `NavMesh (${cfg.name}) · ${cfg.polys.length} polys, ${path.length} pts, ${(pathLen / 10).toFixed(1)} m`
      : `Grid A* (${cfg.name}) · ${cfg.gridNodes} cells, ${path.length} pts, ${(pathLen / 10).toFixed(1)} m`;
  },
);

// 8. Steering Behaviors
add(
  'Steering Behaviors|Seek flee arrive|Reynolds steering',
  'Combine desired velocity and current velocity into a smooth steering force',
  'How do Reynolds steering behaviors seek flee and arrive work',
  'Steering behaviors compute an ideal desired velocity toward or away from a target, then subtract the agent current velocity to obtain a steering force. Clamping that force creates natural turning arcs, while Arrive scales desired speed down inside a slowing radius.',
  'Are AI agents snapping instantaneously onto their target heading? Compute desired velocity, subtract current velocity for the steering force, and clamp by maximum acceleration.',
  [P('Behavior', 'Seek|Flee|Arrive', 2), R('Target distance', 20, 120, 50, 'm', 10)],
  (g, rawBeh, rawDist) => {
    const beh = Math.round(rawBeh); // 0=Seek, 1=Flee, 2=Arrive
    const dist = Math.round(rawDist);
    const slowR = 70;
    const maxSpeed = 52;
    const maxForce = 56;
    const braking = beh === 2 && dist < slowR;
    const desColor = beh === 1 ? pink : mint;
    const tone = beh === 1 ? pink : braking ? gold : mint;

    frame(
      g,
      'F = clamp(desired - velocity)',
      beh === 0 ? 'Seek · full accel' : beh === 1 ? 'Flee · evade' : braking ? 'Arrive · braking' : 'Arrive · cruise',
      tone,
      114,
    );

    // Vector arena
    card(g, 18, 37, 254, 103, fade(muted, 0.3), '#0d1424', 7);
    const ax = 98;
    const ay = 94;
    const vx = 34;
    const vy = -28;
    const velMag = sqrt(vx * vx + vy * vy);
    const ang = -0.16;
    const distPx = mix(36, 146, (dist - 20) / 100);
    const slowPx = mix(36, 146, (slowR - 20) / 100);
    const tx = ax + cos(ang) * distPx;
    const ty = ay + sin(ang) * distPx;

    const dirX = cos(ang);
    const dirY = sin(ang);
    let desMag = maxSpeed;
    let sign = 1;
    if (beh === 1) sign = -1;
    if (beh === 2) desMag = maxSpeed * clamp(dist / slowR, 0.12, 1);
    const dx = dirX * desMag * sign;
    const dy = dirY * desMag * sign;

    let sx = dx - vx;
    let sy = dy - vy;
    const rawSteer = sqrt(sx * sx + sy * sy);
    const steerMag = Math.min(rawSteer, maxForce);
    if (rawSteer > 0.01) {
      sx = (sx / rawSteer) * steerMag;
      sy = (sy / rawSteer) * steerMag;
    }

    clip(
      g,
      19,
      38,
      252,
      101,
      () => {
        // Subtle background grid
        for (let x = 44; x < 270; x += 28) {
          g.p(
            [
              [x, 38],
              [x, 139],
            ],
            fade(muted, 0.08),
            0.8,
          );
        }
        for (let y = 58; y < 139; y += 28) {
          g.p(
            [
              [19, y],
              [271, y],
            ],
            fade(muted, 0.08),
            0.8,
          );
        }

        // Line to target
        dashLine(g, ax, ay, tx, ty, fade(muted, 0.3), 1, [3, 3]);

        // Slowing radius for Arrive
        if (beh === 2) {
          g.p(circle(tx, ty, slowPx, 48), fade(gold, braking ? 0.1 : 0.05), 0);
          g.p(circle(tx, ty, slowPx, 48), fade(gold, 0.7), 1.1, [4, 3]);
        }

        // Tip-to-tail helper from velocity tip to desired tip
        dashArrow(g, ax + vx, ay + vy, ax + dx, ay + dy, fade(gold, 0.55), 1.1, 3.8);

        // Main vectors
        miniArrow(g, ax, ay, ax + vx, ay + vy, blue, 1.8, 5);
        miniArrow(g, ax, ay, ax + dx, ay + dy, desColor, 1.8, 5);
        miniArrow(g, ax, ay, ax + sx, ay + sy, gold, 1.8, 5);

        // Target crosshair
        g.p(circle(tx, ty, 6, 20), white, 1.2);
        g.d(tx, ty, 2.2, white);

        // Agent chevron pointing along velocity
        const va = Math.atan2(vy, vx);
        g.p(
          [
            [ax + 8 * cos(va), ay + 8 * sin(va)],
            [ax + 6 * cos(va + 2.4), ay + 6 * sin(va + 2.4)],
            [ax + 6 * cos(va - 2.4), ay + 6 * sin(va - 2.4)],
          ],
          white,
          0,
        );
      },
      6,
    );

    g.txt('T (' + dist + 'm)', clamp(tx, 126, 250), ty + 14, white, 6.5, 'center', 44);

    // Right legend panel
    card(g, 280, 37, 122, 103, fade(muted, 0.3), '#0d1424', 7);
    const items = [
      { name: 'velocity', val: Math.round(velMag) + ' m/s', col: blue, y: 52 },
      { name: 'desired', val: Math.round(desMag) + ' m/s', col: desColor, y: 68 },
      { name: 'steer F', val: Math.round(steerMag) + ' m/s²', col: gold, y: 84 },
    ];
    items.forEach((it) => {
      g.r(290, it.y - 3.5, 7, 7, it.col, 2);
      g.txt(it.name, 301, it.y, muted, 7, 'left', 46);
      g.txt(it.val, 392, it.y, it.col, 7.2, 'right', 46, 'monospace');
    });

    g.txt('Speed ratio', 290, 102, muted, 6.7, 'left', 60);
    g.txt(Math.round((desMag / maxSpeed) * 100) + '%', 392, 102, desColor, 6.7, 'right', 32, 'monospace');
    meter(g, 290, 111, 102, 6, desMag / maxSpeed, desColor);
    g.txt(
      beh === 2 ? 'slow radius: 70 m' : 'max speed: 52 m/s',
      290,
      128,
      muted,
      6.6,
      'left',
      102,
    );

    const names = ['Seek', 'Flee', 'Arrive'];
    return `${names[beh]} · dist ${dist} m · desired ${Math.round(desMag)} m/s, F=${Math.round(steerMag)}`;
  },
);

// 9. Utility AI
add(
  'Utility AI|Score-based AI|Response curve AI',
  'Score candidate actions through response curves and pick the highest utility',
  'How does utility AI use response curves to choose NPC actions',
  'Instead of brittle if-else chains, Utility AI maps world inputs like health and ammo through normalized 0-to-1 response curves to score every candidate action. Picking the highest score yields smooth, emergent priority shifts as combat conditions change.',
  'Are NPC decisions locked into rigid priority trees that oscillate or ignore context? Evaluate normalized response curves for each action and select the highest-scoring option.',
  [R('Health', 10, 100, 30, '%', 10), R('Ammo', 0, 100, 70, '%', 10)],
  (g, rawHp, rawAmmo) => {
    const hp = Math.round(rawHp);
    const ammo = Math.round(rawAmmo);
    const h = hp / 100;
    const a = ammo / 100;

    const healFn = (hv) => clamp(pow(1 - hv, 1.8), 0, 1);
    const atkFn = (hv) => clamp((0.25 + 0.75 * hv) * (0.1 + 0.9 * sqrt(a)), 0, 1);
    const covFn = (hv) => clamp((1 - 0.7 * hv) * (1 - 0.75 * a) + 0.12, 0, 1);

    const actions = [
      { name: 'Heal', score: healFn(h), col: mint, fn: healFn },
      { name: 'Attack', score: atkFn(h), col: pink, fn: atkFn },
      { name: 'Take Cover', score: covFn(h), col: blue, fn: covFn },
    ];
    let winner = actions[0];
    actions.forEach((act) => {
      if (act.score > winner.score) winner = act;
    });

    frame(g, 'Response curves · argmax pick', 'Pick: ' + winner.name, winner.col, 114);

    // Left response curve plot
    card(g, 18, 37, 206, 103, fade(muted, 0.3), '#0d1424', 7);
    g.txt('Score vs HP (ammo ' + ammo + '%)', 28, 46, white, 6.9, 'left', 186);

    const gx = 32;
    const gw = 178;
    const gyTop = 56;
    const gyBot = 120;
    const toX = (hv) => gx + hv * gw;
    const toY = (sc) => gyBot - sc * (gyBot - gyTop);

    [0, 0.5, 1].forEach((f) => {
      dashLine(g, gx, toY(f), gx + gw, toY(f), fade(muted, 0.16), 0.8, [2, 3]);
    });

    actions.forEach((act) => {
      const pts = seq(32, (i) => {
        const hv = i / 31;
        return [toX(hv), toY(act.fn(hv))];
      });
      g.p(pts, act.col, act === winner ? 2.2 : 1.3);
    });

    // Current HP vertical line + dots
    const cx = toX(h);
    dashLine(g, cx, gyTop - 2, cx, gyBot + 2, fade(gold, 0.85), 1.2, [3, 2]);
    actions.forEach((act) => {
      g.d(cx, toY(act.score), act === winner ? 4 : 2.6, act.col);
      if (act === winner) g.d(cx, toY(act.score), 1.6, ink);
    });

    g.txt('0% HP', gx, 131, muted, 6.5, 'left', 34);
    g.txt(hp + '%', clamp(cx, gx + 42, gx + gw - 44), 131, gold, 6.6, 'center', 28, 'monospace');
    g.txt('100%', gx + gw, 131, muted, 6.5, 'right', 30);

    // Right score bars
    card(g, 232, 37, 170, 103, fade(muted, 0.3), '#0d1424', 7);
    actions.forEach((act, i) => {
      const ry = 45 + i * 30;
      const win = act === winner;
      g.r(
        240,
        ry,
        154,
        24,
        win ? fade(act.col, 0.18) : '#121a2d',
        5,
        fade(act.col, win ? 0.95 : 0.3),
        win ? 1.3 : 0.9,
      );
      g.txt((win ? '* ' : '') + act.name, 248, ry + 8, win ? white : muted, 7.2, 'left', 92);
      g.txt(act.score.toFixed(2), 386, ry + 8, act.col, 7.4, 'right', 36, 'monospace');
      meter(g, 248, ry + 15.5, 138, 4.5, act.score, act.col);
    });

    return `HP ${hp}%, ammo ${ammo}% -> ${winner.name} (${winner.score.toFixed(2)})`;
  },
);

// 10. Dirty Flag Pattern
add(
  'Dirty Flag Pattern|Lazy recompute|Cached invalidation flag',
  'Mark only modified branches dirty and skip rebuilding clean subtrees',
  'How does the dirty flag pattern speed up scene graph matrix updates',
  'Recomputing every world transform matrix every frame wastes CPU when most of a scene graph sits still. The dirty flag pattern sets a flag when a node moves, propagates it only down that subtree, and lazily rebuilds just the flagged matrices before rendering.',
  'Are you recalculating world transforms for every static node every frame? Add a dirty flag on local changes, propagate it to descendants, and skip clean subtrees during updates.',
  [P('Dirty node', 'None|Root|Arm|Hand', 2), P('Mode', 'Rebuild all|Dirty flag', 1)],
  (g, rawNode, rawMode) => {
    const nodeOpt = Math.round(rawNode); // 0=None, 1=Root, 2=Arm, 3=Hand
    const lazy = Math.round(rawMode) === 1;

    const nodes = [
      { id: 0, name: 'Root', x: 149, y: 55, parent: -1 },
      { id: 1, name: 'Head', x: 76, y: 89, parent: 0 },
      { id: 2, name: 'Arm', x: 206, y: 89, parent: 0 },
      { id: 3, name: 'Hat', x: 76, y: 123, parent: 1 },
      { id: 4, name: 'Hand', x: 162, y: 123, parent: 2 },
      { id: 5, name: 'Shield', x: 244, y: 123, parent: 2 },
    ];
    const sourceMap = [-1, 0, 2, 4];
    const dirtySets = [
      new Set(),
      new Set([0, 1, 2, 3, 4, 5]),
      new Set([2, 4, 5]),
      new Set([4]),
    ];
    const sourceId = sourceMap[nodeOpt];
    const dirty = dirtySets[nodeOpt];
    const rebuilt = lazy ? dirty.size : 6;
    const skipped = 6 - rebuilt;
    const tone = rebuilt === 0 ? mint : rebuilt <= 3 ? gold : pink;

    frame(
      g,
      'Scene graph world-matrix pass',
      rebuilt + ' / 6 rebuilt',
      tone,
      102,
    );

    // Tree card
    card(g, 18, 37, 262, 103, fade(muted, 0.3), '#0d1424', 7);
    const nw = 52;
    const nh = 20;

    // Edges
    nodes.forEach((n) => {
      if (n.parent < 0) return;
      const p = nodes[n.parent];
      const activeEdge = !lazy || dirty.has(n.id);
      const col = !lazy ? fade(pink, 0.5) : activeEdge ? gold : fade(mint, 0.35);
      g.p(
        [
          [p.x, p.y + nh / 2],
          [n.x, n.y - nh / 2],
        ],
        col,
        activeEdge ? 1.5 : 1,
        activeEdge ? [] : [3, 2],
      );
    });

    // Nodes
    nodes.forEach((n) => {
      const isSource = n.id === sourceId;
      const isDirty = dirty.has(n.id);
      const isRebuilt = !lazy || isDirty;
      let col = mint;
      if (isRebuilt) col = lazy ? (isSource ? pink : gold) : pink;

      g.r(
        n.x - nw / 2,
        n.y - nh / 2,
        nw,
        nh,
        fade(col, isRebuilt ? 0.2 : 0.1),
        5,
        fade(col, isRebuilt ? 0.9 : 0.45),
        isSource ? 1.5 : 1,
      );
      g.txt(n.name, n.x, n.y + 0.3, isRebuilt ? white : fade(mint, 0.9), 7.2, 'center', 44);

      // Tiny flag or moved marker on top-right corner
      if (isSource) {
        g.d(n.x + nw / 2 - 2, n.y - nh / 2 + 2, 3.6, pink);
      } else if (lazy && isDirty) {
        g.d(n.x + nw / 2 - 2, n.y - nh / 2 + 2, 2.8, gold);
      }
    });

    // Right summary panel
    card(g, 288, 37, 114, 103, fade(muted, 0.3), '#0d1424', 7);
    segToggle(g, 296, 44, 98, 17, ['All', 'Dirty'], lazy ? 1 : 0, tone, 6.8);

    const optLabels = ['None', 'Root', 'Arm', 'Hand'];
    g.txt('Moved: ' + optLabels[nodeOpt], 298, 72, sourceId >= 0 ? pink : muted, 7, 'left', 94);
    g.txt('Rebuilt', 298, 86, muted, 6.9, 'left', 50);
    g.txt(rebuilt + ' / 6', 392, 86, tone, 8, 'right', 42, 'monospace');
    g.txt('Skipped', 298, 100, muted, 6.9, 'left', 50);
    g.txt(skipped + ' cached', 392, 100, mint, 7.2, 'right', 48, 'monospace');
    meter(g, 298, 112, 94, 6.5, rebuilt / 6, tone);
    g.txt(
      lazy ? (rebuilt === 0 ? '0 matrix ops' : 'subtree only') : 'ignores flags',
      298,
      128,
      muted,
      6.6,
      'left',
      94,
    );

    return lazy
      ? `Dirty flag (${optLabels[nodeOpt]}) · ${rebuilt}/6 rebuilt, ${skipped} cached`
      : `Rebuild all (${optLabels[nodeOpt]}) · 6/6 rebuilt, 0 skipped`;
  },
);
