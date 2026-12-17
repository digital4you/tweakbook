import {
  collection,
  R,
  P,
  clamp,
  round,
  mix,
  fade,
  shade,
  handle,
  clip,
  white,
  muted,
  mint,
  gold,
  blue,
  pink,
  lilac,
  ink,
  cos,
  sin,
  floor,
  card,
  pill,
  segToggle,
  tag,
  dashLine,
} from './kit.js';

const add = collection('web', 'Cascade, units & typography');

function hatch(g, x, y, w, h, color, step = 6) {
  if (w <= 1 || h <= 1) return;
  clip(g, x, y, w, h, () => {
    for (let d = -h; d < w + h; d += step) {
      g.p(
        [
          [x + d, y + h],
          [x + d + h, y],
        ],
        color,
        1,
      );
    }
  });
}

function cmpTuple(a, b) {
  for (let i = 0; i < a.length; i++) {
    if (a[i] !== b[i]) return a[i] - b[i];
  }
  return 0;
}

function toLinear(c) {
  return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
}

function toSrgb(c) {
  const v = clamp(c, 0, 1);
  return v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055;
}

function hslToRgb(h, s, l) {
  const c = (1 - Math.abs(2 * l - 1)) * s;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = l - c / 2;
  let r = 0;
  let g = 0;
  let b = 0;
  if (h < 60) [r, g, b] = [c, x, 0];
  else if (h < 120) [r, g, b] = [x, c, 0];
  else if (h < 180) [r, g, b] = [0, c, x];
  else if (h < 240) [r, g, b] = [0, x, c];
  else if (h < 300) [r, g, b] = [x, 0, c];
  else [r, g, b] = [c, 0, x];
  return [r + m, g + m, b + m];
}

function oklchToLinear(L, C, hDeg) {
  const hr = (hDeg * Math.PI) / 180;
  const a = C * cos(hr);
  const b = C * sin(hr);
  const l = L + 0.3963377774 * a + 0.2158037573 * b;
  const m = L - 0.1055613458 * a - 0.0638541728 * b;
  const s = L - 0.0894841775 * a - 1.291485548 * b;
  const l3 = l * l * l;
  const m3 = m * m * m;
  const s3 = s * s * s;
  return [
    4.0767416621 * l3 - 3.3077115913 * m3 + 0.2309699292 * s3,
    -1.2684380046 * l3 + 2.6097574011 * m3 - 0.3413193965 * s3,
    -0.0041960863 * l3 - 0.7034186147 * m3 + 1.707614701 * s3,
  ];
}

function oklchGamutRgb(L, maxC, hDeg) {
  let lo = 0;
  let hi = maxC;
  for (let i = 0; i < 12; i++) {
    const mid = (lo + hi) / 2;
    const [r, g, b] = oklchToLinear(L, mid, hDeg);
    if (r >= 0 && r <= 1 && g >= 0 && g <= 1 && b >= 0 && b <= 1) lo = mid;
    else hi = mid;
  }
  return oklchToLinear(L, lo, hDeg);
}

// 1. CSS Specificity
add(
  'CSS Specificity|selector weight|specificity calculator|!important',
  'See which competing CSS selector wins on the same element',
  'How CSS specificity scores IDs, classes, elements, and !important',
  'Specificity breaks ties between matching selectors after origin, importance and cascade layer precedence. For normal author rules in the same layer, compare IDs, then classes, attributes and pseudo-classes, then element names and pseudo-elements. The first higher count wins.',
  'Are styles fighting each other with long chains or !important? Keep selectors flat and single-class so the cascade stays predictable without escalating specificity.',
  [
    P('Selector A', 'p (0,0,1)|.btn (0,1,0)|#nav .btn (1,1,0)|.btn !important', 1),
    P('Selector B', 'div p (0,0,2)|.card .btn (0,2,0)|#header (1,0,0)|#nav a (1,0,1)', 1),
  ],
  (g, ai, bi) => {
    const listA = [
      { sel: 'p', imp: 0, t: [0, 0, 1] },
      { sel: '.btn', imp: 0, t: [0, 1, 0] },
      { sel: '#nav .btn', imp: 0, t: [1, 1, 0] },
      { sel: '.btn !important', imp: 1, t: [0, 1, 0] },
    ];
    const listB = [
      { sel: 'div p', imp: 0, t: [0, 0, 2] },
      { sel: '.card .btn', imp: 0, t: [0, 2, 0] },
      { sel: '#header', imp: 0, t: [1, 0, 0] },
      { sel: '#nav a', imp: 0, t: [1, 0, 1] },
    ];
    const a = listA[ai];
    const b = listB[bi];
    const aWins = cmpTuple([a.imp, ...a.t], [b.imp, ...b.t]) > 0;

    const drawSelCard = (x, label, item, tone, wins) => {
      card(g, x, 12, 174, 90, wins ? tone : '#344260', '#131b2e', 8);
      g.txt(label, x + 12, 24, wins ? tone : muted, 8.2, 'left', 84);
      if (wins) pill(g, x + 122, 17, 42, 14, 'WINS', tone, ink, 7.2);
      g.txt(item.sel, x + 87, 44, white, 10.5, 'center', 156, 'monospace');
      const cols = [
        ['ID', item.t[0], pink],
        ['Class', item.t[1], mint],
        ['Elem', item.t[2], blue],
      ];
      cols.forEach(([k, v, c], i) => {
        const bx = x + 12 + i * 52;
        g.r(bx, 58, 46, 28, fade(c, v > 0 ? 0.24 : 0.08), 5, fade(c, v > 0 ? 0.8 : 0.3), 1);
        g.txt(String(v), bx + 23, 68, v > 0 ? white : muted, 10, 'center', 36);
        g.txt(k, bx + 23, 79, c, 7.2, 'center', 38);
      });
      if (item.imp) pill(g, x + 47, 89, 80, 11, '!important', pink, ink, 6.8);
    };

    drawSelCard(14, 'Selector A', a, blue, aWins);
    g.d(210, 57, 13, '#1e2842');
    g.txt('VS', 210, 57.5, muted, 8, 'center', 22);
    drawSelCard(232, 'Selector B', b, gold, !aWins);

    const tA = (a.imp ? '! ' : '') + '(' + a.t.join(',') + ')';
    const tB = '(' + b.t.join(',') + ')';
    card(g, 14, 112, 392, 34, '#364463', '#101728', 8);
    g.txt('Result:', 28, 129, muted, 8.6, 'left', 48);
    pill(g, 76, 120, 74, 18, aWins ? 'Button A' : 'Button B', aWins ? blue : gold, ink, 8.2);
    tag(g, 392, 129, tA + (aWins ? '  >  ' : '  <  ') + tB, aWins ? blue : gold, 'right', 210);

    return (aWins ? 'A wins: ' + a.sel : 'B wins: ' + b.sel) + ' · ' + tA + (aWins ? ' > ' : ' < ') + tB;
  },
  {
    tip: 'Click either selector card or use the buttons below to cycle competing rules.',
    point: (x, _y, oa, ob) => (x < 210 ? [(oa + 1) % 4, ob] : [oa, (ob + 1) % 4]),
    actions: [
      ['Cycle A', (a, b) => [(a + 1) % 4, b]],
      ['Cycle B', (a, b) => [a, (b + 1) % 4]],
    ],
    links: 'cascade-layers css-custom-properties',
  },
);

