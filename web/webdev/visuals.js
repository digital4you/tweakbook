import {
  collection,
  R,
  P,
  percent,
  clamp,
  mix,
  fade,
  shade,
  handle,
  clip,
  card,
  pill,
  segToggle,
  meter,
  tag,
  dashLine,
  white,
  muted,
  mint,
  gold,
  blue,
  pink,
  lilac,
  ink,
  tau,
  sin,
  cos,
} from './kit.js';

const add = collection('web', 'Modern CSS & visuals');

const STAGE = '#0d1322';

function srgbToLinear(c) {
  return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
}

function linearToSrgb(c) {
  const v = Math.max(0, c);
  return v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055;
}

function hexToRgb(hex) {
  return [parseInt(hex.slice(1, 3), 16), parseInt(hex.slice(3, 5), 16), parseInt(hex.slice(5, 7), 16)];
}

function rgbToOklch([r8, g8, b8]) {
  const r = srgbToLinear(r8 / 255);
  const g = srgbToLinear(g8 / 255);
  const b = srgbToLinear(b8 / 255);
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  const L = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s;
  const A = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
  const B = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
  return [L, Math.hypot(A, B), Math.atan2(B, A)];
}

function oklchToRgb([L, C, H]) {
  const A = C * cos(H);
  const B = C * sin(H);
  const l = (L + 0.3963377774 * A + 0.2158037573 * B) ** 3;
  const m = (L - 0.1055613458 * A - 0.0638541728 * B) ** 3;
  const s = (L - 0.0894841775 * A - 1.291485548 * B) ** 3;
  const r = 4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s;
  const g = -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s;
  const b = -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s;
  return [linearToSrgb(r) * 255, linearToSrgb(g) * 255, linearToSrgb(b) * 255];
}

function mixColors(hexA, hexB, t, useOklch) {
  const a = hexToRgb(hexA);
  const b = hexToRgb(hexB);
  const rgb = useOklch
    ? (() => {
        const [L1, C1, H1] = rgbToOklch(a);
        const [L2, C2, H2] = rgbToOklch(b);
        const dH = ((H2 - H1 + Math.PI * 3) % tau) - Math.PI;
        return oklchToRgb([mix(L1, L2, t), mix(C1, C2, t), H1 + dH * t]);
      })()
    : [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)];
  return { rgb, hex: shade(rgb[0], rgb[1], rgb[2]) };
}

// 1. Anchor Positioning
add(
  'Anchor Positioning|CSS anchor positioning|anchor-name|position-try',
  'Keep a tooltip or popover pinned to its trigger without clipping off-screen',
  'Anchor a floating menu to a button in CSS and flip it near viewport edges',
  'CSS anchor positioning tethers a floating element directly to a named trigger using anchor-name and position-area. Adding position-try-fallbacks lets the browser flip the popup automatically when it would overflow the viewport.',
  'Does the anchored popover flip cleanly when the trigger nears the viewport edge? Declare anchor-name and position-area with position-try-fallbacks: flip-block instead of manual JavaScript measurements.',
  [R('Anchor Y', 26, 126, 46, 'px', 5), P('position-try', 'None (clips)|flip-block', 1)],
  (g, anchorY, flipOn) => {
    const vx = 24;
    const vy = 14;
    const vw = 372;
    const vh = 130;
    const by = 152 - anchorY;
    const bx = 178;
    const bw = 64;
    const bh = 22;
    const pw = 96;
    const ph = 40;
    const px = 210 - pw / 2;
    const belowY = by + bh / 2 + 5;
    const wouldClip = belowY + ph > vy + vh;
    const flipped = wouldClip && flipOn === 1;
    const clipped = wouldClip && flipOn === 0;
    const py = flipped ? by - bh / 2 - 5 - ph : belowY;
    const tone = clipped ? pink : flipped ? mint : blue;

    card(g, vx, vy, vw, vh, fade(tone, 0.55), '#101728', 8);
    // Faint vertical guide track on the right of the trigger
    dashLine(g, 146, vy + 10, 146, vy + vh - 10, fade(muted, 0.25), 1, [2, 3]);
    dashLine(g, 146, by, bx - 4, by, fade(blue, 0.5), 1, [2, 2]);
    g.txt('Viewport', vx + 10, vy + 11, muted, 8.5, 'left', 70);
    tag(g, 134, by, 'y:' + anchorY + 'px', blue, 'right', 48);

    // Draw popover clipped inside viewport frame
    clip(g, vx, vy, vw, vh, () => {
      // Safe flip boundary indicator line
      const limitY = vy + vh - bh / 2 - 5 - ph;
      dashLine(g, vx + 4, limitY, vx + vw - 4, limitY, fade(gold, 0.3), 1, [4, 4]);

      // Connector arrow
      if (flipped) {
        g.arrow(210, by - bh / 2 - 1, 210, py + ph + 1, mint);
      } else {
        g.arrow(210, by + bh / 2 + 1, 210, py - 1, clipped ? pink : blue);
      }

      // Popover card
      g.r(px, py, pw, ph, '#1b2640', 6, tone, 1.4);
      g.txt('Quick tip', px + pw / 2, py + 13, white, 9.5, 'center', pw - 10);
      tag(g, px + pw / 2, py + 28, flipped ? 'area: top' : 'area: bottom', tone, 'center', pw - 10);
    }, 8);

    // Show clipped cut-off edge warning just below viewport if clipped
    if (clipped) {
      g.p(
        [
          [px - 2, vy + vh],
          [px + pw + 2, vy + vh],
        ],
        pink,
        2.2,
      );
      g.r(px + 6, vy + vh + 1, pw - 12, 6, fade(pink, 0.25), 2, fade(pink, 0.6), 0.8);
    }

    // Draggable anchor button
    g.r(bx, by - bh / 2, bw, bh, blue, 6);
    g.txt('Info', 210, by + 0.3, ink, 10, 'center', bw - 10);
    handle(g, 146, by, blue);

    // Top-right toggle & status badge inside viewport
    segToggle(g, 266, vy + 7, 122, 18, ['None', 'flip-block'], flipOn, flipOn ? mint : pink, 8);
    const badgeY = clamp(py + ph / 2, vy + 38, vy + vh - 16);
    const statusText = clipped ? 'Clipped!' : flipped ? 'Flipped top' : 'Fits bottom';
    pill(g, 286, badgeY - 9, 98, 18, statusText, fade(tone, 0.2), tone, 8.5, fade(tone, 0.65));

    return (
      'Anchor Y ' +
      anchorY +
      ' px · ' +
      (clipped ? 'clipped below viewport' : flipped ? 'flipped above anchor' : 'placed below anchor')
    );
  },
  {
    tip: 'Drag vertically to move the Info trigger, or click the toggle at top right.',
    point: (x, y, _oa, ob) => {
      if (x >= 266 && x <= 388 && y >= 16 && y <= 44) {
        return [null, x < 327 ? 0 : 1];
      }
      return [clamp(152 - y, 26, 126), ob];
    },
    actions: [
      ['Near bottom', (a, b) => [36, b]],
      ['Near top', (a, b) => [106, b]],
      [(a, b) => (b ? 'Disable flip' : 'Enable flip-block'), (a, b) => [a, 1 - b]],
    ],
    links: 'popover-api tooltip css-positioning',
  },
);

