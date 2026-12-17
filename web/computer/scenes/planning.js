import { white, muted, mint, blue, lilac, pink, gold, ink } from '../../labs/core.js';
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
  folder,
  photo,
  head,
  lock,
  code,
  span,
  slots,
  box,
} from './kit.js';

function draft(g, n, blocked, conflict = false) {
  pane(g, 40, 12, 340, 137, 'Journal · Draft');
  g.txt('City guide', 61, 61, white, 18, 'left');
  lines(g, 62, 82, 163, 4);
  const done = !blocked && n === 4;
  photo(g, 244, 44, 119, 56);
  box(
    g,
    306,
    122,
    116,
    done ? (conflict ? 'Conflict' : 'Saved ✓') : blocked ? 'Unavailable' : 'Save',
    done ? (conflict ? pink : mint) : blocked ? muted : blue,
  );
  if (n === 2) g.r(243, 102, 126, 40, null, 7, gold, 2);
  if (n === 3 && !blocked) hand(g, 320, 119);
  if (done) tag(g, 145, 134, conflict ? 'Version changed' : 'Draft persisted', conflict ? pink : mint, 180);
}
function menu(g, n, moved) {
  pane(g, 22, 11, 376, 135, 'Field notes');
  photo(g, 39, 47, 134, 82);
  lines(g, 190, 54, 178, 6);
  if (n > 1 && !moved) {
    pane(g, 170, 33, 187, 106);
    ['Rename', 'Export PDF', 'Print'].forEach((s, i) =>
      i === 1 && n > 2 ? box(g, 264, 86, 169, s) : tag(g, 264, 54 + 32 * i, s),
    );
  }
  if (moved && n === 2) g.box(249, 79, 'Menu missing', pink, 170);
  if (moved && n >= 3) {
    pane(g, 60, 37, 300, 83);
    code(g, 80, 59, n === 3 ? '› _' : '› exp_', white);
    if (n === 4) box(g, 210, 92, 266, 'Export PDF', blue);
  }
  if (n === 4 && !moved) doc(g, 53, 45, 70, 86, 'PDF', mint);
}
export default {
  'computer-use-agents': (g, b, n) => draft(g, n, b),
  'vision-language-action-models'(g, b, n) {
    const x = b ? 311 : 107,
      arm = n >= 3 ? x : 209,
      y = n === 4 ? 102 : 69;
    g.r(23, 133, 374, 7, '#89634f', 3);
    [pink, blue].forEach((c, i) => {
      const X = 107 + 204 * i;
      g.d(X + 22, 111, 14, c);
      g.d(X + 22, 111, 8, ink);
      g.r(X - 22, 93, 44, 40, c, 7);
      g.d(X, 93, 22, white, 6);
      g.d(X, 93, 18, '#412634', 4);
    });
    g.p(
      [
        [210, 0],
        [210, 31],
        [arm, 31],
        [arm, y - 16],
      ],
      muted,
      10,
    );
    g.d(210, 31, 9, gold);
    const d = n === 4 ? 26 : 39;
    g.p(
      [
        [arm - d, y + 15],
        [arm - d, y - 16],
        [arm + d, y - 16],
        [arm + d, y + 15],
      ],
      white,
      6,
    );
    if (n > 1) g.r(x - 35, 83, 76, 58, null, 5, gold, 2);
    g.txt('Pick up the ' + g.a.toLowerCase(), 210, 151, gold, 13);
  },
  'observe-think-act-verify'(g, b, n) {
    draft(g, n, false, b);
    g.box(126, 22, n === 4 ? (b ? 'v4 ≠ v3' : 'v3 = v3') : 'Expect v3', n === 4 && b ? pink : mint, 134, 28);
  },
  react(g, b, n) {
    head(g, 'Search records', n < 3 ? 'Find Ada' : b ? '0 found' : '1 found');
    g.r(30, 41, 360, 33, '#32415e', 7);
    code(g, 46, 58, n === 1 ? 'Search…' : n === 4 && b ? 'Ada*' : 'Ada Lee', white);
    if (n < 3) lines(g, 44, 95, 223);
    else if (b) g.txt(n === 4 ? 'Try a wider match' : 'No matching records', 210, 112, gold, 18);
    else {
      g.d(69, 113, 24, lilac);
      tag(g, 69, 113, 'AL', ink);
      g.txt('Ada Lee', 111, 105, white, 17, 'left');
      code(g, 111, 128, n === 4 ? 'Record 124 · open' : 'Select to open', mint);
    }
  },
  'plan-and-execute'(g, b, n) {
    head(g, b ? 'Import plan' : 'Export plan', n - 1 + ' / 3 completed');
    const list = b
      ? ['Choose CSV', 'Read rows', 'Verify count']
      : ['Choose draft', 'Export PDF', 'Check file'];
    list.forEach((s, i) => {
      const y = 56 + i * 37;
      g.r(27, y - 10, 20, 20, i < n - 1 ? mint : ink, 4, blue);
      if (i < n - 1) tag(g, 37, y, '✓', ink);
      g.txt(s, 58, y, white, 14, 'left');
    });
    if (n >= 2) doc(g, 277, 43, 83, 99, b ? 'CSV' : n === 2 ? 'MD' : 'PDF', n === 4 ? mint : paper);
    if (n >= 3 && b) tiles(g, 245, 61, 99, 75, 3, 5, () => blue);
  },
  'planner-executor-architecture'(g, b, n) {
    pane(g, 18, 15, 151, 135, 'Planner');
    pane(g, 251, 15, 151, 135, 'Executor');
    doc(g, 58, 48, 71, 73, n === 4 ? (b ? 'Revise' : 'Done') : 'Inspect', gold);
    if (n >= 2) {
      g.arrow(145, 62, 280, 62, blue);
      if (b) tag(g, 326, 90, 'Missing', pink);
      else folder(g, 281, 60, 85, 'Report', mint);
    }
    if (n >= 3) {
      g.arrow(270, 119, 141, 119, b ? pink : mint);
      tag(g, 210, 135, b ? 'Blocked' : 'Evidence', b ? pink : mint);
    }
  },
  'hierarchical-task-planning'(g, a, n) {
    const x = a ? 310 : 110;
    g.box(210, 21, 'Report', gold, 112, 29);
    ['Data', 'Layout'].forEach((s, i) => {
      const X = 110 + 200 * i,
        c = i === a && n > 1 ? mint : muted;
      g.p(
        [
          [210, 36],
          [210, 46],
          [X, 46],
          [X, 61],
        ],
        c,
      );
      g.box(X, 76, s, c, 137, 30);
      if (n >= 3 && a === i) {
        g.arrow(X, 91, X, 111, mint);
        g.box(X, 127, i ? 'Headings' : 'Sales', blue, 114, 30);
      }
    });
    if (n === 4) {
      g.arrow(x + (a ? -61 : 61), 127, 210, 127, gold);
      g.box(a ? 148 : 272, 127, a ? 'H1' : 'Sheet', gold, 115, 32);
    }
  },
  'subgoal-generation'(g, a, b) {
    pane(g, 47, 9, 326, 138, 'Share document');
    if (a) doc(g, 67, 46, 67, 80, 'Brief');
    else g.r(67, 46, 67, 80, null, 6, pink, 2);
    code(g, 154, 62, b ? 'To: Kai' : 'To: ______', b ? mint : gold);
    box(g, 250, 108, 178, !a ? 'Attach file' : !b ? 'Add recipient' : 'Review share', a && b ? mint : blue);
  },
  'dynamic-replanning': menu,
  'behavior-trees'(g, a, b) {
    const run = a !== b;
    g.d(210, 43, 25, lilac);
    tag(g, 210, 43, a ? '→' : '?', ink, 40, 24);
    [100, 320].forEach((x, i) => {
      const c = i ? (run ? gold : muted) : b ? pink : mint;
      g.p(
        [
          [210, 68],
          [210, 78],
          [x, 78],
          [x, 100],
        ],
        c,
      );
      g.box(x, 118, i ? (run ? 'Run child B' : 'Skip child B') : b ? 'A failed' : 'A succeeded', c, 157);
    });
    tag(g, 315, 43, g.a, white);
  },
  'event-driven-architecture'(g, b, n) {
    g.d(68, 81, 38, b ? lilac : blue);
    tag(g, 68, 81, b ? 'Room' : 'Editor', ink);
    g.r(201, 26, 9, 112, '#495777', 4);
    ['Index', 'Online'].forEach((s, i) => {
      const on = i === b && n >= 2,
        y = 48 + 66 * i;
      g.arrow(210, y, 283, y, on ? mint : muted);
      g.box(342, y, on && n === 3 ? (i ? '3 online' : 'Rebuilt') : s, on ? mint : muted);
    });
    g.arrow(110, 81, 199, 81, blue);
    if (n === 2) g.d(205, 81, 10, gold);
  },
  'asynchronous-execution'(g, b, n) {
    head(g, 'Editor', b && n >= 2 ? 'Cancelled' : n >= 3 ? 'Received' : 'Pending');
    g.r(20, 44, 380, 36, '#34446b', 6);
    code(g, 36, 63, n > 1 && !b ? 'New title ▏' : 'Untitled', white);
    if (n < 3) ring(g, 209, 115, 18, 0.65, blue, 5);
    else {
      g.box(210, 115, n === 4 && b ? 'Discarded' : '3 matches', b ? pink : mint, 200);
      if (b)
        g.p(
          [
            [118, 130],
            [302, 99],
          ],
          pink,
          3,
        );
    }
  },
  'parallel-perception-and-reasoning'(g, x, y) {
    const t = x + y + 2 * Math.max(x, y),
      k = 292 / Math.max(1, t);
    head(g, 'Pipeline · 3 frames', t + ' ms');
    ['Vision', 'Decide'].forEach((s, i) => {
      tag(g, 51, 62 + i * 54, s);
      each(3, (j) =>
        span(
          g,
          95 + k * (j * Math.max(x, y) + i * x),
          46 + i * 54,
          k * (i ? y : x),
          'F' + (j + 1),
          palette[j],
          32,
        ),
      );
    });
  },
  'continuous-observation'(g, f, s) {
    head(g, 'Moving target', f * s + ' snapshots');
    const p = (t) => [26 + t * 368, 89 + 40 * Math.sin(t * 5)];
    g.plot(p, muted, 1);
    each(f * s, (i) => g.d(...p(i / (f * s)), f * s > 70 ? 2 : 4, mint));
    g.d(...p(1), 7, gold);
  },
  'world-models'(g, a, b) {
    [!a, b ? false : !!a].forEach((open, i) => {
      const x = 25 + i * 220;
      pane(g, x, 15, 150, 124, i ? 'Predicted' : 'Current');
      lines(g, x + 15, 55, 116, 6);
      if (open) {
        g.r(x, 38, 79, 101, '#3c5273', 4);
        lines(g, x + 10, 58, 53, 5, mint);
      }
    });
    g.arrow(184, 83, 232, 83, blue);
    tag(g, 209, 58, g.b, gold, 64);
  },
  'state-estimation'(g, x, t) {
    const point = (v) => 43 + v * 3.35;
    head(g, 'Estimated location', t + '% trust');
    g.p(
      [
        [43, 88],
        [378, 88],
      ],
      muted,
    );
    const mid = 40 + ((x - 40) * t) / 100;
    g.d(point(40), 88, 19, blue + '88');
    g.d(point(x), 88, 12, pink);
    g.arrow(point(mid), 44, point(mid), 81, mint);
    tag(g, point(mid), 39, round(mid), mint);
    tag(g, 87, 131, 'Prior 40', blue);
    tag(g, 295, 131, 'Observed ' + x, pink);
  },
  'model-context-protocol'(g, b, n) {
    pane(g, 16, 10, 388, 142, 'MCP session');
    const rpc = b ? 'tools' : 'resources';
    code(g, 33, 52, '→ initialize', blue);
    if (n >= 2) code(g, 33, 77, '← ' + rpc + '/list   [' + (b ? 'forecast' : 'notes') + ']', lilac, 350);
    if (n >= 3)
      code(g, 33, 102, '→ ' + (b ? 'tools/call   forecast()' : 'resources/read   notes://draft'), gold, 349);
    if (n === 4) code(g, 33, 128, b ? '← 18 °C' : '← Meeting notes', mint);
  },
  'agent-harnesses'(g, b, n) {
    ring(g, 103, 80, 54, b ? 0 : n >= 3 ? 0.25 : 0.5, b ? pink : mint, 12);
    tag(g, 103, 75, b ? '0' : n >= 3 ? '1' : '2', white, 74, 29);
    tag(g, 103, 102, 'calls left', muted);
    g.box(289, 57, 'Budget check', b ? pink : mint, 171);
    if (n >= 3) {
      g.arrow(289, 77, 289, 99, blue);
      box(g, 289, 121, 156, b ? 'Stop' : 'Run tool', b ? pink : mint);
    }
  },
  'reusable-agent-skills'(g, b, n) {
    doc(g, 24, 26, 110, 113, 'Article');
    g.arrow(146, 86, 208, 86, gold);
    if (b) {
      doc(g, 220, 37, 169, 94, 'Summary', n === 3 ? mint : paper);
      if (n === 3) g.r(225, 106, 158, 21, mint);
    } else {
      g.r(220, 23, 169, 118, paper, 4);
      tag(g, 304, 49, 'Chapter 1', ink, 139, n === 3 ? 23 : 13);
      lines(g, 236, 70, 135, 6, night);
    }
    tag(g, 178, 68, n === 1 ? 'Skill' : b ? 'Limit' : 'Style', lilac, 70);
  },
  'deterministic-workflows'(g, a, b) {
    pane(g, 37, 13, 346, 136, 'Table · incoming id 42');
    ['ID', 'Record', 'Status'].forEach((s, i) => tag(g, 89 + 117 * i, 52, s, muted));
    code(g, 71, 81, b ? '42' : '17');
    tag(g, 204, 81, 'Existing');
    const c = a ? pink : b ? gold : mint;
    g.r(47, 101, 324, 36, c + '29', 3);
    code(g, 71, 119, '42', c);
    tag(g, 204, 119, a ? 'Invalid' : 'Valid', c);
    tag(g, 326, 119, a ? 'Reject' : b ? 'Skip' : 'Insert', c);
  },
  'human-in-the-loop-control'(g, b, n) {
    doc(g, 35, 26, 92, 105, 'V1');
    if (n === 4 && !b) doc(g, 287, 26, 92, 105, 'V2', mint);
    else {
      g.r(287, 26, 92, 105, null, 4, muted);
      tag(g, 333, 81, 'V2?', muted);
    }
    lock(g, 206, 62, !b && n >= 3);
    slots(g, 134, 120, 151, ['Allow', 'Deny'], n >= 3 ? b : -1, b ? pink : mint);
  },
};
