import {
  lab,
  range as R,
  pick as P,
  seq,
  tau,
  white,
  muted,
  mint,
  gold,
  blue,
  pink,
  lilac,
  ink,
  palette,
} from './core.js';
const px = (n, l, h, v) => R(n, l, h, v, 'px');
const pct = (n, v) => R(n, 0, 100, v, '%');
const hue = R('Base hue', 0, 355, 250, '°', 5);
const hsl = (h, s, l) => 'hsl(' + h + ' ' + s + '% ' + l + '%)';
lab(
  'visual-hierarchy',
  [px('Headline', 18, 43, 32), P('Primary emphasis', 'Headline|Action|Image')],
  ({ r, txt, d, grad, ctx, glow, rand }, size, k) => {
    r(35, 20, 350, 150, grad(35, 20, 380, 174, '#161b37', '#292148'), 11, '#7b78b0');
    seq(44, () => d(210 + rand() * 160, 29 + rand() * 127, rand() * 1.1, white + '97'));
    txt('Orbit', 56, 60, k === 0 ? gold : white, size, 'left');
    for (let i = 0; i < 3; i++) r(56, 88 + i * 10, 138 - i * 21, 4, muted, 2);
    r(56, 131, 99, 23, k === 1 ? gold : '#384054', 5);
    txt('Explore', 106, 143, k === 1 ? ink : white, 13);
    const colors =
      k === 2 ? ['#ffe7ac', gold, '#d65c4d', '#662951'] : ['#dcc5fe', lilac, '#754ac2', '#312f70'];
    glow(291, 94, 94, colors[1] + '52');
    ctx.translate(291, 94);
    ctx.rotate(-0.38);
    ctx.beginPath();
    ctx.ellipse(0, 0, 76, 17, 0, 0, tau);
    ctx.strokeStyle = colors[0];
    ctx.lineWidth = 3;
    ctx.stroke();
    d(0, 0, 49, grad(-16, -44, 18, 43, ...colors));
    ctx.beginPath();
    ctx.ellipse(0, 0, 76, 17, 0, 0, tau / 2);
    ctx.stroke();
    d(-55, -38, 6, colors[0]);
    return 'Compare where you look first as size and accent move independently.';
  },
);
lab(
  'negative-space',
  [px('Clear space', 4, 90, 40), px('Subject radius', 15, 49, 32)],
  ({ d, r, p }, a, b) => {
    d(90, 95, b, mint);
    for (let i = 0; i < 5; i++) r(90 + a + b, 63 + i * 15, 275 - a - b - (i % 3) * 23, 7, lilac, 3);
    p(
      [
        [90 + b, 54],
        [90 + b, 44],
        [90 + b + a, 44],
        [90 + b + a, 54],
      ],
      gold,
    );
    return 'The nearest competing edge is ' + a + ' px from the subject.';
  },
);
lab(
  'asymmetrical-balance',
  [px('Right radius', 10, 58, 35), px('Right offset', 45, 140, 110)],
  ({ r, d, p }, a, b) => {
    const angle = Math.atan((a * a * b - 48 * 48 * 65) / 800000);
    const pt = (x) => [210 + x * Math.cos(angle), 122 + x * Math.sin(angle)];
    p([pt(-160), pt(160)], white, 3);
    p(
      [
        [210, 122],
        [185, 154],
        [235, 154],
      ],
      lilac,
      0,
    );
    for (const [x, s, f] of [
      [-65, 48, blue],
      [b, a, gold],
    ])
      d(pt(x)[0], pt(x)[1] - s, s, f);
    return (
      'An area × distance model ' +
      (Math.abs(angle) < 1e-6 ? 'balances evenly' : 'tips toward the ' + (angle > 0 ? 'right' : 'left')) +
      '. Smaller shapes need more leverage.'
    );
  },
);
for (const [id, field] of [
  ['gestalt-proximity', 'Group gap'],
  ['gestalt-similarity', 'Color interval'],
  ['common-region', 'Items per region'],
  ['visual-rhythm', 'Accent interval'],
  ['continuation', 'Path bend'],
]) {
  lab(id, [R(field, 2, 6, 3), px('Dot radius', 3, 10, 7)], ({ r, d }, a, b) => {
    const reg = id === 'common-region',
      gap = id === 'gestalt-proximity',
      path = id === 'continuation';
    if (reg)
      for (let i = 0; i < 12; i += a)
        r(32 + i * 30, 44, 30 * Math.min(12 - i, a) - 4, 101, blue + '22', 8, blue);
    seq(12, (i) =>
      seq(3, (j) => {
        const x = gap ? 36 + i * 24 + Math.floor(i / 4) * a * 7 : 45 + i * 30;
        const y = 65 + j * 30 + (path ? 6 * a * Math.sin(i * 0.56) : 0);
        d(
          x,
          y,
          b + (id === 'visual-rhythm' && i % a === 0 ? 4 : 0),
          id === 'gestalt-similarity' && i % a === 0 ? gold : lilac,
        );
      }),
    );
    return 'Follow the rows from left to right. ' + field + ' changes which marks read as one group.';
  });
}
lab('closure', [R('Gaps', 2, 14, 6), pct('Missing contour', 30)], ({ plot }, n, g) => {
  for (let i = 0; i < n; i++)
    plot(
      (t) => {
        const a = (tau * (i + t * (1 - g / 100))) / n;
        return [210 + 70 * Math.cos(a), 95 + 70 * Math.sin(a)];
      },
      mint,
      9,
    );
  return 100 - g + '% of the circumference remains visible. Can you still see a circle?';
});
lab('figure-and-ground', [pct('Background lightness', 29), pct('Shape lightness', 85)], ({ r, p }, a, b) => {
  r(0, 0, 420, 190, hsl(249, 35, a));
  p(
    seq(10, (i) => [
      210 + (i % 2 ? 32 : 76) * Math.sin((i * tau) / 10),
      100 - (i % 2 ? 32 : 76) * Math.cos((i * tau) / 10),
    ]),
    hsl(249, 35, b),
    0,
  );
  return 'Lightness difference = ' + Math.abs(a - b) + ' percentage points. Equal values erase the boundary.';
});
lab(
  'optical-alignment',
  [px('Optical shift', -16, 16, 6), px('Button radius', 40, 82, 64)],
  ({ d, p }, x, s) => {
    d(210, 95, s, blue);
    p(
      [
        [210 + x - s * 0.4, 95 - s * 0.55],
        [210 + x + s * 0.5, 95],
        [210 + x - s * 0.4, 95 + s * 0.55],
      ],
      ink,
      0,
    );
    p(
      [
        [210, 8],
        [210, 182],
      ],
      white,
      1,
      [3, 3],
    );
    return 'The dashed line marks the geometry. Judge the triangle by its visible weight.';
  },
);
for (const id of [
  'modular-grid',
  'responsive-composition',
  'atomic-design',
  'component-variants',
  'content-stress-testing',
])
  lab(
    id,
    {
      'modular-grid': [R('Columns', 2, 8, 4), px('Gutter', 2, 18, 7)],
      'responsive-composition': [px('Available width', 115, 380, 320), px('Minimum card width', 60, 150, 88)],
      'atomic-design': [P('Assembly', 'Atoms|Search field|Toolbar', 1), px('Spacing', 2, 22, 9)],
      'component-variants': [P('Intent', 'Primary|Secondary|Danger'), P('Size', 'Small|Medium|Large', 1)],
      'content-stress-testing': [
        P('Button label', 'Save|Save all changes|Save changes to this document', 1),
        px('Available width', 100, 325, 190),
      ],
    }[id],
    ({ r, txt, ctx }, a, b) => {
      if (id === 'component-variants' || id === 'content-stress-testing') {
        const stress = id === 'content-stress-testing',
          w = stress ? b : 108 + b * 40,
          s = stress
            ? ['Save', 'Save all changes', 'Save changes to this document'][a]
            : ['Publish', 'Cancel', 'Delete'][a];
        const h = stress ? 44 : 34 + b * 15;
        r(210 - w / 2, 95 - h / 2, w, h, stress ? blue : [mint, muted, pink][a], 9);
        txt(s, 210, 95, ink, stress ? 16 : 13 + b * 3);
        return stress && ctx.measureText(s).width > w - 20
          ? 'Text exceeds the padded area. Wrap or increase the width.'
          : 'The label fits inside this button.';
      }
      if (id === 'atomic-design') {
        const iw = 172,
          bw = 86,
          left = 210 - (iw + b + bw) / 2;
        if (a === 2) r(17, 39, 386, 112, '#394364', 12);
        if (a) r(60, 76, 300, 44, ink, 7, muted);
        txt('Search', left, 57, white, 14, 'left');
        r(left, 83, iw, 30, white, 4);
        r(left + iw + b, 83, bw, 30, mint, 4);
        txt('Find', left + iw + b + bw / 2, 98, ink);
        return (
          ['Separate parts', 'Combined control', 'Reusable toolbar'][a] +
          '. The same parts survive each level.'
        );
      }
      const grid = id === 'modular-grid',
        gap = grid ? b : 7,
        w = grid ? 370 : a,
        n = grid ? a : Math.max(1, Math.floor((a + gap) / (b + gap)));
      const cw = (w - (n - 1) * gap) / n;
      seq(n, (i) =>
        seq(3, (j) =>
          r(210 - w / 2 + i * (cw + gap), 23 + j * 50, cw, 50 - gap, palette[(i + j) % 5] + 'b9', 4),
        ),
      );
      return n + ' columns of ' + cw.toFixed(1) + ' px fit inside ' + w + ' px.';
    },
  );