// 2. Popover API
add(
  'Popover API|HTML popover|top layer|light dismiss',
  'Render dropdowns and menus above every container without z-index battles',
  'Prevent a dropdown menu from being clipped by overflow hidden using HTML popover',
  'The HTML popover attribute promotes a floating element into the browser top layer above all stacking contexts and overflow clips. It also adds built-in Escape and outside-click light dismiss.',
  'Is the menu safe from ancestor overflow clipping and sibling z-index rules? Use the native popover attribute with popovertarget so the browser manages the top layer and light dismiss.',
  [P('Implementation', 'Div + z-index|Native popover', 1), P('Parent container', 'overflow: hidden|Normal', 0)],
  (g, native, normal) => {
    const hidden = normal === 0;
    const clipped = !native && hidden;
    const buried = !native && !hidden;
    const tone = native ? mint : pink;

    // Top controls
    segToggle(g, 16, 10, 188, 19, ['Div + z-index', 'Native popover'], native, tone, 8.2);
    segToggle(g, 214, 10, 190, 19, ['overflow: hidden', 'Normal'], normal, hidden ? gold : blue, 8.2);

    // Parent card (left)
    const cx = 24;
    const cy = 40;
    const cw = 186;
    const ch = 78;
    card(g, cx, cy, cw, ch, hidden ? fade(gold, 0.75) : fade(muted, 0.55), '#131c31', 7);
    if (hidden) {
      g.r(cx, cy, cw, ch, null, 7, fade(gold, 0.6), 1.1);
    }
    tag(g, cx + 8, cy + 12, hidden ? '.card (overflow: hidden)' : '.card (overflow: visible)', hidden ? gold : muted, 'left', cw - 16);

    // Trigger button inside card
    pill(g, cx + 92, cy + 28, 78, 19, 'Actions ▾', blue, ink, 8.5);
    g.r(cx + 12, cy + 32, 68, 6, fade(muted, 0.25), 3);
    g.r(cx + 12, cy + 44, 54, 6, fade(muted, 0.18), 3);

    // Menu geometry (straddles card bottom/right into sibling header zone)
    const mx = 128;
    const my = 91;
    const mw = 132;
    const mh = 54;
    const drawMenu = (borderColor) => {
      g.r(mx, my, mw, mh, '#1c2844', 6, borderColor, 1.5);
      g.txt('Rename item', mx + 10, my + 12, white, 8.5, 'left', mw - 20);
      g.r(mx + 6, my + 20, mw - 12, 14, fade(borderColor, 0.18), 3);
      g.txt('Duplicate', mx + 10, my + 27, borderColor, 8.5, 'left', mw - 20);
      g.txt('Archive', mx + 10, my + 42, muted, 8.5, 'left', mw - 20);
    };

    // If clipped, draw menu INSIDE card clip before sibling
    if (clipped) {
      clip(g, cx + 1, cy + 1, cw - 2, ch - 2, () => drawMenu(pink), 6);
      g.p(
        [
          [mx, cy + ch],
          [cx + cw, cy + ch],
        ],
        pink,
        2.2,
      );
      g.p(
        [
          [cx + cw, my],
          [cx + cw, cy + ch],
        ],
        pink,
        2.2,
      );
    }

    // If buried, draw menu BEFORE sibling header
    if (buried) {
      drawMenu(pink);
    }

    // Overlapping sibling header (right)
    const sx = 222;
    const sy = 40;
    const sw = 174;
    const sh = 96;
    card(g, sx, sy, sw, sh, fade(lilac, 0.65), '#182038', 7);
    g.r(sx, sy, sw, 22, fade(lilac, 0.2), 7);
    g.txt('Sibling sticky panel', sx + 10, sy + 11, white, 8.8, 'left', sw - 20);
    tag(g, sx + 10, sy + 34, 'z-index: 50', lilac, 'left', 100);
    g.r(sx + 10, sy + 48, sw - 20, 7, fade(muted, 0.22), 3);
    g.r(sx + 10, sy + 62, sw - 44, 7, fade(muted, 0.16), 3);
    g.r(sx + 10, sy + 76, sw - 60, 7, fade(muted, 0.14), 3);

    // If native popover, render in top layer ABOVE everything with soft shadow
    if (native) {
      g.r(mx + 3, my + 4, mw, mh, fade('#000000', 0.45), 6);
      drawMenu(mint);
      pill(g, mx + mw - 58, my - 11, 58, 15, 'top layer', mint, ink, 7.6);
      tag(g, 24, 134, 'Esc / outside click', mint, 'left', 102);
      tag(g, 24, 145, 'light dismiss ready', muted, 'left', 102);
      pill(g, 276, 132, 120, 17, 'Above all layers', fade(mint, 0.2), mint, 8.2, fade(mint, 0.6));
    } else if (clipped) {
      pill(g, 24, 130, 146, 18, 'Clipped by parent!', fade(pink, 0.2), pink, 8.4, fade(pink, 0.65));
      tag(g, 184, 139, 'z-index: 9999 fails', muted, 'left', 160);
    } else {
      pill(g, 270, 114, 118, 18, 'Buried under z-50', fade(pink, 0.22), pink, 8.2, fade(pink, 0.65));
      tag(g, 24, 136, 'Trapped in lower context', muted, 'left', 110);
    }

    return native
      ? 'Native popover renders in top layer · Esc dismisses'
      : clipped
        ? 'Div + z-index clipped by parent overflow: hidden'
        : 'Div + z-index buried under sibling z-index: 50';
  },
  {
    tip: 'Click either segmented control to toggle native popover or parent overflow.',
    point: (x, y, oa, ob) => {
      if (y <= 36) {
        if (x < 208) return [x < 110 ? 0 : 1, ob];
        return [oa, x < 309 ? 0 : 1];
      }
      return x < 210 ? [oa, 1 - ob] : [1 - oa, ob];
    },
    actions: [
      [(a) => (a ? 'Use div + z-index' : 'Use native popover'), (a, b) => [1 - a, b]],
      [(a, b) => (b ? 'Set overflow: hidden' : 'Set normal overflow'), (a, b) => [a, 1 - b]],
    ],
    links: 'stacking-context anchor-positioning modal-dialog',
  },
);

