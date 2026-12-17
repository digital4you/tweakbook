import {
  lab,
  range as R,
  pick as P,
  white,
  ink,
  muted,
  lilac,
  gold,
  blue,
  mint,
  pink,
  palette,
} from './core.js';

const px = (name, lo, hi, initial) => R(name, lo, hi, initial, 'px');

// Measure the ink of the actual glyph, independently of the line box.
function glyph({ ctx }, text, x, baseline, height, color) {
  ctx.save();
  ctx.font = '600 100px DM';
  ctx.textBaseline = 'alphabetic';
  ctx.textAlign = 'center';
  const scale = height / ctx.measureText(text).actualBoundingBoxAscent;
  ctx.translate(x, baseline);
  ctx.scale(scale, scale);
  ctx.fillStyle = color;
  ctx.fillText(text, 0, 0);
  ctx.restore();
}
function guide(g, y, label, color, labelY = y) {
  g.p(
    [
      [28, y],
      [262, y],
      [277, labelY],
    ],
    color + '99',
    1,
    [4, 3],
  );
  g.txt(label, 287, labelY, color, 13, 'left');
}
lab(
  'x-height',
  [R('X-height relative to caps', 45, 90, 72, '%'), px('Cap height', 60, 106, 90)],
  (g, ratio, cap) => {
    const x = (cap * ratio) / 100;
    g.r(28, 144 - x, 244, x, mint + '11');
    guide(g, 144 - cap, 'Cap height', lilac);
    guide(g, 144 - x, 'X-height', mint, Math.max(144 - x, 162 - cap));
    guide(g, 144, 'Baseline', muted);
    glyph(g, 'H', 93, 144, cap, lilac);
    glyph(g, 'x', 208, 144, x, mint);
    return (
      'The lowercase x rises ' + x.toFixed(1) + ' px above the baseline. The H stays ' + cap + ' px tall.'
    );
  },
);
lab('cap-height', [px('Capital height', 42, 102, 78), px('Icon height', 40, 98, 64)], (g, cap, icon) => {
  const center = 143 - cap / 2;
  guide(g, 143 - cap, 'Cap line', gold);
  guide(g, 143, 'Baseline', muted);
  g.r(
    89 - icon / 2,
    center - icon / 2,
    icon,
    icon,
    g.grad(50, center - 45, 105, center + 45, gold, '#f28562'),
    icon * 0.22,
  );
  g.p(
    [
      [89 - icon * 0.21, center],
      [89 - icon * 0.05, center + icon * 0.16],
      [89 + icon * 0.23, center - icon * 0.17],
    ],
    ink,
    icon * 0.075,
  );
  glyph(g, 'H', 201, 143, cap, white);
  return icon === cap
    ? 'The icon matches both the cap line and the baseline.'
    : 'The icon is ' +
        Math.abs(icon - cap) +
        ' px ' +
        (icon > cap ? 'taller' : 'shorter') +
        ' than the capitals.';
});
lab(
  'ascenders-and-descenders',
  [px('Baseline distance', 42, 79, 62), px('Type size', 41, 67, 55)],
  (g, gap, size) => {
    const { ctx } = g;
    const upper = 108 - gap / 2;
    for (const [i, word] of ['glyph', 'block'].entries()) {
      const y = upper + i * gap;
      guide(g, y, i ? 'Second line' : 'First line', muted);
      ctx.font = '600 ' + size + 'px DM';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'alphabetic';
      ctx.fillStyle = i ? mint : lilac;
      ctx.fillText(word, 55, y);
    }
    const clearance =
      gap -
      ctx.measureText('glyph').actualBoundingBoxDescent -
      ctx.measureText('block').actualBoundingBoxAscent;
    return clearance < 0
      ? 'The vertical ranges overlap by ' + Math.round(-clearance) + ' px. Check the g above the b.'
      : 'About ' + Math.round(clearance) + ' px separate the lowest tail from the tallest stem.';
  },
);
lab(
  'variable-fonts',
  [R('Font weight', 100, 900, 650, '', 10), px('Type size', 35, 80, 62)],
  (g, weight, size) => {
    const { ctx } = g;
    ctx.font = weight + ' ' + size + 'px DM';
    ctx.fillStyle = white;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('Signal', 210, 79);
    const width = ctx.measureText('Signal').width;
    g.r(57, 146, 306, 3, g.grad(57, 0, 363, 0, blue, lilac, pink), 2);
    g.d(57 + ((weight - 100) * 306) / 800, 147, 7, white);
    g.txt('Light', 57, 169, muted, 12, 'left');
    g.txt('wght ' + weight, 210, 169, lilac, 13);
    g.txt('Heavy', 363, 169, muted, 12, 'right');
    return 'At weight ' + weight + ' the word occupies ' + Math.round(width) + ' px in DM Sans.';
  },
);
lab('line-clamping', [R('Maximum lines', 1, 4, 2), px('Preview width', 192, 344, 274)], (g, limit, width) => {
  const { ctx } = g,
    x = (420 - width) / 2;
  const words =
    'The night train leaves at seven. Watch the sun set over the lake before the line climbs into the mountains. Bring a warm coat for the walk home.'.split(
      ' ',
    );
  ctx.font = '600 16px DM';
  const lines = [];
  while (words.length && lines.length < limit) {
    let line = words.shift();
    while (words.length && ctx.measureText(line + ' ' + words[0]).width <= width) line += ' ' + words.shift();
    lines.push(line);
  }
  if (words.length) {
    let end = lines.pop();
    while (ctx.measureText(end + '…').width > width) end = end.slice(0, -1);
    lines.push(end + '…');
  }
  g.r(x - 16, 16, width + 32, 158, '#20283f', 12, '#444e71');
  g.txt('Night train', x, 42, gold, 19, 'left');
  lines.forEach((line, i) => g.txt(line, x, 71 + i * 21, white, 16, 'left'));
  if (words.length) g.txt('Read more →', x, 154, mint, 13, 'left');
  return words.length
    ? 'The ellipsis marks the cut after ' + limit + ' ' + (limit === 1 ? 'line.' : 'lines.')
    : 'The entire preview fits without truncation.';
});