// 2. Cascade Layers
add(
  'Cascade Layers|@layer|CSS layer order|reset utilities',
  'Control which stylesheet group wins without raising selector specificity',
  'How CSS @layer priority beats higher selector specificity',
  'Cascade layers order groups of rules before comparing selector specificity. For normal author rules, later layers win and unlayered rules take priority. For important declarations the order reverses, with the earliest layer ahead of later layers and unlayered styles.',
  'Are utility classes losing to component selectors? Declare @layer reset, base, components, utilities once upfront and avoid stray unlayered overrides.',
  [P('Layer order', 'components → utilities|utilities → components', 0), P('Unlayered rule', 'None|Present (0,0,1)', 0)],
  (g, flip, unlayered) => {
    segToggle(g, 14, 8, 224, 19, ['comp → util', 'util → comp'], flip, blue, 8.2);
    segToggle(g, 248, 8, 158, 19, ['No unlayered', '+ unlayered'], unlayered, pink, 8.2);

    const sx = 18;
    const sw = 248;
    const comp = { name: 'components', rule: '#card.btn (1,1,0)', tone: gold };
    const util = { name: 'utilities', rule: '.p-4 (0,1,0)', tone: mint };
    const topLayer = flip ? comp : util;
    const lowLayer = flip ? util : comp;

    // Unlayered row (top priority)
    if (unlayered) {
      g.r(sx, 34, sw, 23, fade(pink, 0.24), 6, pink, 1.3);
      tag(g, sx + 8, 45.5, 'unlayered: button (0,0,1)', white, 'left', 180);
      pill(g, sx + sw - 46, 38.5, 40, 14, 'WIN', pink, ink, 7.2);
    } else {
      g.ctx.setLineDash([3, 3]);
      g.r(sx, 34, sw, 23, '#0f1626', 6, fade(muted, 0.38), 1);
      g.ctx.setLineDash([]);
      tag(g, sx + 8, 45.5, 'unlayered (none active)', muted, 'left', 190);
    }

    const drawLayer = (y, layer, wins) => {
      g.r(sx, y, sw, 24, fade(layer.tone, wins ? 0.24 : 0.08), 6, wins ? layer.tone : fade(layer.tone, 0.35), wins ? 1.3 : 1);
      tag(g, sx + 8, y + 12, layer.name + ': ' + layer.rule, wins ? white : muted, 'left', 184);
      if (wins) pill(g, sx + sw - 46, y + 5, 40, 14, 'WIN', layer.tone, ink, 7.2);
    };

    drawLayer(62, topLayer, !unlayered);
    drawLayer(91, lowLayer, false);

    g.r(sx, 119, sw, 13, '#141c30', 4, '#2a3754', 0.8);
    tag(g, sx + 8, 125.5, '@layer base', fade(muted, 0.8), 'left', 120);
    g.r(sx, 135, sw, 13, '#141c30', 4, '#2a3754', 0.8);
    tag(g, sx + 8, 141.5, '@layer reset', fade(muted, 0.8), 'left', 120);

    // Priority arrow
    g.arrow(274, 144, 274, 38, fade(white, 0.5));

    // Right verdict card
    const winner = unlayered ? { name: 'unlayered', rule: 'button', tone: pink } : topLayer;
    card(g, 284, 34, 122, 114, fade(winner.tone, 0.5), '#131b2e', 8);
    tag(g, 345, 47, '@layer order', muted, 'center', 108);
    const order = ['1. reset', '2. base', '3. ' + lowLayer.name, '4. ' + topLayer.name];
    order.forEach((ln, i) => {
      tag(g, 294, 61 + i * 11, ln, i === 3 ? white : muted, 'left', 104);
    });
    pill(g, 294, 108, 102, 16, winner.rule, winner.tone, ink, 7.8);
    const why = unlayered ? 'normal rules only' : flip ? 'later + higher' : 'beats (1,1,0)';
    g.txt(why, 345, 135, winner.tone, 7.8, 'center', 108);

    return unlayered
      ? 'Normal rules · unlayered button wins'
      : winner.name + ' wins · ' + winner.rule.split(' ')[0] + (flip ? '' : ' beats (1,1,0)');
  },
  {
    tip: 'Compare normal author styles. Flip layer order or add an unlayered rule to see which takes priority.',
    point: (x, y, oa, ob) => {
      if (y <= 32) {
        if (x < 242) return [x < 126 ? 0 : 1, ob];
        return [oa, x < 327 ? 0 : 1];
      }
      return [(oa + 1) % 2, ob];
    },
    actions: [
      ['Flip order', (a, b) => [(a + 1) % 2, b]],
      ['Toggle unlayered', (a, b) => [a, (b + 1) % 2]],
    ],
    links: 'css-specificity design-tokens',
  },
);