// 3. Starting Style
add(
  'Starting Style|@starting-style|display none transition|allow-discrete',
  'Smoothly animate an element as it changes from display none to block',
  'Fade in a dialog or popover when inserted without JavaScript timeouts',
  'The @starting-style at-rule defines the initial styles the browser uses before an element renders its first frame from display: none. Paired with transition-behavior: allow-discrete, pure CSS entry transitions become smooth.',
  'Does the element fade and rise in instead of snapping from display: none? Add a @starting-style block with starting opacity and transform alongside transition-behavior: allow-discrete.',
  [percent('Progress', 35), P('Entry rule', 'None (snaps)|@starting-style', 1)],
  (g, progress, hasRule) => {
    const t = progress / 100;
    const ease = 1 - (1 - t) ** 3;
    const tone = hasRule ? mint : pink;
    const alpha = hasRule ? ease : t > 0 ? 1 : 0;
    const scale = hasRule ? mix(0.76, 1, ease) : t > 0 ? 1 : 0.76;
    const dy = hasRule ? mix(18, 0, ease) : 0;

    // Header
    tag(g, 18, 17, 'display: none → block', muted, 'left', 148);
    segToggle(g, 206, 8, 198, 19, ['None (snaps)', '@starting-style'], hasRule, tone, 8.3);

    // Stage preview box (top)
    card(g, 18, 32, 386, 58, fade(muted, 0.35), '#0e1526', 7);
    const pw = 128 * scale;
    const ph = 38 * scale;
    const px = 114 - pw / 2;
    const py = 61 - ph / 2 + dy * 0.55;
    if (alpha > 0.01) {
      g.r(px, py, pw, ph, fade(tone, 0.16 * alpha + 0.04), 6, fade(tone, alpha), 1.4);
      g.txt('Popover panel', 114, py + ph * 0.4, fade(white, alpha), clamp(10 * scale, 7.5, 10), 'center', pw - 10);
      tag(
        g,
        114,
        py + ph * 0.74,
        'opacity ' + alpha.toFixed(2),
        fade(tone, Math.max(0.25, alpha)),
        'center',
        pw - 8,
      );
    } else {
      g.r(50, 42, 128, 38, null, 6, fade(muted, 0.35), 1);
      tag(g, 114, 61, 'display: none', muted, 'center', 112);
    }

    // Readout card on right of stage
    const rx = 216;
    tag(g, rx, 45, hasRule ? 'Smooth first frame' : 'No prior computed style', tone, 'left', 178);
    tag(g, rx, 58, 'opacity: ' + alpha.toFixed(2) + '  scale: ' + scale.toFixed(2), white, 'left', 178);
    tag(g, rx, 71, 'translateY: ' + Math.round(dy) + ' px', muted, 'left', 178);
    tag(g, rx, 82, 't = ' + progress + '%', blue, 'left', 100);

    // Curve plot below
    const gx = 46;
    const gy = 100;
    const gw = 342;
    const gh = 38;
    card(g, gx, gy, gw, gh, fade(muted, 0.25), '#0d1424', 4);
    g.txt('1', gx - 8, gy + 5, muted, 8, 'right', 16);
    g.txt('0', gx - 8, gy + gh - 3, muted, 8, 'right', 16);
    g.txt('0%', gx, gy + gh + 9, muted, 8, 'left', 28);
    g.txt('50%', gx + gw / 2, gy + gh + 9, muted, 8, 'center', 32);
    g.txt('100%', gx + gw, gy + gh + 9, muted, 8, 'right', 36);

    // Plot curve
    if (hasRule) {
      g.plot(
        (u) => [gx + u * gw, gy + gh - 3 - (1 - (1 - u) ** 3) * (gh - 6)],
        mint,
        2,
        80,
      );
    } else {
      g.p(
        [
          [gx, gy + gh - 3],
          [gx + 2, gy + gh - 3],
          [gx + 2, gy + 3],
          [gx + gw, gy + 3],
        ],
        pink,
        2,
      );
    }

    // Playhead
    const hx = gx + t * gw;
    const hy = gy + gh - 3 - alpha * (gh - 6);
    dashLine(g, hx, gy, hx, gy + gh, fade(white, 0.45), 1, [2, 2]);
    handle(g, hx, hy, tone);

    return (
      (hasRule ? '@starting-style' : 'No entry rule') +
      ' · ' +
      progress +
      '% · opacity ' +
      alpha.toFixed(2)
    );
  },
  {
    tip: 'Drag sideways along the curve to scrub entry progress, or click the mode toggle.',
    point: (x, y, _oa, ob) => {
      if (y <= 30 && x >= 200) return [null, x < 305 ? 0 : 1];
      return [clamp(Math.round(((x - 46) / 342) * 100), 0, 100), ob];
    },
    actions: [
      ['At 30%', (a, b) => [30, b]],
      [(a, b) => (b ? 'Remove rule' : 'Add @starting-style'), (a, b) => [a, 1 - b]],
    ],
    links: 'exit-animation popover-api view-transitions-api',
  },
);

