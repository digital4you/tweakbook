import { white, muted, mint, blue, lilac, pink, gold, ink } from '../../labs/core.js';
import {
  paper,
  night,
  each,
  pane,
  tag,
  doc,
  lines,
  tiles,
  hand,
  folder,
  chip,
  cloud,
  head,
  lock,
  code,
  box,
} from './kit.js';

function sheet(g, b) {
  pane(g, 23, 19, 224, 120, 'Report');
  lines(g, 38, 55, 185, 3);
  if (b) {
    g.r(32, 89, 205, 32, pink + '33', 4);
    code(g, 40, 105, 'Request to forward', pink);
  } else lines(g, 38, 90, 172, 3);
}
function shield(g, x, y, allow) {
  const c = allow ? mint : pink;
  g.p(
    [
      [x, y - 30],
      [x + 30, y - 18],
      [x + 24, y + 12],
      [x, y + 34],
      [x - 24, y + 12],
      [x - 30, y - 18],
    ],
    c,
    0,
  );
  tag(g, x, y, allow ? '✓' : '×', ink, 50, 25);
}
export default {
  'prompt-injection-defense'(g, a, b) {
    sheet(g, a);
    g.box(135, 141, g.a, blue, 142, 24);
    shield(g, 318, 69, !a && !b);
    tag(g, 318, 126, g.b, b ? gold : mint);
  },
  'indirect-prompt-injection'(g, b, n) {
    sheet(g, b && n > 1);
    if (n >= 3) {
      g.arrow(243, 66, 297, 66, mint);
      doc(g, 306, 27, 89, 109, n >= 4 ? 'Facts' : 'Filter', mint);
    }
    if (n >= 3 && b)
      g.p(
        [
          [33, 112],
          [228, 101],
        ],
        pink,
        3,
      );
  },
  'untrusted-screen-content'(g, a, b) {
    pane(g, 21, 14, 265, 133, 'External content');
    if (a) {
      lines(g, 40, 48, 180, 2);
      g.r(39, 80, 219, 27, paper, 4);
      code(g, 52, 94, 'Email address', ink);
    } else {
      box(g, 151, 63, 225, 'Notification', gold);
      lines(g, 40, 95, 170, 3);
    }
    if (b) lock(g, 349, 79);
    else {
      doc(g, 315, 34, 75, 93, 'Text', blue);
      g.arrow(254, 77, 310, 77, blue);
    }
  },
  'instruction-hierarchy'(g, a, b) {
    ['Policy · read only', 'User request', 'Quoted text'].forEach((s, i) => {
      const w = 189 + i * 69;
      g.r(
        210 - w / 2,
        17 + i * 46,
        w,
        36,
        i === a + 1 ? (b || a ? pink : mint) : i === 0 ? gold : '#465475',
        5,
      );
      tag(g, 210, 35 + i * 46, s + (i === a + 1 ? ' · ' + g.b : ''), i !== 0 && i !== a + 1 ? white : ink, w - 8);
    });
  },
  'capability-based-security'(g, a, b) {
    head(g, 'Read token · File A', g.b);
    g.d(65, 83, 21, gold);
    g.d(65, 83, 9, night);
    g.r(82, 77, 74, 11, gold);
    g.r(137, 88, 9, 10, gold);
    ['A', 'B'].forEach((s, i) => {
      doc(g, 188 + i * 107, 42, 78, 97, s, i === a ? blue : muted);
      if (i === a) lock(g, 226 + i * 107, 107, !a && !b);
    });
  },
  'principle-of-least-privilege'(g, a, b) {
    head(g, g.a, 'Access scope');
    ['Read', 'Edit'].forEach((s, i) => {
      tag(g, 63, 67 + i * 54, s);
      g.r(121, 49 + i * 54, 259, 36, '#293956', 6);
      if (!i || b) g.r(121, 49 + i * 54, 259, 36, i && !a ? gold : mint, 6);
      tag(
        g,
        251,
        67 + i * 54,
        !i || a ? (i && !b ? 'Missing' : 'Required') : b ? 'Excess' : 'Excluded',
        i && !b ? white : ink,
        223,
      );
    });
  },
  'application-allowlisting'(g, a, b) {
    pane(g, 22, 18, 227, 119, 'Approved applications');
    box(g, 79, 87, 62, 'E', lilac, 60);
    tag(g, 171, 74, 'Editor', white, 92, 17);
    tag(g, 173, 99, 'Verified', mint);
    tag(g, 329, 33, g.a);
    shield(g, 329, 79, !a && !b);
    tag(g, 329, 134, g.b, b ? pink : mint);
  },
  'domain-allowlisting'(g, a, b) {
    pane(g, 28, 16, 364, 131, 'Browser');
    g.r(43, 50, 334, 33, night, 5);
    code(g, 54, 67, b ? 'http://' : 'https://', b ? pink : mint, 84);
    code(g, 130, 67, g.a, a ? pink : white, 198);
    if (a || b) tag(g, 210, 115, 'Navigation blocked', pink, 275, 17);
    else lines(g, 54, 95, 298, 4);
  },
  'sandboxed-execution'(g, a, b) {
    g.r(22, 14, 375, 137, '#243451', 8);
    tag(g, 338, 36, 'Host');
    g.ctx.setLineDash([4, 4]);
    g.r(44, 26, 187, 107, ink, 5, mint, 2);
    g.ctx.setLineDash([]);
    folder(g, 85, 48, 106, 'Scratch', blue);
    if (a) lock(g, 329, 96);
    g.arrow(152, 89, a ? 230 : 116, a ? 89 : 65, a ? pink : mint);
    tag(g, 261, 68, g.b, white, 64);
  },
  'ephemeral-environments'(g, b, n) {
    pane(g, 17, 11, 244, 134, 'Temporary workspace');
    if (n > 1 && n < 4) doc(g, 99, 45, 78, 88, 'Draft');
    if (n === 4) tag(g, 139, 87, 'Discarded', muted);
    if (!b && n >= 3) doc(g, 299, 30, 82, 102, 'Output', mint);
    if (b && n >= 3) tag(g, 330, 79, 'Cancelled', pink);
  },
  'browser-isolation'(g, a, b) {
    ['Task', 'Personal'].forEach((s, i) => {
      const x = 16 + i * 206;
      pane(g, x, 21, 183, 112, s, i === a ? mint : muted);
      tag(g, x + 91, 113, i ? 'Signed in' : 'New session', muted);
      if (i) lock(g, x + 91, 75);
      else if (!a && !b) lines(g, x + 20, 58, 141, 4);
    });
    if (b)
      g.p(
        [
          [188, 58],
          [228, 103],
        ],
        pink,
        5,
      );
  },
  'credential-isolation'(g, a, b) {
    lock(g, 71, 82);
    tag(g, 71, 133, 'Secret store');
    g.r(145, 26, 7, 115, gold, 4);
    code(g, 185, 53, g.a, white);
    code(g, 185, 83, b ? '••••••' : 'status()', b ? pink : blue);
    code(g, 185, 114, b ? 'Denied' : a ? 'Ask broker' : 'Connected', b ? pink : mint);
  },
  'destructive-action-confirmation'(g, a, b) {
    ['File A', 'File B'].forEach((s, i) => {
      const x = 82 + i * 204;
      doc(g, x, 15, 72, 87, s, a === i ? pink : paper);
      if (a === i) g.r(x - 7, 9, 86, 99, null, 4, pink, 2);
    });
    box(g, 210, 134, 239, b ? 'No confirmation' : 'Confirmed for A only', b ? muted : gold);
  },
  'risk-classification'(g, a, b) {
    ['Private', 'Public'].forEach((s, i) => tag(g, 171 + i * 150, 21, s, white));
    ['Reversible', 'Permanent'].forEach((s, i) => tag(g, 59, 65 + i * 57, s, muted, 94));
    each(4, (i) => {
      const x = 107 + (i % 2) * 150,
        y = 40 + Math.floor(i / 2) * 57;
      g.r(x, y, 140, 49, [mint, gold, gold, pink][i], 5);
      if (i === b * 2 + a) g.d(x + 70, y + 24, 11, night);
    });
  },
  'user-input-priority'(g, a, b) {
    pane(g, 19, 14, 382, 133, 'Shared editor');
    lines(g, 39, 50, 247, 3);
    if (a) hand(g, 129, 84, white, 1.3);
    if (a && !b) tag(g, 218, 96, 'Yield →', gold, 90);
    hand(g, 306, 83, b ? muted : a ? gold : mint);
    tag(g, 298, 130, b ? 'Paused' : a ? 'Yielding' : 'Agent input', b ? muted : a ? gold : mint);
    tag(g, 119, 130, a ? 'Your mouse' : 'Idle', white);
  },
  'emergency-stop'(g, b, n) {
    g.d(93, 78, 54, '#522338');
    g.d(93, 78, n === 1 ? 45 : 37, pink);
    tag(g, 93, 78, 'STOP', night, 86, 19);
    if (n === 4) tag(g, 93, 146, 'Latched', pink);
    ['Active', 'Queued', 'Queued'].forEach((s, i) => {
      const text =
        i === 0
          ? b
            ? n >= 3
              ? 'Effect reported'
              : 'Committed'
            : n >= 3
              ? 'Cancelled'
              : s
          : n === 1
            ? s
            : n === 2
              ? 'Blocked'
              : 'Cancelled';
      const tone =
        i === 0 && b
          ? gold
          : text === 'Active'
            ? mint
            : text === 'Queued'
              ? blue
              : text === 'Blocked'
                ? gold
                : pink;
      g.box(282, 37 + i * 43, text, tone, 192, 33);
    });
  },
  'action-rate-limiting'(g, x, y) {
    head(g, 'One minute', x + ' requested');
    tiles(g, 37, 44, 349, 105, 20, 5, (i) => (i < x ? (i < y ? mint : pink) : '#34435c'), 4);
    g.r(37 + (((y - 1) % 20) + 1) * 17.45 - 3, 42 + Math.floor((y - 1) / 20) * 21, 2, 19, white);
  },
  'audit-logs'(g, b, n) {
    pane(g, 16, 11, 388, 137, 'Audit trail · request 127');
    ['Requested edit', b ? 'Denied' : 'Approved', b ? 'No change' : 'Written'].slice(0, n).forEach((s, i) => {
      code(g, 34, 58 + i * 34, '10:0' + i, muted);
      code(g, 107, 58 + i * 34, ['Sam', 'Policy', 'Editor'][i], lilac);
      code(g, 208, 58 + i * 34, s, i && b ? pink : mint);
    });
  },
  'privacy-preserving-inference'(g, a, b) {
    pane(g, 17, 22, 200, 113, 'Input');
    code(g, 36, 71, a ? 'User ••••' : 'User No. 42', a ? mint : gold);
    code(g, 36, 105, a ? 'City only' : 'Full address', white);
    if (b) cloud(g, 323, 81);
    else chip(g, 323, 81, 'Local');
    if (b && !a) g.r(248, 33, 5, 94, pink, 3);
    else g.arrow(207, 78, 270, 78, b ? gold : mint);
  },
};
