import { white, muted, mint, blue, lilac, pink, gold, tau } from '../../labs/core.js';
import {
  paper,
  night,
  palette,
  each,
  round,
  pane,
  tag,
  doc,
  tiles,
  ring,
  hand,
  folder,
  head,
  code,
  slots,
  box,
} from './kit.js';

function mug(g, x, y, c) {
  g.d(x + 28, y, 19, c);
  g.d(x + 28, y, 12, night);
  g.r(x - 28, y - 24, 56, 58, g.grad(x - 28, y, x + 28, y, c, white, c), 11);
  g.d(x, y - 21, 28, paper, 6);
  g.d(x, y - 21, 23, '#633629', 4);
}
function output(g, b, wrong, flags = false) {
  const path = wrong
    ? [
        [48, 119],
        [138, 56],
        [213, 117],
        [291, 51],
        [367, 92],
      ]
    : [
        [48, 119],
        [153, 99],
        [259, 69],
        [367, 92],
      ];
  const c = flags && wrong ? pink : mint;
  g.p(path, c, 3);
  path.forEach(([x, y], i) => g.d(x, y, i ? 6 : 11, i ? c : blue));
  if (flags) {
    g.r(160, 103, 103, 39, pink + '22', 4, pink);
    tag(g, 212, 133, 'Off limits', pink);
  }
  if (!b) doc(g, 345, 53, 47, 59, 'OK', mint);
  else {
    g.r(345, 53, 47, 59, null, 3, pink);
    tag(g, 368, 84, '×', pink, 34, 28);
  }
  head(
    g,
    flags ? 'Trace violations' : 'Inspect final file',
    flags && wrong ? 'Out of scope' : b ? 'No file' : 'Saved',
    b || (flags && wrong) ? pink : mint,
  );
}
export default {
  osworld(g, b, n) {
    head(g, 'Save report to Reports', n >= 3 ? 'Check destination' : 'Choose a folder');
    ['Reports', 'Other'].forEach((s, i) => {
      const x = 52 + 202 * i;
      folder(g, x, 57, 110, s, i === b ? gold : muted);
      if (i === b && n >= 2) doc(g, x + 33, 37, 46, 48, 'Q4', mint);
      if (i === b && n > 2) g.r(x - 8, 39, 126, 104, null, 8, b ? pink : mint, 2);
    });
    if (n === 1) doc(g, 182, 43, 56, 70, 'Q4');
  },
  webarena(g, b, n) {
    pane(g, 26, 13, 368, 137, 'Basket · order two');
    mug(g, 92, 87, blue);
    tag(g, 224, 59, 'Mug · $12', white, 125, 16);
    const qty = n > 1 ? 2 - b : 0;
    box(g, 181, 102, 39, '−', lilac);
    box(g, 262, 102, 39, '+', blue);
    tag(g, 221, 102, qty, white, 40, 21);
    tag(
      g,
      339,
      100,
      n < 3 ? '$' + qty * 12 : n === 3 ? qty + ' items' : qty === 2 ? '✓ 2' : '1 ≠ 2',
      n === 4 && b ? pink : mint,
      77,
      18,
    );
  },
  visualwebarena(g, b, n) {
    head(g, 'Pick the blue mug', n === 4 ? (b ? 'Wrong color' : 'Match') : 'Both named Mug');
    [blue, pink].forEach((c, i) => {
      const x = 113 + 194 * i;
      g.r(x - 85, 40, 170, 110, '#202b43', 9, n >= 2 && i === b ? c : night, 2);
      mug(g, x - 5, 85, c);
      tag(g, x, 135, 'Mug', white);
      if (i === b && n > 2) hand(g, x + 28, 101);
    });
  },
  browsergym(g, b, n) {
    pane(g, 34, 11, 352, 141, 'Browser task · send the form');
    code(g, 60, 57, 'Name', muted);
    g.r(124, 41, 230, 30, '#293957', 4);
    if (n > 1) code(g, 135, 57, 'Sam', white);
    slots(g, 61, 99, 295, ['Submit', 'Cancel'], n >= 3 ? b : -1, b ? pink : mint);
    tag(
      g,
      210,
      134,
      n === 4 ? 'reward = ' + (1 - b) : n === 1 ? 'env.reset()' : 'Waiting for result',
      lilac,
      286,
    );
  },
  webvoyager(g, b, n) {
    head(g, 'Train to Basel', 'Depart Friday');
    ['Thu', 'Fri', 'Sat', 'Sun'].forEach((s, i) => {
      const x = 70 + i * 94,
        c = i === 1 + b && n > 1 ? blue : muted;
      g.r(x - 39, 40, 78, 66, c + '22', 6, c);
      tag(g, x, 54, s, c);
      tag(g, x, 82, 13 + i, c, 78, 23);
    });
    if (n >= 3)
      box(
        g,
        210,
        131,
        360,
        (b ? 'Sat 15' : 'Fri 14') + '     07:08     Zürich → Basel',
        n === 4 && b ? pink : mint,
      );
  },
  mind2web(g, b, n) {
    head(g, 'Open Account', 'Compare the click');
    g.r(22, 44, 376, 53, '#243350', 6);
    ['Home', 'Account', 'Support'].forEach((s, i) => tag(g, 80 + i * 127, 71, s, i === 1 ? blue : white));
    if (n >= 2) hand(g, 207 + 127 * b, 74);
    if (n > 2) {
      g.r(151, 51, 112, 40, null, 4, mint, 2);
      tag(g, 210, 132, 'Recorded target', mint, 160);
    }
  },
  androidworld(g, b, n) {
    g.r(21, 10, 135, 143, '#0b0f1d', 17, muted, 2);
    tag(g, 89, 32, 'Set alarm', muted);
    tag(g, 89, 78, n === 1 ? '--:--' : '0' + (7 + b) + ':00', white, 111, 30);
    slots(g, 32, 124, 114, ['07', '08'], n > 1 ? b : -1);
    const x = 286,
      y = 80;
    ring(g, x, y, 54, 1, blue, 2);
    each(12, (i) => g.d(x + 46 * Math.sin((tau * i) / 12), y - 46 * Math.cos((tau * i) / 12), 2, muted));
    g.p(
      [
        [x, y - 34],
        [x, y],
        [x + 32 * Math.sin(((7 + b) * tau) / 12), y - 32 * Math.cos(((7 + b) * tau) / 12)],
      ],
      n === 4 && b ? pink : mint,
      4,
    );
    if (n >= 3) tag(g, x, 147, 'Saved alarm', blue);
  },
  'windows-agent-arena'(g, b, n) {
    pane(g, 19, 14, 197, 134, 'Workbook');
    tiles(g, 29, 48, 178, 92, 4, 6, (i, x, y) => (y ? '#b6cfdd' : '#42c3a5'));
    g.arrow(222, 84, 266, 84, gold);
    if (n > 1) doc(g, 282, 27, 103, 113, b ? '.txt' : '.csv', n > 2 ? (b ? pink : mint) : paper);
    else tag(g, 331, 81, 'Export…');
  },
  'actions-per-task'(g, x, y) {
    head(g, g.a + ' actions', y + ' tasks');
    if (!y) {
      tag(g, 210, 91, 'No tasks', gold);
      return;
    }
    each(y, (i) => {
      const w = 372 / y,
        v = Math.floor(x / y) + (i < x % y ? 1 : 0);
      const h = (v * 99) / Math.max(1, Math.ceil(x / y));
      g.r(25 + i * w, 139 - h, w - 3, h, i % 2 ? mint : blue, 3);
      if (y <= 12) tag(g, 25 + (i + 0.5) * w, 130 - h, v, white, w);
    });
    g.p(
      [
        [23, 139],
        [398, 139],
      ],
      muted,
    );
  },
  'cost-per-successful-task'(g, x, y) {
    head(g, 'Spend on all runs', g.a);
    if (!y) {
      tag(g, 210, 83, 'No successes', gold);
      return;
    }
    each(y, (i) => {
      const t = (i * tau) / y;
      g.p(
        [
          [102, 91],
          [102 + 54 * Math.cos(t), 91 + 54 * Math.sin(t)],
        ],
        night,
        3,
      );
    });
    ring(g, 102, 91, 42, 1, gold, 26);
    each(y, (i) => {
      const t = (i * tau) / y;
      g.p(
        [
          [102, 91],
          [102 + 56 * Math.cos(t), 91 + 56 * Math.sin(t)],
        ],
        night,
        2,
      );
    });
    tag(g, 102, 91, y);
    tag(g, 281, 75, '$' + round(x / y), mint, 165, 28);
    tag(g, 281, 109, 'per success', muted);
  },
  'execution-based-evaluation': (g, a, b) => output(g, a, b),
  'trajectory-evaluation': (g, a, b) => output(g, a, b, true),
  'deterministic-replay'(g, a, n) {
    head(g, 'Replay from seed 42', a ? 'Clock drifts' : 'Frozen clock');
    ['Saved', 'Replay'].forEach((s, j) => {
      const y = 60 + j * 61;
      tag(g, 54, y, s, muted);
      each(j ? n : 4, (i) => {
        const x = 112 + i * 81 + (j && i >= 2 && a ? 25 : 0);
        g.r(x, y - 19, 53, 38, palette[i] + '33', 5, palette[i]);
        g.d(x + 10 + i * 11, y, 7, palette[i]);
        if (j && i >= 2 && a) g.r(x - 26, y - 23, 54, 46, null, 4, pink);
      });
    });
  },
};
