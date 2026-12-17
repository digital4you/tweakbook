import {
  collection,
  clamp,
  P,
  seq,
  sin,
  cos,
  tau,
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
} from './kit.js';

const add = collection('growth', 'Copywriting & persuasion');

const pick = (raw, len) => clamp(Math.round(raw), 0, len - 1);

function frame(g, title, status, tone, statusW = 110) {
  card(g, 10, 8, 400, 142, fade(muted, 0.32), '#101728', 10);
  g.txt(title, 20, 22, white, 9.4, 'left', 368 - statusW);
  pill(g, 400 - statusW, 14, statusW, 16, status, tone, ink, 7.5);
}

function dashRect(g, x, y, w, h, color, fill = null, r = 6, lw = 1.1, dash = [3, 3]) {
  if (fill) g.r(x, y, w, h, fill, r);
  const { ctx } = g;
  ctx.save();
  ctx.setLineDash(dash);
  g.r(x, y, w, h, null, r, color, lw);
  ctx.restore();
}

function miniArrow(g, x1, y1, x2, y2, color, lw = 1.5, head = 4.6, dash = []) {
  g.p(
    [
      [x1, y1],
      [x2, y2],
    ],
    color,
    lw,
    dash,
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

function checkMark(g, cx, cy, r, color, lw = 1.6) {
  g.p(
    [
      [cx - r, cy],
      [cx - r * 0.2, cy + r * 0.8],
      [cx + r, cy - r * 0.7],
    ],
    color,
    lw,
  );
}

function crossMark(g, cx, cy, r, color, lw = 1.6) {
  g.p(
    [
      [cx - r, cy - r],
      [cx + r, cy + r],
    ],
    color,
    lw,
  );
  g.p(
    [
      [cx + r, cy - r],
      [cx - r, cy + r],
    ],
    color,
    lw,
  );
}

function star(g, cx, cy, r, color) {
  const pts = seq(10, (i) => {
    const rad = i % 2 === 0 ? r : r * 0.45;
    const a = -Math.PI / 2 + (i * tau) / 10;
    return [cx + cos(a) * rad, cy + sin(a) * rad];
  });
  g.p(pts, color, 0);
}

// 1. AIDA Framework
add(
  'AIDA Framework|Attention interest desire action|Copy funnel',
  'Move a reader from first hook to click in four beats',
  'Explain the AIDA copywriting framework with examples',
  'AIDA structures persuasive pages into four sequential stages: Attention stops the scroll, Interest earns focus with a concrete fact, Desire pictures the personal payoff, and Action prompts one clear next step.',
  'Does each block earn the next scroll or push straight to the sale? Open with Attention, prove Interest, build Desire, and close with one Action.',
  [P('Stage', 'Attention|Interest|Desire|Action', 0), P('Product', 'Note app|Coffee', 0)],
  (g, rawStage, rawProd) => {
    const stage = pick(rawStage, 4);
    const prod = pick(rawProd, 2);
    const labels = ['Attention', 'Interest', 'Desire', 'Action'];
    const codes = ['A', 'I', 'D', 'A'];
    const tones = [gold, blue, lilac, mint];
    const roles = ['Hook · stop scroll', 'Fact · hold focus', 'Payoff · spark want', 'CTA · earn click'];
    const data = [
      {
        name: 'Note app',
        copy: [
          'Find any note in 0.2 seconds.',
          'Auto-links 10,000 docs locally.',
          'Walk into every meeting prepared.',
          'Start free workspace',
        ],
        detail: [
          'Lead with the sharpest win or pain.',
          'Back the hook with one specific stat.',
          'Show how their day feels better.',
          'One high-contrast button, zero clutter.',
        ],
        rates: [100, 62, 31, 9],
      },
      {
        name: 'Coffee',
        copy: [
          'Roasted the morning it ships.',
          'Single-origin beans, 48h to door.',
          'Cafe-grade espresso before 7 AM.',
          'Order tasting bag',
        ],
        detail: [
          'Promise freshness in six crisp words.',
          'Give a verifiable turnaround metric.',
          'Paint a vivid morning ritual.',
          'Make the first trial effortless.',
        ],
        rates: [100, 68, 38, 14],
      },
    ][prod];
    const tone = tones[stage];

    frame(g, 'Landing-card flow · ' + data.name, (stage + 1) + '/4 · ' + labels[stage], tone, 102);

    // Left wireframe landing card
    card(g, 18, 36, 222, 106, fade(muted, 0.28), '#0c1222', 8);
    labels.forEach((lbl, i) => {
      const y = 41 + i * 24;
      const on = i === stage;
      const c = tones[i];
      g.r(
        23,
        y,
        212,
        21,
        on ? fade(c, 0.16) : '#131c31',
        6,
        on ? c : fade(muted, 0.2),
        on ? 1.4 : 0.9,
      );
      pill(g, 28, y + 4, 17, 13, codes[i], on ? c : fade(c, 0.24), on ? ink : c, 7.6);
      if (i === 3) {
        g.r(
          52,
          y + 3.5,
          126,
          14,
          on ? mint : fade(mint, 0.25),
          7,
          on ? white : fade(mint, 0.45),
          0.9,
        );
        g.txt(data.copy[i], 115, y + 10.6, on ? ink : mint, 7.8, 'center', 116);
      } else {
        g.txt(data.copy[i], 52, y + 10.6, on ? white : muted, i === 0 ? 8.4 : 8, 'left', 176);
      }
      if (on) miniArrow(g, 236, y + 10.5, 245, y + 10.5, c, 1.4, 4);
    });

    // Right beat detail & reader drop-off
    card(g, 246, 36, 156, 106, fade(tone, 0.45), '#131c31', 8);
    pill(g, 255, 44, 64, 15, labels[stage].toUpperCase(), tone, ink, 7.2);
    g.txt(data.rates[stage] + '% left', 392, 51.5, tone, 8.6, 'right', 64);
    g.txt(roles[stage], 255, 69, white, 8.4, 'left', 138);
    g.wrap(data.detail[stage], 255, 82, 136, muted, 7.8, 11.2);

    g.txt('Reader funnel', 255, 106, muted, 7.2, 'left', 90);
    g.txt('illustrative', 392, 106, fade(muted, 0.7), 6.8, 'right', 58);
    data.rates.forEach((r, i) => {
      const by = 113 + i * 6.5;
      const on = i === stage;
      g.r(255, by, 137, 4.5, '#0c1222', 2);
      g.r(255, by, Math.max(8, (137 * r) / 100), 4.5, on ? tones[i] : fade(tones[i], 0.35), 2);
    });

    return 'AIDA ' + labels[stage] + ' (' + data.name + '): ' + data.rates[stage] + '% remain';
  },
);

// 2. PAS Framework
add(
  'PAS Framework|Problem agitate solve|Pain-point copy',
  'Name the pain, raise the tension, then release it with your fix',
  'How to write PAS problem agitate solve copy',
  'PAS starts by mirroring a concrete reader Problem, Agitates it by showing the everyday cost of leaving it unsolved, and then presents the product as the crisp Solve that releases the tension.',
  'Are you pitching the fix before the reader feels the cost? Anchor the Problem, sharpen the Agitation to match your voice, then offer the Solve.',
  [P('Beat', 'Problem|Agitate|Solve', 0), P('Tone', 'Sharp|Calm', 0)],
  (g, rawBeat, rawTone) => {
    const beat = pick(rawBeat, 3);
    const calm = pick(rawTone, 2) === 1;
    const names = ['Problem', 'Agitate', 'Solve'];
    const tones = [gold, pink, mint];
    const tags = ['Rising', 'Peak tension', 'Relief'];
    const copy = calm
      ? [
          'Your receipts live in four different inboxes.',
          'Tax week quietly eats a whole Sunday afternoon.',
          'Forward once; books stay tidy all year.',
        ]
      : [
          'Missing receipts cost you real deductions.',
          'Every April turns into a panicked spreadsheet hunt.',
          'Snap a photo; close your books in 5 minutes.',
        ];
    const tone = tones[beat];

    frame(g, 'PAS tension sequence', names[beat] + ' · ' + (calm ? 'Calm' : 'Sharp'), tone, 108);

    // Left 3 stacked cards
    names.forEach((name, i) => {
      const y = 37 + i * 35;
      const on = i === beat;
      const c = tones[i];
      g.r(
        18,
        y,
        232,
        31,
        on ? fade(c, 0.14) : '#121a2e',
        7,
        on ? c : fade(muted, 0.24),
        on ? 1.5 : 0.9,
      );
      pill(g, 25, y + 4.5, 62, 12, (i + 1) + '. ' + name.toUpperCase(), on ? c : fade(c, 0.2), on ? ink : c, 6.8);
      g.txt(copy[i], 25, y + 23, on ? white : muted, 7.9, 'left', 216);
      if (on) miniArrow(g, 251, y + 15.5, 259, y + 15.5, c, 1.4, 4);
    });

    // Right tension-to-relief curve
    card(g, 260, 37, 142, 101, fade(muted, 0.28), '#0c1222', 8);
    g.txt('Tension curve', 269, 48, white, 8, 'left', 74);
    g.txt(tags[beat], 393, 48, tone, 7.4, 'right', 64);

    const xs = [278, 331, 384];
    const ys = calm ? [94, 72, 114] : [85, 58, 117];
    const baseY = 122;
    dashLine(g, 268, baseY, 394, baseY, fade(muted, 0.25), 0.9, [2, 3]);
    dashLine(g, 268, 88, 394, 88, fade(muted, 0.14), 0.8, [2, 3]);

    const curve = seq(49, (i) => {
      const t = i / 48;
      if (t <= 0.5) {
        const u = t * 2;
        const s = u * u * (3 - 2 * u);
        return [xs[0] + (xs[1] - xs[0]) * u, ys[0] + (ys[1] - ys[0]) * s];
      }
      const u = (t - 0.5) * 2;
      const s = u * u * (3 - 2 * u);
      return [xs[1] + (xs[2] - xs[1]) * u, ys[1] + (ys[2] - ys[1]) * s];
    });
    const fillGrad = g.grad(278, 56, 384, baseY, fade(pink, 0.3), fade(mint, 0.08));
    g.p([[xs[0], baseY], ...curve, [xs[2], baseY]], fillGrad, 0);
    g.p(curve, g.grad(xs[0], 0, xs[2], 0, gold, pink, mint), 2.2);

    dashLine(g, xs[beat], ys[beat] + 4, xs[beat], baseY, fade(tone, 0.65), 1, [2, 2]);
    g.glow(xs[beat], ys[beat], 14, fade(tone, 0.5));
    xs.forEach((x, i) => {
      const on = i === beat;
      g.d(x, ys[i], on ? 4.4 : 2.8, on ? tones[i] : '#1c2640');
      if (!on) g.d(x, ys[i], 1.8, fade(tones[i], 0.7));
      g.txt(names[i][0], x, 130, on ? tones[i] : muted, 7.6, 'center', 24);
    });

    const pctTension = calm ? [46, 70, 18] : [60, 94, 12];
    return 'PAS ' + names[beat] + ' (' + (calm ? 'calm' : 'sharp') + '): ' + pctTension[beat] + '% tension';
  },
);

// 3. Before-After-Bridge
add(
  'Before-After-Bridge|BAB copywriting|Transformation copy',
  'Contrast the painful now and desired after, linked by your product',
  'Explain Before After Bridge BAB copywriting',
  'Before-After-Bridge opens in the reader’s current frustration, jumps straight to the improved future state, and introduces the product only as the bridge connecting the two worlds.',
  'Are you introducing the tool before the destination feels worth it? Paint Before and After clearly, then position your product as the Bridge.',
  [P('Focus', 'Before|After|Bridge', 2), P('Scenario', 'Invoicing|Deploys', 0)],
  (g, rawFocus, rawScen) => {
    const focus = pick(rawFocus, 3);
    const scen = pick(rawScen, 2);
    const fNames = ['Before', 'After', 'Bridge'];
    const fTones = [pink, mint, lilac];
    const data = [
      {
        label: 'Invoicing',
        before: ['Chase PDFs in email', 'Manual late reminders'],
        bStat: '4.5 hr/wk · 18% late',
        after: ['Auto-sent on signup', 'Instant card payout'],
        aStat: '2 min/wk · Paid fast',
        bridge: 'AutoBill',
        mech: '1-click pay link',
      },
      {
        label: 'Deploys',
        before: ['45-min manual SSH', 'Friday release fear'],
        bStat: '2 rollbacks / mo',
        after: ['Push to main ships', '1-sec safe rollback'],
        aStat: '90 sec · 0 downtime',
        bridge: 'ShipKit',
        mech: 'Preview + canary',
      },
    ][scen];
    const tone = fTones[focus];

    frame(g, 'Transformation arc · ' + data.label, 'Focus · ' + fNames[focus], tone, 98);

    const drawSide = (x, title, items, stat, col, isAfter, on) => {
      g.r(
        x,
        44,
        148,
        94,
        on ? fade(col, 0.13) : '#11192c',
        8,
        on ? col : fade(muted, 0.24),
        on ? 1.5 : 0.9,
      );
      pill(g, x + 10, 52, 54, 14, title, on ? col : fade(col, 0.22), on ? ink : col, 7.2);
      items.forEach((line, i) => {
        const ly = 81 + i * 16;
        if (isAfter) checkMark(g, x + 15, ly, 3.3, on ? col : fade(col, 0.6));
        else crossMark(g, x + 15, ly, 3, on ? col : fade(col, 0.6));
        g.txt(line, x + 24, ly, on ? white : muted, 8, 'left', 114);
      });
      g.r(x + 10, 113, 128, 17, '#0b1120', 5, fade(col, on ? 0.45 : 0.18), 0.9);
      g.txt(stat, x + 74, 121.5, on ? col : muted, 7.6, 'center', 118);
    };

    drawSide(18, 'BEFORE', data.before, data.bStat, pink, false, focus === 0);
    drawSide(254, 'AFTER', data.after, data.aStat, mint, true, focus === 1);

    // Center glowing Bridge arch
    const bridgeOn = focus === 2;
    const archPts = seq(25, (i) => {
      const t = i / 24;
      const x = 166 + t * 88;
      const y = 78 - sin(t * Math.PI) * 20;
      return [x, y];
    });
    if (bridgeOn) g.glow(210, 74, 44, fade(lilac, 0.4));
    g.p(
      archPts,
      bridgeOn ? g.grad(166, 0, 254, 0, pink, lilac, mint) : fade(lilac, 0.35),
      bridgeOn ? 3 : 1.6,
    );
    // Arrowhead into After panel
    g.p(
      [
        [254, 78],
        [247, 72],
        [249, 80.5],
      ],
      bridgeOn ? mint : fade(mint, 0.45),
      0,
    );
    pill(
      g,
      179,
      36,
      62,
      14,
      'BRIDGE',
      bridgeOn ? lilac : fade(lilac, 0.22),
      bridgeOn ? ink : lilac,
      7.2,
    );

    // Product bridge card below arch
    g.r(
      174,
      83,
      72,
      46,
      bridgeOn ? fade(lilac, 0.18) : '#121a2e',
      7,
      bridgeOn ? lilac : fade(muted, 0.28),
      bridgeOn ? 1.5 : 0.9,
    );
    g.txt(data.bridge, 210, 99, bridgeOn ? white : muted, 8.8, 'center', 62);
    g.txt(data.mech, 210, 114, bridgeOn ? lilac : fade(muted, 0.8), 7.1, 'center', 62);

    const summaries = [
      'BAB Before: ' + data.bStat,
      'BAB After: ' + data.aStat,
      'BAB Bridge: ' + data.bridge + ' links pain to payoff',
    ];
    return summaries[focus];
  },
);

// 4. Features vs Benefits vs Outcomes
add(
  'Features vs Benefits vs Outcomes|So-what ladder|Benefit-led copy',
  'Climb from raw spec to buyer payoff by asking "so what?"',
  'Difference between features benefits and outcomes in copy',
  'Features describe what a product has, benefits explain what it does for the user, and outcomes capture the emotional or business state they gain. Asking "so what?" climbs the ladder from spec to desire.',
  'Are you listing specs and expecting buyers to translate them? Climb one or two rungs of the "so what?" ladder for headlines, and keep specs for proof.',
  [P('Level', 'Feature|Benefit|Outcome', 2), P('Example', 'Backup|Battery|AI notes', 0)],
  (g, rawLvl, rawEx) => {
    const lvl = pick(rawLvl, 3);
    const ex = pick(rawEx, 3);
    const levels = ['Feature', 'Benefit', 'Outcome'];
    const tones = [blue, gold, mint];
    const moods = ['Raw spec', 'Useful win', 'Real payoff'];
    const pull = [
      [28, 66, 92],
      [32, 70, 94],
      [24, 64, 90],
    ][ex];
    const examples = [
      {
        name: 'Backup',
        rungs: ['256-bit AES sync', 'Files stay private', 'Ship without breach stress'],
      },
      {
        name: 'Battery',
        rungs: ['5,000 mAh cell', 'Lasts 2 full days', 'Leave the charger at home'],
      },
      {
        name: 'AI notes',
        rungs: ['Whisper v3 model', 'Clean call summaries', 'Skip 30-min recaps daily'],
      },
    ][ex];
    const tone = tones[lvl];

    frame(g, '"So what?" ladder · ' + examples.name, levels[lvl] + ' · ' + pull[lvl] + '%', tone, 98);

    // Left "so what?" prompts
    [
      [118, 90, 104],
      [83, 55, 69],
    ].forEach(([y1, y2, ym], i) => {
      const lit = lvl > i;
      miniArrow(g, 50, y1, 56, y2, lit ? gold : fade(muted, 0.35), lit ? 1.5 : 1, 3.8);
      g.txt('so what?', 33, ym, lit ? gold : fade(muted, 0.65), 6.8, 'center', 34);
    });

    // 3 staggered rungs (bottom = Feature, middle = Benefit, top = Outcome)
    [0, 1, 2].forEach((i) => {
      const rx = 64 + i * 9;
      const ry = 109 - i * 35;
      const rw = 220;
      const on = i === lvl;
      const c = tones[i];
      g.r(
        rx,
        ry,
        rw,
        28,
        on ? fade(c, 0.16) : '#121a2e',
        7,
        on ? c : fade(muted, 0.25),
        on ? 1.6 : 0.9,
      );
      pill(g, rx + 6, ry + 7, 52, 14, levels[i].toUpperCase(), on ? c : fade(c, 0.2), on ? ink : c, 6.8);
      g.txt(examples.rungs[i], rx + 64, ry + 14.2, on ? white : muted, 8.2, 'left', 148);
    });

    // Right resonance meter
    card(g, 312, 39, 88, 98, fade(tone, 0.45), '#0c1222', 8);
    g.txt('Resonance', 356, 50, muted, 7.6, 'center', 76);
    g.r(344, 59, 24, 48, '#1a233a', 6);
    const fh = Math.max(8, (48 * pull[lvl]) / 100);
    g.r(344, 107 - fh, 24, fh, g.grad(0, 107 - fh, 0, 107, tone, fade(tone, 0.5)), 6);
    g.txt(pull[lvl] + '%', 356, 117, tone, 10.6, 'center', 70);
    g.txt(moods[lvl], 356, 129, muted, 7.2, 'center', 76);

    return levels[lvl] + ': "' + examples.rungs[lvl] + '" (' + pull[lvl] + '%)';
  },
);

// 5. Value Proposition
add(
  'Value Proposition|Above-the-fold pitch|Hero positioning',
  'State what it is, who it is for, and the outcome in five seconds',
  'How to write a clear value proposition above the fold',
  'A strong value proposition replaces vague buzzwords with three explicit answers above the fold: who the product serves, what it actually does, and the measurable outcome the buyer gets.',
  'Could a stranger repeat what you sell after five seconds? Replace jargon with explicit What + Who + Outcome slots above the fold.',
  [P('Copy', 'Vague|Clear', 1), P('Show slots', 'Off|Annotated', 1)],
  (g, rawCopy, rawAnn) => {
    const clear = pick(rawCopy, 2) === 1;
    const ann = pick(rawAnn, 2) === 1;
    const score = clear ? 91 : 22;
    const tone = clear ? mint : pink;

    frame(g, 'Above-the-fold hero wireframe', '5s test · ' + score + '%', tone, 94);

    // Mini browser wireframe
    card(g, 18, 36, 266, 105, fade(muted, 0.34), '#0c1222', 8);
    g.r(18, 36, 266, 14, '#162038', [8, 8, 0, 0]);
    [26, 33, 40].forEach((dx, i) => g.d(dx, 43, 2, [pink, gold, mint][i]));
    g.txt('handoff.app', 274, 43, muted, 6.8, 'right', 80);

    const textW = ann ? 186 : 244;
    const slots = clear
      ? [
          { y: 56, h: 14, text: 'FOR FREELANCE DESIGNERS', tag: 'WHO', col: blue, size: 7.4, tc: blue },
          { y: 74, h: 19, text: 'One-click client handoff', tag: 'WHAT', col: gold, size: 11.4, tc: white },
          { y: 97, h: 15, text: 'Cut approvals from 5 days to 1 hour.', tag: 'OUTCOME', col: mint, size: 8, tc: muted },
        ]
      : [
          { y: 56, h: 14, text: 'INNOVATIVE SAAS LEADER', tag: 'NO WHO', col: pink, size: 7.4, tc: muted },
          { y: 74, h: 19, text: 'Next-gen synergy platform', tag: 'JARGON', col: pink, size: 11, tc: white },
          { y: 97, h: 15, text: 'Empowering scalable digital value.', tag: 'VAGUE', col: gold, size: 8, tc: muted },
        ];

    slots.forEach((s) => {
      if (ann) {
        dashRect(g, 24, s.y, 254, s.h, fade(s.col, 0.8), fade(s.col, 0.08), 4, 1, [3, 2]);
        pill(g, 224, s.y + 1.5, 50, s.h - 3, s.tag, s.col, ink, 6.2);
      }
      g.txt(s.text, 29, s.y + s.h / 2 + 0.3, s.tc, s.size, 'left', textW);
    });

    // CTA inside hero
    pill(
      g,
      28,
      118,
      96,
      16,
      clear ? 'Try free · no card' : 'Get started',
      clear ? mint : '#1f2a44',
      clear ? ink : muted,
      7.6,
      clear ? null : fade(muted, 0.4),
    );
    g.txt(clear ? '2-min setup' : 'Learn more', 132, 126, muted, 7.2, 'left', 70);

    // Right 5-second clarity gauge
    card(g, 292, 36, 110, 105, fade(tone, 0.42), '#121a2e', 8);
    g.txt('5-sec clarity', 347, 47, muted, 7.6, 'center', 96);

    const cx = 347;
    const cy = 89;
    const rad = 31;
    const { ctx } = g;
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.arc(cx, cy, rad, Math.PI, tau);
    ctx.strokeStyle = '#212c46';
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(cx, cy, rad, Math.PI, Math.PI + (Math.PI * score) / 100);
    ctx.strokeStyle = tone;
    ctx.stroke();
    ctx.restore();

    g.txt(score + '%', cx, 81, tone, 13.5, 'center', 54);
    g.txt(clear ? 'Passes' : 'Confuses', cx, 95, muted, 7.2, 'center', 58);

    // Mini 3-slot check strip
    ['Who', 'What', 'Win'].forEach((lbl, i) => {
      const px = 299 + i * 33;
      const sc = clear ? [blue, gold, mint][i] : pink;
      pill(
        g,
        px,
        107,
        30,
        13,
        lbl,
        clear ? fade(sc, 0.25) : fade(pink, 0.14),
        clear ? sc : pink,
        6.6,
        ann ? sc : null,
      );
    });
    g.txt(ann ? 'Slots: annotated' : 'Slots: raw hero', cx, 131, muted, 7.1, 'center', 96);

    return (clear ? 'Clear' : 'Vague') + ' hero: ' + score + '% 5-sec clarity (' + (ann ? 'annotated' : 'raw') + ')';
  },
);

// 6. Social Proof
add(
  'Social Proof|Customer trust signals|Testimonials and logos',
  'Reduce buyer doubt near the CTA with specific, verifiable proof',
  'Types of social proof and why specific testimonials convert',
  'Social proof helps people assess a product by showing how others use it. Verified customer quotes, adoption figures and named case studies let prospective buyers judge whether the evidence fits their situation.',
  'Is your proof specific enough to be believed or easy to dismiss? Place named, quantified proof right beside the signup or checkout action.',
  [P('Proof type', 'None|Logos|Quote|Metrics', 2), P('Specificity', 'Generic|Specific', 1)],
  (g, rawType, rawSpec) => {
    const type = pick(rawType, 4);
    const spec = pick(rawSpec, 2) === 1;
    const tNames = ['None', 'Logos', 'Quote', 'Metrics'];
    const scores = [
      [18, 18],
      [44, 68],
      [50, 86],
      [46, 82],
    ];
    const trust = scores[type][spec ? 1 : 0];
    const tone = trust >= 75 ? mint : trust >= 45 ? gold : pink;

    frame(g, 'Signup & trust block · ' + tNames[type], 'Trust · ' + trust + '/100', tone, 92);

    // Left mini checkout/signup card
    card(g, 18, 36, 250, 105, fade(muted, 0.3), '#0c1222', 8);
    g.txt('Start your 14-day Pro trial', 28, 49, white, 9.6, 'left', 228);
    g.r(28, 59, 142, 18, '#141e34', 5, fade(muted, 0.32), 0.9);
    g.txt('you@company.com', 35, 68, muted, 7.6, 'left', 128);
    pill(g, 176, 59, 82, 18, 'Start free →', mint, ink, 7.8);

    dashLine(g, 28, 84, 258, 84, fade(muted, 0.2), 0.9, [2, 3]);

    // Proof slot
    if (type === 0) {
      dashRect(g, 28, 91, 230, 42, fade(spec ? gold : pink, 0.45), fade(pink, 0.05), 6);
      g.txt('No social proof attached', 143, 105, muted, 8.2, 'center', 210);
      g.txt(
        spec ? 'Next: add named quote or exact stat' : 'Next: generic claim adds weak lift',
        143,
        119,
        spec ? gold : pink,
        7.2,
        'center',
        214,
      );
    } else if (type === 1) {
      const logos = spec ? ['KITE', 'NORTH', 'FORGE', 'PIXEL'] : ['CORP', 'ACME', 'TECH', 'LABS'];
      logos.forEach((lg, i) => {
        const lx = 28 + i * 59;
        g.r(lx, 95, 53, 20, '#141e34', 5, fade(spec ? blue : muted, spec ? 0.5 : 0.25), 0.9);
        g.d(lx + 10, 105, 2.3, spec ? [mint, blue, gold, lilac][i] : muted);
        g.txt(lg, lx + 31, 105.4, spec ? white : muted, 7, 'center', 34);
      });
      g.txt(
        spec ? 'Used by 142 Series A fintech teams' : 'Trusted by leading companies',
        143,
        125,
        spec ? blue : muted,
        7.4,
        'center',
        220,
      );
    } else if (type === 2) {
      g.r(28, 91, 230, 42, '#131c31', 6, fade(spec ? mint : gold, 0.45), 1);
      for (let i = 0; i < 5; i++) star(g, 39 + i * 9.5, 99, 3.6, gold);
      g.txt(
        spec ? '4.9 · Verified buyer' : '5.0 · Review',
        250,
        99,
        spec ? mint : muted,
        6.8,
        'right',
        96,
      );
      g.txt(
        spec ? '"Cut onboarding from 6 days to 2."' : '"Great tool, we really love it!"',
        36,
        112,
        white,
        8.2,
        'left',
        214,
      );
      g.txt(
        spec ? 'Maya Lin, VP Ops at Kite' : 'Happy customer',
        36,
        124,
        spec ? mint : muted,
        7.1,
        'left',
        214,
      );
    } else {
      const items = spec
        ? [
            ['14,280', 'active teams'],
            ['4.9 ★', '1,420 reviews'],
            ['99.98%', 'uptime SLA'],
          ]
        : [
            ['Lots', 'of users'],
            ['Fast', 'setup time'],
            ['High', 'user rating'],
          ];
      items.forEach(([v, k], i) => {
        const mx = 28 + i * 79;
        g.r(mx, 94, 72, 36, '#131c31', 6, fade(spec ? mint : muted, spec ? 0.45 : 0.25), 0.9);
        g.txt(v, mx + 36, 106, spec ? mint : white, 9.6, 'center', 64);
        g.txt(k, mx + 36, 120, muted, 7, 'center', 64);
      });
    }

    // Right trust meter panel
    card(g, 276, 36, 126, 105, fade(tone, 0.4), '#121a2e', 8);
    g.txt('Trust meter', 285, 48, white, 8, 'left', 68);
    g.txt(trust + '%', 393, 48, tone, 8.8, 'right', 38);
    meter(g, 285, 57, 108, 9, trust / 100, tone);

    g.txt('Detail level', 285, 77, muted, 7.2, 'left', 90);
    segToggle(g, 285, 84, 108, 18, ['Generic', 'Specific'], spec ? 1 : 0, spec ? mint : gold, 7.2);

    const delta = type === 0 ? 0 : scores[type][1] - scores[type][0];
    g.txt('Specificity lift', 285, 114, muted, 7.2, 'left', 70);
    g.txt(
      type === 0 ? (spec ? 'ready' : 'none') : spec ? '+' + delta + ' pts' : '+0 pts',
      393,
      114,
      type === 0 ? muted : spec ? mint : gold,
      7.6,
      'right',
      42,
    );
    g.txt('Illustrative index', 339, 129, fade(muted, 0.7), 6.8, 'center', 108);

    return tNames[type] + ' (' + (spec ? 'specific' : 'generic') + '): ' + trust + '/100 trust';
  },
);

// 7. Risk Reversal
add(
  'Risk Reversal|Money-back guarantee|Zero-risk trial',
  'Shift the risk of a bad fit from the buyer onto the seller',
  'How risk reversal guarantees and no-card trials lift signups',
  'Risk reversal removes checkout hesitation by absorbing the downside of trying a product. Free trials, no-card-upfront entry, and clear money-back guarantees tilt perceived risk from buyer to seller.',
  'Who bears the cost if the product disappoints? Add a trial, drop the card gate, or offer a clean refund to shift risk onto the seller.',
  [P('Guarantee', 'None|14-day trial|30-day refund', 2), P('Card upfront', 'Required|Not needed', 1)],
  (g, rawGuar, rawCard) => {
    const guar = pick(rawGuar, 3);
    const noCard = pick(rawCard, 2) === 1;
    const gNames = ['None', '14-day trial', '30-day refund'];
    const table = [
      [90, 64],
      [52, 22],
      [38, 14],
    ];
    const buyerRisk = table[guar][noCard ? 1 : 0];
    const sellerRisk = 100 - buyerRisk;
    const tone = buyerRisk <= 25 ? mint : buyerRisk <= 55 ? gold : pink;

    frame(g, 'Perceived risk balance', 'Buyer risk · ' + buyerRisk + '%', tone, 108);

    // Left balance scale
    card(g, 18, 36, 232, 105, fade(muted, 0.28), '#0c1222', 8);
    const cx = 134;
    const fy = 71;
    const half = 68;
    // Negative tilt drops left (buyer heavy); positive drops right (seller heavy)
    const tilt = ((50 - buyerRisk) / 50) * 0.26;
    const lx = cx - half * cos(tilt);
    const ly = fy - half * sin(tilt);
    const rx = cx + half * cos(tilt);
    const ry = fy + half * sin(tilt);

    // Stand & fulcrum
    g.r(104, 121, 60, 5, '#2b3856', 2.5);
    g.r(cx - 2.5, fy, 5, 51, '#3b4a6e', 2);
    g.p(
      [
        [lx, ly],
        [rx, ry],
      ],
      white,
      2.4,
    );
    g.d(cx, fy, 4.5, tone);

    const drawPan = (px, py, val, col) => {
      g.p(
        [
          [px - 22, py + 24],
          [px, py],
          [px + 22, py + 24],
        ],
        fade(muted, 0.55),
        1,
      );
      g.r(px - 26, py + 24, 52, 15, col, 4);
      g.txt(val + '%', px, py + 31.8, ink, 8.2, 'center', 44);
    };
    drawPan(lx, ly, buyerRisk, tone);
    drawPan(rx, ry, sellerRisk, blue);

    g.txt('BUYER', 70, 132, tone, 7.2, 'center', 54);
    g.txt('SELLER', 198, 132, blue, 7.2, 'center', 54);
    g.txt(
      buyerRisk > 55 ? 'Buyer carries risk' : buyerRisk < 40 ? 'Seller absorbs risk' : 'Shared risk',
      cx,
      47,
      muted,
      7.5,
      'center',
      140,
    );

    // Right checkout badge preview
    card(g, 258, 36, 144, 105, fade(tone, 0.42), '#121a2e', 8);
    g.txt('Pro plan · $29/mo', 330, 49, white, 9.2, 'center', 128);
    const btnText = ['Pay $29 now', 'Start 14-day trial', 'Try · 30-day back'][guar];
    pill(g, 272, 60, 116, 21, btnText, tone, ink, 8);

    const gLine = ['No guarantee', 'Cancel anytime', '100% 30-day refund'][guar];
    const gCol = [pink, blue, mint][guar];
    g.d(276, 94, 2.5, gCol);
    g.txt(gLine, 283, 94, gCol, 7.6, 'left', 108);

    const cCol = noCard ? mint : gold;
    g.d(276, 108, 2.5, cCol);
    g.txt(noCard ? 'No card required' : 'Credit card required', 283, 108, cCol, 7.6, 'left', 108);

    meter(g, 272, 120, 116, 6, buyerRisk / 100, tone);
    const hes = buyerRisk <= 25 ? 'Low' : buyerRisk <= 55 ? 'Medium' : 'High';
    g.txt('Hesitation: ' + hes, 330, 132, muted, 7.1, 'center', 116);

    return gNames[guar] + ', ' + (noCard ? 'no card' : 'card req.') + ': ' + buyerRisk + '% buyer risk';
  },
);

// 8. CTA Hierarchy
add(
  'CTA Hierarchy|Primary vs secondary CTA|Button copy action',
  'Give one action visual dominance and label it with verb + noun',
  'Primary vs secondary CTA hierarchy and button copy',
  'When every button shares the same fill and weight, visitors stall instead of clicking. Strong CTA hierarchy promotes one filled primary action, demotes secondary options to ghost or link styles, and replaces vague labels with verb + noun copy.',
  'Are three equal buttons fighting for the same click? Reserve the solid fill for one primary verb + noun CTA, and step the rest down.',
  [P('Hierarchy', 'Competing|Clear', 1), P('Label', 'Generic|Verb + noun', 1)],
  (g, rawHier, rawLbl) => {
    const clear = pick(rawHier, 2) === 1;
    const specific = pick(rawLbl, 2) === 1;
    const labels = specific
      ? ['Start free draft', 'See sample', 'Compare plans']
      : ['Submit', 'Learn more', 'Buy'];
    const shares = clear
      ? specific
        ? [82, 12, 6]
        : [72, 19, 9]
      : specific
        ? [38, 31, 31]
        : [33, 34, 33];
    const tone = clear ? (specific ? mint : blue) : pink;

    frame(g, 'Action bar comparison', clear ? '1 focal CTA' : '3-way split', tone, 94);

    // Top modal preview
    card(g, 18, 36, 384, 74, fade(tone, 0.38), '#0c1222', 8);
    g.txt('Ready to send your first proposal?', 210, 52, white, 10.2, 'center', 340);
    g.txt('Share a live link and collect client sign-off in minutes.', 210, 66, muted, 7.9, 'center', 340);

    const bw = 104;
    const gap = 12;
    const startX = 210 - (bw * 3 + gap * 2) / 2;
    labels.forEach((lbl, i) => {
      const bx = startX + i * (bw + gap);
      const by = 79;
      if (!clear) {
        g.r(bx, by, bw, 22, gold, 6, white, 0.5);
        g.txt(lbl, bx + bw / 2, by + 11.2, ink, 8, 'center', bw - 10);
      } else if (i === 0) {
        g.glow(bx + bw / 2, by + 11, 40, fade(mint, 0.35));
        g.r(bx, by, bw, 22, mint, 6);
        g.txt(lbl, bx + bw / 2, by + 11.2, ink, 8.1, 'center', bw - 10);
      } else if (i === 1) {
        g.r(bx, by, bw, 22, '#141e34', 6, fade(blue, 0.72), 1.2);
        g.txt(lbl, bx + bw / 2, by + 11.2, blue, 8, 'center', bw - 10);
      } else {
        g.txt(lbl, bx + bw / 2, by + 11, muted, 8, 'center', bw - 10);
        g.p(
          [
            [bx + 22, by + 16.5],
            [bx + bw - 22, by + 16.5],
          ],
          fade(muted, 0.65),
          0.9,
        );
      }
    });

    // Bottom attention split strip
    card(g, 18, 115, 384, 27, fade(muted, 0.25), '#121a2e', 7);
    g.txt('Attention', 27, 128.5, muted, 7.6, 'left', 48);
    const barX = 76;
    const barW = 204;
    const cols = clear ? [mint, blue, '#4f5d7e'] : [gold, pink, blue];
    let curX = barX;
    shares.forEach((s, i) => {
      const segW = (barW * s) / 100;
      g.r(curX + 0.5, 122, Math.max(4, segW - 1), 13, cols[i], i === 0 ? [4, 0, 0, 4] : i === 2 ? [0, 4, 4, 0] : 0);
      if (segW >= 24) g.txt(s + '%', curX + segW / 2, 128.7, ink, 7, 'center', segW - 4);
      curX += segW;
    });
    g.txt(
      'Primary ' + shares[0] + '% · ' + (clear ? (specific ? 'decisive' : 'clear') : 'hesitant'),
      392,
      128.5,
      tone,
      7.8,
      'right',
      106,
    );

    return (clear ? 'Clear' : 'Competing') + ' · ' + (specific ? 'verb+noun' : 'generic') + ': ' + shares[0] + '% primary';
  },
);

// 9. Message Match
add(
  'Message Match|Ad-to-landing congruence|Headline continuity',
  'Mirror the ad headline on the landing page to stop instant bounces',
  'What is message match between ad copy and landing pages',
  'Message match keeps the exact headline, promise, and offer consistent from an ad or link to the landing page. Dropping visitors onto a generic homepage breaks scent and triggers immediate bounces.',
  'Does the landing headline confirm the exact promise that earned the click? Mirror the campaign headline verbatim instead of linking to a generic homepage.',
  [P('Match', 'Mismatched|Exact match', 1), P('Campaign', 'Payroll|CRM', 0)],
  (g, rawMatch, rawCamp) => {
    const matched = pick(rawMatch, 2) === 1;
    const camp = pick(rawCamp, 2);
    const data = [
      {
        name: 'Payroll',
        domain: 'payloop.co',
        adHead: 'Run US payroll in 5 min',
        adSub: 'Auto tax filing · $0 first mo',
        badHead: 'Modern business software',
        badSub: 'Built for global enterprises.',
        ctaOk: 'Start $0 month',
        ctaBad: 'Request demo',
        clarity: matched ? 92 : 21,
        bounce: matched ? 24 : 74,
      },
      {
        name: 'CRM',
        domain: 'leadpad.co',
        adHead: 'CRM for 5-person teams',
        adSub: 'Zero setup · 14-day free trial',
        badHead: 'All-in-one cloud suite',
        badSub: 'Explore 40+ modules today.',
        ctaOk: 'Start free trial',
        ctaBad: 'Contact sales',
        clarity: matched ? 89 : 24,
        bounce: matched ? 27 : 71,
      },
    ][camp];
    const tone = matched ? mint : pink;

    frame(
      g,
      'Ad-to-landing · ' + data.name,
      matched ? 'Match · low bounce' : 'Mismatch · bounce',
      tone,
      112,
    );

    // Left Search Ad card
    card(g, 18, 37, 162, 77, fade(blue, 0.45), '#0c1222', 8);
    pill(g, 26, 44, 48, 12, 'Sponsored', fade(gold, 0.2), gold, 6.4);
    g.txt(data.domain, 172, 50, muted, 6.8, 'right', 78);
    g.txt(data.adHead, 26, 68, blue, 9.2, 'left', 146);
    g.p(
      [
        [26, 75],
        [152, 75],
      ],
      fade(blue, 0.55),
      1,
    );
    g.txt(data.adSub, 26, 86, muted, 7.5, 'left', 146);
    g.txt('4.9 ★ · 900+ teams', 26, 100, fade(muted, 0.8), 7, 'left', 146);

    // Center congruence connector
    pill(g, 186, 48, 48, 14, matched ? '100%' : '18%', tone, ink, 7.2);
    miniArrow(g, 184, 74, 236, 74, tone, 1.8, 4.8, matched ? [] : [3, 3]);
    g.txt(matched ? 'same scent' : 'back-click', 210, 88, tone, 6.9, 'center', 54);
    if (!matched) miniArrow(g, 232, 99, 188, 99, fade(pink, 0.7), 1.2, 4, [2, 2]);

    // Right Landing Hero card
    card(g, 240, 37, 162, 77, fade(tone, 0.55), '#0c1222', 8);
    pill(g, 248, 44, 56, 12, matched ? 'LANDING' : 'HOMEPAGE', fade(tone, 0.2), tone, 6.4);
    if (matched) checkMark(g, 390, 50, 3.2, mint);
    else crossMark(g, 390, 50, 3, pink);
    g.txt(matched ? data.adHead : data.badHead, 248, 68, matched ? white : pink, 9.2, 'left', 146);
    g.p(
      [
        [248, 75],
        [374, 75],
      ],
      fade(tone, 0.55),
      1,
      matched ? [] : [3, 2],
    );
    g.txt(matched ? data.adSub : data.badSub, 248, 86, muted, 7.5, 'left', 146);
    pill(
      g,
      248,
      95,
      78,
      13,
      matched ? data.ctaOk : data.ctaBad,
      matched ? mint : '#1f2a44',
      matched ? ink : muted,
      6.8,
    );

    // Bottom clarity & bounce strip
    card(g, 18, 120, 384, 22, fade(muted, 0.24), '#121a2e', 6);
    g.txt('Clarity', 27, 131, muted, 7.4, 'left', 36);
    meter(g, 64, 127, 98, 8, data.clarity / 100, matched ? mint : gold);
    g.txt(data.clarity + '%', 168, 131, matched ? mint : gold, 7.8, 'left', 32);

    g.txt('Bounce', 214, 131, muted, 7.4, 'left', 40);
    meter(g, 255, 127, 98, 8, data.bounce / 100, matched ? blue : pink);
    g.txt(data.bounce + '%', 359, 131, matched ? blue : pink, 7.8, 'left', 32);

    return (matched ? 'Exact match' : 'Mismatch') + ' (' + data.name + '): ' + data.bounce + '% bounce';
  },
);
