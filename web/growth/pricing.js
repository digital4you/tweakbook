import {
  collection,
  clamp,
  R,
  P,
  seq,
  sin,
  cos,
  abs,
  pow,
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
  meter,
  dashLine,
  handle,
} from './kit.js';

const add = collection('growth', 'Pricing & growth metrics');

const pick = (raw, len) => clamp(Math.round(raw), 0, len - 1);
const snap = (raw, min, max, step) => clamp(Math.round((raw - min) / step) * step + min, min, max);
const fmtInt = (n) => Math.round(n).toLocaleString('en-US');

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

function lockIcon(g, cx, cy, color, open = false) {
  const { ctx } = g;
  ctx.save();
  ctx.beginPath();
  ctx.strokeStyle = color;
  ctx.lineWidth = 1.5;
  ctx.arc(cx + (open ? 1.5 : 0), cy - 3.5, 3.4, Math.PI, open ? -0.3 : 0);
  ctx.stroke();
  ctx.restore();
  g.r(cx - 4.8, cy - 2.8, 9.6, 7.2, color, 1.8);
  g.d(cx, cy + 0.8, 1.2, ink);
}

function checkMark(g, cx, cy, r, color, lw = 1.7) {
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

function star(g, cx, cy, r, color) {
  const pts = seq(10, (i) => {
    const rad = i % 2 === 0 ? r : r * 0.45;
    const a = -Math.PI / 2 + (i * tau) / 10;
    return [cx + cos(a) * rad, cy + sin(a) * rad];
  });
  g.p(pts, color, 0);
}

// 1. Decoy Effect
add(
  'Decoy Effect|Asymmetric dominance|Middle tier anchor',
  'Steer buyers toward the target bundle with an inferior close option',
  'Explain the decoy effect and asymmetric dominance in pricing',
  'The decoy effect adds a third option that is clearly worse than one target tier but priced just below it. Almost nobody buys the decoy; its tight gap makes the target tier feel like an obvious bargain.',
  'Is your middle tier winning on value or pulling buyers toward the bundle? Compare two tiers against a tight or wide decoy price gap.',
  [P('Decoy tier', 'Hidden|Shown', 1), P('Decoy gap', '$2|$10|$16', 0)],
  (g, rawShow, rawGap) => {
    const shown = pick(rawShow, 2) === 1;
    const gapIdx = pick(rawGap, 3);
    const gap = [2, 10, 16][gapIdx];
    const decoyPrice = 30 - gap;
    const shares = shown
      ? [
          [16, 2, 82],
          [36, 14, 50],
          [44, 26, 30],
        ][gapIdx]
      : [68, 0, 32];
    const tone = shown && gap === 2 ? mint : shown ? gold : blue;

    frame(
      g,
      'Pricing tier choice share',
      shown ? 'Decoy · $' + gap + ' gap' : '2-tier baseline',
      tone,
      106,
    );

    const xs = [18, 151, 284];
    const cw = 118;

    // Web tier
    const webWin = shares[0] > shares[2];
    g.r(
      xs[0],
      38,
      cw,
      74,
      webWin ? fade(blue, 0.14) : '#121a2e',
      8,
      webWin ? blue : fade(muted, 0.28),
      webWin ? 1.5 : 0.9,
    );
    pill(
      g,
      xs[0] + 29,
      45,
      60,
      13,
      webWin ? 'TOP PICK' : 'BASIC',
      webWin ? blue : fade(blue, 0.2),
      webWin ? ink : blue,
      6.6,
    );
    g.txt('Web', xs[0] + cw / 2, 69, white, 9.6, 'center', 100);
    g.txt('$10', xs[0] + cw / 2, 86, blue, 15, 'center', 100);
    g.txt('Digital access', xs[0] + cw / 2, 102, muted, 7.2, 'center', 100);

    // Middle Decoy tier (or ghost queued slot when hidden)
    if (shown) {
      dashRect(
        g,
        xs[1],
        38,
        cw,
        74,
        gap === 2 ? gold : fade(gold, 0.65),
        fade(gold, gap === 2 ? 0.12 : 0.06),
        8,
        gap === 2 ? 1.5 : 1,
        [4, 2],
      );
      pill(g, xs[1] + 29, 45, 60, 13, gap === 2 ? 'DECOY' : 'MIDDLE', gold, ink, 6.6);
      g.txt('Print', xs[1] + cw / 2, 69, white, 9.6, 'center', 100);
      g.txt('$' + decoyPrice, xs[1] + cw / 2, 86, gold, 15, 'center', 100);
      g.txt('$' + gap + ' below bundle', xs[1] + cw / 2, 102, gold, 7.2, 'center', 104);
    } else {
      dashRect(g, xs[1], 38, cw, 74, fade(muted, 0.24), '#0c1222', 8, 1, [3, 3]);
      g.txt('Decoy hidden', xs[1] + cw / 2, 64, muted, 8.2, 'center', 100);
      g.txt('Print $' + decoyPrice, xs[1] + cw / 2, 79, fade(gold, 0.75), 8.8, 'center', 100);
      g.txt('$' + gap + ' gap queued', xs[1] + cw / 2, 94, fade(muted, 0.7), 7, 'center', 100);
    }

    // Print + Web bundle tier
    const bunWin = shares[2] >= shares[0];
    g.r(
      xs[2],
      38,
      cw,
      74,
      bunWin ? fade(mint, 0.16) : '#121a2e',
      8,
      bunWin ? mint : fade(muted, 0.28),
      bunWin ? 1.6 : 0.9,
    );
    pill(
      g,
      xs[2] + 26,
      45,
      66,
      13,
      bunWin ? 'BEST VALUE' : 'BUNDLE',
      bunWin ? mint : fade(mint, 0.2),
      bunWin ? ink : mint,
      6.6,
    );
    g.txt('Print + Web', xs[2] + cw / 2, 69, white, 9.4, 'center', 104);
    g.txt('$30', xs[2] + cw / 2, 86, mint, 15, 'center', 100);
    g.txt('Both editions', xs[2] + cw / 2, 102, muted, 7.2, 'center', 100);

    // Share-of-choice bars underneath
    const cols = [blue, gold, mint];
    shares.forEach((s, i) => {
      const bx = xs[i];
      const active = i !== 1 || shown;
      g.txt('Share', bx + 2, 121, muted, 7.2, 'left', 40);
      g.txt(active ? s + '%' : '–', bx + cw - 2, 121, active ? cols[i] : fade(muted, 0.5), 8, 'right', 40);
      meter(g, bx, 128, cw, 9, active ? s / 100 : 0, active ? cols[i] : '#222c44');
    });

    if (!shown) return 'No decoy ($' + decoyPrice + ' off): Web 68% vs Bundle 32%';
    return '$' + decoyPrice + ' decoy ($' + gap + ' gap): Bundle wins ' + shares[2] + '%';
  },
);

// 2. Price Anchoring
add(
  'Price Anchoring|Reference price|High-tier anchor',
  'Shape how fair a price feels using the first number shown',
  'How price anchoring affects perceived value on pricing pages',
  'Buyers judge price relatively, not in isolation. Showing a higher-priced tier first sets a high mental anchor that makes the middle target plan feel affordable, whereas leading with a cheap plan makes it feel expensive.',
  'What price does a visitor see first on your page? Compare leading with a high-tier anchor against leading with a low starter plan.',
  [P('Anchor plan', 'None|$299 Pro Max|$19 Basic', 1), P('Order', 'High first|Low first', 0)],
  (g, rawAnc, rawOrd) => {
    const anc = pick(rawAnc, 3);
    const highFirst = pick(rawOrd, 2) === 0;
    const score = [
      [50, 50],
      [86, 70],
      [40, 26],
    ][anc][highFirst ? 0 : 1];
    const tone = score >= 70 ? mint : score >= 48 ? gold : pink;
    const feel =
      score >= 80 ? 'Bargain' : score >= 65 ? 'Good deal' : score >= 45 ? 'Neutral' : 'Pricey';

    frame(g, 'Reference-price framing', 'Pro feels · ' + feel, tone, 108);

    // Left pricing card display
    card(g, 18, 36, 250, 105, fade(muted, 0.28), '#0c1222', 8);
    g.txt(
      'Scan order: ' + (highFirst ? 'High → Low' : 'Low → High'),
      28,
      48,
      muted,
      7.4,
      'left',
      150,
    );
    miniArrow(g, highFirst ? 210 : 254, 48, highFirst ? 254 : 210, 48, gold, 1.3, 4);

    const drawPlan = (x, badge, name, price, sub, col, rank, isTarget) => {
      g.r(
        x,
        58,
        112,
        75,
        isTarget ? fade(col, 0.14) : '#131c31',
        8,
        isTarget ? col : fade(col, 0.5),
        isTarget ? 1.5 : 1,
      );
      pill(g, x + 8, 65, 52, 12, badge, isTarget ? col : fade(col, 0.22), isTarget ? ink : col, 6.3);
      g.txt(rank, x + 104, 71, muted, 6.8, 'right', 32);
      g.txt(name, x + 56, 89, white, 9.2, 'center', 98);
      g.txt(price, x + 56, 106, col, 14, 'center', 98);
      g.txt(sub, x + 56, 122, muted, 7, 'center', 98);
    };

    const target = {
      badge: 'TARGET',
      name: 'Pro',
      price: '$49/mo',
      sub: 'Team workspace',
      col: tone,
      val: 49,
      isTarget: true,
    };

    if (anc === 0) {
      drawPlan(87, 'TARGET', 'Pro', '$49/mo', 'Team workspace', gold, 'only', true);
      g.txt(highFirst ? 'HIGH' : 'LOW', 52, 92, fade(muted, 0.75), 7.2, 'center', 44);
      g.txt('first', 52, 104, fade(muted, 0.55), 6.8, 'center', 44);
      g.txt(highFirst ? 'LOW' : 'HIGH', 233, 92, fade(muted, 0.75), 7.2, 'center', 44);
      g.txt('last', 233, 104, fade(muted, 0.55), 6.8, 'center', 44);
    } else {
      const anchor =
        anc === 1
          ? {
              badge: 'ANCHOR',
              name: 'Pro Max',
              price: '$299/mo',
              sub: 'Enterprise suite',
              col: gold,
              val: 299,
              isTarget: false,
            }
          : {
              badge: 'ANCHOR',
              name: 'Basic',
              price: '$19/mo',
              sub: 'Solo starter',
              col: blue,
              val: 19,
              isTarget: false,
            };
      const pair = [anchor, target].sort((a, b) => (highFirst ? b.val - a.val : a.val - b.val));
      drawPlan(24, pair[0].badge, pair[0].name, pair[0].price, pair[0].sub, pair[0].col, '1st', pair[0].isTarget);
      drawPlan(149, pair[1].badge, pair[1].name, pair[1].price, pair[1].sub, pair[1].col, '2nd', pair[1].isTarget);
      miniArrow(g, 137, 96, 148, 96, muted, 1.2, 3.6);
    }

    // Right perceived value panel
    card(g, 276, 36, 126, 105, fade(tone, 0.42), '#121a2e', 8);
    g.txt('Perceived value', 339, 48, muted, 7.6, 'center', 108);
    g.txt('Pro · $49/mo', 339, 61, white, 9.4, 'center', 108);
    meter(g, 288, 74, 102, 10, score / 100, tone);
    g.r(338.5, 72, 1.2, 14, fade(white, 0.55));
    g.txt('Pricey', 288, 93, pink, 7, 'left', 40);
    g.txt('Bargain', 390, 93, mint, 7, 'right', 44);
    g.txt(score + ' / 100', 339, 111, tone, 11.4, 'center', 96);
    const refNote =
      anc === 0 ? 'No reference point' : anc === 1 ? '84% below $299' : '2.6× above $19';
    g.txt(refNote, 339, 126, muted, 7.3, 'center', 108);

    const aName = ['No anchor', '$299 anchor', '$19 anchor'][anc];
    return aName + ', ' + (highFirst ? 'high first' : 'low first') + ': ' + score + '/100 value';
  },
);

// 3. Loss Aversion
add(
  'Loss Aversion|Pain of losing|Prospect theory framing',
  'Losing a dollar hurts roughly twice as much as gaining one',
  'Explain loss aversion and prospect theory value curve',
  'Kahneman and Tversky showed that the subjective value curve is steeper for losses than for equivalent gains. Framing an identical offer around avoiding a loss typically carries roughly double the emotional weight.',
  'Would a gain or an avoidable loss explain the value more clearly? Describe the same verifiable amount in the selected framing. Avoid exaggerated risks and pressure.',
  [P('Framing', 'Gain|Loss', 1), R('Amount', 10, 100, 20, 'USD', 10)],
  (g, rawFrame, rawAmt) => {
    const isLoss = pick(rawFrame, 2) === 1;
    const amt = snap(rawAmt, 10, 100, 10);
    const gainPts = Math.round(55 * pow(amt / 100, 0.88));
    const lossPts = Math.round(115 * pow(amt / 100, 0.88));
    const tone = isLoss ? pink : mint;

    frame(
      g,
      'Prospect theory S-curve',
      isLoss ? 'Pain −' + lossPts + ' pts' : 'Joy +' + gainPts + ' pts',
      tone,
      104,
    );

    // Left S-curve plot
    card(g, 18, 36, 218, 105, fade(muted, 0.28), '#0c1222', 8);
    const ox = 127;
    const oy = 73;
    const xSpan = 92;
    const yScale = 25;
    dashLine(g, 30, oy, 224, oy, fade(muted, 0.38), 1, []);
    dashLine(g, ox, 42, ox, 134, fade(muted, 0.38), 1, []);
    g.txt('+$', 222, oy - 8, fade(mint, 0.75), 7, 'right', 20);
    g.txt('−$', 32, oy - 8, fade(pink, 0.75), 7, 'left', 20);
    g.txt('Gain', ox + 6, 46, fade(mint, 0.8), 7, 'left', 34);
    g.txt('Loss', ox - 6, 130, fade(pink, 0.8), 7, 'right', 34);
    g.txt('~2.1× steeper', 30, 130, pink, 7, 'left', 66);

    const gainPtsArr = seq(31, (i) => {
      const u = i / 30;
      return [ox + u * xSpan, oy - pow(u, 0.88) * yScale];
    });
    const lossPtsArr = seq(31, (i) => {
      const u = i / 30;
      return [ox - u * xSpan, oy + 2.1 * pow(u, 0.88) * yScale];
    });
    g.p(gainPtsArr, isLoss ? fade(mint, 0.42) : mint, isLoss ? 1.5 : 2.4);
    g.p(lossPtsArr, isLoss ? pink : fade(pink, 0.42), isLoss ? 2.4 : 1.5);

    const u = amt / 100;
    const gx = ox + u * xSpan;
    const gy = oy - pow(u, 0.88) * yScale;
    const lx = ox - u * xSpan;
    const ly = oy + 2.1 * pow(u, 0.88) * yScale;

    dashLine(g, gx, oy, gx, gy, fade(mint, isLoss ? 0.35 : 0.85), 1.1, [2, 2]);
    dashLine(g, lx, oy, lx, ly, fade(pink, isLoss ? 0.85 : 0.35), 1.1, [2, 2]);
    g.d(isLoss ? gx : lx, isLoss ? gy : ly, 3.2, fade(isLoss ? mint : pink, 0.65));
    g.glow(isLoss ? lx : gx, isLoss ? ly : gy, 15, fade(tone, 0.55));
    handle(g, isLoss ? lx : gx, isLoss ? ly : gy, tone);

    // Right live headline card
    card(g, 244, 36, 158, 105, fade(tone, 0.42), '#121a2e', 8);
    g.txt('HEADLINE PREVIEW', 254, 48, muted, 6.9, 'left', 100);
    g.r(254, 57, 138, 36, fade(tone, 0.14), 7, tone, 1.2);
    g.txt(
      isLoss ? 'Stop losing $' + amt + '/mo' : 'Save $' + amt + '/mo',
      323,
      70,
      white,
      11,
      'center',
      128,
    );
    g.txt(
      isLoss ? 'on unused team seats' : 'on your team plan',
      323,
      83,
      muted,
      7.4,
      'center',
      128,
    );

    g.txt('Gain', 254, 107, isLoss ? muted : mint, 7.6, 'left', 32);
    meter(g, 286, 103.5, 76, 7, gainPts / 120, isLoss ? fade(mint, 0.4) : mint);
    g.txt('+' + gainPts, 392, 107, isLoss ? muted : mint, 7.6, 'right', 28);

    g.txt('Loss', 254, 123, isLoss ? pink : muted, 7.6, 'left', 32);
    meter(g, 286, 119.5, 76, 7, lossPts / 120, isLoss ? pink : fade(pink, 0.4));
    g.txt('−' + lossPts, 392, 123, isLoss ? pink : muted, 7.6, 'right', 28);

    return '$' + amt + '/mo: loss −' + lossPts + ' vs gain +' + gainPts + ' (~2.1×)';
  },
);

// 4. AARRR Pirate Metrics
add(
  'AARRR Pirate Metrics|Pirate funnel|Acquisition activation retention',
  'Track five funnel stages to locate the biggest conversion leak',
  'Explain AARRR pirate metrics funnel stages',
  'AARRR breaks growth into five stages: Acquisition, Activation, Retention, Referral, and Revenue. Fixing the lowest-converting upstream leak compounds downstream revenue far faster than buying more traffic.',
  'Are you pouring traffic into a leaky funnel? Spot the weakest conversion step across Acquisition through Revenue before scaling spend.',
  [R('Activation', 10, 60, 35, '%', 5), R('Retention', 10, 60, 30, '%', 5)],
  (g, rawAct, rawRet) => {
    const act = snap(rawAct, 10, 60, 5);
    const ret = snap(rawRet, 10, 60, 5);
    const ref = 35;
    const rev = 45;

    const acqN = 10000;
    const actN = Math.round((acqN * act) / 100);
    const retN = Math.round((actN * ret) / 100);
    const refN = Math.round((retN * ref) / 100);
    const revN = Math.round((refN * rev) / 100);

    const stages = [
      { key: 'Acq', label: 'Acq · Visit', n: acqN, rate: 100, col: blue, editable: false },
      { key: 'Act', label: 'Act · Aha', n: actN, rate: act, col: gold, editable: true },
      { key: 'Ret', label: 'Ret · D30', n: retN, rate: ret, col: lilac, editable: true },
      { key: 'Ref', label: 'Ref · Share', n: refN, rate: ref, col: blue, editable: false },
      { key: 'Rev', label: 'Rev · Paid', n: revN, rate: rev, col: mint, editable: false },
    ];
    let leakIdx = 1;
    for (let i = 2; i < stages.length; i++) {
      if (stages[i].rate < stages[leakIdx].rate) leakIdx = i;
    }

    frame(
      g,
      'AARRR funnel · 10k visitors',
      'Leak · ' + stages[leakIdx].key + ' ' + stages[leakIdx].rate + '%',
      pink,
      106,
    );

    card(g, 18, 36, 384, 105, fade(muted, 0.25), '#0c1222', 8);

    stages.forEach((s, i) => {
      const y = 42 + i * 19;
      const isLeak = i === leakIdx;
      const col = isLeak ? pink : s.col;
      if (s.editable) g.d(26, y + 7, 2.2, col);
      g.txt(s.label, 32, y + 7.2, isLeak ? pink : white, 8, 'left', 60);

      // Sqrt-scaled bar keeps lower funnel stages legible alongside exact counts
      const frac = pow(s.n / acqN, 0.5);
      g.r(96, y + 1, 184, 12, '#162038', 4);
      g.r(
        96,
        y + 1,
        Math.max(8, 184 * frac),
        12,
        g.grad(96, 0, 280, 0, fade(col, 0.72), col),
        4,
      );

      g.txt(fmtInt(s.n), 328, y + 7.2, isLeak ? pink : white, 8.2, 'right', 44);
      pill(
        g,
        335,
        y,
        60,
        14,
        i === 0 ? 'start' : isLeak ? s.rate + '% LEAK' : s.rate + '%',
        isLeak ? pink : fade(col, 0.2),
        isLeak ? ink : col,
        6.8,
      );
    });

    g.txt('bars √-scaled · exact counts shown', 278, 136.5, fade(muted, 0.65), 6.5, 'right', 180);

    return '10k → ' + fmtInt(revN) + ' paid · biggest leak: ' + stages[leakIdx].key + ' (' + stages[leakIdx].rate + '%)';
  },
);

// 5. Growth Loops vs Funnels
add(
  'Growth Loops vs Funnels|Compounding loop|Self-reinforcing growth',
  'Feed user output back into acquisition to compound over time',
  'Growth loops vs traditional marketing funnels explained',
  'A linear funnel ends at conversion and relies on fresh ad spend every cycle. A growth loop turns each user’s output into an artifact that brings in the next user, compounding acquisition each month.',
  'Does your product stop at the bottom of a funnel or pull the next user in? Compare flat ad-fed growth against a compounding share loop.',
  [P('Model', 'Funnel|Growth loop', 1), R('Share rate', 10, 50, 30, '%', 5)],
  (g, rawModel, rawShare) => {
    const isLoop = pick(rawModel, 2) === 1;
    const share = snap(rawShare, 10, 50, 5);
    const tone = isLoop ? mint : blue;

    const funnel = seq(6, () => 100);
    const loop = seq(6, (m) => Math.round(100 * pow(1 + share / 100, m)));
    const endVal = isLoop ? loop[5] : funnel[5];

    frame(
      g,
      isLoop ? 'Compounding growth loop' : 'Linear leaky funnel',
      'M6 · ' + fmtInt(endVal) + '/mo',
      tone,
      98,
    );

    // Left diagram
    card(g, 18, 36, 174, 105, fade(tone, 0.35), '#0c1222', 8);
    if (!isLoop) {
      const steps = [
        ['Ads ($$)', 124, gold],
        ['Visitors', 96, blue],
        ['Signups', 70, lilac],
        ['Paid · stop', 48, mint],
      ];
      steps.forEach(([lbl, w, col], i) => {
        const y = 45 + i * 20;
        const x = 105 - w / 2;
        g.r(x, y, w, 15, fade(col, 0.2), 4, col, 1);
        g.txt(lbl, 105, y + 7.7, white, 7.6, 'center', w - 8);
        if (i < 3) miniArrow(g, x + w + 2, y + 10, x + w + 10, y + 16, fade(pink, 0.65), 1, 3);
      });
      g.txt('Share ' + share + '% not looped', 105, 130, pink, 7, 'center', 156);
    } else {
      const nodes = [
        [105, 53, 'User', mint],
        [154, 88, 'Output', blue],
        [105, 123, 'Share', gold],
        [56, 88, 'New user', lilac],
      ];
      miniArrow(g, 127, 61, 146, 77, mint, 1.5, 4);
      miniArrow(g, 146, 99, 127, 115, blue, 1.5, 4);
      miniArrow(g, 83, 115, 64, 99, gold, 1.5, 4);
      miniArrow(g, 64, 77, 83, 61, lilac, 1.5, 4);
      g.glow(105, 88, 28, fade(mint, 0.3));
      pill(g, 86, 81, 38, 14, '+' + share + '%', mint, ink, 7.2);
      nodes.forEach(([nx, ny, lbl, col]) => {
        g.r(nx - 29, ny - 9, 58, 18, fade(col, 0.18), 5, col, 1.1);
        g.txt(lbl, nx, ny + 0.3, white, 7.5, 'center', 50);
      });
    }

    // Right 6-month chart
    card(g, 200, 36, 202, 105, fade(muted, 0.28), '#0c1222', 8);
    g.txt('6-mo acquisition', 209, 48, white, 7.8, 'left', 88);
    g.txt('Loop', 354, 48, mint, 7, 'right', 30);
    g.txt('Funnel', 393, 48, blue, 7, 'right', 34);

    const x0 = 226;
    const x1 = 386;
    const y0 = 119;
    const y1 = 60;
    const maxY = 800;
    const toXY = (m, v) => [x0 + (m / 5) * (x1 - x0), y0 - (v / maxY) * (y0 - y1)];

    [0, 400, 800].forEach((v) => {
      const py = y0 - (v / maxY) * (y0 - y1);
      dashLine(g, x0, py, x1, py, fade(muted, v === 0 ? 0.35 : 0.16), 0.9, v === 0 ? [] : [2, 3]);
      g.txt(String(v), x0 - 4, py, fade(muted, 0.7), 6.6, 'right', 18);
    });

    const fPts = funnel.map((v, m) => toXY(m, v));
    const lPts = loop.map((v, m) => toXY(m, v));
    if (isLoop) {
      g.p([[x0, y0], ...lPts, [x1, y0]], g.grad(0, y1, 0, y0, fade(mint, 0.28), fade(mint, 0.02)), 0);
      g.p(fPts, fade(blue, 0.55), 1.4, [3, 3]);
      g.p(lPts, mint, 2.3);
      lPts.forEach(([px, py]) => g.d(px, py, 2.6, mint));
    } else {
      g.p([[x0, y0], ...fPts, [x1, y0]], fade(blue, 0.14), 0);
      g.p(lPts, fade(mint, 0.42), 1.3, [3, 3]);
      g.p(fPts, blue, 2.3);
      fPts.forEach(([px, py]) => g.d(px, py, 2.6, blue));
    }

    for (let m = 0; m < 6; m++) {
      g.txt('M' + (m + 1), x0 + (m / 5) * (x1 - x0), 131, muted, 7, 'center', 22);
    }

    return isLoop
      ? 'Loop (+' + share + '%/mo): 100 → ' + fmtInt(loop[5]) + ' vs 100 flat'
      : 'Funnel stays 100/mo (loop +' + share + '% hits ' + fmtInt(loop[5]) + ')';
  },
);

// 6. LTV to CAC Ratio
add(
  'LTV to CAC Ratio|Unit economics|Payback period',
  'Compare lifetime gross value against customer acquisition cost',
  'How to calculate LTV to CAC ratio and payback period',
  'LTV to CAC compares what a customer generates over their lifetime against what it costs to acquire them. Below 1× loses money on every signup, 1–3× leaves thin margin, and 3× or higher signals healthy unit economics.',
  'Are you paying more to win a customer than you earn back? Aim for LTV at least 3× CAC and check how many months break-even takes.',
  [R('LTV', 100, 900, 450, 'USD', 50), R('CAC', 50, 300, 150, 'USD', 25)],
  (g, rawLtv, rawCac) => {
    const ltv = snap(rawLtv, 100, 900, 50);
    const cac = snap(rawCac, 50, 300, 25);
    const ratio = ltv / cac;
    const ratioStr = ratio.toFixed(1) + '×';
    const payback = (cac / ltv) * 24;
    const tone = ratio >= 3 ? mint : ratio >= 1 ? gold : pink;
    const health = ratio >= 3 ? 'Healthy' : ratio >= 1 ? 'Tight' : 'Losing';

    frame(g, 'Unit economics (24-mo LTV)', ratioStr + ' · ' + health, tone, 102);

    // Top CAC vs LTV bar comparison
    card(g, 18, 36, 384, 56, fade(muted, 0.28), '#0c1222', 8);
    const bx = 114;
    const bw = 224;
    g.txt('CAC (cost)', 28, 52, muted, 8.2, 'left', 78);
    meter(g, bx, 46, bw, 12, cac / 900, blue);
    g.txt('$' + cac, 390, 52, blue, 9, 'right', 44);

    g.txt('LTV (value)', 28, 72, white, 8.2, 'left', 78);
    meter(g, bx, 66, bw, 12, ltv / 900, tone);
    g.txt('$' + ltv, 390, 72, tone, 9, 'right', 44);

    if (cac * 3 <= 900) {
      const tx = bx + ((cac * 3) / 900) * bw;
      dashLine(g, tx, 42, tx, 81, fade(mint, 0.7), 1, [2, 2]);
      g.txt('3×', tx, 86, mint, 6.8, 'center', 20);
    }

    // Bottom 24-month payback timeline
    card(g, 18, 97, 384, 44, fade(tone, 0.35), '#121a2e', 8);
    g.txt('Payback period', 28, 108, white, 8, 'left', 100);
    g.txt(
      payback > 24 ? 'Break-even: >24 mo (' + Math.round(payback) + ' mo)' : 'Break-even: ' + payback.toFixed(1) + ' mo',
      390,
      108,
      tone,
      7.9,
      'right',
      170,
    );
    const px = 30;
    const pw = 356;
    const frac = clamp(payback / 24);
    meter(g, px, 118, pw, 6, frac, tone);
    handle(g, px + pw * frac, 121, tone);

    [0, 6, 12, 18, 24].forEach((m) => {
      const mx = px + (m / 24) * pw;
      g.txt(m + (m === 24 ? ' mo' : ''), mx, 132, muted, 7, 'center', 28);
    });

    const pbTxt = payback > 24 ? '>24 mo' : payback.toFixed(1) + ' mo';
    return 'LTV $' + ltv + ' / CAC $' + cac + ' = ' + ratioStr + ' (' + pbTxt + ' payback)';
  },
);

// 7. Net Dollar Retention
add(
  'Net Dollar Retention|NDR|Net revenue retention|NRR',
  'Measure cohort growth from expansion minus churn without new sales',
  'Explain net dollar retention NRR waterfall calculation',
  'Net Dollar Retention tracks how much revenue an existing cohort produces after adding upgrades and subtracting churn and contraction. Above 100% means the business grows even with zero new signups.',
  'Does an existing cohort expand or shrink over time? Balance upgrade expansion against churn to keep NRR above 100%.',
  [R('Expansion', 0, 40, 20, '%', 5), R('Churn', 0, 30, 10, '%', 5)],
  (g, rawExp, rawChurn) => {
    const expK = snap(rawExp, 0, 40, 5);
    const churnK = snap(rawChurn, 0, 30, 5);
    const peak = 100 + expK;
    const end = peak - churnK;
    const delta = end - 100;
    const tone = end > 100 ? mint : end === 100 ? gold : pink;

    frame(g, 'Cohort waterfall ($100k start)', 'NRR ' + end + '%', tone, 88);

    // Left waterfall chart
    card(g, 18, 36, 276, 105, fade(muted, 0.28), '#0c1222', 8);
    const baseY = 120;
    const scale = 70 / 150;
    const yOf = (v) => baseY - v * scale;

    dashLine(g, 42, yOf(100), 286, yOf(100), fade(white, 0.3), 0.9, [3, 3]);
    g.txt('100%', 39, yOf(100), fade(muted, 0.8), 6.6, 'right', 20);
    dashLine(g, 42, baseY, 286, baseY, fade(muted, 0.35), 0.9, []);

    const bars = [
      { x: 50, lo: 0, hi: 100, col: blue, val: '$100k', lbl: 'Start' },
      { x: 110, lo: 100, hi: peak, col: mint, val: '+$' + expK + 'k', lbl: 'Expand' },
      { x: 170, lo: end, hi: peak, col: pink, val: '−$' + churnK + 'k', lbl: 'Churn' },
      { x: 230, lo: 0, hi: end, col: tone, val: '$' + end + 'k', lbl: 'Ending' },
    ];
    const bw = 44;

    // Step connectors
    dashLine(g, 94, yOf(100), 110, yOf(100), fade(muted, 0.45), 0.9, [2, 2]);
    dashLine(g, 154, yOf(peak), 170, yOf(peak), fade(muted, 0.45), 0.9, [2, 2]);
    dashLine(g, 214, yOf(end), 230, yOf(end), fade(muted, 0.45), 0.9, [2, 2]);

    bars.forEach((b) => {
      const top = yOf(b.hi);
      const bot = yOf(b.lo);
      const h = Math.max(2.5, bot - top);
      g.r(b.x, top, bw, h, b.col, 3);
      g.txt(b.val, b.x + bw / 2, top - 7, b.col, 7.6, 'center', 50);
      g.txt(b.lbl, b.x + bw / 2, 130, muted, 7.5, 'center', 46);
    });

    // Right NRR pill summary
    card(g, 302, 36, 100, 105, fade(tone, 0.45), '#121a2e', 8);
    g.txt(end + '%', 352, 61, tone, 21, 'center', 88);
    const badge = end > 100 ? 'Compounding' : end === 100 ? 'Flat cohort' : 'Shrinking';
    pill(g, 313, 78, 78, 15, badge, tone, ink, 7.1);
    const sign = delta > 0 ? '+' : delta < 0 ? '−' : '';
    g.txt(sign + '$' + abs(delta) + 'k net', 352, 106, white, 8.8, 'center', 84);
    g.txt(
      end > 100 ? 'Grows w/ 0 new' : end === 100 ? 'Needs new sales' : 'Replace churn 1st',
      352,
      121,
      muted,
      7,
      'center',
      88,
    );

    return 'NRR ' + end + '%: $100k +$' + expK + 'k −$' + churnK + 'k = $' + end + 'k';
  },
);

// 8. Paywall Timing
add(
  'Paywall Timing|Hard vs soft vs metered|Reverse trial',
  'Choose when to lock value: upfront, after N uses, or after a trial',
  'Compare hard paywall metered paywall and reverse trial',
  'Hard paywalls block immediately at item zero, metered paywalls grant a fixed number of free items before locking, and reverse trials open full Pro access for seven days before stepping non-buyers back to a free tier.',
  'Do visitors understand your product before the lock appears? Compare hard, metered, and reverse-trial gates across the first five interactions.',
  [P('Model', 'Hard|Metered|Reverse trial', 1), R('Free allowance', 1, 4, 2, 'items', 1)],
  (g, rawModel, rawAllow) => {
    const model = pick(rawModel, 3);
    const allow = snap(rawAllow, 1, 4, 1);
    const mNames = ['Hard', 'Metered', 'Reverse trial'];
    const tone = [pink, mint, gold][model];

    frame(
      g,
      '5-step access & lock timeline',
      mNames[model],
      tone,
      96,
    );

    card(g, 18, 36, 384, 79, fade(muted, 0.25), '#0c1222', 8);

    const startX = 28;
    const cw = 64;
    const gap = 11;
    const stepX = cw + gap;

    for (let i = 0; i < 5; i++) {
      const x = startX + i * stepX;
      const cx = x + cw / 2;
      let kind;
      if (model === 0) kind = 'locked';
      else if (model === 1) kind = i < allow ? 'free' : 'locked';
      else kind = i < allow ? 'pro' : 'basic';

      const col = kind === 'free' ? mint : kind === 'locked' ? pink : kind === 'pro' ? gold : blue;
      g.r(x, 53, cw, 54, fade(col, 0.14), 7, fade(col, 0.65), 1.1);
      g.txt('#' + (i + 1), cx, 62, muted, 7.2, 'center', 40);

      if (kind === 'locked') lockIcon(g, cx, 78, pink, false);
      else if (kind === 'free') checkMark(g, cx, 78, 5, mint, 1.9);
      else if (kind === 'pro') star(g, cx, 78, 6.2, gold);
      else lockIcon(g, cx, 78, blue, true);

      const tagTxt = kind === 'free' ? 'FREE' : kind === 'locked' ? 'LOCKED' : kind === 'pro' ? 'PRO 7d' : 'FREE';
      pill(g, x + 8, 90, 48, 12, tagTxt, fade(col, 0.25), col, 6.4);
    }

    // Gate line
    if (model === 0) {
      const gx = startX - 5;
      dashLine(g, gx, 49, gx, 110, pink, 1.8, [3, 2]);
      pill(g, gx - 2, 39, 46, 11, 'LOCK #0', pink, ink, 6);
      // Faint comparison notch for the selected metered allowance
      const refX = startX + allow * stepX - gap / 2;
      dashLine(g, refX, 50, refX, 110, fade(muted, 0.35), 1, [2, 3]);
      g.txt('N=' + allow, refX, 44, fade(muted, 0.7), 6.2, 'center', 24);
    } else if (model === 1) {
      const gx = startX + allow * stepX - gap / 2;
      dashLine(g, gx, 49, gx, 110, pink, 1.8, [3, 2]);
      pill(g, clamp(gx - 25, 22, 348), 39, 50, 11, 'PAYWALL', pink, ink, 6);
    } else {
      const gx = startX + allow * stepX - gap / 2;
      dashLine(g, gx, 49, gx, 110, gold, 1.8, [3, 2]);
      pill(g, clamp(gx - 28, 22, 342), 39, 56, 11, 'END DAY 7', gold, ink, 6);
    }

    // Bottom summary bar
    card(g, 18, 119, 384, 23, fade(tone, 0.35), '#121a2e', 6);
    const note =
      model === 0
        ? '0 free · blocks before value (vs N=' + allow + ')'
        : model === 1
          ? allow + ' free · paywall locks at item #' + (allow + 1)
          : '7d full Pro (' + allow + ' steps) → core Free';
    g.txt(note, 28, 130.5, white, 7.6, 'left', 230);

    const reach = model === 0 ? 18 : model === 1 ? 35 + allow * 12 : 82 + allow * 3;
    g.txt('Reach', 268, 130.5, muted, 7.2, 'left', 34);
    meter(g, 304, 126.5, 62, 8, reach / 100, tone);
    g.txt(reach + '%', 392, 130.5, tone, 7.4, 'right', 24);

    if (model === 0) return 'Hard paywall: locks at #0 (0 free; ref N=' + allow + ')';
    if (model === 1) return 'Metered: ' + allow + ' free, then lock at #' + (allow + 1);
    return 'Reverse trial: 7d Pro (' + allow + '/5) then Free core';
  },
);