lab(
  'information-hierarchy',
  [P('Show through level', 'Event|Day|Session', 2), px('Indent per level', 0, 42, 26)],
  (g, depth, indent) => {
    const rows = [
      [0, 'Sound festival'],
      [1, 'Friday'],
      [2, '18:00   Field recordings'],
      [2, '20:00   Night sounds'],
      [1, 'Saturday'],
      [2, '11:00   Synth workshop'],
    ].filter(([level]) => level <= depth);
    const parentY = [];
    rows.forEach(([level, title], i) => {
      const x = 54 + level * indent,
        y = 95 + 26 * (i - (rows.length - 1) / 2);
      if (level) {
        g.p(
          [
            [x - indent, parentY[level - 1]],
            [x - indent, y],
            [x, y],
          ],
          muted + '73',
          1,
        );
        parentY[level - 1] = y;
      }
      parentY[level] = y + 5 - level;
      g.d(x, y, 5 - level, [gold, mint, lilac][level]);
      g.txt(title, x + 15, y, [gold, mint, white][level], [19, 16, 14][level], 'left');
    });
    return [
      'Only the event name is visible.',
      'Days divide the event into two groups.',
      'Indentation connects each timed session to its day.',
    ][depth];
  },
);
lab(
  'visual-weight',
  [px('Accent radius', 5, 22, 18), R('Accent opacity', 10, 100, 92, '%')],
  (g, r, opacity) => {
    for (let i = 0; i < 32; i++) {
      const x = 42 + (i % 8) * 48,
        y = 29 + Math.floor(i / 8) * 44;
      if (i !== 13) g.d(x, y, 11, '#7886ac');
      else {
        g.ctx.globalAlpha = opacity / 100;
        g.glow(x, y, r * 2, gold + '59');
        g.d(x, y, r, gold);
        g.ctx.globalAlpha = 1;
      }
    }
    return (
      'The warm mark has ' +
      ((r * r) / 121).toFixed(1) +
      ' times the area of a blue mark. Lower its opacity to compare their pull.'
    );
  },
);
lab(
  'optical-center',
  [px('Vertical adjustment', -18, 18, -6), P('Guides', 'Hidden|Visible', 1)],
  (g, offset, guides) => {
    [111, 309].forEach((x, i) => {
      g.r(x - 75, 14, 150, 133, '#22263e', 10, '#555879');
      const y = 80 + (i ? offset : 0);
      g.p(
        [
          [x, y - 33],
          [x + 37, y + 33],
          [x - 37, y + 33],
        ],
        i ? mint : lilac,
        0,
      );
      if (guides) {
        g.p(
          [
            [x - 75, 80],
            [x + 75, 80],
          ],
          white + 'aa',
          1,
          [4, 4],
        );
        g.p(
          [
            [x, 14],
            [x, 147],
          ],
          white + 'aa',
          1,
          [4, 4],
        );
      }
      g.txt(i ? 'Adjusted' : 'Geometric', x, 167, i ? mint : lilac, 14);
    });
    return 'The right triangle moves relative to the frame’s midpoint. Hide the guides and compare the space above and below.';
  },
);
lab('alignment', [P('Text alignment', 'Left|Center|Right'), P('Title', 'Short|Long', 1)], (g, side, long) => {
  const x = [54, 210, 366][side],
    align = ['left', 'center', 'right'][side];
  g.r(32, 18, 356, 154, g.grad(32, 0, 390, 190, '#373365', '#202044'), 10);
  g.txt('FRI  ·  20:00', x, 51, mint, 14, align);
  g.txt(long ? 'Night sounds' : 'Echo', x, 93, white, 36, align);
  g.txt('Studio 4, West Hall', x, 133, lilac, 16, align);
  g.p(
    [
      [x, 10],
      [x, 180],
    ],
    gold + 'aa',
    1,
    [5, 5],
  );
  return 'The gold line marks the shared ' + ['left edge.', 'center of the text lines.', 'right edge.'][side];
});
lab('gutters', [px('Gutter', 2, 30, 12), R('Columns', 2, 7, 4)], (g, gap, count) => {
  const width = (350 - gap * (count - 1)) / count;
  for (let i = 0; i < count; i++) {
    const x = 35 + i * (width + gap);
    g.r(x, 28, width, 117, g.grad(0, 28, 0, 145, lilac + 'bf', lilac + '40'), 5);
    if (i) g.r(x - gap, 28, gap, 117, mint + '2e');
  }
  g.txt(gap + ' px between columns', 210, 168, mint, 14);
  return (
    'After subtracting ' +
    gap * (count - 1) +
    ' px for gaps, each column is ' +
    width.toFixed(1) +
    ' px wide.'
  );
});
lab('aspect-ratio', [P('Frame', '1:1|4:3|16:9|2:1', 2), P('Fit', 'Cover|Contain')], (g, frame, fit) => {
  const w = 144 * [1, 4 / 3, 16 / 9, 2][frame],
    x = 210 - w / 2;
  g.r(x, 23, w, 144, ink);
  g.ctx.save();
  g.ctx.beginPath();
  g.ctx.rect(x, 23, w, 144);
  g.ctx.clip();
  const scale = fit ? Math.min(w / 216, 1) : Math.max(w / 216, 1);
  g.ctx.translate(210, 95);
  g.ctx.scale(scale, scale);
  g.r(-108, -72, 216, 144, g.grad(0, -72, 0, 72, '#674bbe', '#f69593', gold));
  g.d(72, -23, 22, '#ffedba');
  g.p(
    [
      [-108, 18],
      [-62, -40],
      [19, 38],
      [58, 3],
      [108, 30],
      [108, 72],
      [-108, 72],
    ],
    '#4c356c',
    0,
  );
  g.p(
    [
      [-108, 38],
      [-30, 20],
      [5, 33],
      [108, 3],
      [108, 72],
      [-108, 72],
    ],
    '#281f42',
    0,
  );
  g.ctx.restore();
  g.r(x, 23, w, 144, null, 0, white, 1.5);
  return fit
    ? 'The entire 3:2 source fits inside the frame. Empty bands absorb the difference.'
    : 'The 3:2 source fills the frame. Parts of the ' +
        (w < 216 ? 'sides' : 'top and bottom') +
        ' are cropped.';
});
lab('spacing-scale', [px('Base unit', 2, 10, 6), R('Group gap', 2, 5, 4, '×')], (g, unit, steps) => {
  const height = 6 * 10 + 4 * unit + unit * steps;
  let y = (190 - height) / 2;
  for (let i = 0; i < 6; i++) {
    const width = [178, 127, 155][i % 3];
    g.r(55, y, width, 10, palette[i < 3 ? 1 : 2], 3);
    y += 10;
    const gap = i === 2 ? steps * unit : unit;
    if (i === 2 || i === 0) {
      g.p(
        [
          [246, y],
          [254, y],
          [254, y + gap],
          [246, y + gap],
        ],
        gold,
        1.5,
      );
      g.txt(gap + ' px', 268, y + gap / 2, gold, 14, 'left');
    }
    y += gap;
  }
  return (
    'The larger break uses ' +
    steps +
    ' base units, or ' +
    steps * unit +
    ' px. The shorter gaps use one unit.'
  );
});
