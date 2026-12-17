import {
  collection,
  R,
  P,
  clamp,
  round,
  fade,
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
  floor,
  card,
  pill,
  segToggle,
  tag,
  dashLine,
} from './kit.js';

const add = collection('web', 'CSS layout & sizing');

function hatch(g, x, y, w, h, color, step = 7) {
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

function hRuler(g, x1, x2, y, text, color = muted, size = 8.2) {
  const mid = (x1 + x2) / 2;
  const span = Math.max(8, x2 - x1);
  g.p(
    [
      [x1, y],
      [x2, y],
    ],
    fade(color, 0.55),
    1,
  );
  g.p(
    [
      [x1, y - 3],
      [x1, y + 3],
    ],
    fade(color, 0.75),
    1,
  );
  g.p(
    [
      [x2, y - 3],
      [x2, y + 3],
    ],
    fade(color, 0.75),
    1,
  );
  if (text) {
    const tw = Math.min(span - 4, text.length * size * 0.58 + 10);
    if (tw > 18) {
      g.r(mid - tw / 2, y - 5.5, tw, 11, '#0e1526', 3);
      g.txt(text, mid, y, color, size, 'center', Math.max(12, tw - 4));
    }
  }
}

function vRuler(g, x, y1, y2, text, color = muted, side = 1) {
  g.p(
    [
      [x, y1],
      [x, y2],
    ],
    fade(color, 0.65),
    1,
  );
  g.p(
    [
      [x - 3, y1],
      [x + 3, y1],
    ],
    fade(color, 0.8),
    1,
  );
  g.p(
    [
      [x - 3, y2],
      [x + 3, y2],
    ],
    fade(color, 0.8),
    1,
  );
  if (text) {
    g.txt(text, x + side * 6, (y1 + y2) / 2, color, 8.2, side > 0 ? 'left' : 'right', 42);
  }
}

function arrowHead(g, x, y, dx, dy, color) {
  const len = Math.hypot(dx, dy) || 1;
  const ux = dx / len;
  const uy = dy / len;
  g.p(
    [
      [x, y],
      [x - ux * 5.5 - uy * 3, y - uy * 5.5 + ux * 3],
      [x - ux * 5.5 + uy * 3, y - uy * 5.5 - ux * 3],
    ],
    color,
    0,
  );
}

// 1. Flexbox Alignment
add(
  'Flexbox Alignment|flexbox|justify-content|align-items|center a div',
  'Center or evenly space items along a row or column inside a box',
  'How to center a div vertically and horizontally with CSS flexbox',
  'Flexbox distributes children along a primary main axis with justify-content and positions them across the perpendicular cross axis with align-items. Switching stretch expands auto-sized items to fill the cross axis.',
  'Are items aligned on both the main axis and cross axis? Set display: flex and pair justify-content for distribution with align-items for cross-axis alignment.',
  [P('justify-content', 'start|center|between|evenly', 1), P('align-items', 'start|center|stretch|end', 1)],
  (g, ji, ai) => {
    const jOpts = ['start', 'center', 'between', 'evenly'];
    const aOpts = ['start', 'center', 'stretch', 'end'];
    const jName = jOpts[ji];
    const aName = aOpts[ai];

    segToggle(g, 14, 9, 200, 18, jOpts, ji, mint, 7.8);
    segToggle(g, 222, 9, 184, 18, aOpts, ai, blue, 7.8);
    tag(g, 114, 34, 'justify-content', mint, 'center', 140);
    tag(g, 314, 34, 'align-items', blue, 'center', 140);

    const cx = 30;
    const cy = 43;
    const cw = 374;
    const ch = 88;
    card(g, cx, cy, cw, ch, fade(white, 0.32), '#101728', 8);

    // Dashed axes
    dashLine(g, cx + 6, cy + ch / 2, cx + cw - 10, cy + ch / 2, fade(mint, 0.35), 1, [3, 3]);
    arrowHead(g, cx + cw - 6, cy + ch / 2, 1, 0, fade(mint, 0.55));
    dashLine(g, 17, cy + 4, 17, cy + ch - 8, fade(blue, 0.65), 1.2, [3, 3]);
    arrowHead(g, 17, cy + ch - 3, 0, 1, blue);

    const ix = cx + 10;
    const iy = cy + 10;
    const iw = cw - 20;
    const ih = ch - 20;
    const items = [
      { id: 'A', w: 54, h: 28, c: blue },
      { id: 'B', w: 74, h: 42, c: mint },
      { id: 'C', w: 50, h: 22, c: gold },
    ];
    const sumW = items.reduce((s, it) => s + it.w, 0);
    const free = iw - sumW;
    let gap = 8;
    let startX = ix;
    if (ji === 1) startX = ix + (free - gap * 2) / 2;
    else if (ji === 2) gap = free / 2;
    else if (ji === 3) {
      gap = free / 4;
      startX = ix + gap;
    }

    // Highlight distributed gaps
    if (ji === 2 || ji === 3) {
      const gx1 = startX + items[0].w;
      const gx2 = gx1 + gap + items[1].w;
      const gaps = ji === 3 ? [
        [ix, gap],
        [gx1, gap],
        [gx2, gap],
        [gx2 + gap + items[2].w, gap],
      ] : [
        [gx1, gap],
        [gx2, gap],
      ];
      for (const [gx, gw] of gaps) {
        g.r(gx + 2, iy + ih / 2 - 4, Math.max(2, gw - 4), 8, fade(mint, 0.16), 3);
      }
    }

    let x = startX;
    for (const it of items) {
      const h = ai === 2 ? ih : it.h;
      let y = iy;
      if (ai === 1) y = iy + (ih - h) / 2;
      else if (ai === 3) y = iy + ih - h;
      g.r(x, y, it.w, h, it.c, 6, fade(white, 0.35), 0.9);
      if (h >= 30) {
        g.txt(it.id, x + it.w / 2, y + h / 2 - 5, ink, 10.5, 'center', it.w - 6);
        g.txt(it.w + '×' + it.h, x + it.w / 2, y + h / 2 + 7, fade(ink, 0.8), 7.6, 'center', it.w - 6);
      } else {
        g.txt(it.id + ' ' + it.w + '×' + it.h, x + it.w / 2, y + h / 2 + 0.3, ink, 7.6, 'center', it.w - 6);
      }
      x += it.w + gap;
    }

    g.txt('main axis →', 120, 143, mint, 8.2, 'center', 110);
    g.txt('cross axis ↓', 312, 143, blue, 8.2, 'center', 110);
    return 'justify: ' + jName + ' · align: ' + aName + (ai === 2 ? ' (stretched)' : '');
  },
  {
    tip: 'Click the top pills or drag across the flex container to set main and cross alignment.',
    point: (x, y) => {
      if (y <= 34) {
        if (x < 218) return [clamp(floor(((x - 14) / 200) * 4), 0, 3), null];
        return [null, clamp(floor(((x - 222) / 184) * 4), 0, 3)];
      }
      return [clamp(floor(((x - 30) / 374) * 4), 0, 3), clamp(floor(((y - 43) / 88) * 4), 0, 3)];
    },
    actions: [
      ['Center both', [1, 1]],
      ['Space between', [2, 1]],
      ['Stretch', (a) => [a, 2]],
    ],
    links: 'css-grid-tracks flex-grow-shrink alignment',
  },
);

// 2. Flex Grow & Shrink
add(
  'Flex Grow & Shrink|flex-grow|flex-shrink|flex-basis',
  'Control how flex items expand to fill extra space or shrink when tight',
  'Why flex items resize unequally when a container gets wider or narrower',
  'Each flex item starts from its flex-basis. Any leftover space is divided proportionally by flex-grow, whereas overflow is deducted using flex-shrink so items fit the container.',
  'Should extra space go to one priority column while keeping a sensible base size? Set explicit flex-basis, flex-grow, and flex-shrink values instead of relying on defaults.',
  [R('Container width', 160, 360, 300, 'px', 20), R('Middle flex-grow', 0, 4, 2)],
  (g, w, growB) => {
    const x0 = 24;
    const basis = 80;
    const totalBasis = basis * 3;
    const growing = w > totalBasis;
    const shrinking = w < totalBasis;
    const totGrow = 2 + growB;

    let widths;
    if (growing) {
      const free = w - totalBasis;
      const wA = basis + free / totGrow;
      const wB = basis + (free * growB) / totGrow;
      widths = [wA, wB, w - wA - wB];
    } else if (shrinking) {
      const each = w / 3;
      widths = [each, each, w - each * 2];
    } else {
      widths = [basis, basis, basis];
    }

    tag(g, x0, 15, 'basis 80px · grow 1 / ' + growB + ' / 1', muted, 'left', 220);
    const badgeText = growing
      ? 'Free +' + (w - totalBasis) + ' px'
      : shrinking
        ? 'Shrink -' + (totalBasis - w) + ' px'
        : 'Exact 240 px';
    const badgeTone = growing ? mint : shrinking ? gold : blue;
    pill(g, 294, 7, 108, 17, badgeText, badgeTone, ink, 8.2);

    hRuler(g, x0, x0 + w, 34, w + ' px', white, 8.2);
    card(g, x0, 44, w, 68, fade(white, 0.32), '#101728', 8);

    // Reference 240px basis line
    dashLine(g, x0 + totalBasis, 40, x0 + totalBasis, 118, fade(blue, 0.45), 1, [3, 3]);

    const defs = [
      { id: 'A', grow: 1, c: blue },
      { id: 'B', grow: growB, c: mint },
      { id: 'C', grow: 1, c: lilac },
    ];
    let x = x0;
    defs.forEach((d, i) => {
      const wi = widths[i];
      const rw = Math.max(4, wi - 3);
      g.r(x + 1.5, 48, rw, 60, d.c, 6);
      if (growing && wi > basis + 2) {
        g.r(x + 1.5 + basis - 1.5, 48, wi - basis - 1.5, 60, fade(white, 0.22), [0, 6, 6, 0]);
        dashLine(g, x + basis, 50, x + basis, 106, fade(ink, 0.45), 1, [2, 2]);
      }
      g.txt(d.id, x + wi / 2, 65, ink, 10, 'center', rw - 4);
      g.txt(Math.round(wi) + 'px', x + wi / 2, 79, ink, 9, 'center', rw - 4);
      g.txt('g:' + d.grow, x + wi / 2, 94, fade(ink, 0.78), 7.8, 'center', rw - 4);
      x += wi;
    });

    handle(g, x0 + w, 78, badgeTone);

    const rA = Math.round(widths[0]);
    const rB = Math.round(widths[1]);
    const rC = Math.round(widths[2]);
    if (growing) {
      pill(g, 24, 128, 76, 17, 'A +' + (rA - basis) + 'px', fade(blue, 0.22), blue, 8);
      pill(g, 108, 128, 76, 17, 'B +' + (rB - basis) + 'px', fade(mint, 0.22), mint, 8);
      pill(g, 192, 128, 76, 17, 'C +' + (rC - basis) + 'px', fade(lilac, 0.22), lilac, 8);
      tag(g, 402, 136, '240px basis', muted, 'right', 110);
    } else if (shrinking) {
      pill(g, 24, 128, 264, 17, 'flex-shrink: 1 splits deficit evenly (grow ' + growB + ' idle)', fade(gold, 0.2), gold, 8);
      tag(g, 402, 136, '240px basis', muted, 'right', 100);
    } else {
      pill(g, 24, 128, 270, 17, 'No free space · all stay 80px (grow ' + growB + ' idle)', fade(blue, 0.2), blue, 8);
    }

    return 'W ' + w + 'px · A ' + rA + ' · B ' + rB + ' · C ' + rC + 'px';
  },
  {
    tip: 'Drag the handle sideways to resize the container, or drag vertically to change middle flex-grow.',
    point: (x, y) => [clamp(x - 24, 160, 360), clamp(Math.round((136 - y) / 24), 0, 4)],
    actions: [
      ['Wide · B grow 3', [340, 3]],
      ['Tight (shrink)', [180, 2]],
    ],
    links: 'flexbox-alignment intrinsic-sizing',
  },
);

// 3. CSS Grid Tracks
const templates = ['1fr 1fr 1fr', '1fr 2fr 1fr', '100px 1fr 1fr', 'repeat(3, minmax(70px, 1fr))'];
add(
  'CSS Grid Tracks|grid-template-columns|fr unit|minmax',
  'Divide a grid into flexible fractional columns with fixed or minimum widths',
  'How CSS grid fr units and minmax compute column pixel widths',
  'Grid tracks reserve fixed sizes and gaps first, then split the remaining space proportionally across fr units. Wrapping a track in minmax(min, 1fr) prevents it from collapsing below a readable floor.',
  'Do all tracks and gaps fit the container? Use the selected grid-template-columns with display: grid and an 8px gap. If minimum widths cause overflow, reduce the column count at that breakpoint.',
  [P('Template', templates.join('|'), 1), R('Container width', 200, 360, 320, 'px', 20)],
  (g, ti, w) => {
    const labels = [...templates.slice(0, 3), '3 × min 70px'];
    if (g.compact) {
      g.txt('Equal', 61, 20, ti === 0 ? blue : muted, g.labelSize);
      g.txt('2fr', 161, 20, ti === 1 ? blue : muted, g.labelSize);
      g.txt('100px', 259, 20, ti === 2 ? blue : muted, g.labelSize);
      g.txt('Min 70', 357, 20, ti === 3 ? blue : muted, g.labelSize);
      g.r(22 + 98 * ti, 34, 82, 3, blue, 2);
    } else segToggle(g, 14, 8, 392, 19, labels, ti, blue, 8);

    const x0 = 24;
    const gap = 8;
    const avail = w - gap * 2;
    let tracks;
    let specs;
    let clamped = false;
    if (ti === 0) {
      tracks = [avail / 3, avail / 3, avail / 3];
      specs = ['1fr', '1fr', '1fr'];
    } else if (ti === 1) {
      tracks = [avail / 4, avail / 2, avail / 4];
      specs = ['1fr', '2fr', '1fr'];
    } else if (ti === 2) {
      const rem = (avail - 100) / 2;
      tracks = [100, rem, rem];
      specs = ['100px', '1fr', '1fr'];
    } else {
      clamped = avail / 3 < 70;
      const each = Math.max(70, avail / 3);
      tracks = [each, each, each];
      specs = ['min 70', 'min 70', 'min 70'];
    }

    if (!g.compact) hRuler(g, x0, x0 + w, 36, w + ' px · gap 8px', white, 8.2);
    card(g, x0, 46, w, 74, clamped ? gold : fade(white, 0.3), '#101728', 8);

    const tones = clamped ? [gold, gold, gold] : [blue, mint, lilac];
    let x = x0;
    tracks.forEach((tw, i) => {
      dashLine(g, x, 43, x, 123, fade(muted, 0.35), 0.9, [2, 2]);
      dashLine(g, x + tw, 43, x + tw, 123, fade(muted, 0.35), 0.9, [2, 2]);
      const c = tones[i];
      g.r(x + 2, 50, tw - 4, 40, fade(c, 0.24), 5, c, 1.1);
      if (g.compact) g.txt(i + 1, x + tw / 2, 70, c, 24);
      else {
        g.txt(specs[i], x + tw / 2, 64, c, 8.5, 'center', tw - 8);
        g.txt(round(tw) + 'px', x + tw / 2, 78, white, 9.2, 'center', tw - 8);
      }
      g.r(x + 2, 95, tw - 4, 20, fade(c, 0.14), 5, fade(c, 0.5), 0.9);
      if (!g.compact) g.txt('Cell ' + (i + 4), x + tw / 2, 105, muted, 7.6, 'center', tw - 8);
      if (i < 2) hatch(g, x + tw, 47, gap, 72, fade(muted, 0.25), 5);
      x += tw + gap;
    });

    handle(g, x0 + w, 83, clamped ? gold : blue);

    if (g.compact) {
      g.legend(...tracks.map((tw, i) => ['Column ' + (i + 1) + ' · ' + specs[i], round(tw) + ' px', tones[i]]));
      g.txt('8px gaps · ' + avail + 'px left', x0, 138, white, g.labelSize, 'left', 360);
    } else if (clamped) {
      const over = 226 - w;
      pill(g, 196, 130, 208, 17, '70px floor hit · overflows +' + over + ' px', gold, ink, 8);
    } else {
      const sumStr = tracks.map((t) => Math.round(t)).join(' / ') + ' px';
      pill(g, 252, 130, 152, 17, sumStr, fade(blue, 0.2), blue, 8.2);
    }
    return templates[ti] + ' at ' + w + 'px' + (clamped ? ' · overflows by ' + (226 - w) + 'px' : '');
  },
  {
    tip: 'Pick a column template at the top, or drag the right handle to resize the grid.',
    compact: true,
    prompt: (i, width) =>
      'Use display: grid; grid-template-columns: ' + templates[i] + '; gap: 8px; ' +
      (i === 3 && width < 226
        ? 'Three 70px columns and two gaps require 226px. At ' + width + 'px, switch to two columns to avoid overflow.'
        : 'Verify the three columns fit at ' + width + 'px with the two gaps included.'),
    point: (x, y) => {
      if (y <= 32) return [clamp(floor(((x - 14) / 392) * 4), 0, 3), null];
      return [null, clamp(x - 24, 200, 360)];
    },
    actions: [
      ['1fr 2fr 1fr', [1, 320]],
      ['minmax narrow', [3, 200]],
    ],
    links: 'flexbox-alignment auto-fit-vs-auto-fill css-subgrid',
  },
);

// 4. Auto-Fit vs Auto-Fill
add(
  'Auto-Fit vs Auto-Fill|repeat auto-fit|repeat auto-fill|responsive grid',
  'Decide whether a responsive card grid stretches few items or keeps empty columns',
  'Difference between CSS grid repeat auto-fit and auto-fill',
  'Both keywords create as many minmax() tracks as fit inside the row. When fewer items exist than tracks, auto-fit collapses empty tracks so cards stretch, while auto-fill keeps the empty ghost slots.',
  'Should sparse rows stretch wide or preserve fixed column alignment? Use auto-fit to expand cards across leftover space, or auto-fill to keep trailing empty slots sized consistently.',
  [P('Keyword', 'auto-fit|auto-fill', 0), R('Container width', 160, 360, 340, 'px', 20)],
  (g, ki, w) => {
    const kw = ki ? 'auto-fill' : 'auto-fit';
    segToggle(g, 14, 9, 168, 19, ['auto-fit', 'auto-fill'], ki, ki ? gold : mint, 8.5);
    tag(g, 406, 18, 'repeat(' + kw + ', minmax(72px, 1fr))', muted, 'right', 214);

    const x0 = 24;
    const gap = 6;
    const tracks = Math.max(1, floor((w + gap) / 78));
    const items = 2;
    const empty = Math.max(0, tracks - items);
    const cols = ki === 0 ? Math.min(items, tracks) : tracks;
    const slotW = (w - gap * (cols - 1)) / cols;

    hRuler(g, x0, x0 + w, 36, w + ' px', white, 8.2);
    card(g, x0, 46, w, 74, fade(white, 0.3), '#101728', 8);

    for (let i = 0; i < cols; i++) {
      const sx = x0 + i * (slotW + gap);
      if (i < items) {
        const tone = i === 0 ? mint : blue;
        g.r(sx + 2, 51, slotW - 4, 64, fade(tone, 0.24), 6, tone, 1.2);
        g.txt('Card ' + (i + 1), sx + slotW / 2, 74, white, 9.2, 'center', slotW - 10);
        g.txt(Math.round(slotW) + ' px', sx + slotW / 2, 90, tone, 8.2, 'center', slotW - 10);
      } else {
        hatch(g, sx + 2, 51, slotW - 4, 64, fade(muted, 0.2), 6);
        g.ctx.setLineDash([3, 3]);
        g.r(sx + 2, 51, slotW - 4, 64, null, 6, fade(muted, 0.55), 1);
        g.ctx.setLineDash([]);
        g.txt('empty', sx + slotW / 2, 75, muted, 8, 'center', slotW - 10);
        g.txt(Math.round(slotW) + ' px', sx + slotW / 2, 89, fade(muted, 0.8), 7.6, 'center', slotW - 10);
      }
    }

    handle(g, x0 + w, 83, ki ? gold : mint);

    tag(g, x0, 138, tracks + ' tracks fit · 2 items', muted, 'left', 160);
    if (empty === 0) {
      pill(g, 240, 130, 164, 17, '0 empty tracks (identical)', fade(blue, 0.2), blue, 8);
    } else if (ki === 0) {
      pill(g, 208, 130, 196, 17, 'Collapsed ' + empty + ' empty · stretched', mint, ink, 8);
    } else {
      pill(g, 212, 130, 192, 17, 'Kept ' + empty + ' empty ghost slot' + (empty > 1 ? 's' : ''), gold, ink, 8);
    }
    return kw + ' · ' + Math.round(slotW) + 'px cards (' + (ki ? empty + ' ghost' : empty + ' collapsed') + ')';
  },
  {
    tip: 'Toggle auto-fit / auto-fill or drag the right handle to see empty tracks appear.',
    point: (x, y) => {
      if (y <= 32 && x <= 190) return [x < 98 ? 0 : 1, null];
      return [null, clamp(x - 24, 160, 360)];
    },
    actions: [
      ['Toggle keyword', (a, b) => [(a + 1) % 2, b]],
      ['Wide (360 px)', (a) => [a, 360]],
    ],
    links: 'css-grid-tracks container-queries responsive-composition',
  },
);

// 5. CSS Subgrid
add(
  'CSS Subgrid|subgrid|aligned card rows',
  'Line up card headings, descriptions, and footer buttons across a row',
  'Keep CSS grid card footers aligned when one card has a longer title',
  'Setting grid-template-rows: subgrid lets nested cards inherit the parent grid’s row tracks. A taller title in one card automatically expands the shared title track so every sibling body and button stays aligned.',
  'Do card titles, summaries, and buttons jump to jagged heights when copy wraps? Span cards across explicit parent tracks and apply grid-template-rows: subgrid.',
  [P('Row alignment', 'Independent cards|Subgrid rows', 1), P('Middle title', '1 line|3 lines', 1)],
  (g, sub, tall) => {
    segToggle(g, 14, 9, 224, 19, ['Independent cards', 'Subgrid rows'], sub, sub ? mint : pink, 8.2);
    segToggle(g, 248, 9, 158, 19, ['1-line title', '3-line title'], tall, gold, 8.2);

    const cw = 112;
    const gap = 12;
    const x0 = 32;
    const y0 = 35;
    const ch = 100;
    const cards = [
      { title: ['Starter'], body: 'Core hosting & SSL', cta: 'Choose', c: blue },
      {
        title: tall ? ['Enterprise', 'Dedicated', 'Cluster'] : ['Enterprise'],
        body: 'Isolated edge nodes',
        cta: 'Choose',
        c: mint,
      },
      { title: ['Studio'], body: 'Team preview links', cta: 'Choose', c: lilac },
    ];

    const sharedTitleH = tall ? 34 : 14;
    const sharedBodyY = y0 + 10 + sharedTitleH + 10;
    const sharedCtaY = y0 + ch - 22;

    if (sub) {
      for (const ry of [y0 + 10 + sharedTitleH + 4, sharedBodyY + 20, sharedCtaY - 3]) {
        dashLine(g, 24, ry, 400, ry, fade(mint, 0.45), 1, [4, 3]);
      }
      tag(g, 14, y0 + 18, 'T', mint, 'center', 14);
      tag(g, 14, sharedBodyY + 9, 'B', mint, 'center', 14);
      tag(g, 14, sharedCtaY + 7, 'C', mint, 'center', 14);
    }

    const bodyYs = [];
    const ctaYs = [];
    cards.forEach((cd, i) => {
      const cx = x0 + i * (cw + gap);
      const tH = cd.title.length * 10 + 4;
      const bodyY = sub ? sharedBodyY : y0 + 10 + tH + 10;
      const ctaY = sub ? sharedCtaY : bodyY + 26;
      const cardH = sub ? ch : ctaY + 20 - y0;
      bodyYs.push(bodyY);
      ctaYs.push(ctaY);

      card(g, cx, y0, cw, cardH, fade(sub ? mint : cd.c, 0.48), '#131b2e', 7);
      cd.title.forEach((line, li) => {
        g.txt(line, cx + 10, y0 + 15 + li * 10, white, 8.8, 'left', cw - 20);
      });
      g.r(cx + 10, bodyY, cw - 20, 15, fade(muted, 0.14), 3);
      g.txt(cd.body, cx + 14, bodyY + 7.5, muted, 7.2, 'left', cw - 28);
      pill(g, cx + 10, ctaY, cw - 20, 14, cd.cta, cd.c, ink, 7.8);
    });

    // Pink jagged step connectors when misaligned
    if (!sub && tall) {
      for (const ys of [bodyYs, ctaYs]) {
        const yL = ys[0] + 7;
        const yM = ys[1] + 7;
        const yR = ys[2] + 7;
        const gx1 = x0 + cw;
        const gx2 = x0 + cw * 2 + gap;
        g.p(
          [
            [gx1 + 1, yL],
            [gx1 + gap / 2, yL],
            [gx1 + gap / 2, yM],
            [gx1 + gap - 1, yM],
          ],
          pink,
          1.4,
        );
        g.p(
          [
            [gx2 + 1, yM],
            [gx2 + gap / 2, yM],
            [gx2 + gap / 2, yR],
            [gx2 + gap - 1, yR],
          ],
          pink,
          1.4,
        );
      }
    }

    const note = sub
      ? 'grid-template-rows: subgrid · shared row tracks locked'
      : tall
        ? 'Independent tracks · body & CTA step out of line'
        : 'Equal titles align by coincidence (try 3-line title)';
    g.txt(note, 210, 145, sub ? mint : tall ? pink : muted, 8, 'center', 390);
    return sub ? 'Subgrid: rows locked across all 3 cards' : tall ? 'Independent: body & CTA jagged' : 'Independent: aligned only at 1 line';
  },
  {
    tip: 'Toggle subgrid rows or middle title length using the top switches or action buttons.',
    point: (x, y, oa, ob) => {
      if (y <= 34) {
        if (x < 242) return [x < 126 ? 0 : 1, ob];
        return [oa, x < 327 ? 0 : 1];
      }
      return [(oa + 1) % 2, ob];
    },
    actions: [
      ['Toggle subgrid', (a, b) => [(a + 1) % 2, b]],
      ['Toggle title lines', (a, b) => [a, (b + 1) % 2]],
    ],
    links: 'css-grid-tracks modular-grid alignment',
  },
);

// 6. Box Model
add(
  'Box Model|content-box|border-box|box-sizing',
  'Stop padding and borders from making an element wider than its declared width',
  'Difference between CSS box-sizing content-box and border-box',
  'In content-box, declared width sizes only the inner content, so padding and borders add to the outside and can overflow a slot. In border-box, padding and borders fit inside the declared width.',
  'Does adding padding push elements past their container width? Apply box-sizing: border-box globally so declared widths represent the rendered outer box.',
  [P('box-sizing', 'content-box|border-box', 1), R('Padding', 0, 28, 16, 'px', 4)],
  (g, borderBox, pad) => {
    segToggle(g, 14, 9, 198, 19, ['content-box', 'border-box'], borderBox, borderBox ? mint : pink, 8.5);
    g.r(230, 14, 8, 8, blue, 2);
    g.txt('content', 242, 18, muted, 8, 'left', 44);
    g.r(290, 14, 8, 8, mint, 2);
    g.txt('padding', 302, 18, muted, 8, 'left', 46);
    g.r(352, 14, 8, 8, gold, 2);
    g.txt('border', 364, 18, muted, 8, 'left', 42);

    const declared = 180;
    const border = 6;
    const center = 210;
    const slotX = center - declared / 2;
    const contentW = borderBox ? declared - pad * 2 - border * 2 : declared;
    const outerW = borderBox ? declared : declared + pad * 2 + border * 2;
    const outerX = center - outerW / 2;
    const overflow = outerW > declared;

    hRuler(g, slotX, slotX + declared, 37, 'declared 180 px', white, 8.2);
    dashLine(g, slotX, 41, slotX, 122, fade(overflow ? pink : mint, 0.7), 1.2, [3, 3]);
    dashLine(g, slotX + declared, 41, slotX + declared, 122, fade(overflow ? pink : mint, 0.7), 1.2, [3, 3]);

    const cy = 81;
    const vPad = Math.min(pad, 14);
    const contentH = 26;
    const padH = contentH + vPad * 2;
    const outerH = padH + border * 2;

    if (overflow) {
      const spill = (outerW - declared) / 2;
      hatch(g, outerX, cy - outerH / 2 - 4, spill, outerH + 8, fade(pink, 0.4), 5);
      hatch(g, slotX + declared, cy - outerH / 2 - 4, spill, outerH + 8, fade(pink, 0.4), 5);
    }

    // Border, padding, content nested boxes
    g.r(outerX, cy - outerH / 2, outerW, outerH, gold, 6);
    g.r(outerX + border, cy - padH / 2, outerW - border * 2, padH, mint, 4);
    g.r(outerX + border + pad, cy - contentH / 2, contentW, contentH, blue, 3);
    g.txt('content ' + contentW + 'px', center, cy, ink, 8.8, 'center', contentW - 8);

    handle(g, outerX + outerW, cy, overflow ? pink : mint);

    hRuler(g, outerX, outerX + outerW, 126, 'total ' + outerW + ' px', overflow ? pink : mint, 8.2);
    const eq = borderBox
      ? contentW + ' + 2×' + pad + ' + 2×6 = 180 px (fits slot)'
      : '180 + 2×' + pad + ' + 2×6 = ' + outerW + ' px (+' + (outerW - declared) + ' overflow)';
    g.txt(eq, center, 143, overflow ? pink : mint, 8.2, 'center', 392);
    return (borderBox ? 'border-box' : 'content-box') + ' · total ' + outerW + 'px (content ' + contentW + 'px)';
  },
  {
    tip: 'Switch box-sizing at top, or drag sideways to change padding.',
    point: (x, y) => {
      if (y <= 32 && x <= 216) return [x < 113 ? 0 : 1, null];
      return [null, clamp(((Math.abs(x - 210) - 96) / 28) * 28, 0, 28)];
    },
    actions: [
      ['Toggle box-sizing', (a, b) => [(a + 1) % 2, b]],
      ['Padding 24 px', (a) => [a, 24]],
    ],
    links: 'margin-collapsing spacing-scale',
  },
);

// 7. Margin Collapsing
add(
  'Margin Collapsing|collapsing margins|block margin collapse',
  'Understand why vertical margins between stacked blocks merge instead of adding',
  'Why two stacked CSS elements have less vertical gap than both margins combined',
  'In normal block flow, touching vertical margins collapse into the larger of the two values rather than summing. Placing elements inside a flex or grid container isolates margins so both values add up.',
  'Are stacked gaps smaller or larger than expected? Account for block margin collapse or switch the parent to flex/grid with gap for predictable spacing.',
  [R('Top margin-bottom', 0, 40, 24, 'px', 4), P('Parent layout', 'Block (collapses)|Flex / Grid (isolated)', 0)],
  (g, mb, isolated) => {
    const mt = 20;
    const gap = isolated ? mb + mt : Math.max(mb, mt);
    const scale = 0.85;
    const px = 18;
    const py = 12;
    const pw = 180;
    const ph = 132;
    card(g, px, py, pw, ph, fade(isolated ? mint : gold, 0.45), '#101728', 8);
    tag(g, px + pw / 2, py + 10, isolated ? 'display: flex' : 'display: block', isolated ? mint : gold, 'center', 140);

    const bx = px + 14;
    const bw = pw - 28;
    const bh = 24;
    const aY = py + 24;
    const gapH = gap * scale;
    const bY = aY + bh + gapH;

    // Shaded margin bands
    const mbH = mb * scale;
    const mtH = mt * scale;
    if (isolated) {
      if (mbH > 0) g.r(bx, aY + bh, bw, mbH, fade(blue, 0.28));
      g.r(bx, aY + bh + mbH, bw, mtH, fade(gold, 0.28));
      dashLine(g, bx, aY + bh + mbH, bx + bw, aY + bh + mbH, fade(white, 0.55), 1, [3, 2]);
    } else {
      if (mbH > 0) g.r(bx, aY + bh, bw, mbH, fade(blue, 0.28));
      g.r(bx, bY - mtH, bw, mtH, fade(gold, 0.28));
      const ovTop = Math.max(aY + bh, bY - mtH);
      const ovBot = Math.min(aY + bh + mbH, bY);
      if (ovBot > ovTop) hatch(g, bx, ovTop, bw, ovBot - ovTop, fade(pink, 0.55), 5);
    }

    g.r(bx, aY, bw, bh, blue, 5);
    g.txt('Box A · mb ' + mb + 'px', bx + bw / 2, aY + bh / 2, ink, 8.6, 'center', bw - 8);
    g.r(bx, bY, bw, bh, gold, 5);
    g.txt('Box B · mt 20px', bx + bw / 2, bY + bh / 2, ink, 8.6, 'center', bw - 8);

    vRuler(g, px + pw + 8, aY + bh, bY, gap + 'px', isolated ? mint : pink, 1);

    // Right panel
    segToggle(g, 244, 14, 160, 20, ['Block', 'Flex / Grid'], isolated, isolated ? mint : gold, 8.5);
    card(g, 244, 42, 160, 74, '#364463', '#131b2e', 8);
    g.txt(isolated ? 'Isolated margins' : 'Collapsed margin', 324, 56, isolated ? mint : gold, 9.2, 'center', 148);
    tag(g, 324, 71, 'A mb: ' + mb + ' · B mt: 20', muted, 'center', 148);
    const formula = isolated ? mb + ' + 20 = ' + gap + ' px' : 'max(' + mb + ', 20) = ' + gap + ' px';
    pill(g, 256, 84, 136, 22, formula, fade(isolated ? mint : pink, 0.22), white, 9.2);

    const overlap = isolated ? 0 : Math.min(mb, mt);
    pill(
      g,
      244,
      124,
      160,
      19,
      isolated ? '0 px swallowed' : overlap + ' px overlap merged',
      isolated ? mint : pink,
      ink,
      8.2,
    );
    return (isolated ? 'Isolated · ' : 'Collapsed · ') + formula;
  },
  {
    tip: 'Drag vertically on the stacked boxes to change Box A margin-bottom, or toggle layout.',
    point: (x, y) => {
      if (x >= 240 && y <= 40) return [null, x < 324 ? 0 : 1];
      return [clamp(((y - 60) / 56) * 40, 0, 40), null];
    },
    actions: [
      ['Toggle layout', (a, b) => [a, (b + 1) % 2]],
      ['Set mb = 36 px', (_, b) => [36, b]],
    ],
    links: 'box-model spacing-scale flexbox-alignment',
  },
);

// 8. Stacking Context
add(
  'Stacking Context|z-index trap|isolation isolate',
  'Fix why z-index 9999 still stays stuck behind another element',
  'Why a higher CSS z-index gets covered by a sibling element',
  'A positioned parent with a numeric z-index creates a new stacking context that traps all descendants inside its layer. No child z-index can escape above a higher-ranked sibling context.',
  'Is a dropdown or modal stuck behind a neighbor despite a huge z-index? Inspect ancestors for stacking contexts (z-index, transform, opacity, isolation) or move the overlay to the root/top layer.',
  [P('Parent A context', 'z-index: 1 (traps)|z-index: auto (flat)', 0), P('Child A z-index', 'z-index: 10|z-index: 9999', 1)],
  (g, flat, huge) => {
    const cz = huge ? 9999 : 10;
    segToggle(g, 14, 9, 214, 19, ['z: 1 (traps)', 'z: auto (flat)'], flat, flat ? mint : pink, 8.2);
    segToggle(g, 238, 9, 168, 19, ['Child z: 10', 'Child z: 9999'], huge, lilac, 8.2);

    // Parent A
    const paX = 20;
    const paY = 40;
    const paW = 206;
    const paH = 82;
    if (flat) {
      g.ctx.setLineDash([4, 3]);
      g.r(paX, paY, paW, paH, '#10182b', 8, fade(blue, 0.55), 1.2);
      g.ctx.setLineDash([]);
    } else {
      card(g, paX, paY, paW, paH, pink, '#181426', 8);
    }
    g.txt('Parent A', paX + 10, paY + 13, flat ? blue : pink, 9.2, 'left', 90);
    tag(g, paX + 10, paY + 25, flat ? 'z-index: auto' : 'z-index: 1 (trap)', muted, 'left', 108);

    const drawChildA = (trapped) => {
      const cx = 120;
      const cy = 58;
      const cw = 152;
      const ch = 46;
      if (!trapped) g.r(cx + 3, cy + 4, cw, ch, '#060912aa', 7);
      g.r(cx, cy, cw, ch, lilac, 7, white, trapped ? 0.8 : 1.4);
      const tx = trapped ? 166 : cx + cw / 2;
      g.txt('Child A', tx, cy + 17, ink, 9.8, 'center', trapped ? 82 : 138);
      g.txt('z: ' + cz, tx, cy + 31, fade(ink, 0.85), 8.6, 'center', trapped ? 82 : 138);
    };

    const drawParentB = (onTop) => {
      const bx = 216;
      const by = 46;
      const bw = 184;
      const bh = 74;
      if (onTop) g.r(bx - 3, by + 3, bw, bh, '#060912aa', 8);
      g.r(bx, by, bw, bh, onTop ? gold : '#423522', 8, gold, 1.3);
      const tx = onTop ? bx + bw / 2 : 338;
      g.txt('Parent B', tx, by + 26, onTop ? ink : gold, 10, 'center', onTop ? 160 : 112);
      g.txt('z-index: 2', tx, by + 42, onTop ? fade(ink, 0.82) : fade(gold, 0.85), 8.5, 'center', onTop ? 160 : 112);
      if (onTop) {
        g.ctx.setLineDash([3, 2]);
        g.r(bx, 58, 56, 46, fade(lilac, 0.16), [0, 7, 7, 0], fade(ink, 0.45), 1);
        g.ctx.setLineDash([]);
      }
    };

    if (flat) {
      drawParentB(false);
      drawChildA(false);
    } else {
      drawChildA(true);
      drawParentB(true);
    }

    const msg = flat
      ? 'Shared root · Child A (' + cz + ') pops above Parent B (2)'
      : 'Trapped in Parent A! z: ' + cz + ' still loses to z: 2';
    pill(g, 38, 130, 344, 19, msg, flat ? mint : pink, ink, 8.5);
    return flat ? 'Flat: Child A (' + cz + ') wins over z: 2' : 'Trapped: Parent B (2) covers Child A (' + cz + ')';
  },
  {
    tip: 'Switch Parent A context or Child A z-index to compare trapped vs flat stacking.',
    point: (x, y, oa, ob) => {
      if (y <= 34) {
        if (x < 232) return [x < 121 ? 0 : 1, ob];
        return [oa, x < 322 ? 0 : 1];
      }
      return [(oa + 1) % 2, ob];
    },
    actions: [
      ['Toggle Parent A', (a, b) => [(a + 1) % 2, b]],
      ['Toggle Child z', (a, b) => [a, (b + 1) % 2]],
    ],
    links: 'popover-api css-positioning modal-dialog',
  },
);

// 9. CSS Positioning
add(
  'CSS Positioning|static relative absolute fixed sticky',
  'Move an element relative to itself, a parent card, or the browser window',
  'Difference between CSS position static, relative, absolute, and fixed',
  'Relative shifts an element visually while keeping its original flow slot. Absolute and fixed remove the element from flow, anchoring it to the nearest positioned ancestor or to the viewport respectively.',
  'Should surrounding items close the gap and should the box stay pinned on scroll? Pick relative to nudge in flow, absolute inside a relative parent, or fixed against the viewport.',
  [P('position', 'static|relative|absolute|fixed', 2), R('Scroll offset', 0, 80, 32, 'px', 8)],
  (g, mode, scroll) => {
    const names = ['static', 'relative', 'absolute', 'fixed'];
    const tones = [blue, gold, lilac, mint];
    const tone = tones[mode];
    segToggle(g, 14, 8, 252, 19, names, mode, tone, 8.2);
    pill(g, 276, 8, 130, 19, 'scroll: ' + scroll + ' px', fade(muted, 0.2), white, 8.2);

    // Mini viewport
    const vx = 20;
    const vy = 34;
    const vw = 236;
    const vh = 112;
    card(g, vx, vy, vw, vh, '#43557a', '#0d1322', 7);
    g.r(vx, vy, vw, 14, '#1a2338', [7, 7, 0, 0]);
    g.d(vx + 9, vy + 7, 2.2, pink);
    g.d(vx + 16, vy + 7, 2.2, gold);
    g.d(vx + 23, vy + 7, 2.2, mint);
    tag(g, vx + vw / 2, vy + 7, 'viewport', muted, 'center', 80);

    const by = vy + 14;
    const bh = vh - 14;
    const sy = scroll * 0.52;
    const inView = (y) => y >= by + 7 && y <= by + bh - 7;

    clip(g, vx + 1, by, vw - 2, bh - 1, () => {
      const px = vx + 12;
      const py = by + 10 - sy;
      const pw = vw - 30;
      const ph = 98;
      g.ctx.setLineDash([3, 3]);
      g.r(px, py, pw, ph, '#121a2d', 6, mode === 2 ? lilac : fade(muted, 0.55), 1.1);
      g.ctx.setLineDash([]);
      if (inView(py + 9)) tag(g, px + 8, py + 9, 'relative parent', mode === 2 ? lilac : muted, 'left', 110);

      const ix = px + 10;
      const iw = pw - 20;
      const drawItem = (x, y, w, h, label, bg, fg = ink) => {
        g.r(x, y, w, h, bg, 5);
        if (inView(y + h / 2)) g.txt(label, x + w / 2, y + h / 2, fg, 8.2, 'center', w - 6);
      };

      // #1
      drawItem(ix, py + 20, iw, 19, '#1', '#26324d', white);

      if (mode === 0) {
        drawItem(ix, py + 45, iw, 19, '#2 static', tone, ink);
        drawItem(ix, py + 70, iw, 19, '#3', '#26324d', white);
      } else if (mode === 1) {
        g.ctx.setLineDash([3, 2]);
        g.r(ix, py + 45, iw, 19, null, 5, fade(gold, 0.55), 1);
        g.ctx.setLineDash([]);
        drawItem(ix, py + 70, iw, 19, '#3 (stays)', '#26324d', white);
        drawItem(ix + 14, py + 52, iw - 28, 19, '#2 relative', tone, ink);
      } else if (mode === 2) {
        drawItem(ix, py + 45, iw, 19, '#3 (moved up)', '#26324d', white);
        const ax = px + pw - 78;
        const ay = py + 12;
        drawItem(ax, ay, 72, 19, '#2 abs', tone, ink);
        if (inView(ay + 9)) g.arrow(px + pw - 4, py + 4, ax + 66, ay + 4, lilac);
      } else {
        drawItem(ix, py + 45, iw, 19, '#3 (moved up)', '#26324d', white);
        const fx = vx + vw - 86;
        const fy = by + bh - 26;
        drawItem(fx, fy, 74, 20, '#2 fixed', tone, ink);
        g.arrow(vx + vw - 6, by + bh - 4, fx + 68, fy + 16, mint);
      }

      // Scrollbar thumb
      const trackH = bh - 8;
      const thumbH = 34;
      const thumbY = by + 4 + (scroll / 80) * (trackH - thumbH);
      g.r(vx + vw - 8, by + 4, 4, trackH, '#1d2740', 2);
      g.r(vx + vw - 8, thumbY, 4, thumbH, fade(white, 0.45), 2);
    });

    // Right info card
    card(g, 270, 34, 136, 112, fade(tone, 0.45), '#131b2e', 8);
    g.txt(names[mode], 338, 49, tone, 10, 'center', 120);
    const meta = [
      ['normal flow', 'yes', 'moves'],
      ['own slot', 'yes (kept)', 'moves'],
      ['parent box', 'no (gone)', 'moves'],
      ['viewport', 'no (gone)', 'pinned'],
    ][mode];
    const keys = ['Anchor', 'In flow', 'Scroll'];
    keys.forEach((k, i) => {
      const ry = 70 + i * 22;
      g.r(278, ry - 8, 120, 17, '#19233a', 4);
      g.txt(k, 284, ry, muted, 7.8, 'left', 44);
      g.txt(meta[i], 392, ry, i === 2 && mode === 3 ? mint : white, 7.8, 'right', 66);
    });

    return names[mode] + ' · anchor: ' + meta[0] + ' · ' + meta[2];
  },
  {
    tip: 'Pick a position mode at top, or drag vertically inside the viewport to scroll.',
    point: (x, y) => {
      if (y <= 30 && x <= 270) return [clamp(floor(((x - 14) / 252) * 4), 0, 3), null];
      return [null, clamp(((y - 48) / 92) * 80, 0, 80)];
    },
    actions: [
      ['Next mode', (a, b) => [(a + 1) % 4, b]],
      ['Scroll 72 px', (a) => [a, 72]],
    ],
    links: 'stacking-context sticky-navigation floating-navigation',
  },
);

// 10. Intrinsic Sizing
add(
  'Intrinsic Sizing|min-content|max-content|fit-content',
  'Size a box to its shortest word, full unwrapped line, or available space',
  'Difference between CSS width min-content, max-content, and fit-content',
  'Intrinsic keywords measure content instead of the parent alone. min-content shrinks to the widest unbreakable word, max-content never wraps, and fit-content clamps between them inside the available width.',
  'Should a badge or caption hug its text without overflowing? Use fit-content to shrink-wrap cleanly while still wrapping when the container narrows.',
  [P('width keyword', 'min-content|max-content|fit-content|100%', 2), R('Container width', 100, 320, 190, 'px', 10)],
  (g, ki, w) => {
    const labels = ['min-content', 'max-content', 'fit-content', '100%'];
    const tones = [blue, pink, mint, gold];
    const tone = tones[ki];
    segToggle(g, 14, 8, 392, 19, labels, ki, tone, 8.2);

    const x0 = 36;
    const minW = 88;
    const maxW = 184;
    let elW;
    if (ki === 0) elW = minW;
    else if (ki === 1) elW = maxW;
    else if (ki === 2) elW = Math.min(maxW, Math.max(minW, w));
    else elW = w;

    const overflow = elW > w;
    let lines;
    if (ki === 0) lines = ['Fast', 'responsive', 'layouts'];
    else if (ki === 1) lines = ['Fast responsive layouts'];
    else if (elW >= 180) lines = ['Fast responsive layouts'];
    else if (elW >= 124) lines = ['Fast responsive', 'layouts'];
    else lines = ['Fast', 'responsive', 'layouts'];

    hRuler(g, x0, x0 + w, 35, 'container ' + w + ' px', white, 8);
    g.ctx.setLineDash([4, 3]);
    g.r(x0, 44, w, 74, '#101728', 7, '#5a6e99', 1.2);
    g.ctx.setLineDash([]);

    const boxH = lines.length * 16 + 14;
    const boxY = 44 + (74 - boxH) / 2;
    g.r(x0, boxY, elW, boxH, fade(tone, 0.22), 6, overflow ? pink : tone, 1.3);
    if (overflow) {
      hatch(g, x0 + w, boxY, elW - w, boxH, fade(pink, 0.4), 5);
    }
    lines.forEach((ln, i) => {
      g.txt(ln, x0 + elW / 2, boxY + 14 + i * 16, white, 9.5, 'center', elW - 10);
    });

    handle(g, x0 + w, 81, white);
    hRuler(g, x0, x0 + elW, 127, 'box ' + elW + ' px', overflow ? pink : tone, 8);

    const note =
      ki === 0
        ? 'Wraps every opportunity · widest word = 88 px'
        : ki === 1
          ? overflow
            ? 'Never wraps · overflows container by +' + (elW - w) + ' px!'
            : 'Single unwrapped line · stays 184 px'
          : ki === 2
            ? 'min(184, max(88, ' + w + ')) = ' + elW + ' px'
            : 'Fills full container width (' + w + ' px)';
    g.txt(note, 210, 143, overflow ? pink : tone, 8, 'center', 392);
    return labels[ki] + ' → ' + elW + 'px in ' + w + 'px' + (overflow ? ' (overflow)' : '');
  },
  {
    tip: 'Pick a width keyword above, or drag the container handle sideways.',
    point: (x, y) => {
      if (y <= 32) return [clamp(floor(((x - 14) / 392) * 4), 0, 3), null];
      return [null, clamp(x - 36, 100, 320)];
    },
    actions: [
      ['Narrow (110 px)', (a) => [a, 110]],
      ['Wide (290 px)', (a) => [a, 290]],
    ],
    links: 'flex-grow-shrink css-grid-tracks',
  },
);

// 11. Container Queries
add(
  'Container Queries|@container|cqw|component responsive',
  'Make a reusable card adapt to its sidebar or parent width instead of the screen',
  'How CSS container queries differ from media queries for reusable cards',
  'Media queries only inspect the full viewport, so a card placed in a narrow sidebar on a wide desktop stays horizontal and cramped. Container queries react to the parent container’s own width.',
  'Will this component live in both narrow sidebars and wide columns? Mark the wrapper with container-type: inline-size and switch layouts with @container.',
  [P('Query rule', '@media (viewport)|@container (parent)', 1), R('Sidebar width', 100, 190, 124, 'px', 6)],
  (g, isContainer, sw) => {
    segToggle(g, 14, 8, 250, 19, ['@media (viewport)', '@container (parent)'], isContainer, isContainer ? mint : pink, 8.2);
    pill(g, 276, 8, 130, 19, 'viewport: 1200 px', fade(muted, 0.2), white, 8.2);

    const fx = 16;
    const fy = 34;
    const fw = 388;
    const fh = 110;
    card(g, fx, fy, fw, fh, '#3a4a6b', '#0d1322', 8);

    const sx = fx + 4;
    const mx = sx + sw + 4;
    const mw = fw - sw - 12;
    const stacked = isContainer && sw < 155;
    const cramped = !isContainer && sw < 145;

    g.r(sx, fy + 4, sw, fh - 8, '#131b2e', 6, cramped ? pink : isContainer ? fade(mint, 0.5) : '#32405e', 1);
    g.r(mx, fy + 4, mw, fh - 8, '#131b2e', 6, '#32405e', 1);
    tag(g, sx + sw / 2, fy + 14, 'Sidebar ' + sw + 'px', cramped ? pink : isContainer ? mint : muted, 'center', sw - 8);
    tag(g, mx + mw / 2, fy + 14, 'Main ' + (388 - sw) + 'px', muted, 'center', mw - 10);

    const drawCard = (x, y, w, h, stack, bad) => {
      g.r(x, y, w, h, '#1a253e', 6, bad ? pink : '#4e638f', 1);
      if (stack) {
        g.r(x + 6, y + 6, w - 12, 24, fade(blue, 0.35), 4, blue, 0.8);
        g.txt('Pro Plan', x + w / 2, y + 39, white, 8.2, 'center', w - 12);
        g.r(x + 12, y + 46, w - 24, 3, fade(muted, 0.4), 1.5);
        pill(g, x + 10, y + 54, w - 20, 14, 'Buy', mint, ink, 7.6);
      } else {
        const tw = clamp(w * 0.34, 24, 66);
        g.r(x + 6, y + 10, tw, h - 20, fade(blue, 0.35), 4, blue, 0.8);
        const rx = x + tw + 11;
        const rw = Math.max(20, w - tw - 17);
        g.txt(bad ? 'Pro…' : 'Pro Plan', rx, y + 22, bad ? pink : white, bad ? 7.4 : 8.8, 'left', rw);
        g.r(rx, y + 31, rw * 0.85, 3, fade(muted, 0.4), 1.5);
        pill(g, rx, y + 40, Math.min(rw, 52), 14, bad ? 'B…' : 'Buy', bad ? pink : mint, ink, 7.4);
      }
    };

    drawCard(sx + 6, fy + 24, sw - 12, 74, stacked, cramped);
    drawCard(mx + 10, fy + 28, mw - 20, 62, false, false);
    handle(g, sx + sw + 2, fy + fh / 2, isContainer ? mint : pink);

    if (cramped) pill(g, sx + 8, fy + 82, sw - 16, 13, 'cramped!', pink, ink, 7.2);
    if (!stacked && !cramped) {
      g.txt(isContainer ? '≥ 155px → row' : 'ignores parent', sx + sw / 2, fy + 100 - 10, isContainer ? mint : muted, 7.2, 'center', sw - 8);
    }

    return (isContainer ? '@container' : '@media') + ' · sidebar ' + (stacked ? 'stacks' : cramped ? 'cramped' : 'row') + ' (' + sw + 'px)';
  },
  {
    tip: 'Switch @media / @container above, or drag the sidebar divider handle.',
    point: (x, y) => {
      if (y <= 30 && x <= 270) return [x < 139 ? 0 : 1, null];
      return [null, clamp(x - 22, 100, 190)];
    },
    actions: [
      ['Toggle rule', (a, b) => [(a + 1) % 2, b]],
      ['Narrow sidebar', (a) => [a, 106]],
    ],
    links: 'responsive-composition css-grid-tracks',
  },
);

// 12. Sticky Table Headers
add(
  'Sticky Table Headers|sticky first column|frozen table header',
  'Keep the first column and header row visible while scrolling a wide table',
  'Freeze the header row and left label column in a scrolling HTML table',
  'Applying position: sticky with top: 0 and left: 0 pins the header row and identifier column inside the scroll container. Readers always see which row and month each cell belongs to.',
  'Do row labels vanish when users scroll a data table horizontally? Pin the header row and first column with position: sticky, an opaque background, and a higher z-index on the corner cell.',
  [R('Horizontal scroll', 0, 120, 64, 'px', 8), P('Sticky edges', 'None (scrolls away)|Pin header + col 1', 1)],
  (g, scroll, pinned) => {
    segToggle(g, 14, 8, 226, 19, ['None (scrolls away)', 'Pin header + col 1'], pinned, pinned ? mint : pink, 8.2);
    pill(g, 252, 8, 154, 19, 'scrollLeft: ' + scroll + ' px', fade(muted, 0.2), white, 8.2);

    const tx = 20;
    const ty = 34;
    const tw = 380;
    const th = 94;
    const col0W = 78;
    const colW = 84;
    const hdrH = 22;
    const rowH = 24;
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May'];
    const rows = [
      ['Hosting', '$42', '$44', '$48', '$51', '$53'],
      ['CDN', '$18', '$21', '$19', '$25', '$27'],
      ['Storage', '$64', '$68', '$72', '$76', '$80'],
    ];

    card(g, tx, ty, tw, th, '#3f5074', '#101728', 6);
    const leftSafe = pinned ? tx + col0W + 14 : tx + 14;
    const rightSafe = tx + tw - 14;

    clip(g, tx + 1, ty + 1, tw - 2, th - 2, () => {
      // Header bar background
      g.r(tx, ty, tw, hdrH, pinned ? '#173035' : '#182238');

      // Unpinned first column when scrolled
      if (!pinned) {
        const cx = tx - scroll;
        g.r(cx, ty + hdrH, col0W, th - hdrH, '#141d32');
        if (cx + col0W / 2 >= leftSafe && cx + col0W / 2 <= rightSafe) {
          g.txt('Item', cx + col0W / 2, ty + hdrH / 2, white, 8.2, 'center', col0W - 8);
          rows.forEach((r, ri) => {
            g.txt(r[0], cx + col0W / 2, ty + hdrH + ri * rowH + rowH / 2, white, 8, 'center', col0W - 8);
          });
        }
      }

      // Data columns
      months.forEach((m, mi) => {
        const cx = tx + col0W + mi * colW - scroll;
        if (cx + colW < tx || cx > tx + tw) return;
        g.p(
          [
            [cx, ty],
            [cx, ty + th],
          ],
          fade(muted, 0.2),
          0.8,
        );
        const mid = cx + colW / 2;
        if (mid >= leftSafe && mid <= rightSafe) {
          g.txt(m, mid, ty + hdrH / 2, pinned ? mint : muted, 8.2, 'center', colW - 10);
          rows.forEach((r, ri) => {
            g.txt(r[mi + 1], mid, ty + hdrH + ri * rowH + rowH / 2, white, 8.2, 'center', colW - 10);
          });
        }
      });

      // Row dividers
      for (let ri = 0; ri < 3; ri++) {
        const ry = ty + hdrH + ri * rowH;
        g.p(
          [
            [tx, ry],
            [tx + tw, ry],
          ],
          fade(muted, 0.22),
          0.8,
        );
      }

      // Pinned column 1 + corner + shadow
      if (pinned) {
        if (scroll > 0) {
          g.r(tx + col0W, ty, 10, th, g.grad(tx + col0W, ty, tx + col0W + 10, ty, '#04070eaa', '#04070e00'));
        }
        g.r(tx, ty, col0W, hdrH, '#1d3c42');
        g.r(tx, ty + hdrH, col0W, th - hdrH, '#152036');
        g.p(
          [
            [tx + col0W, ty],
            [tx + col0W, ty + th],
          ],
          fade(mint, 0.55),
          1,
        );
        g.d(tx + 9, ty + hdrH / 2, 2.5, mint);
        g.txt('Item', tx + col0W / 2 + 4, ty + hdrH / 2, mint, 8.2, 'center', col0W - 16);
        rows.forEach((r, ri) => {
          g.txt(r[0], tx + 10, ty + hdrH + ri * rowH + rowH / 2, white, 8, 'left', col0W - 16);
        });
      }
    });

    // Horizontal scrollbar track + thumb
    g.r(tx, 136, tw, 10, '#182138', 5);
    const thumbW = 140;
    const thumbX = tx + (scroll / 120) * (tw - thumbW);
    g.r(thumbX, 137, thumbW, 8, pinned ? mint : blue, 4);

    if (!pinned && scroll > 40) return 'Row labels scrolled off left (scroll ' + scroll + 'px)';
    return pinned ? 'Header + col 1 pinned · scroll ' + scroll + 'px' : 'Unpinned · scroll ' + scroll + 'px';
  },
  {
    tip: 'Drag sideways across the table or scrollbar to scroll, or toggle sticky edges.',
    point: (x, y) => {
      if (y <= 30 && x <= 244) return [null, x < 127 ? 0 : 1];
      return [clamp(((x - 40) / 340) * 120, 0, 120), null];
    },
    actions: [
      ['Toggle sticky', (a, b) => [a, (b + 1) % 2]],
      ['Scroll right', (_, b) => [112, b]],
    ],
    links: 'sticky-navigation css-positioning',
  },
);
