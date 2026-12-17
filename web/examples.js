// Concept-specific illustrations with the same coordinate system as art.js.
export function example(
  id,
  { ctx, base, label, rect, dot, path, glow, many, curve, gradient, rand, color, value },
) {
  const mint = '#73efcb',
    purple = '#ac91ff',
    gold = '#ffc06d',
    ice = '#8cc4ff',
    paper = '#f6f5ff',
    dark = '#101526',
    rose = '#ff95a4';
  base(color);
  function tag(x, y, text, ink = ice, w = 98) {
    rect(x - w / 2, y - 18, w, 36, dark, 7, ink, 1.4);
    label(text, x, y + 5, ink, 14);
  }
  const mono = (text, x, y, ink = paper, size = 15) => label(text, x, y, ink, size, 'left', 'monospace');
  function arrow(x, y, xx, yy, ink) {
    path(
      [
        [x, y],
        [xx, yy],
      ],
      ink,
      1.8,
    );
    ctx.save();
    ctx.translate(xx, yy);
    ctx.rotate(Math.atan2(yy - y, xx - x));
    path(
      [
        [0, 0],
        [-8, -5],
        [-8, 5],
      ],
      ink,
    );
    ctx.restore();
  }
  switch (id) {
    case 'negative-space': {
      const m = value ?? 55;
      rect(24, 17, 372, 156, '#e7deff', 5);
      dot(100, 94, 31, '#4e2580');
      for (let i = 0; i < 4; i++)
        rect(131 + m, 68 + i * 16, 190 - m - (i === 3 ? 39 : 0), i ? 6 : 9, i ? '#8e76be' : '#49326f', 3);
      path(
        [
          [131, 57],
          [131, 46],
          [131 + m, 46],
          [131 + m, 57],
        ],
        '#b15a62',
        1.5,
      );
      break;
    }
    case 'type-scale':
      label('Display', 70, 69, paper, 54, 'left');
      label('Heading', 72, 112, purple, 31, 'left');
      label('Body copy', 73, 147, ice, 18, 'left');
      [54, 31, 18].forEach((n, i) => mono(n + ' px', 286, [64, 109, 146][i], purple));
      break;
    case 'asymmetrical-balance':
      dot(116, 88, 60, '#a697e5');
      dot(309, 126, 22, gold);
      rect(36, 152, 348, 2, paper);
      path(
        [
          [188, 155],
          [177, 169],
          [199, 169],
        ],
        paper,
      );
      break;
    case 'gestalt-proximity':
    case 'gestalt-similarity':
      many(9, (i) =>
        many(4, (j) => {
          const group = id === 'gestalt-proximity';
          const x = group ? 55 + i * 29 + Math.floor(i / 3) * 39 : 66 + i * 36;
          dot(x, 42 + j * 35, 10, group || i % 3 ? purple : gold);
        }),
      );
      break;
    case 'modular-grid':
      many(4, (i) => many(6, (j) => rect(52 + j * 54, 25 + i * 36, 47, 29, '#b9a2ff1c', 2, purple)));
      rect(52, 25, 155, 65, purple, 3);
      rect(214, 97, 155, 29, ice, 3);
      break;
    case 'closure':
      ctx.setLineDash([47, 16]);
      ctx.strokeStyle = mint;
      ctx.lineWidth = 9;
      ctx.beginPath();
      ctx.arc(210, 95, 60, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      break;
    case 'leading': {
      const gap = value ?? 35;
      ['One line sets the pace.', 'The next leaves space.', 'The last brings us home.'].forEach((s, i) =>
        label(s, 210, 101 + (i - 1) * gap, paper, 21),
      );
      break;
    }
    case 'tracking':
    case 'kerning': {
      if (id === 'tracking') ctx.letterSpacing = (value ?? 8) + 'px';
      label(id === 'tracking' ? 'TYPE' : 'A V    AV', 210, 119, paper, 68);
      ctx.letterSpacing = '0px';
      break;
    }
    case 'complementary-colors':
    case 'analogous-colors':
    case 'color-temperature': {
      const colors =
        id === 'analogous-colors'
          ? ['#ee74b3', '#ec8489', '#ffaf73']
          : id === 'color-temperature'
            ? ['#ffb978', '#80d6ec']
            : ['#8d71f0', '#efd95f'];
      colors.forEach((f, i) => dot(210 + 112 * (i - (colors.length - 1) / 2), 95, 55, f));
      break;
    }
    case 'chroma-hierarchy':
    case 'value-grouping':
    case 'design-tokens':
      many(7, (i) =>
        many(3, (j) => {
          const f =
            id === 'value-grouping'
              ? ['#353654', '#9294ac', '#efede2'][j]
              : id === 'chroma-hierarchy'
                ? i === 4 && j === 1
                  ? gold
                  : '#48506c'
                : 'hsl(' + (i * 21 + 159) + ' 70% ' + (80 - 21 * j) + '%)';
          rect(53 + 46 * i, 30 + 45 * j, 39, 39, f, id === 'design-tokens' ? 6 : 20);
        }),
      );
      break;
    case 'visible-focus':
      tag(104, 93, 'Cancel', '#adb5cd', 84);
      tag(210, 93, 'Back', paper, 84);
      tag(316, 93, 'Next', mint, 84);
      rect(268, 69, 96, 48, null, 11, mint, 2.5);
      break;
    case 'optimistic-ui':
      tag(99, 90, '♡  41', paper, 84);
      tag(210, 90, '♥  42', rose, 84);
      tag(321, 90, '♥  42', mint, 84);
      ['Before', 'Pending', 'Saved'].forEach((s, i) => label(s, 99 + i * 111, 136, paper, 13));
      break;
    case 'perceived-latency':
      ['Tap', 'Feedback', 'Ready'].forEach((s, i) => {
        const x = [52, 148, 354][i];
        dot(x, 101, 6, [ice, mint, purple][i]);
        label(s, x, 78, paper, 14);
      });
      rect(52, 100, 303, 2, paper);
      rect(52, 112, 96, 9, mint, 4);
      rect(152, 112, 203, 9, purple, 4);
      break;
    case 'task-timeline':
    case 'tool-call-card':
    case 'change-preview':
    case 'approval-gate': {
      const lines = {
        'task-timeline': [
          ['09:15    Started', ice],
          ['09:16    Files read', mint],
          ['09:17    In review', gold],
        ],
        'tool-call-card': [
          ['read_file()', ice],
          ['   └─ notes.md', paper],
          ['✓  18 lines   24 ms', mint],
        ],
        'change-preview': [
          ['theme.css', paper],
          ['− gap    12px', rose],
          ['+ gap    18px', mint],
        ],
        'approval-gate': [
          ['Publish draft?', paper],
          ['2 pages will go live', ice],
        ],
      }[id];
      rect(72, 22, 276, 146, dark, 12, '#596990');
      lines.forEach(([t, f], i) => mono(t, 102, 63 + i * 33, f, i === 0 ? 18 : 15));
      if (id === 'approval-gate') {
        tag(155, 132, 'Cancel', paper, 92);
        tag(263, 132, 'Publish', mint, 98);
      }
      break;
    }
    case 'agent-handoff':
    case 'finite-state-machine':
    case 'three-act-structure':
    case 'optimistic-concurrency': {
      const names = {
        'agent-handoff': ['Planner', 'Brief', 'Writer'],
        'finite-state-machine': ['Idle', 'Loading', 'Ready'],
        'three-act-structure': ['Setup', 'Conflict', 'Resolution'],
        'optimistic-concurrency': ['Read v1', 'Edit', 'Check v1'],
      }[id];
      names.forEach((s, i) => {
        let x = 80 + i * 130,
          y = i === 1 ? 58 : 120;
        tag(x, y, s, [mint, gold, purple][i]);
      });
      arrow(124, 100, 166, 74, mint);
      arrow(256, 76, 297, 101, gold);
      if (id === 'finite-state-machine') arrow(288, 120, 135, 120, purple);
      break;
    }
    case 'exponential-backoff':
      [45, 65, 105, 185, 345].forEach((x, i) => {
        rect(x, 62, 3, 62, mint);
        dot(x + 1, 62, 5, ice);
        if (i) label(2 ** (i - 1) + 's', x - 10 * 2 ** (i - 1), 145, paper, 13);
      });
      break;
    case 'binary-search':
      [2, 5, 9, 13, 21, 35, 41].forEach((n, i) =>
        tag(60 + 50 * i, 106, String(n), i < 3 ? '#59627c' : i === 3 ? gold : mint, 39),
      );
      arrow(210, 39, 210, 78, gold);
      label('Find 21', 310, 60, mint);
      break;
    case 'idempotency':
      for (let i = 0; i < 3; i++) {
        tag(94, 43 + i * 51, 'Key A', ice);
        arrow(146, 43 + i * 51, 248, 94, ice);
      }
      tag(308, 94, '1 record', mint, 112);
      break;
    case 'few-shot-prompting':
      ['“Love it”', '“It broke”', '“Perfect”'].forEach((s, i) => {
        mono(s, 68, 57 + 45 * i, paper, 16);
        arrow(182, 51 + i * 45, 224, 51 + i * 45, purple);
        tag(284, 51 + i * 45, ['Positive', 'Negative', '?'][i], [mint, rose, gold][i]);
      });
      break;
    case 'animation-timeline':
    case 'staggered-motion':
    case 'motion-vectors':
      many(5, (i) =>
        many(10, (j) => {
          const x = 50 + j * 34,
            y = 37 + i * 29;
          if (id === 'motion-vectors') {
            const a = i * 0.41 + j * 0.27;
            arrow(x, y, x + 20 * Math.cos(a), y + 19 * Math.sin(a), ice);
          } else if (!j)
            rect(
              x + i * (id === 'staggered-motion' ? 28 : 41),
              y - 8,
              id === 'staggered-motion' ? 172 : 60 + rand() * 101,
              15,
              [mint, purple, gold, ice, rose][i],
              4,
            );
        }),
      );
      break;
    case 'path-animation': {
      const p = (t) => [45 + t * 330, 95 + Math.sin(t * 6) * 52];
      curve(120, p, purple, 2, [4, 4]);
      dot(...p(0.6), 12, paper);
      break;
    }
    case 'border-beam':
      glow(245, 63, 78, '#8987ff96');
      rect(
        106,
        63,
        208,
        68,
        dark,
        18,
        gradient(140, 0, 290, 0, '#54478a', purple, paper, purple, '#433383'),
        3,
      );
      label('View results', 210, 104, paper, 22);
      break;
    case 'liquid-metal':
      rect(
        93,
        48,
        234,
        94,
        gradient(
          190,
          48,
          225,
          139,
          '#555b73',
          '#eff9ff',
          '#8a93a3',
          '#fcfdff',
          '#4c5362',
          '#191931',
          '#b8c5d1',
        ),
        48,
        '#fff9',
        1,
      );
      label('Metal', 210, 103, dark, 25);
      break;
    case 'slope-chart':
      [33, 69, 111, 141].forEach((y, i) => {
        const to = [93, 37, 143, 81][i],
          f = [mint, gold, ice, rose][i];
        dot(85, y, 5, f);
        dot(335, to, 5, f);
        path(
          [
            [85, y],
            [335, to],
          ],
          f,
          2,
        );
      });
      break;
    case 'heatmap':
      many(14, (i) =>
        many(6, (j) => rect(42 + i * 24, 24 + j * 24, 21, 21, 'hsl(200 64% ' + (20 + rand() * 60) + '%)', 2)),
      );
      break;
    case 'histogram':
      many(18, (i) => {
        const h = 10 + 100 * Math.exp(-((i - 9) ** 2) / 19) + rand() * 18;
        rect(48 + 18 * i, 154 - h, 17, h, ice, 1);
      });
      break;
    case 'frequency-masking':
      for (let j = 0; j < 2; j++)
        path(
          many(121, (i) => [38 + i * 2.9, 147 - 110 * Math.exp(-((i - 45 - j * 26) ** 2) / 430)]),
          j ? gold + 'b0' : purple + 'bb',
        );
      label('Overlap', 210, 38, paper);
      arrow(210, 44, 210, 85, paper);
      break;
    case 'harmonic-series':
      many(10, (i) => {
        let h = 124 / (i * 0.55 + 1);
        rect(59 + i * 33, 148 - h, 6, h, purple, 3);
        label(i + 1 + '×', 62 + i * 33, 166, paper, 11);
      });
      break;
    case 'transient':
      curve(560, (t) => [24 + 372 * t, 92 + Math.sin(t * 221) * 67 * Math.exp(-t * 5)], rose, 2);
      break;
    case 'three-point-lighting':
      dot(210, 104, 36, gradient(180, 80, 239, 126, paper, '#c0897b', '#714d72', '#b6a5fb'));
      [
        [90, 151, 'Key', gold],
        [326, 151, 'Fill', ice],
        [210, 27, 'Rim', purple],
      ].forEach(([x, y, s, f]) => {
        path(
          [
            [x, y],
            [187, 82],
            [233, 123],
          ],
          f + '44',
        );
        glow(x, y, 44, f + '77');
        label(s, x, y + 5, paper);
      });
      break;
    case 'bokeh':
    case 'depth-of-field':
      for (let i = 0; i < 70; i++)
        dot(
          rand() * 420,
          rand() * 190,
          (value ?? 15) * (0.4 + rand()),
          [gold, ice, rose, purple][i % 4] + '6c',
        );
      if (id === 'depth-of-field') pineFocus();
      break;
    case 'color-grading':
      [gold, rose, ice].forEach((f, i) => {
        const x = 102 + 108 * i;
        for (let j = 0; j < 160; j++) {
          ctx.beginPath();
          ctx.arc(x, 93, 38, j * 0.04, (j + 1) * 0.04);
          ctx.strokeStyle = 'hsl(' + j * 2.25 + ' 85% 65%)';
          ctx.lineWidth = 8;
          ctx.stroke();
        }
        dot(x + i * 12 - 13, 88 + i * 6, 6, f);
        label(['Shadows', 'Midtones', 'Lights'][i], x, 156, paper, 12);
      });
      break;
    case 'variable-jump-height':
    case 'input-buffering':
      for (const h of id === 'variable-jump-height' ? [155, 300, 440] : [375])
        curve(
          72,
          (t) => [40 + 340 * t, 145 - t * (1 - t) * h],
          h === 155 ? gold : h === 300 ? mint : ice,
          2.5,
          [6, 4],
        );
      rect(30, 147, 360, 4, ice, 3);
      if (id === 'input-buffering') {
        rect(297, 36, 82, 112, gold + '35');
        label('Press', 323, 66, gold);
        dot(315, 87, 6, gold);
      }
      break;
    default:
      return false;
  }
  return true;
  function pineFocus() {
    path(
      [
        [143, 190],
        [210, 33],
        [277, 190],
      ],
      dark,
    );
    path(
      [
        [174, 162],
        [210, 62],
        [246, 162],
      ],
      mint,
    );
    path(
      [
        [184, 165],
        [210, 88],
        [236, 165],
      ],
      dark,
    );
  }
}
