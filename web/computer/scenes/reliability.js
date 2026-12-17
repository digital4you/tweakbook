import { white, muted, mint, blue, lilac, pink, gold, ink, clamp } from '../../labs/core.js';
import {
  night,
  each,
  pane,
  tag,
  doc,
  lines,
  ring,
  hand,
  folder,
  head,
  lock,
  code,
  span,
  box,
} from './kit.js';

function target(g, x, s, y = 82) {
  box(g, x, y, 100, s === 3 ? 'Save #2' : 'Save #1', [mint, lilac, muted, gold][s], 43);
  if (s === 1) box(g, x, y, 122, 'Overlay', pink, 58);
}
function wait(automatic) {
  return (g, t, limit) => {
    head(g, automatic ? 'Check every 100 ms' : 'Ready signal', limit + ' ms budget');
    const p = (v) => 32 + v * 0.44;
    g.r(32, 66, 352, 29, '#273857', 5);
    span(g, 32, 66, limit * 0.44, '', blue + '67', 29);
    if (automatic)
      each(9, (i) => g.d(p(i * 100), 80, 6, i * 100 > limit ? muted : i * 100 < t ? gold : mint));
    else g.arrow(p(t), 42, p(t), 72, mint);
    g.r(p(limit), 54, 2, 66, pink);
    tag(g, clamp(p(t), 66, 354), 132, 'Ready ' + t + ' ms', mint, 130);
  };
}
export default {
  'actionability-checks'(g, x, s) {
    head(g, 'Click at x = 210', g.a + ' shift');
    target(g, x + 210, s);
    hand(g, 210, 83);
    const flags = [Math.abs(x) < 50, s !== 1, s !== 2, s !== 3];
    ['Inside', 'Visible', 'Enabled', 'Same ID'].forEach((label, i) =>
      tag(g, 59 + 101 * i, 139, (flags[i] ? '✓ ' : '× ') + label, flags[i] ? mint : pink, 96),
    );
  },
  'state-change-detection'(g, x, s) {
    ['Before', 'After'].forEach((v, i) => {
      const X = 23 + i * 195;
      pane(g, X, 16, 179, 122, v);
      g.box(
        X + 90 + (i ? x * 0.38 : 0),
        77,
        i && s === 3 ? '#2' : '#1',
        i ? [blue, pink, muted, gold][s] : blue,
        64,
        32,
      );
      tag(g, X + 90, 119, i ? g.b + ' · ' + g.a : 'Ready · 0 px', i && (s || x) ? gold : muted, 163);
    });
  },
  'screenshot-comparison'(g, x, s) {
    head(g, 'Mask difference', g.b);
    const l = Math.min(160, 160 + x),
      d = Math.min(100, Math.abs(x));
    g.r(160, 52, 100, 54, muted + '66');
    g.r(160 + x, 52, 100, 54, muted + '66');
    g.r(l, 52, d, 54, x < 0 ? mint : pink);
    g.r(Math.max(160, 160 + x) + 100 - d, 52, d, 54, x < 0 ? pink : mint);
    tag(g, 104, 137, 'Removed', pink);
    tag(g, 316, 137, 'Added', mint);
    tag(g, 210, 137, 'Shared', muted);
  },
  'accessibility-tree-diffing'(g, x, s) {
    pane(g, 26, 13, 368, 134, 'Saved tree vs. live node');
    code(g, 44, 59, '  toolbar', muted);
    code(g, 44, 87, '− save#1  x=210  enabled', pink, 320);
    code(
      g,
      44,
      115,
      '+ save#' + (s === 3 ? 2 : 1) + '  x=' + (210 + x) + '  ' + (s === 2 ? 'disabled' : 'enabled'),
      mint,
      320,
    );
    if (s === 1) tag(g, 308, 58, 'Under overlay', lilac);
  },
  'target-continuity'(g, x, s) {
    head(g, 'Follow #1', g.b);
    g.p(
      [
        [210, 45],
        [210 + x, 123],
      ],
      s === 3 ? pink : blue,
      2,
      [4, 4],
    );
    g.d(210, 45, 8, blue);
    each(4, (i) => g.d(210 + (x * i) / 4, 45 + i * 19, 4, blue));
    target(g, 210 + x, s, 124);
  },
  'stale-element-detection'(g, x, s) {
    g.box(210, 29, 'Stored handle #1', lilac, 173);
    const X = 210 + x;
    if (s === 3) {
      g.p(
        [
          [210, 49],
          [210 + x * 0.4, 76],
        ],
        pink,
        2,
        [5, 3],
      );
      tag(g, 210 + x * 0.48, 78, '×', pink, 50, 27);
    } else g.arrow(210, 48, X, 91, mint);
    target(g, X, s, 120);
  },
  'element-re-identification'(g, x, s) {
    head(g, 'Search for “Save”', g.b);
    g.r(110, 41, 200, 101, blue + '24', 6, blue);
    target(g, 210 + x, s);
    g.p(
      [
        [160, 131],
        [260, 131],
      ],
      gold,
      4,
    );
    tag(g, 210, 151, 'Accept ≥ 50% overlap', gold, 240);
  },
  'spatial-overlap-matching'(g, x, s) {
    head(g, 'Box alignment', g.b);
    g.r(160, 46, 100, 73, blue + '66', 2, blue);
    g.r(160 + x, 46, 100, 73, lilac + '66', 2, lilac);
    g.r(160 + Math.max(0, x), 46, Math.max(0, 100 - Math.abs(x)), 73, mint, 1);
    tag(g, 210, 140, Math.max(0, 100 - Math.abs(x)) + ' px shared width', mint, 300);
  },
  'visibility-checks'(g, x, s) {
    pane(g, 16, 15, 388, 135, 'Viewport');
    lines(g, 35, 57, 326, 7, '#536883');
    target(g, 210 + x, s, 92);
    if (s === 1) g.r(143 + x, 55, 134, 74, '#34415d', 7);
  },
  'occlusion-detection'(g, x, s) {
    head(g, 'Hit test from above', g.b);
    const X = 210 + x;
    g.p(
      [
        [27, 103],
        [366, 103],
        [395, 139],
        [55, 139],
      ],
      '#32425e',
      0,
    );
    box(g, X, 121, 98, 'Button', s === 2 ? muted : blue);
    if (s === 1) box(g, X, 68, 115, 'Overlay', pink);
    g.arrow(X, 33, X, s === 1 ? 51 : 103, gold);
  },
  'ui-stability-detection'(g, x, s) {
    head(g, 'Position vs. frame', g.b);
    g.r(42, 79, 336, 5, mint + '66');
    g.p(
      [
        [42, 81],
        [147, 81],
        [272, 81 + x * 0.38],
        [378, 81 + x * 0.38],
      ],
      blue,
      3,
    );
    g.d(147, 81, 6, white);
    g.d(272, 81 + x * 0.38, 6, Math.abs(x) > 5 ? pink : mint);
    tag(g, 147, 141, 'Frame 1', muted);
    tag(g, 281, 141, 'Frame 2', muted);
  },
  'precondition-validation'(g, a, b) {
    pane(g, 37, 12, 346, 134, 'Edit record');
    ['Record selected', 'Write access'].forEach((s, i) => {
      const ok = !(i ? b : a);
      g.r(54, 52 + 47 * i, 21, 21, ok ? mint : night, 4, blue);
      if (ok) tag(g, 64, 63 + 47 * i, '✓', ink);
      g.txt(s, 85, 63 + 47 * i, white, 14, 'left');
    });
    box(g, 309, 83, 89, 'Edit', a || b ? muted : mint);
  },
  'postcondition-verification'(g, a, b) {
    doc(g, 44, 23, 115, 113, 'v2 · ABC');
    doc(g, 259, 23, 115, 113, (a ? 'v1' : 'v2') + (b ? ' · ABD' : ' · ABC'), a || b ? pink : mint);
    tag(g, 208, 74, a || b ? '≠' : '=', gold, 50, 30);
    tag(g, 102, 148, 'Expected');
    tag(g, 315, 148, 'Stored');
  },
  'explicit-waits': wait(false),
  'auto-waiting': wait(true),
  'event-based-synchronization'(g, b, n) {
    head(g, 'Listen for saved', g.a);
    g.p(
      [
        [33, 87],
        [383, 87],
      ],
      blue,
      3,
    );
    each(4, (i) => {
      const X = 60 + i * 97;
      g.d(X, 87, 10, n > i ? (i === 2 && b ? pink : mint) : muted);
      tag(
        g,
        X,
        i % 2 ? 125 : 53,
        ['Subscribe', 'Save', g.a, b ? 'Waiting' : 'Proceed'][i],
        n > i ? white : muted,
        95,
      );
    });
  },
  'action-acknowledgements'(g, a, b) {
    pane(g, 35, 14, 350, 134, 'Outbox');
    box(g, 164, 68, 211, 'Please save report', blue, 36);
    tag(g, 311, 68, a ? '…' : '✓✓', a ? gold : mint, 66, 20);
    if (!b) doc(g, 290, 83, 56, 56, 'v2', mint);
    else tag(g, 273, 117, 'No file evidence', muted, 180);
  },
  'failure-recovery'(g, b, n) {
    head(g, 'Check before retry', g.a);
    doc(g, 43, 43, 74, 93, 'Draft');
    g.arrow(126, 89, 269, 89, n === 1 ? pink : gold);
    if (n > 1 && (!b || n >= 3)) doc(g, 281, 43, 78, 93, 'Saved', mint);
    tag(g, 195, 64, n < 2 ? 'Timeout' : !b ? 'Skip' : n === 2 ? 'Missing' : 'Retry once', gold);
  },
  'loop-detection'(g, x, y) {
    head(g, 'Repeated A → B', y + ' cycle limit');
    ring(g, 210, 91, 49, x / y, x >= y ? pink : mint);
    g.box(160, 91, 'A', lilac, 33);
    g.box(260, 91, 'B', blue, 33);
    tag(g, 210, 91, x, white, 56, 21);
  },
  'deadlock-detection'(g, a, b) {
    [106, 313].forEach((x, i) => {
      g.d(x, 84, 40, i ? lilac : blue);
      tag(g, x, 84, i ? 'Job B' : 'Job A', ink);
      tag(g, x, 141, i ? g.b : g.a);
    });
    if (!a) g.arrow(148, 63, 272, 63, b ? mint : pink);
    if (!b) g.arrow(272, 106, 148, 106, a ? mint : pink);
    if (!a && !b) lock(g, 210, 80);
  },
  'task-completion-verification'(g, a, b) {
    folder(g, 31, 41, 130, 'Reports');
    if (!a) doc(g, 71, 17, 54, 52, 'Q4');
    code(g, 202, 47, (a ? '×' : '✓') + ' File exists', a ? pink : mint);
    code(g, 202, 78, (b ? '×' : '✓') + ' Correct data', b ? pink : mint);
    box(g, 284, 119, 167, a || b ? 'Incomplete' : 'Done', a || b ? muted : mint);
  },
};