const type = {
  'type-scale': [px('Body size', 11, 20, 15), R('Scale ratio', 1.1, 1.6, 1.3, '×', 0.05)],
  leading: [px('Line height', 14, 39, 27), px('Text size', 12, 24, 18)],
  'line-length': [px('Column width', 115, 370, 238), px('Text size', 12, 20, 15)],
  tracking: [px('Letter spacing', -3, 16, 5), px('Text size', 26, 54, 42)],
  kerning: [px('AV adjustment', -15, 18, -5), px('Capital size', 42, 82, 65)],
  'baseline-grid': [px('Baseline step', 14, 32, 22), P('Snap captions', 'Off|On', 1)],
  'font-pairing': [P('Display face', 'Georgia|DM|Monospace'), P('Body face', 'DM|Georgia|Monospace')],
  'tabular-figures': [P('Numerals', 'Proportional|Monospaced', 1), R('Live count', 101, 999, 511)],
  'hanging-punctuation': [px('Outdent', 0, 20, 13), px('Type size', 16, 28, 22)],
  'widows-and-orphans': [R('Lines on first page', 1, 7, 5), R('Lines in paragraph', 8, 11, 8)],
};
for (const [id, fs] of Object.entries(type))
  lab(id, fs, ({ ctx, r, txt, wrap }, a, b) => {
    const sample = 'At dawn the town wakes. Bikes roll across the bridge.';
    switch (id) {
      case 'type-scale':
        for (let i = 0; i < 3; i++)
          txt(
            ['Chapter', 'Subhead', 'Body copy'][i],
            52,
            [49, 111, 150][i],
            palette[i],
            a * b ** (3 - i * 1.5),
            'left',
            303,
          );
        return 'Heading size = ' + (a * b ** 3).toFixed(1) + ' px after three steps.';
      case 'leading':
        for (let i = 0; i < 4; i++)
          txt(
            ['A clear morning', 'over the old town.', 'All the windows', 'catch the sun.'][i],
            210,
            95 + (i - 1.5) * a,
            white,
            b,
          );
        return 'Line height is ' + (a / b).toFixed(2) + ' times the text size.';
      case 'line-length':
        r(208 - a / 2, 18, a + 5, 154, blue + '15');
        wrap(sample, 210 - a / 2, 37, a, white, b);
        return 'This column fits roughly ' + Math.floor(a / (b * 0.5)) + ' average letters per line.';
      case 'tracking':
        ctx.letterSpacing = a + 'px';
        txt('DESIGN', 210, 95, mint, b);
        return 'Spacing changes across the entire word.';
      case 'kerning':
        txt('A', 210, 95, lilac, b, 'right', 130, 'Georgia');
        txt('V', 210 + a, 95, white, b, 'left', 130, 'Georgia');
        return 'Only the gap between A and V moves.';
      case 'baseline-grid':
        for (let i = 0; i < 5; i++) {
          let y = 38 + i * a;
          r(33, y, 354, 1, lilac + '80');
          txt('Body text', 78, y - 6, white, 15, 'left');
          txt('Caption', 267, y - 5 + (b ? 0 : i * 3), mint, 12, 'left');
        }
        return b ? 'Captions share every baseline.' : 'A 3 px mismatch accumulates with each line.';
      case 'font-pairing': {
        const fonts = ['DM', 'Georgia', 'monospace'];
        txt('Daybreak', 210, 58, gold, 42, 'center', 360, ['Georgia', 'DM', 'monospace'][a]);
        txt('At dawn the town wakes.', 210, 111, white, 16, 'center', 355, fonts[b]);
        txt('Bikes roll across the bridge.', 210, 134, white, 16, 'center', 355, fonts[b]);
        return 'Compare the lowercase height and shape of the two roles.';
      }
      case 'tabular-figures':
        [111, b, 888].forEach((n, i) =>
          txt(n + '  /  1000', 140, 46 + 48 * i, white, 27, 'left', 260, a ? 'monospace' : 'DM'),
        );
        return 'Compare the position of the slash as the count changes.';
      case 'hanging-punctuation':
        r(94, 31, 1, 128, gold);
        txt('“', 95 - a, 65, white, b, 'left');
        txt('All the windows', 95 + Math.max(0, ctx.measureText('“').width - a), 65, white, b, 'left');
        txt('catch the sun.”', 95, 104, white, b, 'left');
        return 'The quote moves independently of the vertical text edge.';
      default:
        for (let i = 0; i < b; i++)
          r(
            40 + (i >= a ? 188 : 0),
            28 + (i >= a ? i - a : i) * 14,
            131 - (i % 3) * 13,
            7,
            i >= a ? mint : lilac,
            3,
          );
        return a === 1 || b - a === 1
          ? 'One line is isolated.'
          : 'The second column starts with ' + (b - a) + ' lines.';
    }
  });