// 4. View Transitions API
add(
  'View Transitions API|startViewTransition|cross-document view transition',
  'Morph a shared card or hero image cleanly between two page states',
  'Animate a gallery thumbnail expanding into a full detail header with CSS view transitions',
  'The View Transitions API captures before-and-after snapshots of the DOM and animates between them. Giving two elements the same view-transition-name morphs position and size while the rest of the view crossfades.',
  'Should the shared element morph across states instead of simply crossfading? Wrap the DOM update in document.startViewTransition and assign a unique matching view-transition-name.',
  [percent('Progress', 45), P('Matching name', 'Crossfade only|view-transition-name', 1)],
  (g, progress, matched) => {
    const t = progress / 100;
    const ease = t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2;
    const tone = matched ? mint : gold;

    // Header
    tag(g, 18, 17, 'Gallery → Detail · ' + progress + '%', muted, 'left', 160);
    segToggle(g, 192, 8, 212, 19, ['Crossfade only', 'view-transition-name'], matched, tone, 8);

    // Mini app screen frame
    const sx = 86;
    const sy = 33;
    const sw = 248;
    const sh = 104;
    card(g, sx, sy, sw, sh, fade(tone, 0.5), '#0e1526', 8);

    // Top bar
    g.r(sx + 8, sy + 7, 36, 5, fade(muted, 0.35), 2.5);
    g.r(sx + sw - 26, sy + 7, 18, 5, fade(muted, 0.25), 2.5);

    // Source thumbnail rect (2-col gallery, top-left card)
    const r0 = { x: sx + 12, y: sy + 20, w: 106, h: 36 };
    // Destination hero rect (full-width banner)
    const r1 = { x: sx + 12, y: sy + 18, w: 224, h: 48 };

    // Outgoing non-shared gallery cards
    const outA = clamp(1 - t * 1.15);
    if (outA > 0.02) {
      for (const [cx, cy] of [
        [sx + 130, sy + 20],
        [sx + 12, sy + 62],
        [sx + 130, sy + 62],
      ]) {
        g.r(cx, cy, 106, 34, fade('#22304d', outA), 5, fade(muted, 0.3 * outA), 1);
        g.r(cx + 8, cy + 20, 56, 5, fade(muted, 0.3 * outA), 2);
      }
    }

    // Incoming detail page text lines
    const inA = clamp((t - 0.1) * 1.15);
    if (inA > 0.02) {
      g.r(sx + 12, sy + 73, 124, 6, fade(white, 0.55 * inA), 3);
      g.r(sx + 12, sy + 83, 210, 4.5, fade(muted, 0.35 * inA), 2);
      g.r(sx + 12, sy + 91, 168, 4.5, fade(muted, 0.28 * inA), 2);
    }

    if (matched) {
      // Dashed trail from source to target center & bounds
      g.r(r0.x, r0.y, r0.w, r0.h, null, 5, fade(mint, 0.35), 1);
      g.r(r1.x, r1.y, r1.w, r1.h, null, 5, fade(mint, 0.22), 1);
      dashLine(
        g,
        r0.x + r0.w / 2,
        r0.y + r0.h / 2,
        r1.x + r1.w / 2,
        r1.y + r1.h / 2,
        fade(mint, 0.75),
        1.4,
        [3, 3],
      );
      const hx = mix(r0.x, r1.x, ease);
      const hy = mix(r0.y, r1.y, ease);
      const hw = mix(r0.w, r1.w, ease);
      const hh = mix(r0.h, r1.h, ease);
      g.r(hx, hy, hw, hh, g.grad(hx, hy, hx + hw, hy + hh, '#286472', '#358c84'), 6, mint, 1.6);
      g.txt('hero', hx + hw / 2, hy + hh / 2, white, 10, 'center', hw - 12);
    } else {
      // Separate crossfade
      if (outA > 0.02) {
        g.r(r0.x, r0.y, r0.w, r0.h, fade(gold, 0.38 * outA), 5, fade(gold, outA), 1.3);
        g.txt('old', r0.x + r0.w / 2, r0.y + r0.h / 2, fade(white, outA), 9, 'center', 50);
      }
      if (inA > 0.02) {
        g.r(r1.x, r1.y, r1.w, r1.h, fade(blue, 0.3 * inA), 6, fade(blue, inA), 1.3);
        g.txt('new hero', r1.x + r1.w / 2, r1.y + r1.h / 2, fade(white, inA), 9.5, 'center', 90);
      }
    }

    // Side hints
    tag(g, 18, 68, 't = 0', t < 0.3 ? white : muted, 'left', 56);
    tag(g, 18, 80, 'Grid', muted, 'left', 56);
    tag(g, 402, 68, 't = 1', t > 0.7 ? white : muted, 'right', 56);
    tag(g, 402, 80, 'Detail', muted, 'right', 56);

    // Bottom scrubber track
    const tx = 86;
    const ty = 146;
    meter(g, tx, ty - 2.5, sw, 5, t, tone);
    handle(g, tx + t * sw, ty, tone);

    return matched
      ? 'Shared hero morphs (' + progress + '%) · rest crossfades'
      : 'Crossfade only (' + progress + '%) · no shared morph';
  },
  {
    tip: 'Drag sideways to scrub the transition progress, or click the matching mode toggle.',
    point: (x, y, _oa, ob) => {
      if (y <= 30 && x >= 188) return [null, x < 298 ? 0 : 1];
      return [clamp(Math.round(((x - 86) / 248) * 100), 0, 100), ob];
    },
    actions: [
      ['Midpoint (50%)', (a, b) => [50, b]],
      [(a, b) => (b ? 'Crossfade only' : 'Match hero name'), (a, b) => [a, 1 - b]],
    ],
    links: 'shared-element-transition layout-transition starting-style',
  },
);

// 5. CSS Containment
add(
  'CSS Containment|contain layout paint|content-visibility auto',
  'Skip rendering work for offscreen sections to speed up long pages',
  'Speed up initial paint on a long feed with content-visibility auto',
  'CSS containment isolates an element so its layout and paint cannot affect the rest of the page. Setting content-visibility: auto with contain-intrinsic-size lets the browser skip offscreen rendering until scrolled near.',
  'Are offscreen sections doing unnecessary layout and paint work? Apply content-visibility: auto with an estimated contain-intrinsic-size to defer offscreen rendering without scrollbar jumps.',
  [P('Optimization', 'None (render all)|content-visibility: auto', 1), R('Scroll offset', 0, 12, 4, 'cards')],
  (g, opt, scroll) => {
    const total = 16;
    const visCount = 4;
    const bufIdx = scroll < 12 ? scroll + visCount : scroll - 1;
    const painted = opt ? visCount + 1 : total;
    const skipped = total - painted;
    const tone = opt ? mint : pink;

    // Left panel: 16-card strip
    const sx = 24;
    const sy = 12;
    const sw = 184;
    const rowH = 7.5;
    const stripH = total * rowH; // 120
    card(g, sx - 6, sy - 4, sw + 12, stripH + 8, fade(muted, 0.3), '#0e1526', 6);

    for (let i = 0; i < total; i++) {
      const ry = sy + i * rowH;
      const isVis = i >= scroll && i < scroll + visCount;
      const isBuf = opt === 1 && i === bufIdx;
      const isPainted = opt === 0 || isVis || isBuf;
      if (isPainted) {
        const fill = opt === 0 ? fade(pink, isVis ? 0.72 : 0.34) : fade(mint, isVis ? 0.75 : 0.32);
        const stroke = opt === 0 ? fade(pink, 0.8) : fade(mint, isVis ? 0.9 : 0.55);
        g.r(sx + 6, ry + 1, sw - 12, rowH - 2, fill, 2, stroke, 0.7);
      } else {
        g.r(sx + 6, ry + 1.5, sw - 12, rowH - 3, fade(muted, 0.1), 2, fade(muted, 0.3), 0.6);
      }
    }

    // Glowing viewport window
    const vy = sy + scroll * rowH;
    const vh = visCount * rowH;
    g.r(sx + 1, vy - 1, sw - 2, vh + 2, fade(white, 0.06), 4, white, 1.5);
    handle(g, sx + sw + 2, vy + vh / 2, white);
    tag(g, sx + 10, sy + stripH + 11, 'Scroll: cards ' + (scroll + 1) + '–' + (scroll + visCount), muted, 'left', 170);

    // Right panel: mode toggle + KPI breakdown
    segToggle(g, 226, 12, 178, 20, ['None (all)', 'auto'], opt, tone, 8.5);
    card(g, 226, 40, 178, 104, fade(tone, 0.45), '#11192c', 7);

    g.txt(painted + ' / ' + total, 240, 62, tone, 17, 'left', 92);
    g.txt('laid out & painted', 240, 77, muted, 8.5, 'left', 148);
    meter(g, 240, 88, 150, 8, painted / total, tone);

    tag(
      g,
      240,
      108,
      opt ? skipped + ' skipped (placeholder)' : '0 skipped · full tree',
      opt ? white : pink,
      'left',
      154,
    );
    tag(
      g,
      240,
      121,
      opt ? '4 visible + 1 buffer' : '12 offscreen wasted',
      muted,
      'left',
      154,
    );
    tag(
      g,
      240,
      134,
      opt ? 'contain-intrinsic-size' : 'content-visibility: visible',
      opt ? blue : muted,
      'left',
      154,
    );

    return opt
      ? painted + '/' + total + ' painted · ' + skipped + ' skipped (card ' + (scroll + 1) + ')'
      : total + '/' + total + ' laid out & painted (card ' + (scroll + 1) + ')';
  },
  {
    tip: 'Drag vertically over the card strip to scroll the viewport, or toggle optimization.',
    point: (x, y, oa, ob) => {
      if (x >= 224 && y <= 36) return [x < 315 ? 0 : 1, ob];
      if (x < 220) return [oa, clamp(Math.round((y - 27) / 7.5), 0, 12)];
      return [1 - oa, ob];
    },
    actions: [
      [(a) => (a ? 'Render all 16' : 'Enable auto'), (a, b) => [1 - a, b]],
      ['Scroll to end', (a) => [a, 12]],
      ['Scroll to top', (a) => [a, 0]],
    ],
    links: 'list-virtualization paint-vs-composite',
  },
);