// 3. Fluid Typography
add(
  'Fluid Typography|CSS clamp|responsive type|vw font size',
  'Scale font size smoothly between mobile and desktop with a floor and cap',
  'How CSS clamp() creates fluid responsive font sizes without breakpoints',
  'clamp(min, preferred, max) ramps typography smoothly across the viewport between a minimum floor and a maximum ceiling. Pair vw with a rem base so users can still zoom the page.',
  'Are headings jumping awkwardly at breakpoints or growing too huge on ultrawide monitors? Use clamp(min, rem + vw, max) to lock a readable floor and ceiling.',
  [R('Viewport width', 320, 1440, 760, 'px', 40), P('Clamp range', '16–32 px|20–56 px|14–22 px', 1)],
  (g, vw, ri) => {
    const ranges = [
      [16, 32],
      [20, 56],
      [14, 22],
    ];
    const [lo, hi] = ranges[ri];
    const t = clamp((vw - 480) / (1200 - 480));
    const fs = round(mix(lo, hi, t));
    const phase = vw <= 480 ? 'Clamped min' : vw >= 1200 ? 'Clamped max' : 'Fluid slope';
    const pTone = vw <= 480 ? blue : vw >= 1200 ? gold : mint;

    segToggle(g, 14, 8, 224, 19, ['16–32 px', '20–56 px', '14–22 px'], ri, lilac, 8.2);
    tag(g, 406, 17.5, 'clamp(' + lo + 'px, slope, ' + hi + 'px)', muted, 'right', 166);

    const gx = 38;
    const gy = 36;
    const gw = 208;
    const gh = 86;
    const px = (v) => gx + ((v - 320) / (1440 - 320)) * gw;
    const py = (s) => gy + gh - ((s - 10) / 52) * gh;

    g.r(gx, gy, gw, gh, '#0f1628', 4, '#2c3a58', 0.9);
    g.r(px(480), gy, px(1200) - px(480), gh, fade(mint, 0.08));
    dashLine(g, px(480), gy, px(480), gy + gh, fade(blue, 0.45), 1, [2, 2]);
    dashLine(g, px(1200), gy, px(1200), gy + gh, fade(gold, 0.45), 1, [2, 2]);

    // Piecewise clamp curve
    g.p(
      [
        [px(320), py(lo)],
        [px(480), py(lo)],
      ],
      blue,
      2.2,
    );
    g.p(
      [
        [px(480), py(lo)],
        [px(1200), py(hi)],
      ],
      mint,
      2.2,
    );
    g.p(
      [
        [px(1200), py(hi)],
        [px(1440), py(hi)],
      ],
      gold,
      2.2,
    );

    const hx = px(vw);
    const hy = py(fs);
    dashLine(g, hx, gy, hx, gy + gh, fade(gold, 0.6), 1.1, [3, 2]);
    handle(g, hx, hy, gold);

    g.txt(lo + '', gx - 6, py(lo), blue, 7.6, 'right', 26);
    g.txt(hi + '', gx - 6, py(hi), gold, 7.6, 'right', 26);
    for (const v of [320, 480, 1200, 1440]) {
      g.txt(String(v), px(v), 131, muted, 7.5, 'center', 32);
    }
    g.txt('floor ≤ 480 · ramp · cap ≥ 1200', gx + gw / 2, 143, muted, 7.6, 'center', 208);

    // Live headline preview
    card(g, 260, 36, 144, 108, fade(pTone, 0.5), '#131b2e', 8);
    pill(g, 276, 44, 112, 16, phase, pTone, ink, 7.8);
    g.txt('Aa', 332, 89, white, clamp(fs * 0.72, 11, 38), 'center', 124);
    pill(g, 272, 120, 120, 17, fs.toFixed(1) + ' px @ ' + vw + 'w', fade(muted, 0.2), white, 8);

    return vw + 'px → ' + fs.toFixed(1) + 'px (' + phase + ')';
  },
  {
    tip: 'Drag the gold handle across the curve to resize the viewport, or pick a clamp range.',
    point: (x, y) => {
      if (y <= 30 && x <= 246) return [null, clamp(floor(((x - 14) / 224) * 3), 0, 2)];
      return [clamp(320 + ((x - 38) / 208) * 1120, 320, 1440), null];
    },
    actions: [
      ['Mobile (360 px)', (_, b) => [360, b]],
      ['Fluid (840 px)', (_, b) => [840, b]],
      ['Desktop (1360 px)', (_, b) => [1360, b]],
    ],
    links: 'type-scale responsive-composition line-length',
  },
);

