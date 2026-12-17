import { white, muted, mint, blue, lilac, pink, gold, ink, tau } from '../../labs/core.js';
import {
  paper,
  night,
  palette,
  each,
  round,
  pane,
  tag,
  doc,
  lines,
  tiles,
  ring,
  hand,
  chip,
  photo,
  cloud,
  head,
  lock,
  code,
  span,
  slots,
  key,
  box,
} from './kit.js';

function scores(g, arr) {
  arr.forEach(([s, v, on], i) => {
    const x = 77 + i * 133;
    ring(g, x, 73, 40, v / 100, on ? mint : muted);
    tag(g, x, 73, round(v), on ? mint : white, 72, 18);
    tag(g, x, 136, s, on ? mint : muted);
  });
}
function standings(g, asc) {
  const order = [...g.rows].sort((a, b) => (b[1] - a[1]) * (asc ? -1 : 1));
  order.forEach(([s, v], i) => {
    const x = [209, 83, 335][i],
      y = 67 + i * 26,
      c = [gold, blue, lilac][i];
    g.r(x - 58, y, 116, 149 - y, c + '55', 6);
    tag(g, x, y - 34, s, c, 110, 16);
    tag(g, x, y - 12, v, white);
    tag(g, x, y + 14, i + 1, c, 60, 18);
  });
}
export default {
  'candidate-generation'(g, a, b) {
    head(g, 'Propose actions', 'Cutoff ' + b);
    g.rows.forEach(([s, v, k], i) => {
      const x = 85 + i * 124;
      tag(g, x, 48, s);
      g.d(x, 74, 15, k ? mint : muted);
      tag(g, x, 74, v, ink);
      if (k) {
        g.arrow(x, 94, x, 117, mint);
        box(g, x, 133, 95, s, mint, 26);
      } else tag(g, x, 131, 'Excluded', muted);
    });
  },
  'candidate-ranking': (g, a, b) => standings(g, b),
  'semantic-reranking'(g, a, b) {
    head(g, b ? '“Get PDF”' : '“Save”', 'Updated order');
    const order = (v, j) => [...v].sort((a, b) => b[1] - a[1]).findIndex((r) => r[0] === j);
    const raw = [
      ['Save', a],
      ['Export', 58],
      ['Email', 24],
    ];
    g.rows.forEach(([s, v], i) => {
      const y = 54 + 39 * order(raw, s),
        Y = 54 + 39 * order(g.rows, s);
      tag(g, 76, y, s + ' ' + raw[i][1], palette[i]);
      g.arrow(132, y, 284, Y, palette[i]);
      tag(g, 346, Y, s + ' ' + v, palette[i]);
    });
  },
  'intent-classification'(g, a, b) {
    g.box(210, 32, b ? '“Please refund this”' : '“Can you help me?”', lilac, 285, 39);
    g.rows.forEach(([s, v, on], i) => {
      const x = 76 + i * 134;
      g.arrow(210, 54, x, 92, on ? mint : muted);
      g.box(x, 116, s + ' ' + v, on ? mint : muted, 117);
    });
  },
  'action-classification'(g, a, b) {
    pane(g, 35, 16, 350, 133, 'Form · ' + g.b);
    const i = g.rows.findIndex((r) => r[2]);
    g.r(54, 56, 312, 37, b ? '#51617d' : paper, 5);
    code(g, 67, 74, i === 0 ? 'Sam▏' : 'Name', b ? white : ink);
    box(g, 310, 121, 113, 'Submit', i === 1 ? mint : blue);
    if (i === 1) hand(g, 321, 117);
    if (i === 0) key(g, 110, 121, 'S', true);
  },
  'action-masking'(g, a, b) {
    head(g, 'Document', g.b);
    g.rows.forEach(([s, v, on], i) => {
      const x = 74 + i * 136;
      box(g, x, 68, 119, s, on ? mint : b && !i ? muted : blue);
      if (!i && b) {
        g.p(
          [
            [22, 77],
            [128, 55],
          ],
          pink,
          3,
        );
        lock(g, x, 115);
      } else tag(g, x, 114, v, on ? mint : white, 60, 21);
    });
  },
  'target-disambiguation'(g, a, b) {
    const [top, second] = g.rows.map((r) => r[1]).sort((x, y) => y - x);
    const gap = top - second;
    const ask = gap < b;
    const win = g.rows.findIndex((r) => r[2]);
    const idle = (i) => (ask && g.rows[i][1] >= second ? gold : muted);
    pane(g, 20, 16, 232, 120, 'Document editor');
    g.r(32, 49, 72, 78, '#324368', 3);
    if (win === 1) box(g, 68, 70, 58, 'Save', mint, 24);
    else g.box(68, 70, 'Save', idle(1), 58, 24);
    if (win === 0) box(g, 175, 68, 98, 'Save', mint);
    else g.box(175, 68, 'Save', idle(0), 98, 29);
    tag(g, 192, 118, 'Save draft', win === 2 ? mint : idle(2));
    tag(g, 328, 40, 'Score gap', muted);
    tag(g, 328, 74, gap, ask ? gold : mint, 90, 30);
    tag(g, 328, 117, 'Need ' + b, white);
  },
  'top-k-selection'(g, a, b) {
    head(g, 'Keep top ' + b, 'Selected in mint');
    const rows = [...g.rows].sort((a, b) => b[1] - a[1]);
    rows.forEach(([s, v, on], i) => {
      const y = 49 + i * 35,
        w = Math.max(2, (340 * v) / 100),
        inside = w >= 105;
      span(g, 38, y, w, '', on ? mint : muted, 24);
      g.txt(s + ' ' + v, inside ? 46 : 46 + w, y + 12, inside ? ink : white, 13, 'left', 105);
    });
    g.p(
      [
        [27, 79 + (b - 1) * 35],
        [396, 79 + (b - 1) * 35],
      ],
      gold,
      2,
      [6, 5],
    );
  },
  'explicit-no-action-choice': (g) => scores(g, g.rows),
  'probability-distributions'(g, a, b) {
    let start = 0;
    g.rows.forEach(([s, v], i) => {
      g.plot(
        (t) => {
          const u = ((start + v * t) / 100) * tau;
          return [118 + 55 * Math.sin(u), 82 - 55 * Math.cos(u)];
        },
        palette[i],
        26,
      );
      start += v;
      g.d(252, 43 + i * 39, 6, palette[i]);
      tag(g, 321, 43 + i * 39, s + '  ' + round(v) + '%', palette[i]);
    });
    tag(g, 118, 82, g.b);
  },
  'policy-networks'(g, a, b) {
    head(g, 'Policy', g.b);
    g.r(46, 113, 330, 10, '#3c4e69', 3);
    g.d(210, 94, 18, white);
    g.rows.forEach(([s, v], i) => {
      const x = 210 + 133 * (i - 1);
      tag(g, x, 46, s + ' ' + round(v) + '%', palette[i], 128);
      if (i === 1) ring(g, 210, 94, 29, v / 100, mint, 6);
      else {
        const X = 210 + (i - 1) * (35 + v * 1.15);
        g.arrow(210 + (i - 1) * 34, 94, X, 94, palette[i]);
        g.d(X, 94, 3 + v * 0.07, palette[i]);
      }
    });
  },
  'confidence-calibration'(g, a, b) {
    tiles(g, 38, 12, 142, 142, 10, 10, (i) => (i < b ? mint : '#344467'), 3);
    tag(g, 290, 44, 'Predicted ' + g.a, blue, 170, 16);
    tag(g, 290, 80, 'Observed ' + g.b, mint, 170, 16);
    g.p(
      [
        [214, 131],
        [367, 131],
      ],
      muted,
    );
    g.d(214 + a * 1.53, 131, 6, blue);
    g.d(214 + b * 1.53, 131, 4, mint);
  },
  'system-1-system-2-reasoning'(g, a, b) {
    head(g, g.a, g.b + ' stakes');
    const effort = a + b;
    g.p(
      [
        [40, 81],
        [380, 81],
      ],
      effort ? muted : mint,
      3,
    );
    if (effort)
      g.p(
        [
          [40, 81],
          [120, 130],
          [210, 130],
          [308, 130],
          [380, 81],
        ],
        gold,
        3,
      );
    ['Cue', 'Review', 'Answer'].forEach((s, i) => {
      if (i === 1 && !effort) return;
      g.box(
        58 + 152 * i,
        i === 1 ? 130 : 81,
        i === 1 && effort === 2 ? 'Compare risks' : s,
        i === 1 ? gold : blue,
        i === 1 ? 142 : 86,
      );
    });
  },
  'structured-decision-models'(g, a, b) {
    pane(g, 50, 11, 320, 137, 'Decision record');
    code(g, 67, 57, 'target   ' + (a ? 'null' : '#7'), a ? pink : mint);
    code(g, 67, 88, 'evidence ' + g.b, b ? gold : mint);
    code(g, 67, 118, 'action   ' + g.result.split(' · ')[0], white);
  },
  'typesafe-jev'(g, b, n) {
    doc(g, 36, 23, 108, 117, 'Ticket');
    if (n > 1) {
      g.box(278, 49, b ? 'Choice' : 'Noul', blue, 169);
      if (!b) {
        ring(g, 278, 113, 29, n === 3 ? 0.82 : 0, mint);
        tag(g, 278, 113, n === 3 ? '.82' : '?');
      } else slots(g, 165, 112, 225, ['Sales', 'Billing'], n === 3 ? 1 : -1);
    }
  },
  'constrained-decoding'(g, a, b) {
    code(g, 35, 34, a ? '{ "id": ▏' : '{ ▏', white);
    ['"id"', '42'].forEach((s, i) => {
      const x = 113 + 194 * i;
      box(g, x, 88, 154, s, i === a ? mint : muted, 41);
      if (i !== a)
        g.p(
          [
            [x - 68, 103],
            [x + 68, 71],
          ],
          pink,
          4,
        );
      if (i === b) hand(g, x, 102);
    });
  },
  'structured-outputs'(g, a, b) {
    pane(g, 36, 13, 348, 135, 'Schema · id number, name string');
    code(g, 58, 59, a ? 'id    "7"' : 'id    7', a ? pink : mint);
    code(g, 58, 90, b ? 'name  missing' : 'name  "Sam"', b ? pink : mint);
    tag(g, 326, 57, a ? '×' : '✓', a ? pink : mint, 40, 21);
    tag(g, 326, 91, b ? '×' : '✓', b ? pink : mint, 40, 21);
  },
  'model-routing'(g, a, b) {
    if (a) photo(g, 23, 49, 100, 75);
    else doc(g, 38, 30, 74, 110, 'Text');
    each(4, (i) => {
      const x = 238 + 115 * (i % 2),
        y = 46 + 74 * Math.floor(i / 2),
        on = i === a * 2 + b;
      chip(g, x, y, i < 2 ? 'Text' : 'Vision', on ? mint : muted, i % 2 ? 56 : 41);
      if (on) g.arrow(128, 84, x - 38, y, mint);
    });
  },
  'model-cascades'(g, b, n) {
    chip(g, 90, 80, 'Small', blue, 59);
    if (n >= 2) {
      tag(g, 199, 45, g.a, b ? gold : mint);
      g.arrow(135, 80, 234, 80, b ? gold : mint);
    }
    if (b && n === 3) chip(g, 310, 82, 'Large', gold, 103);
    else g.box(311, 80, n === 3 ? 'Result' : 'Waiting', n === 3 ? mint : muted, 115);
  },
  'speculative-execution'(g, b, n) {
    photo(g, 30, 38, 142, 91);
    if (b && n >= 2)
      g.p(
        [
          [28, 130],
          [176, 38],
        ],
        pink,
        5,
      );
    tag(g, 103, 147, 'Staged', muted);
    if (n === 3 && !b) photo(g, 248, 38, 142, 91);
    else g.r(248, 38, 142, 91, null, 6, muted);
    tag(g, 320, 147, 'Visible', mint);
  },
  'parallel-tool-calling'(g, x, y) {
    head(g, 'Joint result', Math.max(x, y) + ' ms');
    tag(g, 62, 65, 'Weather');
    tag(g, 62, 118, 'Calendar');
    span(g, 125, 48, x * 0.51, g.a, blue, 34);
    span(g, 125, 101, y * 0.51, g.b, lilac, 34);
    g.r(125 + Math.max(x, y) * 0.51, 40, 2, 104, mint);
  },
  'function-calling'(g, b, n) {
    code(g, 46, 37, b ? 'lookup()' : 'lookup(id=4)', white, 320, 19);
    if (n > 1) code(g, 46, 78, b ? '× id is required' : '✓ id is a number', b ? pink : mint, 319);
    if (n === 3) box(g, 208, 127, 323, b ? 'Ask for id' : 'Record #4 · Ada', b ? gold : mint);
  },
  'tool-use'(g, b, n) {
    pane(g, 55, 12, 310, 138, b ? 'Calendar' : 'Forecast');
    if (b) {
      tiles(g, 77, 54, 133, 74, 7, 4, (i) => (i === 10 ? mint : '#455374'));
      if (n >= 2) tag(g, 282, 89, '14:00', white, 105, 24);
    } else {
      g.d(135, 78, 26, gold);
      cloud(g, 154, 101);
      if (n >= 2) tag(g, 272, 80, '18°C', white, 90, 27);
    }
    if (n === 3) tag(g, 288, 123, 'Sent ✓', mint);
  },
  'action-space-reduction'(g, a, b) {
    g.r(25, 14, 175, 94, paper, 4, !a ? mint : null, 3);
    lines(g, 44, 37, 132, 6, night);
    photo(g, 220, 14, 175, 94);
    if (a) g.r(220, 14, 175, 94, null, 4, mint, 3);
    slots(g, 23, 132, 374, b ? [a ? 'Inspect' : 'Select'] : a ? ['Crop', 'Resize'] : ['Type', 'Format'], 0);
  },
  'hierarchical-decision-making'(g, a, n) {
    pane(g, 25, 14, 370, 132, 'Document');
    slots(g, 44, 59, 200, ['File', 'Edit'], a);
    if (n >= 2) box(g, 89 + a * 106, 96, 110, a ? 'Format' : 'Export', lilac);
    if (n >= 3) box(g, 203 + a * 106, 121, 96, a ? 'Bold' : 'PDF');
  },
};