// 6. Overscroll Behavior
add(
  'Overscroll Behavior|overscroll-behavior contain|Prevent scroll chaining',
  'Stop a modal or drawer from scrolling the background page behind it',
  'Prevent scroll chaining when reaching the bottom of a scrollable modal',
  'When a nested scroll container hits its edge, browsers chain leftover scroll energy to the parent page by default. Setting overscroll-behavior: contain traps the pull inside the inner container.',
  'Does scrolling past the end of the drawer drag the page behind it? Add overscroll-behavior: contain to modals, sidebars, and chat panels so scroll chaining stops at their boundary.',
  [percent('Pull past end', 70), P('overscroll-behavior', 'auto (chains)|contain (trapped)', 0)],
  (g, pull, contain) => {
    const t = pull / 100;
    const tone = contain ? mint : pink;
    const pageShift = contain ? 0 : Math.round(t * 44);
    const chained = !contain && pull > 0;

    // Header
    tag(g, 18, 17, 'Pull past end: ' + pull + '%', muted, 'left', 140);
    segToggle(g, 198, 8, 206, 19, ['auto (chains)', 'contain (trapped)'], contain, tone, 8.2);

    // Outer feed page
    const ox = 24;
    const oy = 32;
    const ow = 372;
    const oh = 92;
    card(g, ox, oy, ow, oh, fade(muted, 0.45), '#0e1424', 7);

    clip(g, ox + 1, oy + 1, ow - 2, oh - 2, () => {
      for (let i = 0; i < 8; i++) {
        const ry = oy + 8 + i * 20 - pageShift;
        g.r(ox + 10, ry, ow - 20, 15, fade(muted, i % 2 ? 0.1 : 0.16), 4);
        tag(g, ox + 18, ry + 7.5, 'Feed row #' + (i + 1), muted, 'left', 72);
        tag(g, ox + ow - 18, ry + 7.5, 'page', fade(muted, 0.7), 'right', 36);
      }
    }, 6);

    // Centered modal drawer pinned at bottom
    const dx = 136;
    const dy = 40;
    const dw = 148;
    const dh = 78;
    g.r(dx + 3, dy + 4, dw, dh, fade('#000000', 0.45), 7);
    card(g, dx, dy, dw, dh, tone, '#18233c', 7);
    g.txt('Modal drawer', dx + dw / 2, dy + 12, white, 9.2, 'center', dw - 16);
    g.r(dx + 10, dy + 22, dw - 26, 9, fade(muted, 0.24), 3);
    g.r(dx + 10, dy + 35, dw - 26, 9, fade(muted, 0.24), 3);
    g.r(dx + 10, dy + 48, dw - 26, 10, fade(blue, 0.24), 3);
    tag(g, dx + 14, dy + 53, 'End of list', blue, 'left', 90);

    // Scrollbar thumb pinned at bottom
    g.r(dx + dw - 9, dy + 20, 4, 46, fade(muted, 0.2), 2);
    g.r(dx + dw - 9, dy + 49, 4, 17, tone, 2);

    // Containment glow when trapped
    if (contain && pull > 0) {
      const glowH = 3 + t * 9;
      g.r(dx + 2, dy + dh - glowH - 1, dw - 4, glowH, fade(mint, 0.12 + t * 0.45), 5);
      tag(g, dx + dw / 2, dy + dh - 8, 'Trapped here', mint, 'center', 100);
    } else if (chained) {
      tag(g, dx + dw / 2, dy + dh - 8, 'Leaking ↓', pink, 'center', 100);
      g.arrow(120, oy + 62, 120, oy + 26, pink);
      g.arrow(300, oy + 62, 300, oy + 26, pink);
    } else {
      tag(g, dx + dw / 2, dy + dh - 8, 'At bottom', muted, 'center', 100);
    }

    // Bottom status bar & pull scrubber (clear of scrolling feed rows)
    const pillColor = chained ? pink : mint;
    pill(g, 20, 130, 94, 18, 'Page: ' + pageShift + ' px', fade(pillColor, 0.22), pillColor, 8.2, fade(pillColor, 0.65));
    meter(g, 124, 136.5, 170, 5, t, tone);
    handle(g, 124 + t * 170, 139, tone);
    const rightText = chained ? 'Chained to page!' : contain ? 'Page locked' : 'No pull yet';
    const rightColor = chained ? pink : contain ? mint : muted;
    pill(g, 302, 130, 98, 18, rightText, fade(rightColor, 0.22), rightColor, 8.1, fade(rightColor, 0.65));

    return contain
      ? 'contain: page locked at 0 px (' + pull + '% pull)'
      : 'auto: chained ' + pageShift + ' px to outer page';
  },
  {
    tip: 'Drag sideways on the slider to pull past the drawer end, or toggle overscroll-behavior.',
    point: (x, y, _oa, ob) => {
      if (y <= 30 && x >= 194) return [null, x < 301 ? 0 : 1];
      return [clamp(Math.round(((x - 124) / 170) * 100), 0, 100), ob];
    },
    actions: [
      [(a, b) => (b ? 'Switch to auto' : 'Switch to contain'), (a, b) => [a, 1 - b]],
      ['Pull 80%', (a, b) => [80, b]],
    ],
    links: 'rubber-banding scroll-handoff modal-dialog',
  },
);

