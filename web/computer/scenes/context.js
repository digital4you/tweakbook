import { white, muted, mint, blue, lilac, pink, gold, ink, clamp } from '../../labs/core.js';
import {
  paper,
  night,
  palette,
  each,
  pane,
  tag,
  doc,
  lines,
  tiles,
  ring,
  hand,
  head,
  lock,
  code,
  span,
  slots,
  box,
} from './kit.js';

function rename(g, a, n) {
  ['A', 'B', 'C'].forEach((s, i) => {
    const x = 76 + i * 133;
    doc(g, x - 37, 29, 74, 85, s, i < n ? (i === 2 ? mint : blue) : muted);
    tag(g, x, 138, i < n ? (a ? s + '_new' : 'new_' + s) : '?', white);
  });
}
export default {
  'semantic-memory'(g, b, a) {
    g.d(93, 82, 56, lilac);
    tag(g, 93, 82, g.a, night, 88, 22);
    [b ? 'Italy' : 'France', b ? 'Tiber' : 'Seine'].forEach((s, i) => {
      const y = 48 + i * 74,
        c = i === a ? mint : muted;
      g.arrow(145, 82, 267, y, c);
      tag(g, 201, i ? 121 : 42, i ? 'river' : 'country', c);
      g.box(330, y, s, c, 117);
    });
  },
  'procedural-memory'(g, a, n) {
    pane(g, 29, 12, 362, 132, 'Editor');
    slots(g, 37, 56, 176, ['File', 'Edit'], a);
    if (n > 1) box(g, 116 + a * 70, 97, 137, a ? 'Find' : 'Save As', gold);
    if (n > 2) code(g, 230, 130, a ? 'Search…' : 'copy.txt', mint);
  },
  'spatial-memory'(g, a, b) {
    pane(g, 38, 9, 344, 142, 'Workspace');
    g.r(b ? 279 : 39, 33, 102, 117, '#364769', 4);
    ['Search', 'Help'].forEach((s, i) => {
      if (i === a) box(g, b ? 330 : 90, 55 + i * 70, 87, s);
      else tag(g, b ? 330 : 90, 55 + i * 70, s, muted);
    });
    lines(g, b ? 64 : 171, 49, 179, 8);
  },
  'cross-application-memory'(g, a, b) {
    pane(g, 17, 15, 173, 127, 'Notes');
    box(g, 103, 65, 140, 'Project X', !a ? blue : muted);
    code(g, 38, 109, 'Private detail', a ? pink : muted);
    pane(g, 238, 15, 163, 127, 'Calendar');
    if (!a && !b) {
      g.arrow(194, 75, 232, 75, mint);
      box(g, 319, 89, 140, 'Project X');
    } else {
      if (b) g.r(212, 34, 4, 100, pink, 2);
      lock(g, 318, 78);
      tag(g, 319, 121, b ? 'No sharing' : 'Title only', b ? pink : gold, 140);
    }
  },
  'temporal-context'(g, t, ttl) {
    ring(g, 114, 81, 54, 1 - t / ttl, mint, 10);
    tag(g, 114, 77, t, white, 81, 22);
    tag(g, 114, 103, 'min old', muted);
    doc(g, 236, 23, 134, 116, 'TTL ' + ttl, white);
    box(g, 306, 102, 109, t >= ttl ? 'Expired' : 'Fresh', t >= ttl ? pink : mint);
  },
  'action-trajectories'(g, a, n) {
    doc(g, 29, 23, 100, 114, 'Draft v2');
    if (n >= 2) {
      g.arrow(140, 78, 275, 78, lilac);
      tag(g, 208, 57, g.a);
    }
    if (n === 3) doc(g, 289, 23, 100, 114, a ? 'Draft v1' : 'Saved v2', a ? gold : mint);
  },
  'user-preference-learning'(g, d, l) {
    ['Dark', 'Light'].forEach((s, i) => {
      const x = 35 + i * 192;
      g.r(x, 16, 157, 98, i ? paper : night, 7, blue);
      lines(g, x + 16, 32, 123, 5, i ? ink : paper);
      tag(g, x + 80, 94, s, i ? ink : white);
      each(i ? l : d, (k) => g.d(x + 5 + (k % 10) * 16, 126 + Math.floor(k / 10) * 13, 5, i ? gold : lilac));
    });
  },
  'context-window-management'(g, n, m) {
    const k = 370 / Math.max(n + 1000, m),
      avail = k * (m - 1000),
      res = k * 1000;
    head(g, 'Context window', m + ' tokens');
    span(g, 22, 58, avail, '', blue, 57);
    span(g, 22 + avail, 58, res, '', mint, 57);
    g.r(22, 84, k * n, 24, n > m - 1000 ? pink : lilac, 4);
    if (avail > 32) tag(g, 22 + avail / 2, 71, 'Input', night, avail - 4);
    if (res > 20) tag(g, 22 + avail + res / 2, 71, '1k', night, res - 4);
    tag(g, 210, 136, n + ' input tokens', white, 228);
    tag(g, clamp(22 + avail + res / 2, 58, 360), 42, '1k reserved', mint);
  },
  'observation-compression'(g, n, b) {
    [n, Math.ceil((n * b) / 100)].forEach((size, i) => {
      const x = 19 + i * 231;
      pane(g, x, 18, 151, 124, size + ' areas');
      tiles(g, x + 10, 51, 133, 80, 10, 10, (j) => (j < size ? palette[j % 5] : null));
    });
    g.arrow(180, 79, 238, 79, mint);
  },
  'application-specific-skills'(g, b, n) {
    pane(g, 24, 15, 195, 126, g.a);
    if (b) lines(g, 39, 53, 150, 7);
    else tiles(g, 37, 51, 168, 78, 4, 5, (i) => (i < 4 ? mint : blue));
    if (n > 1) {
      g.arrow(232, 83, 275, 83, mint);
      doc(g, 290, 28, 94, 110, b ? 'PDF' : 'CSV', n === 3 ? mint : paper);
    }
  },
  'demonstration-learning': rename,
  'learning-from-demonstrations'(g, a, n) {
    const x = a ? 342 : 78;
    head(g, n === 3 ? 'Imitation' : 'Demonstration', g.a);
    g.p(
      [
        [52, 98],
        [369, 98],
      ],
      muted,
    );
    g.d(210, 98, 20, mint + '33');
    g.d(210, 98, 8, mint);
    g.d(x, 98, 13, blue);
    if (n >= 2) g.arrow(x, 79, 210, 79, n === 3 ? mint : gold);
    if (n === 3) g.d((x + 210) / 2, 98, 11, gold);
  },
  'behavioral-cloning'(g, l, r) {
    [l, r].forEach((n, i) => {
      const x = 30 + i * 225;
      tiles(g, x, 32, 135, 66, 5, 4, (j) => (j < n ? (i ? mint : blue) : '#37445b'), 4);
      tag(g, x + 65, 124, (i ? 'Right ' : 'Left ') + n);
    });
    g.d(210, 76, 9, gold);
    if (l !== r) g.arrow(210, 76, l > r ? 174 : 245, 76, gold);
  },
  'trajectory-replay'(g, b, n) {
    pane(g, 27, 14, 366, 129, 'Replay · editor');
    lines(g, 44, 56, 160, 6);
    if (n >= 2) box(g, 300, 74, 153, b ? 'Share' : 'Save', b ? pink : mint);
    if (n >= 3) hand(g, 313, 79);
    if (n === 4) tag(g, 300, 131, b ? 'Stopped' : 'Saved ✓', b ? pink : mint);
  },
};