for (const [id, f] of Object.entries({
  'complementary-colors': R('Opposing hue shift', -60, 60, 0, '°'),
  'analogous-colors': R('Neighbor angle', 5, 70, 26, '°'),
  'color-temperature': R('Warm shift', 0, 100, 65, '%'),
  'value-grouping': R('Value groups', 2, 7, 3),
  'chroma-hierarchy': pct('Surround saturation', 15),
  'simultaneous-contrast': pct('Right surround lightness', 75),
  'semantic-color': P('State', 'Success|Warning|Failure'),
  'perceptual-color-scales': R('Lightness steps', 3, 10, 6),
  '60-30-10-balance': R('Accent share', 2, 38, 10, '%'),
  'design-tokens': P('Theme', 'Dark|Light'),
}))
  lab(id, [hue, f], ({ r, d, txt }, h, b) => {
    const base = hsl(h, 82, 65);
    if (id === 'complementary-colors' || id === 'analogous-colors' || id === 'color-temperature') {
      const wrap = (v) => ((Math.round(v) % 360) + 360) % 360;
      const dHue = ((31 - h + 540) % 360) - 180;
      const warm = h + (dHue * b) / 100;
      let hues =
        id === 'analogous-colors'
          ? [h - b, h, h + b]
          : [h, id === 'color-temperature' ? warm : h + 180 + b];
      hues.forEach((v, i) => {
        let x = 210 + 116 * (i - (hues.length - 1) / 2);
        d(x, 86, 53, hsl(v, 78, 64));
        txt(wrap(v) + '°', x, 155);
      });
      return 'The hue positions are ' + hues.map((v) => wrap(v) + '°').join(', ') + '.';
    }
    if (id === 'simultaneous-contrast') {
      [15, b].forEach((l, i) => {
        r(40 + 170 * i, 25, 170, 140, hsl(h, 20, l));
        d(125 + i * 170, 95, 33, base);
      });
      return 'The center swatches have exactly the same color.';
    }
    if (id === '60-30-10-balance') {
      r(30, 30, 360, 130, hsl(h, 20, 31));
      r(30 + 0.6 * 360, 30, 144, 130, hsl(h + 34, 43, 66));
      r(390 - 3.6 * b, 30, b * 3.6, 130, base);
      return 'Dominant 60%, support ' + (40 - b) + '%, accent ' + b + '%.';
    }
    if (id === 'design-tokens' || id === 'semantic-color') {
      const token = id === 'design-tokens',
        fg = token ? base : [mint, gold, pink][b];
      r(68, 28, 284, 134, token && b ? white : hsl(h, 34, 16), 10);
      d(115, 95, 18, fg);
      txt(
        token ? 'Primary action' : ['Saved', 'Check details', 'Failed'][b],
        244,
        95,
        token && b ? ink : white,
        20,
      );
      return token
        ? 'The semantic accent survives a theme switch.'
        : 'The label and color both convey status.';
    }
    const n = id === 'chroma-hierarchy' ? 7 : b;
    seq(n, (i) =>
      r(
        28 + (364 * i) / n,
        32,
        355 / n,
        126,
        id === 'chroma-hierarchy'
          ? hsl(h, i === 3 ? 100 : b, 64)
          : id === 'perceptual-color-scales'
            ? 'oklch(' + (31 + (59 * i) / (n - 1)) + '% 0.1 ' + h + ')'
            : hsl(h, 46, 15 + (75 * i) / (n - 1)),
        5,
      ),
    );
    return id === 'chroma-hierarchy'
      ? 'The center stays saturated while the neighbors change.'
      : n + ' distinct steps span the same lightness interval.';
  });
lab('icon-family', [R('Stroke', 1, 7, 3, 'px'), R('Corner radius', 0, 27, 10, 'px')], ({ r, p }, a, b) => {
  seq(3, (i) => {
    const x = 74 + i * 106;
    r(x, 59, 63, 69, null, b, lilac, a);
    for (let j = 0; j <= i; j++)
      p(
        [
          [x + 12, 83 + j * 12],
          [x + 51, 83 + j * 12],
        ],
        mint,
        a,
      );
  });
  return 'All three marks share the same stroke and corner treatment.';
});