// 7. CSS Custom Properties
add(
  'CSS Custom Properties|CSS variables|var fallback|cascading variables',
  'Override theme colors inside one card without editing child components',
  'Scope CSS variables to a component and provide a fallback value with var()',
  'CSS custom properties cascade down the DOM tree like inherited styles and resolve dynamically at runtime. A nearer ancestor overrides :root for its subtree, and var(--name, fallback) supplies a default when unset.',
  'Are component overrides scoped cleanly with safe fallbacks? Define semantic tokens on :root, override them on a local container class, and pass a fallback to var() where a token may be omitted.',
  [P('Card override', 'Inherit :root|Override --tone', 1), P(':root --tone', 'Defined (#64ecc7)|Unset (use fallback)', 0)],
  (g, override, rootUnset) => {
    const rootColor = mint;
    const cardColor = lilac;
    const fallbackColor = gold;
    const resolved = override ? cardColor : rootUnset ? fallbackColor : rootColor;
    const source = override ? '.card override' : rootUnset ? 'var() fallback' : ':root';

    // Top toggles
    segToggle(g, 16, 10, 188, 19, ['Inherit :root', 'Override --tone'], override, override ? lilac : blue, 8.2);
    segToggle(g, 214, 10, 190, 19, [':root defined', ':root unset'], rootUnset, rootUnset ? gold : mint, 8.2);

    // Outer scope: :root
    const rootActive = !override && !rootUnset;
    card(
      g,
      20,
      36,
      380,
      110,
      rootActive ? mint : fade(muted, 0.4),
      rootActive ? fade(mint, 0.06) : '#0f1628',
      9,
    );
    pill(
      g,
      30,
      44,
      rootUnset ? 104 : 148,
      18,
      rootUnset ? ':root · unset' : ':root { --tone: #64ecc7 }',
      rootUnset ? fade(muted, 0.16) : fade(mint, rootActive ? 0.25 : 0.12),
      rootUnset ? muted : rootActive ? mint : fade(mint, 0.7),
      7.9,
      rootUnset ? fade(muted, 0.4) : fade(mint, rootActive ? 0.8 : 0.3),
    );
    if (!rootUnset && override) {
      tag(g, 186, 53, 'shadowed by .card', muted, 'left', 140);
    } else if (rootActive) {
      tag(g, 186, 53, 'active source', mint, 'left', 120);
    }

    // Middle scope: .card
    const cardActive = override === 1;
    card(
      g,
      42,
      68,
      336,
      68,
      cardActive ? lilac : fade(muted, 0.42),
      cardActive ? fade(lilac, 0.08) : '#131d33',
      8,
    );
    pill(
      g,
      52,
      76,
      cardActive ? 150 : 108,
      18,
      cardActive ? '.card { --tone: #be9dff }' : '.card · inherits',
      cardActive ? fade(lilac, 0.25) : fade(muted, 0.16),
      cardActive ? lilac : muted,
      7.9,
      cardActive ? fade(lilac, 0.85) : fade(muted, 0.4),
    );
    if (cardActive) {
      tag(g, 210, 85, 'active source', lilac, 'left', 120);
    } else if (rootUnset) {
      tag(g, 168, 85, 'nothing to inherit', gold, 'left', 140);
    } else {
      tag(g, 168, 85, 'passes #64ecc7 through', mint, 'left', 160);
    }

    // Inner element: button
    pill(g, 66, 104, 96, 22, 'Save button', resolved, ink, 9.5);
    tag(g, 174, 111, 'var(--tone, #ffc273)', white, 'left', 190);
    tag(g, 174, 123, '→ ' + resolved + ' (' + source + ')', resolved, 'left', 190);

    // Active inheritance arrow on far right
    if (rootActive) {
      g.arrow(352, 56, 352, 112, mint);
    } else if (cardActive) {
      g.arrow(352, 88, 352, 112, lilac);
    } else {
      pill(g, 314, 104, 54, 18, 'fallback', fade(gold, 0.24), gold, 7.8, fade(gold, 0.7));
    }

    return 'button resolves to ' + resolved + ' via ' + source;
  },
  {
    tip: 'Click either toggle to override --tone on .card or unset :root to trigger the fallback.',
    point: (x, y, oa, ob) => {
      if (y <= 34) {
        if (x < 208) return [x < 110 ? 0 : 1, ob];
        return [oa, x < 309 ? 0 : 1];
      }
      return y < 68 ? [oa, 1 - ob] : [1 - oa, ob];
    },
    actions: [
      [(a) => (a ? 'Inherit from :root' : 'Override on .card'), (a, b) => [1 - a, b]],
      [(a, b) => (b ? 'Define :root token' : 'Unset :root token'), (a, b) => [a, 1 - b]],
      ['Show fallback', () => [0, 1]],
    ],
    links: 'design-tokens cascade-layers component-variants',
  },
);

