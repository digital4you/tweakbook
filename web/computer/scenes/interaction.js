import { white, muted, mint, blue, lilac, pink, gold, seq, tau } from '../../labs/core.js';
import {
  night,
  palette,
  each,
  pane,
  tag,
  doc,
  lines,
  ring,
  hand,
  photo,
  signal,
  head,
  code,
  key,
  box,
} from './kit.js';

export default {
  'ambient-computing'(g, a, b) {
    pane(g, 33, 14, 350, 128, g.a);
    if (a) {
      each(3, (i) => {
        const x = 111 + i * 96;
        g.d(x, 70, 17, palette[i]);
        g.d(x, 110, 32, palette[i], 18);
      });
      if (!b) g.d(275, 26, 6, gold);
    } else {
      lines(g, 51, 54, 291, 7);
      if (!b) box(g, 252, 109, 224, 'Call in five minutes', gold, 39);
    }
  },
  'voice-first-interaction'(g, a, b) {
    ring(g, 96, 80, 55, [0.5, 1, 0][a], a === 2 ? pink : mint);
    tag(g, 96, 81, ['5:00', '10:00', '0:00'][a], white, 95, 22);
    if (!b) signal(g, 191, 76, 195, 42, (t) => Math.sin(t * 4) ** 2, lilac);
    else g.box(291, 77, g.a, blue, 177);
    tag(g, 290, 135, g.b, muted);
  },
  'mixed-initiative-interaction'(g, a, b) {
    head(g, 'Calendar', g.a);
    ['09:00', '14:00'].forEach((s, i) => {
      tag(g, 65, 66 + i * 55, s, muted);
      g.r(106, 46 + i * 55, 275, 40, '#344362', 3);
      if (i === b)
        box(
          g,
          241,
          66 + i * 55,
          264,
          ['Proposed', 'Edited by you', 'Confirmed ✓'][a],
          [lilac, gold, mint][a],
        );
    });
  },
  'multimodal-interaction'(g, a, b) {
    pane(g, 25, 11, 369, 137, 'Journal');
    if (!(a && b)) tag(g, 299, 84, 'Dusk', white, 139, a ? 31 : 18);
    if (!(!a && b)) photo(g, 46, 48, a ? 123 : 172, a ? 66 : 88);
    hand(g, a ? 314 : 102, 98, gold);
  },
  'global-hotkey-activation'(g, a, b) {
    pane(g, 19, 14, 231, 129, g.a);
    lines(g, 36, 48, 185, 8);
    if (b) box(g, 132, 85, 187, 'Ask assistant…', lilac, 41);
    key(g, 310, 84, 'Shift', b, 76);
    key(g, 380, 84, 'K', b, 37);
  },
  'floating-command-palette'(g, a, b) {
    pane(g, 24, 10, 372, 141, g.a);
    lines(g, 42, 43, 300, 10);
    g.r(104, 23, 213, 124, night, 9, lilac);
    ['Save', 'Export', 'Print'].forEach((s, i) => {
      if (b === i) box(g, 210, 49 + i * 36, 183, s, lilac);
      else tag(g, 210, 49 + i * 36, s);
    });
  },
  'live-transcription'(g, a, b) {
    photo(g, 59, 8, 302, 142);
    g.r(95, 106, 230, 31, '#0b1122cc', 3);
    tag(g, 210, 122, g.result, a === 2 ? white : gold, 221, 18);
    each(3, (i) => g.r(80 + i * 90, 144, 78, 3, i <= a ? mint : muted));
  },
  microinteractions(g, a, b) {
    pane(g, 52, 12, 315, 135, 'Reading list');
    photo(g, 65, 49, 96, 79);
    lines(g, 180, 50, 155, 3);
    const X = 201,
      Y = 104;
    g.p(
      seq(10, (i) => [
        X + (i % 2 ? 8 : 17) * Math.sin((i * Math.PI) / 5),
        Y - (i % 2 ? 8 : 17) * Math.cos((i * Math.PI) / 5),
      ]),
      a ? gold : muted,
      0,
    );
    if (!b) tag(g, 285, Y, a ? 'Saved' : 'Save');
    if (a) each(6, (i) => g.d(X + 23 * Math.sin((i * tau) / 6), Y + 23 * Math.cos((i * tau) / 6), 2, gold));
  },
  'user-takeover'(g, a, b) {
    pane(g, 31, 13, 358, 134, 'Draft');
    lines(g, 49, 51, 300, 3);
    code(g, 49, 99, b ? 'Revised text▏' : 'Original text▏', a ? gold : mint);
    hand(g, a ? 203 : 337, 92, a ? white : mint);
    tag(g, 288, 131, a ? 'You' : 'Agent', a ? gold : mint);
  },
  'immediate-cancellation'(g, a, b) {
    ['Cover', 'Appendix', 'Report'].forEach((s, i) => {
      const x = 43 + i * 125,
        c = i <= b ? mint : a ? pink : blue;
      doc(g, x, 20, 85, 93, s, c);
      tag(g, x + 41, 135, i <= b ? '✓ Done' : a ? 'Cancelled' : 'Queued', c);
      if (a && i > b)
        g.p(
          [
            [x + 9, 96],
            [x + 75, 42],
          ],
          night,
          4,
        );
    });
  },
};
