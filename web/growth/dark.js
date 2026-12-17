import {
  collection,
  R,
  P,
  clamp,
  cos,
  sin,
  fade,
  white,
  muted,
  mint,
  gold,
  blue,
  pink,
  ink,
  card,
  pill,
  meter,
  dashLine,
  handle,
} from './kit.js';

const add = collection('growth', 'Deceptive UX & dark patterns');

function idx(v, len) {
  return clamp(Math.round(v), 0, len - 1);
}

function frame(g, title, status, tone, statusW = 114) {
  card(g, 10, 8, 400, 140, fade(muted, 0.35), '#11192b', 9);
  g.txt(title, 20, 22, white, 9.6, 'left', 368 - statusW);
  pill(g, 400 - statusW, 14, statusW, 16, status, tone, ink, 7.4);
}

function hLine(g, x1, x2, y, color, lw = 0.9) {
  g.p(
    [
      [x1, y],
      [x2, y],
    ],
    color,
    lw,
  );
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

function checkMark(g, cx, cy, r, color, w = 1.7) {
  g.p(
    [
      [cx - r, cy + r * 0.05],
      [cx - r * 0.2, cy + r * 0.8],
      [cx + r, cy - r * 0.75],
    ],
    color,
    w,
  );
}

function crossMark(g, cx, cy, r, color, w = 1.7) {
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

function checkbox(g, x, y, size, checked, tone) {
  g.r(x, y, size, size, checked ? tone : '#0e1526', 2.5, checked ? tone : fade(muted, 0.55), 1.1);
  if (checked) checkMark(g, x + size / 2, y + size / 2, size * 0.28, ink, 1.5);
}

function dashRect(g, x, y, w, h, color, fill = null, r = 6, lw = 1) {
  if (fill) g.r(x, y, w, h, fill, r);
  const { ctx } = g;
  ctx.save();
  ctx.setLineDash([4, 3]);
  g.r(x, y, w, h, null, r, color, lw);
  ctx.restore();
}

// 1. Roach Motel
add(
  'Roach Motel|Hard to cancel|Easy in hard out',
  'Contrast a one-click signup against a tangled multi-step cancellation maze',
  'Roach motel dark pattern hard to cancel subscription UX',
  'A Roach Motel makes entering a subscription effortless while burying cancellation behind extra screens, retention offers, mandatory surveys, or phone-only hours. Ethical design applies symmetry of interaction: leaving takes roughly the same effort as joining.',
  'Is canceling as easy as signing up? Put a clearly labeled cancellation action in account settings. Allow cancellation without a call or retention survey and confirm when billing stops.',
  [P('Flow', 'Dark pattern|Ethical', 0), R('Cancel step', 1, 4, 2, '', 1)],
  (g, rawFlow, rawStep) => {
    const ethical = idx(rawFlow, 2) === 1;
    const step = clamp(Math.round(rawStep), 1, 4);
    const tone = ethical ? mint : pink;

    frame(
      g,
      'Signup vs cancel friction',
      ethical ? '1-click symmetric' : 'Step ' + step + ' of 5',
      tone,
      110,
    );

    // Top lane: Sign up (always 1 effortless step)
    g.txt('SIGN UP', 20, 52, mint, 7.2, 'left', 50);
    card(g, 74, 40, 102, 24, fade(mint, 0.7), fade(mint, 0.14), 6);
    g.txt('1. Start trial', 125, 52, white, 7.8, 'center', 90);
    miniArrow(g, 179, 52, 200, 52, mint);
    pill(g, 203, 44, 58, 16, 'Active', mint, ink, 7.2);
    g.txt('1 click · ~10s', 396, 52, mint, 7.4, 'right', 96);

    hLine(g, 20, 400, 72, fade(muted, 0.25));

    // Bottom lane: Cancel
    g.txt('CANCEL', 20, 99, tone, 7.2, 'left', 50);

    if (ethical) {
      card(g, 74, 86, 102, 24, fade(mint, 0.8), fade(mint, 0.16), 6);
      g.txt('1. Cancel now', 125, 98, white, 7.8, 'center', 90);
      miniArrow(g, 179, 98, 200, 98, mint);
      pill(g, 203, 90, 68, 16, 'Canceled', mint, ink, 7.2);

      // Show skipped extra steps clearly so Cancel step 1..4 visibly updates
      for (let i = 2; i <= 4; i++) {
        const sx = 280 + (i - 2) * 39;
        const active = i <= step;
        dashRect(
          g,
          sx,
          89,
          33,
          18,
          active ? fade(mint, 0.55) : fade(muted, 0.28),
          active ? fade(mint, 0.08) : null,
          5,
        );
        g.txt('Skip ' + i, sx + 16.5, 98, active ? mint : fade(muted, 0.6), 6.2, 'center', 28);
      }

      meter(g, 74, 127, 176, 6, 1, mint);
      const saved = step - 1;
      g.txt(
        saved === 0 ? 'Done in 1 click · ~10s' : 'Done · ' + saved + ' hurdle' + (saved > 1 ? 's' : '') + ' skipped',
        396,
        130,
        mint,
        7.3,
        'right',
        136,
      );
    } else {
      const nodes = ['Settings', 'Retain', 'Survey', 'Chat', 'Call 9–5'];
      const ys = [86, 92, 84, 92, 86];
      const nw = 55;
      const gap = 11;

      nodes.forEach((label, i) => {
        const nx = 74 + i * (nw + gap);
        const ny = ys[i];
        const done = i < step - 1;
        const curr = i === step - 1;
        const border = curr ? gold : done ? fade(pink, 0.85) : fade(muted, 0.35);
        const fill = curr ? fade(pink, 0.28) : done ? fade(pink, 0.14) : '#0e1526';
        card(g, nx, ny, nw, 24, border, fill, 5);
        g.txt(i + 1 + '. ' + label, nx + nw / 2, ny + 12, curr || done ? white : muted, 6.4, 'center', nw - 6);

        if (i < nodes.length - 1) {
          miniArrow(
            g,
            nx + nw + 1,
            ny + 12,
            nx + nw + gap - 1,
            ys[i + 1] + 12,
            i < step - 1 ? pink : fade(muted, 0.4),
            1.1,
            3.6,
          );
        }
      });

      // Active marker dot & looping retention prompt cue
      const curX = 74 + (step - 1) * (nw + gap) + nw / 2;
      g.d(curX, ys[step - 1] - 4, 2.8, gold);
      if (step >= 2) {
        const { ctx } = g;
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(curX, 117);
        ctx.quadraticCurveTo((curX + 101) / 2, 127, 101, 115);
        ctx.setLineDash([3, 2]);
        ctx.strokeStyle = fade(gold, 0.65);
        ctx.lineWidth = 1;
        ctx.stroke();
        ctx.restore();
        g.r((curX + 101) / 2 - 21, 118, 42, 8.5, '#11192b', 3);
        g.txt('Keep plan?', (curX + 101) / 2, 122.2, gold, 6.0, 'center', 40);
      }

      meter(g, 74, 131, 166, 6, step / 5, pink);
      g.txt(5 - step + ' hurdles left · ~18m', 396, 134, pink, 7.2, 'right', 146);
    }

    return ethical
      ? 'Ethical · 1-click cancel, ' + (step - 1) + ' hurdles skipped'
      : 'Dark pattern · step ' + step + ' of 5, still locked in';
  },
);

// 2. Confirmshaming
add(
  'Confirmshaming|Guilt-trip opt-out|Shaming decline button',
  'Spot manipulative decline links that guilt users into accepting an offer',
  'Confirmshaming dark pattern guilt trip decline button copy',
  'Confirmshaming pressures people to accept an offer by making the decline button insulting. “No thanks, I hate saving money” is an example. A neutral “No thanks” leaves the choice to the reader.',
  'Does the decline button judge the user instead of stating a neutral choice? Give accept and decline actions clear, neutral labels. Let people dismiss the offer without guilt or pressure.',
  [P('Copy tone', 'Shaming|Neutral', 0), P('Offer', '20% off|Newsletter|Pro trial', 0)],
  (g, rawTone, rawOffer) => {
    const neutral = idx(rawTone, 2) === 1;
    const offer = [
      {
        badge: 'PROMO',
        head: 'Unlock 20% off today',
        cta: 'Claim 20% off',
        shame: 'No thanks, I hate saving money',
        calm: 'No thanks',
      },
      {
        badge: 'INBOX',
        head: 'Get our weekly digest',
        cta: 'Subscribe free',
        shame: 'No, I prefer falling behind',
        calm: 'Maybe later',
      },
      {
        badge: 'TRIAL',
        head: 'Try Pro free for 14 days',
        cta: 'Start Pro trial',
        shame: 'No, I enjoy wasting hours',
        calm: 'Continue free',
      },
    ][idx(rawOffer, 3)];
    const tone = neutral ? mint : pink;

    frame(g, 'Opt-in modal copy', neutral ? 'Neutral decline' : 'Guilt-trip copy', tone, 108);

    // Dimmed page backdrop + realistic popup modal
    g.r(20, 38, 244, 100, '#0c1220', 7, fade(muted, 0.2), 0.9);
    card(g, 32, 43, 220, 90, fade(tone, 0.65), '#18233a', 8);

    pill(g, 42, 50, 46, 13, offer.badge, fade(blue, 0.2), blue, 6.2);
    g.txt('×', 240, 56, neutral ? white : fade(muted, 0.45), 11, 'center', 14);
    g.txt(offer.head, 142, 72, white, 10.6, 'center', 198);
    pill(g, 74, 84, 136, 21, offer.cta, blue, ink, 8.2);

    // Decline link zone
    if (neutral) {
      card(g, 84, 111, 116, 16, fade(mint, 0.65), fade(mint, 0.14), 8);
      g.txt(offer.calm, 142, 119, mint, 7.6, 'center', 106);
    } else {
      dashRect(g, 42, 111, 200, 16, fade(pink, 0.8), fade(pink, 0.14), 5);
      g.txt(offer.shame, 142, 119, pink, 7.0, 'center', 190);
    }

    // Right copy audit panel
    card(g, 274, 38, 126, 100, fade(muted, 0.3), '#0e1526', 7);
    g.txt('COPY AUDIT', 284, 50, muted, 6.6, 'left', 100);

    g.txt('Guilt trigger', 284, 65, neutral ? muted : pink, 7.0, 'left', 74);
    g.txt(neutral ? '0%' : '92%', 390, 65, neutral ? mint : pink, 7.0, 'right', 30);
    meter(g, 284, 73, 106, 6, neutral ? 0.04 : 0.92, neutral ? mint : pink);

    g.txt('User respect', 284, 91, neutral ? mint : muted, 7.0, 'left', 74);
    g.txt(neutral ? '95%' : '18%', 390, 91, neutral ? mint : pink, 7.0, 'right', 30);
    meter(g, 284, 99, 106, 6, neutral ? 0.95 : 0.18, neutral ? mint : pink);

    pill(
      g,
      284,
      115,
      106,
      15,
      neutral ? 'Respects saying no' : 'Manipulates ego',
      fade(tone, 0.18),
      tone,
      6.6,
      fade(tone, 0.55),
    );

    return (neutral ? 'Neutral' : 'Shaming') + ' · "' + (neutral ? offer.calm : offer.shame) + '"';
  },
);

// 3. Drip Pricing
add(
  'Drip Pricing|Hidden checkout fees|Junk fees reveal',
  'Reveal mandatory fees sneaking in across checkout versus an honest all-in price',
  'Drip pricing hidden checkout fees junk fees dark pattern',
  'Drip Pricing advertises an enticing base price on the listing page and gradually adds mandatory service, venue, or processing fees during cart and checkout. All-in upfront pricing shows the true final cost from the very first step.',
  'Does the customer see the real total before investing time in checkout? Show the total including all mandatory fees on the listing. Itemize those fees at checkout without increasing the advertised total.',
  [P('Pricing', 'Drip fees|All-in upfront', 0), P('Stage', 'Listing|Cart|Checkout', 2)],
  (g, rawMode, rawStage) => {
    const upfront = idx(rawMode, 2) === 1;
    const stageIdx = idx(rawStage, 3);
    const stages = ['Listing', 'Cart', 'Checkout'];
    const shown = upfront ? 64 : [40, 52, 64][stageIdx];
    const tone = upfront ? mint : stageIdx === 0 ? gold : pink;
    const status = upfront
      ? 'All-in $64'
      : stageIdx === 0
        ? '$40 teaser'
        : '+$' + (shown - 40) + ' hidden fees';

    frame(g, 'Ticket checkout funnel', status, tone, 108);

    const dripPrices = ['$40', '$52', '$64'];
    const dripNotes = ['Base ticket', '+$12 service fee', '+$8 venue · +$4'];
    const fairNotes = ['All fees included', 'No new fees', 'Same $64 total'];

    for (let i = 0; i < 3; i++) {
      const sx = 20 + i * 135;
      const sy = 38;
      const sw = 110;
      const sh = 68;
      const active = i === stageIdx;
      const future = i > stageIdx;
      const cTone = upfront ? mint : i === 0 ? blue : pink;

      card(
        g,
        sx,
        sy,
        sw,
        sh,
        active ? cTone : fade(muted, future ? 0.22 : 0.4),
        active ? fade(cTone, 0.16) : '#0e1526',
        7,
      );
      g.txt(i + 1 + '. ' + stages[i], sx + sw / 2, sy + 12, future ? fade(muted, 0.6) : muted, 7.2, 'center', 96);

      const priceStr = future ? (upfront ? '$64' : '+fees?') : upfront ? '$64' : dripPrices[i];
      g.txt(
        priceStr,
        sx + sw / 2,
        sy + 31,
        future ? fade(muted, 0.5) : active ? white : cTone,
        14.5,
        'center',
        96,
      );
      g.txt(
        future ? 'Not reached' : upfront ? fairNotes[i] : dripNotes[i],
        sx + sw / 2,
        sy + 48,
        future ? fade(muted, 0.45) : upfront ? mint : i === 0 ? muted : pink,
        6.4,
        'center',
        98,
      );

      if (active) {
        g.r(sx + 28, sy + sh - 5, sw - 56, 3, cTone, 1.5);
      }

      if (i < 2) {
        miniArrow(g, sx + sw + 3, sy + 34, sx + sw + 22, sy + 34, i < stageIdx ? tone : fade(muted, 0.4));
      }
    }

    // Bottom stacked cost breakdown bar (scaled to $64)
    g.txt('COST', 20, 127, muted, 7.0, 'left', 36);
    const bx = 56;
    const by = 120;
    const bw = 236;
    const bh = 14;
    g.r(bx, by, bw, bh, '#1d263d', 5);
    const wBase = (bw * 40) / 64;
    const wSvc = (bw * 12) / 64;
    const wEnd = (bw * 12) / 64;

    g.r(bx, by, wBase, bh, upfront ? mint : blue, 5);
    g.txt('$40 base', bx + wBase / 2, by + 7, ink, 6.6, 'center', wBase - 6);

    if (upfront || stageIdx >= 1) {
      g.r(bx + wBase + 1, by, wSvc - 1, bh, upfront ? fade(mint, 0.72) : pink, 2);
      g.txt('+$12', bx + wBase + wSvc / 2, by + 7, ink, 6.2, 'center', wSvc - 4);
    }
    if (upfront || stageIdx >= 2) {
      g.r(bx + wBase + wSvc + 1, by, wEnd - 1, bh, upfront ? fade(mint, 0.5) : '#ff5c7c', 2);
      g.txt('+$12', bx + wBase + wSvc + wEnd / 2, by + 7, ink, 6.2, 'center', wEnd - 4);
    }

    const jump = Math.round(((shown - 40) / 40) * 100);
    g.txt(
      upfront ? '$64 · 0% jump' : '$' + shown + ' (+' + jump + '% jump)',
      398,
      127,
      tone,
      8.0,
      'right',
      100,
    );

    return upfront
      ? 'All-in · ' + stages[stageIdx] + ' stays $64 (0% surprise)'
      : 'Drip · ' + stages[stageIdx] + ' shows $' + shown + ' of $64 total';
  },
);

// 4. Forced Continuity
add(
  'Forced Continuity|Silent trial billing|Auto-renew trap',
  'Track how a free trial silently converts to billing versus sending an opt-in reminder',
  'Forced continuity silent free trial auto renew dark pattern',
  'Forced Continuity collects payment details upfront for a free trial and begins charging full price when it ends with no warning. Ethical trials remind users days in advance and ask for explicit opt-in before billing.',
  'Does the trial warn the user before charging their card? State the renewal date and price upfront, send a reminder before the trial ends and require explicit consent before billing.',
  [R('Day', 1, 21, 15, '', 1), P('Mode', 'Silent charge|Reminder + opt-in', 0)],
  (g, rawDay, rawMode) => {
    const day = clamp(Math.round(rawDay), 1, 21);
    const ethical = idx(rawMode, 2) === 1;
    const billed = !ethical && day >= 14;
    const tone = billed ? pink : ethical ? (day >= 11 ? mint : blue) : day >= 11 ? gold : blue;
    const status = ethical
      ? day >= 14
        ? 'Paused · opt-in'
        : day >= 11
          ? 'Reminder sent'
          : 'Free trial'
      : day >= 14
        ? 'Charged $29/mo'
        : day >= 11
          ? 'No alert sent'
          : 'Free trial';

    frame(g, '14-day trial timeline', status, tone, 114);

    const x0 = 30;
    const x1 = 388;
    const dx = (d) => x0 + ((d - 1) / 20) * (x1 - x0);
    const x11 = dx(11);
    const x14 = dx(14);
    const px = dx(day);

    // Phase background bands
    g.r(x0, 50, x14 - x0, 24, fade(blue, 0.14), 4);
    g.txt('FREE TRIAL · DAYS 1–14', (x0 + x14) / 2, 62, blue, 6.8, 'center', x14 - x0 - 10);

    g.r(x14, 50, x1 - x14, 24, fade(ethical ? mint : pink, 0.16), 4);
    g.txt(ethical ? 'OPT-IN ONLY' : '$29/MO AUTO', (x14 + x1) / 2, 62, ethical ? mint : pink, 6.6, 'center', x1 - x14 - 8);

    // Milestone annotations above timeline
    g.txt(ethical ? 'No card yet' : 'Card stored', x0, 41, ethical ? mint : gold, 6.4, 'left', 74);
    g.txt(
      ethical ? 'D11 email reminder' : 'No reminder sent',
      x11,
      41,
      ethical ? mint : fade(pink, 0.8),
      6.4,
      'center',
      90,
    );
    g.txt('Trial ends', x14 + 4, 41, muted, 6.2, 'left', 54);

    // Vertical milestone guides
    dashLine(g, x11, 48, x11, 88, ethical ? fade(mint, 0.65) : fade(pink, 0.35), 1, [3, 2]);
    dashLine(g, x14, 48, x14, 90, ethical ? mint : pink, 1.2, [3, 2]);

    // Main timeline axis
    g.r(x0, 82, x1 - x0, 4, '#232e47', 2);
    g.r(x0, 82, Math.max(2, px - x0), 4, tone, 2);

    [1, 7, 11, 14, 18, 21].forEach((d) => {
      const tx = dx(d);
      g.r(tx - 0.5, 80, 1, 8, fade(muted, 0.55));
      g.txt('D' + d, tx, 95, d === day ? white : muted, 6.4, 'center', 22);
    });

    if (ethical) g.d(x11, 84, 3.8, mint);
    handle(g, px, 84, tone);

    // Bottom live event bar
    card(g, 20, 108, 380, 30, fade(tone, 0.55), '#0e1526', 6);
    pill(g, 28, 115, 48, 16, 'DAY ' + day, fade(tone, 0.2), tone, 6.8);

    const msg = ethical
      ? day < 11
        ? 'Trial active · reminder email scheduled for day 11'
        : day < 14
          ? 'Email sent: "3 days left. Keep Pro or pause?"'
          : 'Trial paused · $0 billed without explicit opt-in'
      : day < 11
        ? 'Card on file · auto-renews silently on day 14'
        : day < 14
          ? 'Silent window · zero warning before billing starts'
          : day === 14
            ? 'Billed $29.00 automatically with no prompt'
            : 'Charged $29.00 on day 14 · next charge day 44';
    g.txt(msg, 84, 123, white, 7.3, 'left', 260);
    pill(g, 350, 115, 42, 16, billed ? '-$29' : '$0', billed ? pink : mint, ink, 7.2);

    if (ethical) {
      return (
        'Day ' +
        day +
        ' · ' +
        (day >= 14 ? 'Paused, $0 billed without opt-in' : day >= 11 ? 'Reminder sent 3 days early' : 'Trial active, reminder scheduled')
      );
    }
    return 'Day ' + day + ' · ' + (day >= 14 ? 'Silent $29/mo charge triggered' : 'No reminder, bills silently day 14');
  },
);

// 5. Fake Urgency
add(
  'Fake Urgency|False scarcity|Resetting countdown timer',
  'Expose a resetting countdown timer versus a steady truthful stock indicator',
  'Fake urgency false scarcity resetting countdown timer dark pattern',
  'Fake Urgency manufactures panic with "Only 1 left!" badges and countdown timers that restart whenever the page reloads. Honest storefronts display real inventory counts and only show timers for genuine deadlines.',
  'Does the countdown keep resetting when you reload the page? Show a deadline or stock count only when verified. Keep the same deadline across reloads and remove the countdown when no real deadline exists.',
  [R('Page reloads', 1, 5, 3, '', 1), P('Mode', 'Fake timer|Real stock', 0)],
  (g, rawReloads, rawMode) => {
    const reloads = clamp(Math.round(rawReloads), 1, 5);
    const real = idx(rawMode, 2) === 1;
    const tone = real ? mint : pink;

    frame(g, 'Product page · reload test', real ? 'Honest stock' : 'Timer resets!', tone, 104);

    // Mini browser URL bar
    g.r(20, 35, 380, 18, '#0c1220', 5, fade(muted, 0.25), 0.9);
    g.txt('↻', 31, 44, real ? mint : gold, 9.2, 'center', 14);
    g.txt('shop.example/field-jacket', 43, 44, muted, 7.0, 'left', 240, 'monospace');
    pill(g, 338, 38, 56, 12, 'Visit #' + reloads, fade(blue, 0.22), blue, 6.4);

    // Product banner
    card(g, 20, 58, 380, 38, fade(tone, 0.6), '#18233a', 7);
    g.r(29, 65, 24, 24, '#2a3a5c', 4);
    g.r(35, 70, 12, 14, fade(blue, 0.65), 2);
    g.txt('Canvas Field Jacket · $88', 62, 72, white, 8.8, 'left', 208);
    g.txt(
      real ? '42 in stock · Ships next business day' : 'Only 1 left! Hurry before offer ends',
      62,
      85,
      tone,
      7.1,
      'left',
      212,
    );

    // Right urgency / stock pill
    card(g, 286, 66, 104, 22, tone, fade(tone, 0.16), 6);
    g.txt(
      real ? '42 available' : '04:59  ↻',
      338,
      77,
      tone,
      real ? 8.2 : 9.8,
      'center',
      92,
      real ? 'DM' : 'monospace',
    );

    // Reload log strip (5 slots)
    const sw = 68;
    const gap = 10;
    for (let i = 1; i <= 5; i++) {
      const sx = 20 + (i - 1) * (sw + gap);
      const sy = 104;
      const seen = i <= reloads;
      const curr = i === reloads;
      if (seen) {
        card(g, sx, sy, sw, 34, curr ? tone : fade(tone, 0.45), curr ? fade(tone, 0.16) : '#0e1526', 6);
        g.txt('Visit #' + i, sx + sw / 2, sy + 10, muted, 6.2, 'center', 58);
        g.txt(
          real ? '42 in stock' : '05:00 → 4:59',
          sx + sw / 2,
          sy + 23,
          tone,
          real ? 6.6 : 6.4,
          'center',
          60,
          'monospace',
        );
      } else {
        dashRect(g, sx, sy, sw, 34, fade(muted, 0.25), null, 6);
        g.txt('Visit #' + i, sx + sw / 2, sy + 17, fade(muted, 0.4), 6.2, 'center', 58);
      }
    }

    return real
      ? 'Visit #' + reloads + ' · Steady 42 in stock, no fake timer'
      : 'Visit #' + reloads + ' · Timer reset to 05:00 (' + reloads + '× in a row)';
  },
);

// 6. Preselected Add-On
add(
  'Preselected Add-On|Sneak into basket|Opt-out checkbox trap',
  'Show pre-checked extras inflating checkout totals versus explicit opt-in boxes',
  'Preselected add-on sneak into basket opt-out checkbox trap',
  'Preselected Add-Ons quietly check optional insurance, SMS alerts, or upgrades by default so rushed buyers pay extra unless they notice and opt out. Ethical checkouts leave optional add-ons unchecked until chosen.',
  'Are optional extras unchecked until the buyer chooses them? Leave every paid extra unchecked by default. Show its price beside the choice and update the total only when the buyer opts in or out.',
  [P('Default state', 'Pre-checked|Opt-in', 0), P('Add-ons count', '1|2|3', 1)],
  (g, rawDef, rawCount) => {
    const optIn = idx(rawDef, 2) === 1;
    const count = idx(rawCount, 3) + 1;
    const addons = [
      { name: 'Travel protection', price: 18 },
      { name: 'Priority SMS alerts', price: 5 },
      { name: 'VIP lounge pass', price: 14 },
    ].slice(0, count);

    const base = 120;
    const added = optIn ? 0 : addons.reduce((sum, a) => sum + a.price, 0);
    const total = base + added;
    const tone = optIn ? mint : pink;

    frame(g, 'Checkout summary', optIn ? 'Opt-in · $120' : 'Inflated +$' + added, tone, 108);

    // Left itemized list
    card(g, 20, 38, 232, 100, fade(muted, 0.3), '#141d32', 7);
    g.txt('Base flight fare', 30, 49, white, 8.0, 'left', 150);
    g.txt('$120', 242, 49, white, 8.0, 'right', 48, 'monospace');
    hLine(g, 28, 244, 58, fade(muted, 0.25));

    addons.forEach((item, i) => {
      const ry = 63 + i * 24;
      const checked = !optIn;
      g.r(
        28,
        ry,
        216,
        20,
        checked ? fade(pink, 0.14) : '#0e1526',
        5,
        checked ? fade(pink, 0.55) : fade(muted, 0.25),
        0.9,
      );
      checkbox(g, 35, ry + 4, 12, checked, tone);
      g.txt(item.name, 53, ry + 10, checked ? white : muted, 7.6, 'left', 132);
      g.txt('+$' + item.price, 236, ry + 10, checked ? pink : muted, 7.5, 'right', 42, 'monospace');
    });

    if (count < 3) {
      g.txt(
        count + ' optional offer' + (count > 1 ? 's' : '') + ' shown',
        136,
        128,
        fade(muted, 0.55),
        6.4,
        'center',
        180,
      );
    }

    // Right receipt total card
    card(g, 264, 38, 136, 100, fade(tone, 0.55), '#0e1526', 7);
    g.txt('ORDER TOTAL', 332, 50, muted, 6.6, 'center', 110);

    g.txt('Fare', 276, 65, muted, 7.4, 'left', 60);
    g.txt('$120', 388, 65, white, 7.4, 'right', 44, 'monospace');

    g.txt('Add-ons (' + (optIn ? 0 : count) + '/' + count + ')', 276, 78, tone, 7.2, 'left', 74);
    g.txt('+$' + added, 388, 78, tone, 7.4, 'right', 40, 'monospace');

    hLine(g, 276, 388, 88, fade(muted, 0.28));
    g.txt('$' + total, 332, 104, tone, 17, 'center', 116);

    const pctExtra = Math.round((added / base) * 100);
    pill(
      g,
      278,
      118,
      108,
      14,
      optIn ? 'No sneak-ins' : '+' + pctExtra + '% pre-selected',
      tone,
      ink,
      6.7,
    );

    return optIn
      ? 'Opt-in · 0 of ' + count + ' selected, total stays $120'
      : 'Pre-checked · ' + count + ' add-on' + (count > 1 ? 's' : '') + ' add +$' + added + ' ($' + total + ')';
  },
);

// 7. Clickbait Curiosity Gap
add(
  'Clickbait Curiosity Gap|Misleading headline|Information gap trap',
  'Compare withheld-payoff headlines that spike clicks against clear trust-building copy',
  'Clickbait curiosity gap misleading headline reader trust',
  'The Clickbait Curiosity Gap intentionally withholds the core fact behind vague, hyped phrasing ("you will not believe this") to force a click. It lifts short-term curiosity while eroding reader trust when the payoff feels trivial.',
  'Does the headline deliver the core takeaway or bait a disappointed click? Write a specific headline that states the key finding and matches what the reader will actually learn.',
  [P('Style', 'Clickbait|Accurate', 0), P('Topic', 'Tech|Health|Finance', 0)],
  (g, rawStyle, rawTopic) => {
    const accurate = idx(rawStyle, 2) === 1;
    const topic = [
      {
        name: 'Tech',
        bait: 'One hidden setting makes every laptop feel 10× faster!',
        fair: 'Disabling 4 startup apps cuts cold boot time by 18%',
        reality: 'Turns off 4 unused login apps; saves about 3 seconds on startup.',
      },
      {
        name: 'Health',
        bait: 'Doctors are stunned by this morning drink trick!',
        fair: 'Drinking water before coffee eases mild dehydration',
        reality: 'A plain glass of water on waking · no secret supplement.',
      },
      {
        name: 'Finance',
        bait: 'Stop putting cash in savings until you see this!',
        fair: 'High-yield accounts pay 4.2% vs the 0.4% average',
        reality: 'Standard FDIC savings rate comparison; no hidden loophole.',
      },
    ][idx(rawTopic, 3)];
    const tone = accurate ? mint : pink;

    frame(g, 'Headline vs actual payoff', accurate ? 'Clear & honest' : 'Curiosity gap trap', tone, 114);

    // Left: Headline card
    card(g, 20, 38, 178, 68, fade(tone, 0.7), '#18233a', 7);
    g.txt(topic.name.toUpperCase() + ' · HEADLINE', 30, 49, tone, 6.4, 'left', 156);
    g.wrap(accurate ? topic.fair : topic.bait, 30, 64, 158, white, 8.2, 11.4);

    // Bridge arrow
    g.txt('Click', 210, 62, muted, 6.0, 'center', 22);
    miniArrow(g, 200, 72, 220, 72, accurate ? mint : gold, 1.4, 4.4);

    // Right: Actual takeaway card
    card(g, 222, 38, 178, 68, fade(blue, 0.45), '#0e1526', 7);
    g.txt('ACTUAL TAKEAWAY', 232, 49, blue, 6.4, 'left', 156);
    g.wrap(topic.reality, 232, 64, 158, muted, 7.9, 11.2);

    // Bottom meters: Curiosity vs Reader trust
    const cur = accurate ? 58 : 96;
    const trust = accurate ? 91 : 22;

    g.txt('Curiosity spike', 20, 119, accurate ? blue : gold, 7.2, 'left', 110);
    g.txt(cur + '%', 198, 119, accurate ? blue : gold, 7.4, 'right', 36);
    meter(g, 20, 128, 178, 7, cur / 100, accurate ? blue : gold);

    g.txt('Reader trust', 222, 119, tone, 7.2, 'left', 110);
    g.txt(trust + '%', 400, 119, tone, 7.4, 'right', 36);
    meter(g, 222, 128, 178, 7, trust / 100, tone);

    return (
      topic.name +
      ' · ' +
      (accurate ? 'Accurate headline keeps 91% trust' : 'Withheld payoff drops trust to 22%')
    );
  },
);

// 8. Positive Friction
add(
  'Positive Friction|Intentional friction|Confirmation speed bump',
  'Use deliberate speed bumps to stop accidental destructive actions without blocking intent',
  'Positive friction intentional confirmation speed bump delete UX',
  'Unlike dark patterns that add friction to trap users, Positive Friction slows down irreversible, high-stakes actions like deleting a production database. A proportional speed bump catches accidental slip-ups while letting deliberate users finish cleanly.',
  'Is the speed bump strong enough to stop a slip-up without trapping intent? Test zero guard, a confirm modal, and type-to-confirm against accidental and deliberate clicks.',
  [P('Guard', 'None|Confirm modal|Type name', 2), P('Action', 'Accidental|Deliberate', 0)],
  (g, rawGuard, rawAct) => {
    const guard = idx(rawGuard, 3);
    const deliberate = idx(rawAct, 2) === 1;
    const blocked = guard === 2 && !deliberate;
    const wiped = guard === 0 && !deliberate;
    const risky = guard === 1 && !deliberate;

    const tone = wiped ? pink : risky || (guard === 0 && deliberate) ? gold : mint;
    const status = wiped
      ? 'DB wiped!'
      : risky
        ? 'Reflex-click risk'
        : blocked
          ? 'Blocked safely'
          : guard === 0
            ? 'No safety net'
            : 'Deleted safely';

    frame(g, 'Delete production DB', status, tone, 110);

    // 1. Trigger card
    card(g, 20, 40, 100, 76, fade(deliberate ? blue : pink, 0.55), '#141d32', 7);
    g.txt('1. TRIGGER', 70, 51, muted, 6.4, 'center', 88);
    pill(g, 31, 61, 78, 19, 'Delete DB', pink, ink, 7.6);
    g.txt(deliberate ? 'Deliberate' : 'Accidental', 70, 93, deliberate ? blue : pink, 7.6, 'center', 88);
    g.txt(deliberate ? 'Intended action' : 'Wrong tab / slip', 70, 105, muted, 6.1, 'center', 88);

    miniArrow(g, 122, 78, 141, 78, deliberate ? blue : pink);

    // 2. Friction guard card
    const gTone = guard === 0 ? pink : guard === 1 ? gold : mint;
    card(g, 143, 40, 134, 76, fade(gTone, 0.65), '#141d32', 7);
    g.txt('2. SPEED BUMP', 210, 51, muted, 6.4, 'center', 120);

    if (guard === 0) {
      dashRect(g, 158, 63, 104, 28, fade(pink, 0.65), fade(pink, 0.1), 5);
      g.txt('No guard', 210, 77, pink, 8.2, 'center', 92);
      g.txt('0 extra steps', 210, 104, pink, 6.5, 'center', 110);
    } else if (guard === 1) {
      card(g, 155, 60, 110, 35, fade(gold, 0.6), '#1b2640', 5);
      g.txt('Are you sure?', 210, 70, white, 6.9, 'center', 98);
      pill(g, 165, 78, 40, 12, 'Cancel', '#273452', muted, 5.8);
      pill(g, 215, 78, 40, 12, 'OK', gold, ink, 6.0);
      g.txt(deliberate ? 'Confirmed OK' : 'Habitual OK click', 210, 105, gold, 6.4, 'center', 116);
    } else {
      card(g, 153, 60, 114, 35, fade(mint, 0.65), '#1b2640', 5);
      g.txt('Type "prod-db"', 210, 69, muted, 6.4, 'center', 102);
      g.r(162, 76, 96, 14, '#0c1220', 3, fade(deliberate ? mint : muted, 0.6), 0.9);
      g.txt(
        deliberate ? 'prod-db' : '|',
        deliberate ? 210 : 170,
        83,
        deliberate ? mint : muted,
        6.9,
        deliberate ? 'center' : 'left',
        86,
        'monospace',
      );
      g.txt(deliberate ? 'Exact match' : 'Cannot type by slip', 210, 105, mint, 6.4, 'center', 116);
    }

    // Bridge to outcome
    if (blocked) {
      dashLine(g, 279, 78, 297, 78, fade(muted, 0.4), 1.1, [3, 2]);
      g.d(288, 78, 4.5, '#11192b');
      crossMark(g, 288, 78, 3, mint, 1.5);
    } else {
      miniArrow(g, 279, 78, 297, 78, tone);
    }

    // 3. Outcome card
    card(g, 300, 40, 100, 76, fade(tone, 0.75), fade(tone, 0.14), 7);
    g.txt('3. OUTCOME', 350, 51, muted, 6.4, 'center', 88);
    g.d(350, 71, 10, fade(tone, 0.25));
    if (wiped) {
      crossMark(g, 350, 71, 4.2, pink, 1.9);
      g.txt('Data lost!', 350, 93, pink, 8.0, 'center', 88);
      g.txt('Instant wipe', 350, 105, muted, 6.2, 'center', 88);
    } else if (risky) {
      g.txt('!', 350, 71, gold, 11, 'center', 14);
      g.txt('May wipe', 350, 93, gold, 8.0, 'center', 88);
      g.txt('Easy to misclick', 350, 105, muted, 6.1, 'center', 88);
    } else if (blocked) {
      checkMark(g, 350, 71, 4.4, mint, 1.9);
      g.txt('DB intact', 350, 93, mint, 8.0, 'center', 88);
      g.txt('Slip stopped', 350, 105, muted, 6.2, 'center', 88);
    } else {
      checkMark(g, 350, 71, 4.4, tone, 1.9);
      g.txt('Deleted', 350, 93, tone, 8.0, 'center', 88);
      g.txt(guard === 0 ? 'Unprotected' : 'Intent verified', 350, 105, muted, 6.2, 'center', 88);
    }

    // Bottom friction meter
    g.txt('Friction', 20, 130, muted, 7.0, 'left', 44);
    meter(g, 66, 127, 174, 7, guard === 0 ? 0.04 : guard === 1 ? 0.45 : 0.92, gTone);
    const note =
      guard === 0
        ? 'Zero · instant risk'
        : guard === 1
          ? 'Light · reflex-clickable'
          : 'High · slip-proof';
    g.txt(note, 400, 130, gTone, 7.0, 'right', 144);

    if (guard === 0) {
      return deliberate ? 'No guard · Deleted, zero safety net' : 'No guard · Accidental instant DB wipe';
    }
    if (guard === 1) {
      return deliberate ? 'Confirm modal · Deleted in 2 clicks' : 'Confirm modal · Risk of reflex OK click';
    }
    return deliberate ? 'Type name · Verified match, deleted safely' : 'Type name · Blocked accidental wipe';
  },
);