// 8. CSS Color Mix
add(
  'CSS Color Mix|color-mix|relative color syntax',
  'Blend two colors in CSS without hitting muddy gray midpoints',
  'Mix blue and yellow in OKLCH using CSS color-mix for a vibrant gradient',
  'The CSS color-mix() function blends two colors inside a chosen color space. Mixing in sRGB often dips through desaturated muddy grays, whereas mixing in oklch interpolates lightness, chroma, and hue smoothly.',
  'Do blended brand colors turn muddy in the middle? Specify color-mix(in oklch, colorA, colorB) instead of default sRGB mixing for cleaner, perceptually balanced shades.',
  [percent('Mix ratio', 50), P('Color space', 'in srgb|in oklch', 1)],
  (g, ratio, useOklch) => {
    const cA = '#2563eb';
    const cB = '#facc15';
    const t = ratio / 100;
    const tone = useOklch ? mint : gold;
    const { rgb, hex } = mixColors(cA, cB, t, useOklch === 1);
    const luma = 0.299 * rgb[0] + 0.587 * rgb[1] + 0.114 * rgb[2];
    const swatchFg = luma > 135 ? ink : white;

    // Header
    tag(g, 18, 17, 'color-mix(' + (useOklch ? 'in oklch' : 'in srgb') + ')', tone, 'left', 190);
    segToggle(g, 238, 8, 166, 19, ['in srgb', 'in oklch'], useOklch, tone, 8.5);

    // Main 40-stop ramp
    const rx = 22;
    const ry = 36;
    const rw = 376;
    const rh = 38;
    const stops = 40;
    const sw = rw / stops;
    clip(g, rx, ry, rw, rh, () => {
      for (let i = 0; i < stops; i++) {
        const u = (i + 0.5) / stops;
        const m = mixColors(cA, cB, u, useOklch === 1);
        g.r(rx + i * sw - 0.3, ry, sw + 0.6, rh, m.hex);
      }
    }, 6);
    g.r(rx, ry, rw, rh, null, 6, fade(white, 0.35), 1);

    // Comparison mini-ramp underneath (the other space)
    const cy = 80;
    const ch = 12;
    clip(g, rx, cy, rw, ch, () => {
      for (let i = 0; i < stops; i++) {
        const u = (i + 0.5) / stops;
        const m = mixColors(cA, cB, u, useOklch === 0);
        g.r(rx + i * sw - 0.3, cy, sw + 0.6, ch, m.hex);
      }
    }, 3);
    tag(g, rx, cy + 20, 'vs ' + (useOklch ? 'in srgb' : 'in oklch'), muted, 'left', 100);
    tag(g, rx + rw, cy + 20, '#facc15', muted, 'right', 64);

    // Draggable ratio handle on main ramp
    const hx = rx + t * rw;
    g.p(
      [
        [hx, ry - 2],
        [hx, ry + rh + 2],
      ],
      white,
      2,
    );
    handle(g, hx, ry + rh / 2, white);

    // Endpoint & midpoint label
    const midNote = useOklch ? 'Crisp green arc' : 'Muddy olive dip';
    tag(g, rx + rw / 2, cy + 20, midNote, tone, 'center', 130);

    // Live result swatch card
    card(g, 22, 110, 376, 36, fade(muted, 0.35), '#101728', 7);
    g.r(30, 116, 84, 24, hex, 5, fade(white, 0.35), 1);
    g.txt(hex.toUpperCase(), 72, 128, swatchFg, 9.2, 'center', 76);

    tag(g, 126, 123, (100 - ratio) + '% #2563eb + ' + ratio + '% #facc15', white, 'left', 204);
    tag(
      g,
      126,
      135,
      useOklch ? 'Shorter OKLCH hue interpolation' : 'Linear channel blend in sRGB',
      muted,
      'left',
      204,
    );
    pill(g, 336, 119, 54, 18, ratio + '%', fade(tone, 0.2), tone, 8.8, fade(tone, 0.6));

    return (useOklch ? 'in oklch' : 'in srgb') + ' at ' + ratio + '% → ' + hex.toUpperCase();
  },
  {
    tip: 'Drag sideways across the gradient ramp to pick a mix ratio, or switch color spaces.',
    point: (x, y, _oa, ob) => {
      if (y <= 30 && x >= 234) return [null, x < 321 ? 0 : 1];
      return [clamp(Math.round(((x - 22) / 376) * 100), 0, 100), ob];
    },
    actions: [
      ['50% midpoint', (a, b) => [50, b]],
      [(a, b) => (b ? 'Switch to sRGB' : 'Switch to OKLCH'), (a, b) => [a, 1 - b]],
    ],
    links: 'oklch-color-space perceptual-color-scales',
  },
);

// 9. CSS Masking
add(
  'CSS Masking|mask-image|alpha mask|fade edge mask',
  'Softly fade the edges of a scrollable list or spotlight card using a mask',
  'Add a transparent fade-out edge to a horizontal carousel with CSS mask-image',
  'CSS mask-image uses an image or gradient alpha channel to hide or reveal parts of an element. Opaque mask pixels stay visible and transparent pixels disappear smoothly against any background behind them.',
  'Should overflowing edges fade smoothly instead of stopping at a hard cut? Apply a CSS mask-image linear-gradient with soft feathered stops rather than solid overlay rectangles.',
  [P('Mask shape', 'Horizontal fade|Radial spotlight|Bottom fade', 0), percent('Feather / radius', 65)],
  (g, shape, amount) => {
    const t = amount / 100;
    const names = ['Horizontal', 'Radial', 'Bottom'];
    const tone = [mint, lilac, blue][shape];
    const ctx = g.ctx;

    // Header
    segToggle(g, 16, 10, 246, 19, names, shape, tone, 8.2);
    tag(g, 402, 19, (shape === 1 ? 'Radius ' : 'Feather ') + amount + '%', tone, 'right', 120);

    // Masked stage container (left)
    const sx = 20;
    const sy = 36;
    const sw = 262;
    const sh = 96;
    card(g, sx, sy, sw, sh, fade(muted, 0.35), STAGE, 8);

    clip(g, sx + 1, sy + 1, sw - 2, sh - 2, () => {
      // Colorful card carousel content inside stage
      const cols = [blue, mint, lilac, gold, pink];
      for (let i = 0; i < 5; i++) {
        const cx = sx - 16 + i * 62;
        const c = cols[i];
        g.r(cx, sy + 14, 54, 46, fade(c, 0.28), 6, c, 1.3);
        g.d(cx + 16, sy + 29, 7, c);
        g.r(cx + 27, sy + 25, 19, 4, fade(white, 0.75), 2);
        g.r(cx + 27, sy + 32, 14, 3.5, fade(white, 0.45), 1.5);
        g.r(cx + 8, sy + 46, 38, 6, fade(c, 0.65), 3);
      }
      // Second row of pills
      for (let i = 0; i < 6; i++) {
        const px = sx - 8 + i * 48;
        const c = cols[(i + 2) % 5];
        pill(g, px, sy + 70, 42, 15, 'Tag ' + (i + 1), c, ink, 7.6);
      }

      // Apply smooth mask fade to STAGE background
      if (shape === 0) {
        const edge = 0.04 + t * 0.4;
        const grad = ctx.createLinearGradient(sx, sy, sx + sw, sy);
        grad.addColorStop(0, STAGE);
        grad.addColorStop(edge, fade(STAGE, 0));
        grad.addColorStop(1 - edge, fade(STAGE, 0));
        grad.addColorStop(1, STAGE);
        g.r(sx, sy, sw, sh, grad);
      } else if (shape === 1) {
        const cx = sx + sw / 2;
        const cy = sy + sh / 2;
        const outer = 28 + t * 116;
        const inner = outer * 0.42;
        const grad = ctx.createRadialGradient(cx, cy, inner, cx, cy, outer);
        grad.addColorStop(0, fade(STAGE, 0));
        grad.addColorStop(1, STAGE);
        g.r(sx, sy, sw, sh, grad);
      } else {
        const topStop = clamp(0.92 - t * 0.78, 0.1, 0.92);
        const grad = ctx.createLinearGradient(sx, sy, sx, sy + sh);
        grad.addColorStop(0, fade(STAGE, 0));
        grad.addColorStop(topStop, fade(STAGE, 0));
        grad.addColorStop(1, STAGE);
        g.r(sx, sy, sw, sh, grad);
      }
    }, 7);

    // Mini alpha mask swatch thumbnail (right)
    const mx = 298;
    const my = 36;
    const mw = 104;
    const mh = 76;
    card(g, mx, my, mw, mh, fade(tone, 0.55), '#0b0f1a', 6);
    clip(g, mx + 1, my + 1, mw - 2, mh - 2, () => {
      if (shape === 0) {
        const edge = 0.04 + t * 0.4;
        const grad = ctx.createLinearGradient(mx, my, mx + mw, my);
        grad.addColorStop(0, '#0b0f1a');
        grad.addColorStop(edge, white);
        grad.addColorStop(1 - edge, white);
        grad.addColorStop(1, '#0b0f1a');
        g.r(mx, my, mw, mh, grad);
      } else if (shape === 1) {
        const cx = mx + mw / 2;
        const cy = my + mh / 2;
        const outer = 12 + t * 48;
        const inner = outer * 0.42;
        const grad = ctx.createRadialGradient(cx, cy, inner, cx, cy, outer);
        grad.addColorStop(0, white);
        grad.addColorStop(1, '#0b0f1a');
        g.r(mx, my, mw, mh, grad);
      } else {
        const topStop = clamp(0.92 - t * 0.78, 0.1, 0.92);
        const grad = ctx.createLinearGradient(mx, my, mx, my + mh);
        grad.addColorStop(0, white);
        grad.addColorStop(topStop, white);
        grad.addColorStop(1, '#0b0f1a');
        g.r(mx, my, mw, mh, grad);
      }
    }, 5);

    tag(g, mx + mw / 2, 122, 'mask-image alpha', white, 'center', 108);
    tag(g, mx + mw / 2, 134, 'white = show', muted, 'center', 104);
    tag(g, mx + mw / 2, 145, 'dark = hide', muted, 'center', 104);

    // Bottom slider for feather/radius
    meter(g, 26, 142, 248, 5, t, tone);
    handle(g, 26 + t * 248, 144.5, tone);

    const shapeLabel = ['Horizontal fade', 'Radial spotlight', 'Bottom fade'][shape];
    return shapeLabel + ' · ' + (shape === 1 ? 'radius ' : 'feather ') + amount + '%';
  },
  {
    tip: 'Click a mask shape tab and drag sideways on the slider to adjust feather or radius.',
    point: (x, y, oa, ob) => {
      if (y <= 32 && x <= 268) {
        const idx = clamp(Math.floor((x - 16) / (246 / 3)), 0, 2);
        return [idx, ob];
      }
      return [oa, clamp(Math.round(((x - 26) / 248) * 100), 0, 100)];
    },
    actions: [
      ['Next shape', (a, b) => [(a + 1) % 3, b]],
      ['Tight (25%)', (a) => [a, 25]],
      ['Soft (80%)', (a) => [a, 80]],
    ],
    links: 'aspect-ratio css-color-mix',
  },
);