// 4. Viewport Units
add(
  'Viewport Units|vh dvh svh lvh|mobile address bar',
  'Stop mobile browser address bars from covering a full-screen bottom button',
  'Difference between CSS 100vh, 100svh, 100lvh, and 100dvh on mobile',
  'Classic 100vh tracks the large viewport (100lvh), pushing bottom buttons behind an expanded mobile address bar. 100svh locks to the small safe height, while 100dvh updates dynamically as the bar retracts.',
  'Is a full-height mobile screen hiding its bottom button under the URL bar? Replace 100vh with min-height: 100svh for stability or 100dvh when the layout should expand smoothly.',
  [P('Unit', '100vh / 100lvh|100svh|100dvh', 0), P('Browser URL bar', 'Expanded|Collapsed', 0)],
  (g, ui, collapsed) => {
    const px = 34;
    const py = 10;
    const pw = 110;
    const ph = 138;
    g.r(px, py, pw, ph, '#1f2942', 18, '#53668e', 1.6);

    const sx = px + 6;
    const sy = py + 6;
    const sw = pw - 12;
    const sh = ph - 12;
    const statusH = 10;
    const barH = collapsed ? 9 : 22;
    const avail = sh - statusH;
    const visH = avail - barH;
    const unitH = ui === 0 ? avail - 9 : ui === 1 ? avail - 22 : visH;
    const clipped = unitH > visH;
    const gap = visH - unitH;

    clip(g, sx, sy, sw, sh, () => {
      g.r(sx, sy, sw, sh, '#0c1220');
      // Status bar
      g.r(sx, sy, sw, statusH, '#141d33');
      g.r(sx + sw / 2 - 12, sy + 3, 24, 3.5, '#070b14', 2);

      // Page container
      const topY = sy + statusH;
      g.r(sx, topY, sw, unitH, fade(blue, 0.2));
      g.r(sx + 10, topY + 12, sw - 20, 6, fade(white, 0.35), 2);
      g.r(sx + 10, topY + 23, sw - 34, 4, fade(muted, 0.35), 2);
      g.r(sx + 10, topY + 33, sw - 20, 26, '#152038', 4, fade(blue, 0.35), 0.8);

      // Empty gap indicator for svh when collapsed
      if (gap > 0) {
        hatch(g, sx, topY + unitH, sw, gap, fade(gold, 0.5), 5);
      }

      // Fixed bottom CTA
      const ctaY = topY + unitH - 16;
      pill(g, sx + 10, ctaY, sw - 20, 13, 'Checkout', clipped ? pink : mint, ink, 7.2);

      // Browser URL bar overlay
      const barY = sy + sh - barH;
      g.r(sx, barY, sw, barH, '#1c2742d8');
      g.p(
        [
          [sx, barY],
          [sx + sw, barY],
        ],
        clipped ? pink : '#5b709c',
        1,
      );
      if (!collapsed) {
        g.r(sx + 14, barY + 6, sw - 28, 9, '#0e1526cc', 4.5, fade(muted, 0.35), 0.7);
      } else {
        g.r(sx + 30, barY + 3, sw - 60, 3, fade(muted, 0.45), 1.5);
      }
    }, 12);

    // Controls & readout
    const tone = clipped ? pink : gap > 0 ? gold : mint;
    segToggle(g, 166, 14, 240, 20, ['100vh / lvh', '100svh', '100dvh'], ui, [pink, gold, mint][ui], 8.2);
    segToggle(g, 166, 40, 240, 20, ['URL bar expanded', 'URL bar collapsed'], collapsed, blue, 8.2);

    card(g, 166, 68, 240, 74, fade(tone, 0.5), '#131b2e', 8);
    const verdict = clipped
      ? 'CTA clipped behind URL bar!'
      : gap > 0
        ? 'Safe, leaves empty gap'
        : ui === 2
          ? 'Matches visible viewport'
          : 'Fits cleanly (no gap)';
    pill(g, 180, 77, 212, 18, verdict, tone, ink, 8.4);

    const visPx = collapsed ? 812 : 732;
    const boxPx = ui === 0 ? 812 : ui === 1 ? 732 : visPx;
    tag(g, 286, 108, 'Box: ' + boxPx + ' px · Visible: ' + visPx + ' px', white, 'center', 220);
    const sub =
      ui === 0
        ? 'Locks to large viewport (bar hidden).'
        : ui === 1
          ? 'Locks to small viewport (zero jump).'
          : 'Resizes dynamically with URL bar.';
    g.txt(sub, 286, 126, muted, 8, 'center', 220);

    const uName = ['100vh/lvh', '100svh', '100dvh'][ui];
    return uName + ' · ' + (collapsed ? 'collapsed' : 'expanded') + ' → ' + (clipped ? 'clipped' : gap > 0 ? 'gap' : 'exact fit');
  },
  {
    tip: 'Pick a viewport unit or toggle the mobile URL bar state.',
    point: (x, y, oa, ob) => {
      if (x >= 166 && y <= 38) return [clamp(floor(((x - 166) / 240) * 3), 0, 2), ob];
      if (x >= 166 && y <= 64) return [oa, x < 286 ? 0 : 1];
      return [(oa + 1) % 3, ob];
    },
    actions: [
      ['Next unit', (a, b) => [(a + 1) % 3, b]],
      ['Toggle URL bar', (a, b) => [a, (b + 1) % 2]],
    ],
    links: 'safe-area-insets mobile-first-indexing',
  },
);

// 5. Safe-Area Insets
add(
  'Safe-Area Insets|env safe-area-inset|notch safe area|viewport-fit cover',
  'Keep headers and bottom buttons clear of phone notches and home indicators',
  'How to use env(safe-area-inset-top) and viewport-fit=cover on iPhone',
  'Full-bleed mobile screens cut into content with rounded corners, notches, and the home indicator. Enabling viewport-fit=cover and padding with env(safe-area-inset-*) pushes controls inside the unobstructed zone.',
  'Are top icons or bottom buttons overlapping the notch or home bar? Add viewport-fit=cover and pad fixed edges using env(safe-area-inset-top/bottom/left/right).',
  [P('Inset padding', 'None (edge-to-edge)|env(safe-area-inset-*)', 0), P('Orientation', 'Portrait|Landscape', 0)],
  (g, safe, land) => {
    segToggle(g, 14, 8, 232, 19, ['None (edge-to-edge)', 'env(safe-area-*)'], safe, safe ? mint : pink, 8.2);
    segToggle(g, 256, 8, 150, 19, ['Portrait', 'Landscape'], land, blue, 8.2);

    const tone = safe ? mint : pink;
    if (!land) {
      // Portrait phone
      const bx = 86;
      const by = 34;
      const bw = 88;
      const bh = 112;
      g.r(bx, by, bw, bh, '#1f2942', 16, '#53668e', 1.5);
      const sx = bx + 5;
      const sy = by + 5;
      const sw = bw - 10;
      const sh = bh - 10;
      const topIn = safe ? 14 : 1;
      const botIn = safe ? 11 : 1;

      clip(g, sx, sy, sw, sh, () => {
        g.r(sx, sy, sw, sh, '#0d1424');
        if (safe) {
          hatch(g, sx, sy, sw, topIn, fade(mint, 0.35), 5);
          hatch(g, sx, sy + sh - botIn, sw, botIn, fade(mint, 0.35), 5);
        }
        // Top nav
        g.r(sx + 6, sy + topIn + 3, sw - 12, 14, '#1b2844', 4);
        g.txt('Home', sx + sw / 2, sy + topIn + 10, safe ? white : pink, 7.6, 'center', sw - 18);
        // Body
        g.r(sx + 8, sy + topIn + 23, sw - 16, sh - topIn - botIn - 44, fade(blue, 0.14), 4);
        // Bottom CTA
        pill(g, sx + 10, sy + sh - botIn - 15, sw - 20, 13, 'Continue', safe ? mint : pink, ink, 7);
        // Notch & home indicator
        g.r(sx + sw / 2 - 14, sy + 2.5, 28, 6, '#05070e', 3, safe ? null : pink, 1);
        g.r(sx + sw / 2 - 15, sy + sh - 5, 30, 2.8, safe ? white : pink, 1.4);
      }, 11);
    } else {
      // Landscape phone
      const bx = 26;
      const by = 45;
      const bw = 206;
      const bh = 90;
      g.r(bx, by, bw, bh, '#1f2942', 16, '#53668e', 1.5);
      const sx = bx + 5;
      const sy = by + 5;
      const sw = bw - 10;
      const sh = bh - 10;
      const sideIn = safe ? 16 : 2;
      const botIn = safe ? 10 : 1;

      clip(g, sx, sy, sw, sh, () => {
        g.r(sx, sy, sw, sh, '#0d1424');
        if (safe) {
          hatch(g, sx, sy, sideIn, sh, fade(mint, 0.35), 5);
          hatch(g, sx + sw - 12, sy, 12, sh, fade(mint, 0.35), 5);
          hatch(g, sx, sy + sh - botIn, sw, botIn, fade(mint, 0.35), 5);
        }
        // Left nav item & right content
        g.r(sx + sideIn + 2, sy + 8, 42, sh - botIn - 14, '#1b2844', 4);
        g.txt('Menu', sx + sideIn + 23, sy + 28, safe ? white : pink, 7.6, 'center', 34);
        g.r(sx + sideIn + 50, sy + 8, sw - sideIn - (safe ? 66 : 56), sh - botIn - 32, fade(blue, 0.14), 4);
        pill(g, sx + sideIn + 50, sy + sh - botIn - 18, sw - sideIn - (safe ? 66 : 56), 14, 'Continue', safe ? mint : pink, ink, 7.2);
        // Side notch & bottom home indicator
        g.r(sx + 2.5, sy + sh / 2 - 14, 6, 28, '#05070e', 3, safe ? null : pink, 1);
        g.r(sx + sw / 2 - 26, sy + sh - 4.8, 52, 2.8, safe ? white : pink, 1.4);
      }, 11);
    }

    card(g, 248, 36, 158, 108, fade(tone, 0.5), '#131b2e', 8);
    pill(g, 260, 46, 134, 18, safe ? 'Clear of hardware' : 'Blocked by notch!', tone, ink, 8.2);
    tag(g, 327, 78, 'viewport-fit=cover', muted, 'center', 142);
    const insets = !safe
      ? 'all insets: 0 px'
      : land
        ? 'sides: 44 · bot: 21 px'
        : 'top: 59 · bot: 34 px';
    tag(g, 327, 96, insets, safe ? mint : pink, 'center', 142);
    g.txt(safe ? 'Shaded bands stay clear.' : 'Controls sit behind cutout.', 327, 120, muted, 7.8, 'center', 140);

    return (safe ? 'env() insets' : 'No insets') + ' · ' + (land ? 'landscape' : 'portrait') + ' (' + insets + ')';
  },
  {
    tip: 'Toggle safe-area inset padding or rotate between portrait and landscape.',
    point: (x, y, oa, ob) => {
      if (y <= 32) {
        if (x < 250) return [x < 130 ? 0 : 1, ob];
        return [oa, x < 331 ? 0 : 1];
      }
      return [(oa + 1) % 2, ob];
    },
    actions: [
      ['Toggle env()', (a, b) => [(a + 1) % 2, b]],
      ['Rotate phone', (a, b) => [a, (b + 1) % 2]],
    ],
    links: 'viewport-units touch-target',
  },
);

