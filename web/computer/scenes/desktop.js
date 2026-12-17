import { white, muted, mint, blue, lilac, pink, gold, ink } from '../../labs/core.js';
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
  slots,
  key,
  box,
  rail,
} from './kit.js';

function keyboard(g, a, b, layout = false) {
  const chars = b
    ? ['A', 'Z', 'E', 'R', 'T', 'Q', 'S', 'D', 'F', 'G']
    : ['Q', 'W', 'E', 'R', 'T', 'A', 'S', 'D', 'F', 'G'];
  const i = layout ? chars.indexOf(a ? 'Q' : 'A') : a;
  head(g, g.b, layout ? 'Type ' + g.a : 'US position ' + (a ? 'W' : 'Q'));
  chars.forEach((c, j) =>
    key(g, 63 + (j % 5) * 75 + (j > 4 ? 20 : 0), 64 + 46 * Math.floor(j / 5), c, i === j, 64),
  );
  if (layout) hand(g, 68 + (i % 5) * 75 + (i > 4 ? 20 : 0), 66 + 46 * Math.floor(i / 5));
  else tag(g, 209, 148, 'Physical position ' + (i + 1) + ' stays fixed', muted, 300);
}
function windows(g, a, b, mode) {
  const active = mode === 'focus' ? b : mode === 'owner' ? b : a;
  const window = (i) => {
    const x = 21 + 151 * i,
      y = 12 + 36 * i,
      on = i === active,
      covered = !i && active === 1,
      tone = mode === 'owner' ? (!a && !b ? mint : pink) : on ? mint : gold;
    pane(g, x, y, 226, 103, i ? 'Mail' : 'Editor', on ? tone : muted);
    lines(g, x + 14, y + 35, 189, 3, on ? white : muted);
    const mark = mode === 'owner' ? i === b : mode === 'focus' ? i === a : i === 0;
    if (mark)
      box(
        g,
        covered ? x + 75 : x + 110,
        y + 80,
        covered ? 134 : 184,
        mode === 'owner'
          ? g.a
          : mode === 'focus'
            ? a === b
              ? 'Hello ▏'
              : 'Input held'
            : a && b
              ? 'Wait for focus'
              : b
                ? 'Keyboard input'
                : 'Named edit',
        tone,
        24,
      );
  };
  window(1 - active);
  window(active);
}
export default {
  'pointer-acceleration'(g, v, a) {
    head(g, 'Equal 10-unit strokes', g.rows[1][1] + ' units');
    ['Raw', 'Cursor'].forEach((s, i) => {
      const y = 64 + 61 * i,
        x = 106 + g.rows[i][1] * 2.4;
      tag(g, 50, y, s, muted);
      g.arrow(89, y, x, y, i ? mint : blue);
      hand(g, x, y - 8, i ? mint : blue, 0.85);
    });
  },
  'native-input-injection'(g, b, n) {
    pane(g, 188, 17, 207, 126, 'Active window');
    box(g, 292, 95, 124, n === 4 && !b ? 'Clicked' : 'Submit', b && n >= 2 ? muted : mint);
    hand(g, n >= 3 && !b ? 272 : 40, 74);
    if (n >= 2) lock(g, 141, 83, !b);
    if (n === 4 && b) tag(g, 85, 134, 'Needs permission', pink, 145);
  },
  'quartz-event-services'(g, a, n) {
    head(g, g.a + ' event', 'Event stream');
    each(6, (i) => g.d(47 + i * 47, 85, 8, i === (n - 1) * 2 ? gold : muted));
    if (a) key(g, 47 + (n - 1) * 94, 53, 'K', true);
    else hand(g, 47 + (n - 1) * 94, 52);
    g.arrow(298, 85, 324, 85, mint);
    if (a) g.box(368, 85, n === 3 ? 'K▏' : '▏', blue, 62);
    else g.d(362, 85, 25, n === 3 ? mint : muted);
  },
  cgevent(g, a, b) {
    if (a) key(g, 97, 77, 'A', !b, 85);
    else {
      g.r(64, 24, 66, 114, paper, 32);
      g.r(67, 30, 29, 48, b ? muted : blue, 13);
      g.r(94, 44, 5, 21, night, 2);
    }
    code(g, 167, 55, a ? 'keyCode = 0' : 'x = 80', blue);
    code(g, 167, 83, 'phase = ' + g.b, gold);
    code(g, 167, 111, 'pressed = ' + !b);
  },
  sendinput(g, b, n) {
    head(g, 'Windows input queue', n > 2 ? (b ? '0 / 2' : '2 / 2') + ' inserted' : '2 requested');
    key(g, 68, 83, 'A ↓', n > 1, 78);
    key(g, 162, 83, 'A ↑', n > 1, 78);
    g.arrow(209, 83, 255, 83, blue);
    g.r(266, 49, 132, 70, paper, 6);
    code(g, 288, 84, n >= 3 && !b ? 'A▏' : '▏', ink);
    if (b && n >= 2) g.r(231, 48, 6, 76, pink);
  },
  'accessibility-actions'(g, a, b) {
    head(g, g.a, g.b, a === b ? mint : gold);
    if (!a) box(g, 210, 89, 197, b ? 'Save' : 'Saved ✓', b ? blue : mint, 53);
    else {
      rail(g, 54, 84, 312, b ? 0.65 : 0.5);
      tag(g, 210, 124, b ? '65%' : '50%', white);
    }
  },
  'keyboard-scancodes': keyboard,
  'keyboard-layout-detection': (g, a, b) => keyboard(g, a, b, true),
  'modifier-key-management'(g, b, n) {
    head(g, 'Keystrokes', n < 3 ? 'Shift held' : 'Shift released');
    key(g, 89, 76, 'Shift', n < 3, 111);
    key(g, 192, 76, 'A', n === 2 && !b);
    key(g, 267, 76, 'B', n === 4);
    code(g, 323, 77, (n > 1 && !b ? 'A' : '') + (n === 4 ? 'b' : '') + '▏', white);
    if (b && n === 2) tag(g, 210, 133, 'Interrupted', pink);
  },
  'clipboard-preservation'(g, b, n) {
    g.r(31, 23, 156, 119, '#6a503e', 6);
    doc(
      g,
      40,
      32,
      138,
      100,
      n === 1 ? 'Original' : n >= 3 && b ? 'User copy' : n === 4 ? 'Original' : 'Temporary',
      n === 1 || (n === 4 && !b) ? paper : b && n >= 3 ? gold : mint,
    );
    g.r(71, 16, 78, 22, muted, 5);
    pane(g, 220, 27, 177, 107, 'Draft');
    code(g, 238, 85, n > 1 ? 'Temporary▏' : '▏');
    if (n === 2) g.arrow(184, 83, 231, 83, lilac);
  },
  'window-targeting': (g, a, b) => windows(g, a, b, 'owner'),
  'process-id-pinning'(g, a, b) {
    head(g, 'Process table', 'Pinned 42 · launch 1');
    ['PID', 'Launch', 'App'].forEach((s, i) => tag(g, 76 + i * 132, 51, s, muted));
    [
      [g.a, b ? '2' : '1', 'Editor'],
      ['67', '3', 'Mail'],
    ].forEach((row, j) => {
      if (!j) g.r(20, 69, 380, 36, a || b ? pink + '33' : mint + '33', 4);
      row.forEach((s, i) =>
        tag(g, 76 + i * 132, 87 + 41 * j, s, !j && ((i === 0 && a) || (i === 1 && b)) ? pink : white),
      );
    });
  },
  'background-window-automation': (g, a, b) => windows(g, a, b, 'background'),
  'foreground-app-detection': (g, a, b) => windows(g, a, b, 'focus'),
  axobserver(g, a, b) {
    head(g, 'Notification center', a ? 'Listening · value' : 'No observer');
    key(g, 64, 90, b ? 'Edit' : 'Tab', true, 74);
    g.arrow(112, 88, 175, 88, blue);
    ring(g, 205, 88, 31, a ? 1 : 0, lilac, 5);
    tag(g, 205, 88, b ? 'Δ' : '⇥', white, 55, 21);
    if (a && b) g.arrow(243, 88, 288, 88, mint);
    g.box(343, 88, a && b ? '1 event' : 'Empty', a && b ? mint : muted, 104);
  },
  'shadow-dom'(g, a, b) {
    pane(g, 26, 14, 369, 132, 'document');
    g.r(161, 44, 215, 89, lilac + '19', 6, lilac);
    tag(g, 269, 63, g.a + ' shadow root', lilac, 199);
    box(g, 267, 103, 141, 'Inner button', b && !a ? mint : muted);
    if (b && a) lock(g, 163, 91);
    else {
      code(g, 37, 89, b ? 'host' : 'document', blue, 110);
      g.arrow(116, 92, b ? 198 : 151, 92, b ? mint : pink);
    }
  },
  'chrome-devtools-protocol'(g, a, b) {
    pane(g, 16, 10, 174, 138, 'Web page');
    g.r(31, 47, 144, 89, null, 4, b ? muted : gold, 2);
    box(g, 103, 92, 108, 'Save', b ? gold : blue);
    code(g, 210, 39, g.a + '.get…', lilac);
    code(g, 210, 76, a ? 'role:' : 'nodeName:', muted);
    code(g, 210, 102, a ? (b ? 'button' : 'ignored') : b ? 'BUTTON' : 'DIV');
    if (a && b) code(g, 210, 128, 'name: Save', white);
  },
  'semantic-locators'(g, a, b) {
    head(g, 'Role · ' + g.a, 'Name · ' + g.b);
    box(g, 109, 88, 153, 'Save', !a && !b ? mint : muted, 41);
    g.r(227, 67, 161, 42, paper, 6, a && b ? mint : muted, 3);
    code(g, 240, 88, 'Title▏', ink);
    if (a === b) hand(g, a ? 308 : 109, 98);
  },
  'window-enumeration'(g, a, b) {
    ['Draft', 'Notes', 'Mail'].forEach((s, i) => {
      const x = 20 + 128 * i,
        y = 27 + (i % 2) * 22,
        on = i === 0 || (i === 1 && b) || (i === 2 && a);
      g.ctx.globalAlpha = on ? 1 : 0.27;
      pane(g, x, y, 121, 91, s, palette[i]);
      lines(g, x + 11, y + 39, 85, 4, palette[i]);
      g.ctx.globalAlpha = 1;
      if (i === 1) tag(g, x + 60, 34, 'Hidden', muted);
    });
  },
  'cross-application-context'(g, a, b) {
    pane(g, 17, 15, 155, 124, g.a);
    pane(g, 248, 15, 155, 124, g.b);
    if (!a) {
      tiles(g, 30, 47, 130, 79, 7, 4, (i) => (i === 11 ? mint : '#415374'));
      tag(g, 114, 77, '12', ink, 21);
    } else doc(g, 51, 44, 85, 80, 'Excerpt', lilac);
    g.arrow(153, 88, 268, 88, gold);
    code(g, 276, 84, a ? '…text' : 'June 12', white, 106);
    if (b) g.d(329, 110, 6, mint);
  },
  'electron-accessibility-activation'(g, a, b) {
    pane(g, 34, 24, 148, 107, 'Electron', a ? mint : blue);
    box(g, 108, 85, 90, 'Open', blue);
    if (a || b) {
      g.arrow(186, 75, 239, 75, mint);
      code(g, 243, 49, 'window', lilac);
      code(g, 243, 78, '└ button', white);
      code(g, 243, 109, '  Open', mint);
    } else lock(g, 299, 73);
    tag(g, 103, 146, b ? 'App enabled' : 'Automatic', muted);
    tag(g, 300, 146, a ? 'AT detected' : 'No AT detected', a ? mint : muted, 160);
  },
  'hybrid-visual-semantic-grounding'(g, a, b) {
    pane(g, 16, 20, 197, 118, 'Screenshot');
    slots(g, 22, 83, 185, ['Save', 'Share'], a);
    code(g, 235, 51, 'role: button', white);
    code(g, 235, 80, 'name: ' + g.b, a === b ? mint : pink);
    hand(g, 70 + a * 92, 90);
    tag(g, 304, 113, a === b ? '✓' : '≠', a === b ? mint : pink, 52, 25);
  },
};