// 10. Touch Action & Pointer Events
add(
  'Touch Action & Pointer Events|touch-action|pointer-events none',
  'Let clicks pass through overlays and declare which swipes JS handles',
  'Fix a decorative overlay blocking button clicks and let horizontal swipes work on touch',
  'pointer-events: none lets mouse and touch hits fall straight through a decorative layer to controls underneath. touch-action declares which gestures the browser may scroll or zoom before JavaScript pointer handlers run.',
  'Are overlays blocking clicks or fighting browser scrolling on touch screens? Add pointer-events: none to non-interactive overlays and set touch-action (such as pan-y or none) on custom swipe surfaces.',
  [
    P('pointer-events', 'auto (blocks)|none (pass-through)', 0),
    P('touch-action', 'auto (browser)|pan-y (scroll only)|none (JS owns)', 1),
  ],
  (g, passThrough, touchMode) => {
    const peTone = passThrough ? mint : pink;
    const taTone = [gold, blue, lilac][touchMode];

    // Left panel: pointer-events
    card(g, 16, 12, 188, 134, fade(peTone, 0.5), '#101728', 8);
    tag(g, 26, 24, 'pointer-events', white, 'left', 120);
    segToggle(g, 26, 33, 168, 18, ['auto', 'none'], passThrough, peTone, 8.2);

    // Click origin
    g.d(110, 62, 3.5, white);
    tag(g, 118, 62, 'click', muted, 'left', 40);

    // Underlying Save button
    g.r(74, 108, 72, 24, passThrough ? mint : '#2a3550', 6, passThrough ? mint : fade(muted, 0.5), 1.3);
    g.txt('Save', 110, 120, passThrough ? ink : muted, 10, 'center', 56);

    // Translucent overlay badge floating above button
    g.r(50, 79, 120, 20, fade(peTone, 0.2), 5, peTone, passThrough ? 1 : 1.5);
    tag(g, 110, 89, 'Overlay badge', peTone, 'center', 108);

    if (passThrough) {
      dashLine(g, 110, 66, 110, 103, mint, 1.8, [3, 2]);
      g.arrow(110, 99, 110, 107, mint);
      tag(g, 110, 139, 'Passes through → hit!', mint, 'center', 164);
    } else {
      g.arrow(110, 66, 110, 77, pink);
      g.p(
        [
          [104, 78],
          [116, 78],
        ],
        pink,
        2.2,
      );
      g.d(110, 78, 3, pink);
      tag(g, 110, 139, 'Blocked at overlay', pink, 'center', 164);
    }

    // Right panel: touch-action
    card(g, 216, 12, 188, 134, fade(taTone, 0.5), '#101728', 8);
    tag(g, 226, 24, 'touch-action', white, 'left', 120);
    segToggle(g, 226, 33, 168, 18, ['auto', 'pan-y', 'none'], touchMode, taTone, 8);

    const vBrowser = touchMode !== 2;
    const hBrowser = touchMode === 0;
    const vColor = vBrowser ? gold : lilac;
    const hColor = hBrowser ? gold : lilac;

    // Gesture rows
    card(g, 228, 60, 164, 30, fade(vColor, 0.5), '#141e35', 6);
    g.arrow(242, 82, 242, 67, vColor);
    g.txt('Vertical ↕', 258, 75, white, 9, 'left', 62);
    pill(g, 326, 66, 58, 18, vBrowser ? 'Browser' : 'JS owns', vColor, ink, 8);

    card(g, 228, 96, 164, 30, fade(hColor, 0.5), '#141e35', 6);
    g.arrow(234, 111, 250, 111, hColor);
    g.txt('Swipe ↔', 258, 111, white, 9, 'left', 62);
    pill(g, 326, 102, 58, 18, hBrowser ? 'Browser' : 'JS owns', hColor, ink, 8);

    const taNote = ['Browser owns both', 'Scroll native · swipe JS', 'JS owns all gestures'][touchMode];
    tag(g, 310, 139, taNote, taTone, 'center', 172);

    const taLabel = ['auto', 'pan-y', 'none'][touchMode];
    return 'pointer-events: ' + (passThrough ? 'none' : 'auto') + ' · touch-action: ' + taLabel;
  },
  {
    tip: 'Click the left toggle for pointer-events and the right toggle for touch-action.',
    point: (x, y, oa, ob) => {
      if (x < 210) return [x < 110 ? 0 : 1, ob];
      const idx = clamp(Math.floor((x - 226) / (168 / 3)), 0, 2);
      return [oa, idx];
    },
    actions: [
      [(a) => (a ? 'Block clicks (auto)' : 'Pass clicks (none)'), (a, b) => [1 - a, b]],
      ['Next touch-action', (a, b) => [a, (b + 1) % 3]],
    ],
    links: 'touch-target drag-threshold overscroll-behavior',
  },
);