// 6. Logical Properties
add(
  'Logical Properties|margin-inline|padding-block|RTL layout',
  'Automatically mirror margins, padding, and accent borders for RTL languages',
  'Why CSS margin-inline-start and border-inline-start replace left and right',
  'Physical properties like border-left stay pinned to the physical left edge in right-to-left languages. Logical properties like border-inline-start follow the writing direction and mirror automatically.',
  'Does a callout border or indent stay stranded on the wrong side in RTL? Replace left/right with inline-start/inline-end and top/bottom with block-start/block-end.',
  [P('Direction', 'LTR (English)|RTL (Arabic)', 1), P('CSS properties', 'Physical (left/right)|Logical (inline-start)', 1)],
  (g, rtl, logical) => {
    segToggle(g, 14, 8, 176, 19, ['LTR (English)', 'RTL (Arabic)'], rtl, blue, 8.2);
    segToggle(g, 200, 8, 206, 19, ['Physical (left)', 'Logical (start)'], logical, logical ? mint : pink, 8.2);

    const cx = 30;
    const cy = 38;
    const cw = 360;
    const ch = 76;
    const accentRight = logical && rtl;
    const matched = logical || !rtl;
    const tone = matched ? mint : pink;

    card(g, cx, cy, cw, ch, fade(tone, 0.55), '#131b2e', 8);

    // Accent strip + padding band
    if (accentRight) {
      g.r(cx + cw - 7, cy + 1, 6, ch - 2, tone, [0, 7, 7, 0]);
      hatch(g, cx + cw - 23, cy + 1, 16, ch - 2, fade(tone, 0.28), 5);
    } else {
      g.r(cx + 1, cy + 1, 6, ch - 2, tone, [7, 0, 0, 7]);
      hatch(g, cx + 7, cy + 1, 16, ch - 2, fade(tone, 0.28), 5);
    }

    // Text aligned to reading start
    if (!rtl) {
      g.d(cx + 38, cy + 25, 6, tone);
      g.txt('dir="ltr" · Heads up', cx + 52, cy + 25, white, 9.8, 'left', 260);
      g.txt('Reading flows left to right across the card.', cx + 32, cy + 44, muted, 8.4, 'left', 290);
      tag(g, cx + 32, cy + 61, 'inline-start →', blue, 'left', 140);
    } else {
      g.d(cx + cw - 38, cy + 25, 6, tone);
      g.txt('Heads up · dir="rtl"', cx + cw - 52, cy + 25, white, 9.8, 'right', 260);
      g.txt('Reading flows right to left across the card.', cx + cw - 32, cy + 44, muted, 8.4, 'right', 290);
      tag(g, cx + cw - 32, cy + 61, '← inline-start', blue, 'right', 140);
    }

    pill(
      g,
      30,
      124,
      190,
      20,
      logical ? 'border-inline-start: 4px' : 'border-left: 4px',
      fade(muted, 0.2),
      white,
      8.2,
    );
    pill(
      g,
      228,
      124,
      162,
      20,
      matched ? 'Mirrors with ' + (rtl ? 'RTL' : 'LTR') : 'Stranded on left edge!',
      tone,
      ink,
      8.2,
    );

    return (rtl ? 'RTL' : 'LTR') + ' + ' + (logical ? 'logical' : 'physical') + ' → ' + (matched ? 'aligned' : 'wrong edge');
  },
  {
    tip: 'Switch LTR/RTL direction or physical/logical properties.',
    point: (x, y, oa, ob) => {
      if (y <= 32) {
        if (x < 194) return [x < 102 ? 0 : 1, ob];
        return [oa, x < 303 ? 0 : 1];
      }
      return [oa, (ob + 1) % 2];
    },
    actions: [
      ['Toggle LTR/RTL', (a, b) => [(a + 1) % 2, b]],
      ['Toggle property', (a, b) => [a, (b + 1) % 2]],
    ],
    links: 'box-model alignment',
  },
);

// 7. Text Wrapping
function greedyLines(words, maxW) {
  const ww = (s) => s.length * 6.1 + 2;
  const sp = 4.2;
  const out = [];
  let cur = [];
  let w = 0;
  for (const word of words) {
    const next = ww(word);
    if (cur.length && w + sp + next > maxW) {
      out.push({ words: cur, w });
      cur = [word];
      w = next;
    } else {
      w += (cur.length ? sp : 0) + next;
      cur.push(word);
    }
  }
  if (cur.length) out.push({ words: cur, w });
  return out;
}

function balancedLines(words, maxW) {
  const base = greedyLines(words, maxW);
  const k = base.length;
  if (k <= 1) return base;
  let lo = 60;
  let hi = maxW;
  let best = base;
  for (let i = 0; i < 12; i++) {
    const mid = (lo + hi) / 2;
    const trial = greedyLines(words, mid);
    if (trial.length <= k) {
      best = trial;
      hi = mid;
    } else {
      lo = mid;
    }
  }
  return best;
}

add(
  'Text Wrapping|text-wrap balance|text-wrap pretty|orphan word',
  'Avoid a single lonely word stranded on the last line of a heading',
  'Difference between CSS text-wrap balance and text-wrap pretty',
  'Default wrapping packs every line greedily and often drops one orphan word onto the end. text-wrap: balance equalizes line widths for short headings, while text-wrap: pretty avoids orphans at the end of longer copy.',
  'Do hero headings or card titles end with a single orphan word? Apply text-wrap: balance to short headings and text-wrap: pretty to body paragraphs.',
  [P('text-wrap', 'wrap (default)|balance|pretty', 1), R('Column width', 160, 290, 220, 'px', 10)],
  (g, mode, w) => {
    const tones = [pink, mint, blue];
    const tone = tones[mode];
    segToggle(g, 14, 8, 250, 19, ['wrap (default)', 'balance', 'pretty'], mode, tone, 8.2);
    pill(g, 276, 8, 130, 19, 'width: ' + w + ' px', fade(muted, 0.2), white, 8.2);

    const words = ['Build', 'fast', 'web', 'layouts', 'that', 'feel', 'calm', 'and', 'clean', 'today.'];
    const innerW = w - 20;
    let lines;
    if (mode === 0) lines = greedyLines(words, innerW);
    else if (mode === 1) lines = balancedLines(words, innerW);
    else {
      lines = greedyLines(words, innerW);
      const last = lines[lines.length - 1];
      const prev = lines[lines.length - 2];
      if (prev && last.words.length === 1 && prev.words.length >= 3) {
        const moved = prev.words.pop();
        last.words.unshift(moved);
        prev.w = greedyLines(prev.words, 999)[0].w;
        last.w = greedyLines(last.words, 999)[0].w;
      }
    }

    const cx = 24;
    const cy = 36;
    const ch = 92;
    const orphan = lines.length > 1 && lines[lines.length - 1].words.length === 1;
    card(g, cx, cy, w, ch, orphan ? pink : fade(tone, 0.5), '#131b2e', 8);

    const step = Math.min(18, (ch - 18) / Math.max(1, lines.length));
    const startY = cy + (ch - lines.length * step) / 2 + step / 2;
    lines.forEach((ln, i) => {
      const isOrphan = i === lines.length - 1 && orphan;
      const ly = startY + i * step;
      const bw = Math.min(innerW, ln.w + 8);
      g.r(cx + 10, ly - 6.5, bw, 13, fade(isOrphan ? pink : tone, isOrphan ? 0.3 : 0.14), 3);
      g.txt(ln.words.join(' '), cx + 14, ly, isOrphan ? pink : white, 9.2, 'left', innerW - 6);
      if (isOrphan && bw + 44 < innerW) {
        pill(g, cx + 14 + bw, ly - 5.5, 38, 11, 'orphan', pink, ink, 6.8);
      }
    });
    handle(g, cx + w, cy + ch / 2, tone);

    const widths = lines.map((l) => l.w);
    const rag = Math.round(Math.max(...widths) - Math.min(...widths));
    card(g, 330, 36, 76, 92, '#344260', '#101728', 8);
    g.txt('Lines', 368, 49, muted, 7.6, 'center', 64);
    g.txt(String(lines.length), 368, 61, white, 10, 'center', 64);
    g.txt('Rag', 368, 77, muted, 7.6, 'center', 64);
    g.txt(rag + ' px', 368, 89, orphan ? pink : tone, 9.2, 'center', 64);
    tag(g, 368, 111, mode === 1 ? '≤ 6 lines' : mode === 2 ? 'paragraphs' : 'greedy', muted, 'center', 68);

    const note =
      mode === 0
        ? 'Greedy wrap packs earlier lines full (can drop an orphan).'
        : mode === 1
          ? 'Balance evens out widths (best for headings ≤ 6 lines).'
          : 'Pretty avoids single-word tails on longer paragraphs.';
    g.txt(note, 210, 142, orphan ? pink : muted, 8, 'center', 392);
    return ['wrap', 'balance', 'pretty'][mode] + ' · ' + lines.length + ' lines · rag ' + rag + 'px' + (orphan ? ' (orphan)' : '');
  },
  {
    tip: 'Switch text-wrap mode above, or drag the card handle sideways to change column width.',
    point: (x, y) => {
      if (y <= 30 && x <= 268) return [clamp(floor(((x - 14) / 250) * 3), 0, 2), null];
      return [null, clamp(x - 24, 160, 290)];
    },
    actions: [
      ['Next mode', (a, b) => [(a + 1) % 3, b]],
      ['Orphan width (180)', (_, b) => [0, b === 180 ? 220 : 180]],
    ],
    links: 'widows-and-orphans line-length line-clamping',
  },
);

// 8. Word Overflow
function chunkStr(s, n) {
  const out = [];
  for (let i = 0; i < s.length; i += n) out.push(s.slice(i, i + n));
  return out;
}

function hyphenWrap(maxChars) {
  const lines = [];
  const head = 'Check';
  const prefix = 'https://ex.co/';
  const parts = [
    ['inter', true],
    ['nation', true],
    ['al', true],
    ['iza', true],
    ['tion', false],
  ];
  let cur = head;
  if (cur.length + 1 + prefix.length <= maxChars) cur += ' ' + prefix;
  else {
    lines.push(cur);
    cur = prefix;
  }
  for (const [seg, hasNext] of parts) {
    const need = seg.length + (hasNext ? 1 : 0);
    if (cur.length + need <= maxChars) {
      cur += seg;
    } else {
      lines.push(cur.endsWith('/') ? cur : cur + '-');
      cur = seg;
    }
  }
  lines.push(cur);
  return lines;
}

add(
  'Word Overflow|overflow-wrap|word-break|hyphens',
  'Prevent a long URL or unbroken word from spilling out of a narrow card',
  'Difference between overflow-wrap break-word, word-break break-all, and hyphens',
  'Normal wrapping only breaks at spaces, so long URLs overflow narrow boxes. overflow-wrap breaks only tokens that cannot fit alone, word-break: break-all snaps anywhere, and hyphens: auto breaks at syllables.',
  'Could user-generated URLs or long words punch past a card border? Add overflow-wrap: anywhere (or break-word) and avoid break-all for normal prose.',
  [P('Wrapping rule', 'normal|overflow-wrap|word-break: break-all|hyphens: auto', 1), R('Card width', 110, 210, 140, 'px', 10)],
  (g, mode, w) => {
    const labels = ['normal', 'overflow-wrap', 'break-all', 'hyphens: auto'];
    const tones = [pink, mint, gold, blue];
    const tone = tones[mode];
    segToggle(g, 14, 8, 392, 19, labels, mode, tone, 8);

    const cx = 24;
    const cy = 38;
    const ch = 84;
    const cw = 5.3;
    const maxChars = Math.max(12, floor((w - 16) / cw));
    const url = 'https://ex.co/internationalization';
    const full = 'Check ' + url;

    let lines;
    if (mode === 0) lines = ['Check', url];
    else if (mode === 1) lines = ['Check', ...chunkStr(url, maxChars)];
    else if (mode === 2) lines = chunkStr(full, maxChars);
    else lines = hyphenWrap(maxChars);

    const maxLinePx = Math.max(...lines.map((l) => l.length * cw));
    const overflow = maxLinePx > w - 12;

    card(g, cx, cy, w, ch, overflow ? pink : fade(tone, 0.55), '#131b2e', 7);
    if (overflow) {
      hatch(g, cx + w, cy + 20, maxLinePx + 14 - w, 24, fade(pink, 0.3), 5);
      dashLine(g, cx + w, cy, cx + w, cy + ch, pink, 1.3, [3, 2]);
    }

    lines.slice(0, 4).forEach((ln, i) => {
      const ly = cy + 18 + i * 16;
      const isOver = ln.length * cw > w - 12;
      g.txt(ln, cx + 8, ly, isOver ? pink : white, 8.6, 'left', 222, 'monospace');
    });
    handle(g, cx + w, cy + ch / 2, overflow ? pink : tone);

    // Right status panel (clear of max card 234 and overflow ~218)
    card(g, 258, 38, 148, 84, fade(tone, 0.45), '#101728', 8);
    const badge = ['Overflows card!', 'Breaks long token', 'Snaps anywhere', 'Soft hyphens'][mode];
    pill(g, 268, 48, 128, 17, badge, overflow ? pink : tone, ink, 8);
    tag(g, 332, 79, 'card: ' + w + ' px', white, 'center', 132);
    const sub = ['Only splits at spaces', 'Keeps "Check" intact', 'Can split normal words', 'Needs lang="en"'][mode];
    g.txt(sub, 332, 99, muted, 7.8, 'center', 132);

    const css = [
      'overflow-wrap: normal',
      'overflow-wrap: break-word',
      'word-break: break-all',
      'hyphens: auto',
    ][mode];
    tag(g, 210, 140, css + ' · ' + lines.length + ' lines', overflow ? pink : tone, 'center', 390);
    return labels[mode] + ' @ ' + w + 'px' + (overflow ? ' (overflows!)' : ' (' + lines.length + ' lines)');
  },
  {
    tip: 'Pick a wrapping rule above, or drag the card right edge to resize.',
    point: (x, y) => {
      if (y <= 32) return [clamp(floor(((x - 14) / 392) * 4), 0, 3), null];
      return [null, clamp(x - 24, 110, 210)];
    },
    actions: [
      ['Next rule', (a, b) => [(a + 1) % 4, b]],
      ['Narrow (110 px)', (a) => [a, 110]],
    ],
    links: 'text-wrapping line-clamping',
  },
);

// 9. OKLCH Color Space
add(
  'OKLCH Color Space|OKLCH|perceptual uniformity|Display P3',
  'Pick colors at the same lightness that actually look equally bright to human eyes',
  'Why OKLCH lightness stays consistent across hues unlike HSL',
  'HSL holds numerical lightness constant while perceived luminance swings wildly between bright yellow and dark blue. OKLCH models human vision so matching L values look evenly bright across every hue.',
  'Do tinted tags or chart series clash in brightness even at the same HSL lightness? Define palettes in OKLCH so contrast stays predictable when rotating hue.',
  [P('Color model', 'HSL|OKLCH', 1), R('Lightness', 35, 80, 65, '%', 5)],
  (g, isOklch, lightPct) => {
    const L = lightPct / 100;
    const hues = [0, 60, 120, 180, 240, 300];
    const samples = hues.map((h) => {
      let lr;
      let lg;
      let lb;
      let sr;
      let sg;
      let sb;
      if (isOklch) {
        [lr, lg, lb] = oklchGamutRgb(L, 0.16, h);
        [sr, sg, sb] = [toSrgb(lr), toSrgb(lg), toSrgb(lb)];
      } else {
        [sr, sg, sb] = hslToRgb(h, 0.85, L);
        [lr, lg, lb] = [toLinear(sr), toLinear(sg), toLinear(sb)];
      }
      const Y = clamp(0.2126 * lr + 0.7152 * lg + 0.0722 * lb);
      return { h, hex: shade(sr * 255, sg * 255, sb * 255), Y };
    });

    const ys = samples.map((s) => s.Y);
    const meanY = ys.reduce((a, b) => a + b, 0) / ys.length;
    const spread = Math.round((Math.max(...ys) - Math.min(...ys)) * 100);
    const flatEnough = spread <= 8;

    segToggle(
      g,
      14,
      8,
      230,
      19,
      ['HSL (L ' + lightPct + '%)', 'OKLCH (L ' + L.toFixed(2) + ')'],
      isOklch,
      isOklch ? mint : gold,
      8.2,
    );
    pill(
      g,
      256,
      8,
      150,
      19,
      'Y spread: ' + spread + ' pts',
      flatEnough ? mint : pink,
      ink,
      8.2,
    );

    const sw = 56;
    const gap = 8;
    const x0 = 22;
    const chartTop = 94;
    const chartH = 42;
    const chartBot = chartTop + chartH;

    samples.forEach((s, i) => {
      const sx = x0 + i * (sw + gap);
      g.r(sx, 34, sw, 36, s.hex, 6, fade(white, 0.25), 0.9);
      g.txt(s.h + '°', sx + sw / 2, 52, s.Y > 0.34 ? ink : white, 8.8, 'center', sw - 8);

      // Grayscale luminance strip
      const gray = toSrgb(s.Y) * 255;
      g.r(sx, 75, sw, 11, shade(gray), 3, fade(white, 0.18), 0.7);

      // Luminance bar
      const bh = Math.max(2, s.Y * chartH);
      g.r(sx + 8, chartTop, sw - 16, chartH, '#141d32', 3);
      g.r(sx + 8, chartBot - bh, sw - 16, bh, isOklch ? mint : gold, 3);
      g.txt(Math.round(s.Y * 100) + '%', sx + sw / 2, 144, muted, 7.8, 'center', sw - 4);
    });

    const meanYPos = chartBot - meanY * chartH;
    dashLine(g, x0, meanYPos, x0 + 6 * sw + 5 * gap, meanYPos, fade(white, 0.65), 1.1, [3, 3]);

    return (isOklch ? 'OKLCH L=' + L.toFixed(2) : 'HSL L=' + lightPct + '%') + ' · luminance spread ' + spread + ' pts';
  },
  {
    tip: 'Switch HSL / OKLCH at top, or drag sideways across the swatches to change lightness.',
    point: (x, y) => {
      if (y <= 30 && x <= 248) return [x < 129 ? 0 : 1, null];
      return [null, clamp(35 + ((x - 22) / 376) * 45, 35, 80)];
    },
    actions: [
      ['Toggle model', (a, b) => [(a + 1) % 2, b]],
      ['L = 55%', (a) => [a, 55]],
    ],
    links: 'css-color-mix perceptual-color-scales text-contrast',
  },
);

// 10. Scrollbar Gutter
add(
  'Scrollbar Gutter|scrollbar-gutter stable|layout shift on scroll',
  'Stop a centered page or modal from jumping sideways when the scrollbar appears',
  'Prevent horizontal layout shift with CSS scrollbar-gutter: stable',
  'With scrollbar-gutter: auto, adding a classic scrollbar shrinks the viewport width and shifts centered content sideways. Setting scrollbar-gutter: stable reserves that track even when content is short.',
  'Does opening a taller tab or modal make the centered header jump left? Add scrollbar-gutter: stable on the scrolling container so the track width stays reserved.',
  [P('scrollbar-gutter', 'auto (default)|stable', 0), P('Content height', 'Short (no bar)|Tall (scrollable)', 1)],
  (g, stable, tall) => {
    segToggle(g, 14, 8, 210, 19, ['auto (default)', 'stable'], stable, stable ? mint : pink, 8.2);
    segToggle(g, 234, 8, 172, 19, ['Short (no bar)', 'Tall (scrollable)'], tall, blue, 8.2);

    const fx = 24;
    const fy = 36;
    const fw = 228;
    const fh = 104;
    const barW = 14;
    const hasGutter = stable || tall;
    const contentW = fw - (hasGutter ? barW : 0);
    const refCx = fx + (stable ? (fw - barW) / 2 : fw / 2);
    const curCx = fx + contentW / 2;
    const shifted = Math.round(refCx - curCx);
    const tone = shifted ? pink : mint;

    card(g, fx, fy, fw, fh, '#42547a', '#101728', 7);

    // Scrollbar gutter track
    if (tall) {
      g.r(fx + fw - barW, fy + 1, barW - 1, fh - 2, '#1a243b', [0, 6, 6, 0]);
      g.r(fx + fw - barW + 3, fy + 10, barW - 7, 36, blue, 3.5);
    } else if (stable) {
      hatch(g, fx + fw - barW, fy + 1, barW - 1, fh - 2, fade(mint, 0.32), 5);
      dashLine(g, fx + fw - barW, fy + 1, fx + fw - barW, fy + fh - 1, fade(mint, 0.6), 1, [2, 2]);
    }

    // Centered column content
    const colW = 128;
    pill(g, curCx - 48, fy + 14, 96, 18, 'Settings', tone, ink, 8.6);
    const barCount = tall ? 5 : 2;
    for (let i = 0; i < barCount; i++) {
      g.r(curCx - colW / 2, fy + 40 + i * 11, colW - (i % 2) * 18, 6, '#263452', 3);
    }

    // Reference and shifted centerlines
    dashLine(g, refCx, fy + 2, refCx, fy + fh - 2, fade(white, 0.65), 1, [3, 3]);
    if (shifted) {
      g.p(
        [
          [curCx, fy + 6],
          [curCx, fy + fh - 6],
        ],
        pink,
        1.2,
      );
      pill(g, curCx - 50, fy + 100 - 20, 100, 15, '← shifted ' + shifted + ' px', pink, ink, 7.2);
    }

    // Right info card
    card(g, 266, 36, 138, 104, fade(tone, 0.5), '#131b2e', 8);
    pill(g, 278, 46, 114, 18, shifted ? shifted + ' px shift!' : '0 px shift', tone, ink, 8.5);
    tag(g, 335, 78, 'content: ' + contentW + ' px', white, 'center', 124);
    tag(g, 335, 94, 'gutter: ' + (hasGutter ? '14 px' : '0 px'), hasGutter ? (stable ? mint : blue) : muted, 'center', 124);
    g.txt(stable ? 'Track pre-reserved.' : shifted ? 'Center jumped left.' : 'No track yet.', 335, 118, muted, 7.8, 'center', 124);

    return (stable ? 'stable' : 'auto') + ' · ' + (tall ? 'tall' : 'short') + ' → ' + shifted + 'px shift';
  },
  {
    tip: 'Switch scrollbar-gutter or content height to test horizontal layout shift.',
    point: (x, y, oa, ob) => {
      if (y <= 32) {
        if (x < 228) return [x < 119 ? 0 : 1, ob];
        return [oa, x < 320 ? 0 : 1];
      }
      return [oa, (ob + 1) % 2];
    },
    actions: [
      ['Toggle gutter', (a, b) => [(a + 1) % 2, b]],
      ['Toggle height', (a, b) => [a, (b + 1) % 2]],
    ],
    links: 'layout-shift cumulative-layout-shift overscroll-behavior',
  },
);
