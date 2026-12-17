import {
  collection,
  R,
  P,
  seq,
  percent,
  white,
  mint,
  ink,
  gold,
  muted,
  blue,
  pink,
  palette,
  fade,
  clamp,
  round,
  handle,
  clip,
} from './kit.js';
const add = collection('ux', 'Touch gestures');
const feedback = collection('ux', 'Notification gestures');
function page(g, k = 1) {
  const x = 210 - 110 * k;
  g.r(x, 7, 220 * k, 144, '#303950', 12);
  g.txt('Weekend picks', x + 18, 29, white, 16, 'left', 165);
  for (let i = 0; i < 3; i++) {
    g.r(x + 16, 47 + i * 33, 27, 26, palette[i], 7);
    g.r(x + 54, 49 + i * 33, 103 - i * 12, 6, white, 3);
    g.r(x + 54, 61 + i * 33, 63 + i * 9, 4, muted, 2);
  }
}
function sheet(g, y) {
  g.r(99, y, 222, 155, '#e8ecff', 14);
  g.r(189, y + 6, 42, 4, '#878fa8', 2);
  g.txt('Share trip', 210, y + 28, ink, 16);
  for (let i = 0; i < 4; i++) {
    const x = 140 + i * 47;
    g.d(x, y + 61, 16, ['#649df4', '#835dcc', '#29ab81', '#eb9863'][i]);
    g.txt(['↑', '@', '+', '···'][i], x, y + 61, white, 17);
    g.txt(['Send', 'Mail', 'Save', 'More'][i], x, y + 89, ink, 12);
  }
}
function release(fn) {
  return ({ one, values, change }) => {
    const el = one('canvas');
    let active = null;
    const start = (e) => {
      if (e.isPrimary && e.button === 0) active = e.pointerId;
    };
    const finish = (e) => {
      if (e.pointerId !== active) return;
      active = null;
      change(fn(...values));
    };
    el.addEventListener('pointerdown', start);
    el.addEventListener('pointerup', finish);
    el.addEventListener('pointercancel', finish);
    el.addEventListener('lostpointercapture', finish);
    return () => {
      el.removeEventListener('pointerdown', start);
      el.removeEventListener('pointerup', finish);
      el.removeEventListener('pointercancel', finish);
      el.removeEventListener('lostpointercapture', finish);
    };
  };
}
add(
  'Bottom sheet|Slide-up drawer|Drawer snap points',
  'Pull up a panel from the bottom of the page',
  'Drag a sheet between a peek and a full view',
  'A bottom sheet slides over the lower part of the screen. Snap points let it rest partly open for a preview or fully open for actions.',
  'Can a short drag leave the panel half open? Attach the drawer to the bottom and snap it to the nearest resting height on release.',
  [percent('Open', 50), R('Snap points', 2, 5, 3)],
  (g, a, n) => {
    page(g, 1 - a / 750);
    g.r(96, 5, 228, 148, fade(ink, a / 160));
    clip(g, 99, 5, 222, 147, () => sheet(g, 133 - a * 1.1), 12);
    seq(n, (i) => g.r(330, 133 - (i * 110) / (n - 1), 15, 3, mint, 1));
    return (
      'Open ' + a + '% · release at ' + Math.round((Math.round((a * (n - 1)) / 100) * 100) / (n - 1)) + '%'
    );
  },
  {
    tip: 'Drag the handle up or down, then release it near a green mark.',
    point: (x, y) => [(139 - y) / 1.1],
    custom: release((a, n) => [(Math.round((a * (n - 1)) / 100) * 100) / (n - 1)]),
    actions: [
      ['Peek', [0]],
      ['Open', [100]],
    ],
  },
);
add(
  'Rubber banding|Elastic overscroll',
  'Make a list resist being pulled beyond its edge',
  'Stretch the end of a scroll area then let it spring back',
  'Rubber banding moves content by less than the finger travels beyond a scroll boundary. Increasing resistance makes the end feel firm while still acknowledging the drag.',
  'Does a second equal pull move the list less than the first? Compress excess drag with a saturating curve and restore the starting offset on release.',
  [R('Pull', 0, 120, 72, 'px'), R('Travel limit', 12, 80, 46, 'px')],
  (g, a, b) => {
    const shift = (a * b) / (a + b);
    g.r(95, 7, 230, 143, '#0e1321', 11);
    clip(g, 96, 7, 228, 142, () => {
      g.ctx.translate(0, shift);
      page(g);
    });
    g.arrow(342, 16, 342, 16 + a, gold);
    g.arrow(76, 16, 76, 16 + shift, mint);
    return a + ' px pulled · list moves ' + round(shift) + ' px';
  },
  {
    tip: 'Pull down from the top, then let go. Gold shows your pull and green shows travel.',
    point: (x, y) => [y - 16],
    custom: release(() => [0]),
  },
);
add(
  'Scroll handoff|Scroll chaining',
  'Scroll inside a drawer before dragging the whole panel down',
  'Stop the bottom sheet closing while its list can still scroll',
  'Scroll handoff gives a drag to the inner list until it reaches the top. The remaining motion can then move the outer panel without making both layers jump.',
  'Does the sheet stay fixed until the list reaches its start? Spend downward motion on the remaining list offset before translating the parent.',
  [R('Drag down', 0, 126, 75, 'px'), R('List offset', 0, 90, 52, 'px')],
  (g, d, b) => {
    const y = 11 + Math.max(0, d - b);
    page(g);
    clip(g, 96, 4, 228, 147, () => {
      g.r(98, y, 224, 150, '#dbebff', 10);
      g.r(185, y + 6, 50, 4, muted, 2);
      clip(g, 100, y + 17, 220, 123, () =>
        seq(8, (i) => {
          const v = y + 18 + i * 30 - Math.max(0, b - d);
          g.r(113, v, 194, 26, i % 2 ? white : '#bfd4f7', 5);
          g.txt('Stop ' + (i + 1), 160, v + 13, ink, 13);
        }),
      );
    });
    return d <= b
      ? 'List · ' + (b - d) + ' px left before handoff'
      : 'Drawer · ' + (d - b) + ' px below the top';
  },
  { tip: 'Pull down. Watch which surface moves before and after Stop 1 appears.', point: (x, y) => [y - 17] },
);
function toast(g, x, y, s, i = 0, alpha = 1) {
  g.ctx.save();
  g.ctx.globalAlpha = alpha;
  g.ctx.translate(x, y);
  g.ctx.scale(s, s);
  g.r(-105, -19, 210, 38, '#28344d', 9, muted, 1);
  g.d(-83, 0, 9, palette[i]);
  g.txt('✓', -83, 0, ink, 12);
  g.txt(['Photo uploaded', 'Invite sent', 'Trip saved', 'Map ready'][i], -63, 0, white, 14, 'left', 135);
  g.txt('×', 86, 0, muted, 17);
  g.ctx.restore();
}
feedback(
  'Toast stack|Stacked notifications|Snackbar',
  'Stack recent alerts without covering the screen',
  'Fan out a pile of small confirmation messages',
  'A toast stack overlaps temporary messages so only the newest is fully visible. Expanding the stack gives each message enough space to read.',
  'Can every message be read when expanded? Anchor the latest toast near the bottom and interpolate older cards from scaled layers into separate rows.',
  [R('Messages', 1, 3, 2), percent('Expansion', 15)],
  (g, n, p) => {
    for (let i = n - 1; i >= 0; i--)
      toast(g, 210, 126 - i * (10 + 0.34 * p), 1 - i * 0.08 * (1 - p / 100), i);
    return n === 1 ? 'One notification' : n + ' messages · ' + (p >= 83 ? 'separate rows' : 'compact stack');
  },
  {
    tip: 'Drag upward to spread the pile, or tap a button to add a notification.',
    point: (x, y) => [null, 132 - y],
    actions: [
      ['Add one', (n) => [n + 1]],
      ['Expand', [null, 100]],
      ['Collapse', [null, 0]],
    ],
  },
);
feedback(
  'Swipe to dismiss|Flick dismissal',
  'Flick a notification off the screen',
  'Clear an alert with a short fast swipe or a long slow drag',
  'Swipe dismissal uses travel and release speed to decide whether a card leaves. A short flick can cross the same projected threshold as a much longer drag.',
  'Can a quick short swipe dismiss the alert? Project release speed over 120 ms and dismiss once predicted travel crosses 140 px.',
  [R('Travel', 0, 240, 82, 'px'), R('Release speed', 0, 1200, 620, 'px/s', 10)],
  (g, x, v) => {
    const d = x + v * 0.12;
    g.r(24, 29, 372, 102, ink, 10);
    g.txt('Saved', 116, 80, mint, 16);
    clip(g, 24, 29, 372, 102, () => toast(g, 160 + x, 79, 1, 0, 1 - clamp(x / 240)));
    g.p(
      [
        [300, 19],
        [300, 139],
      ],
      muted,
      1,
      [3, 4],
    );
    g.arrow(160 + x, 121, Math.min(401, 160 + d), 121, d >= 140 ? mint : gold);
    return x === 240
      ? 'Dismissed · restore to try again'
      : Math.round(d) + ' px projected · ' + (d >= 140 ? 'dismiss' : 'return');
  },
  {
    tip: 'Swipe the card to the right. Change release speed to simulate a fast flick.',
    point: (x) => [x - 160],
    custom: release((x, v) => [x + v * 0.12 >= 140 ? 240 : 0]),
    actions: [
      ['Restore', [0]],
      ['Slow drag', [72, 70]],
      ['Flick', [72, 800]],
    ],
  },
);
feedback(
  'Hover bridge|Hover gap',
  'Keep a floating toolbar open across an empty gap',
  'My toast pile collapses when the mouse moves between messages',
  'A hover bridge gives the gap between related controls a transparent hit area. The pointer can cross empty space without accidentally closing the group.',
  'Does crossing the gap preserve the active state? Extend the hit area between two messages and highlight any dead strip.',
  [R('Pointer height', 15, 143, 80, 'px'), P('Bridge', 'Off|On', 1)],
  (g, y, a) => {
    const left = y < 30 || y > 130 || (!a && y > 68 && y < 92);
    g.r(105, 68, 210, 24, (a ? mint : pink) + '55');
    toast(g, 210, 49, 1, 1, left ? 0.34 : 1);
    toast(g, 210, 111, 1);
    g.arrow(362, y + 8, 276, y, gold);
    return left ? 'Pointer left both cards · collapse' : 'Pointer stays in the group';
  },
  { tip: 'Move vertically through the gap and switch the bridge off.', point: (x, y) => [y] },
);
add(
  'Touch loupe|Magnifying loupe',
  'Enlarge the letters hidden under my fingertip',
  'Zoom the text above the caret while selecting a character',
  'A touch loupe shows an enlarged copy of the area under a finger in a bubble above it. The offset view keeps the insertion point visible.',
  'Can you see the selected letter even when it is covered? Center a magnified copy of the text around the touch position and keep the loupe inside the screen.',
  [R('Character', 1, 14, 6), R('Magnification', 1, 3, 2, '×', 0.25)],
  (g, a, b) => {
    const x = 80 + (a - 1) * 20,
      u = clamp(x, 90, 330);
    const draw = (base, y, k) =>
      [...'summer holiday'].forEach((s, i) =>
        g.txt(s, base + i * 20 * k, y, i === a - 1 ? mint : white, 18 * k),
      );
    draw(80, 118, 1);
    g.d(x, 119, 22, '#7e8dbacc');
    g.r(u - 77, 8, 154, 72, '#293652', 30, blue);
    clip(g, u - 75, 9, 150, 69, () => draw(u - (a - 1) * 20 * b, 44, b), 30);
    g.r(u - 10 * b, 17, 2, 50, mint);
    return 'Position ' + a + ' · ' + b + '× under the lens';
  },
  { tip: 'Drag across the line to inspect a character under the finger.', point: (x) => [(x - 80) / 20 + 1] },
);
add(
  'Precision scrubbing|Fine scrubbing',
  'Move farther from a slider to make tiny adjustments',
  'Slow the playhead down when I drag above the timeline',
  'Precision scrubbing reduces the value change per pixel as the pointer moves away from the track. A long horizontal gesture can select a small interval accurately.',
  'Does raising the pointer make the same sideways drag move less time? Scale horizontal travel by the vertical distance above the track and mark the selected time.',
  [R('Sideways drag', -150, 150, 110, 'px'), R('Lift', 0, 100, 68, 'px')],
  (g, a, b) => {
    const dx = a / (1 + b / 10),
      x = 210 + dx;
    seq(37, (i) => g.r(30 + i * 10, 120, 1, i % 6 ? 7 : 16, muted));
    g.r(30, 114, 360, 4, blue, 2);
    g.p(
      [
        [x, 116],
        [210 + a, 116 - b],
      ],
      gold,
      1,
      [3, 3],
    );
    handle(g, x, 116);
    g.d(210 + a, 116 - b, 7, gold);
    return 'Playhead ' + round(30 + dx / 6) + ' s · precision ' + round(1 + b / 10) + '×';
  },
  { tip: 'Start near the middle and move up before dragging sideways.', point: (x, y) => [x - 210, 116 - y] },
);
add(
  'Scroll landmarks|Scrollbar markers',
  'Put chapter markers beside a long scroll bar',
  'Show where search matches are inside a document',
  'Scroll landmarks mark important positions along a scrollbar. A viewport thumb shows which sections are on screen and how far away the next one is.',
  'Do the marks stay fixed while the viewport moves? Scale markers to document length and align the thumb with the visible slice.',
  [percent('Progress', 45), R('Visible lines', 4, 12, 7)],
  (g, p, n) => {
    const first = ((36 - n) * p) / 100,
      marks = [2, 11, 13, 25, 34];
    clip(g, 63, 10, 245, 137, () =>
      seq(36, (i) =>
        g.r(
          65,
          10 + ((i - first) * 137) / n,
          218 - ((i * 79) % 107),
          65 / n,
          marks.includes(i) ? gold : muted,
          2,
        ),
      ),
    );
    g.r(324, 10, 6, 137, '#303e58', 3);
    marks.forEach((i) => g.r(336, 10 + (137 * i) / 36, 13, 3, gold, 1));
    g.r(320, 10 + (first * 137) / 36, 14, (n * 137) / 36, white, 5);
    return marks.filter((i) => i >= first && i < first + n).length + ' of 5 results visible';
  },
  {
    point: (x, y, p, n) => [(100 * ((36 * (y - 10)) / 137 - n / 2)) / (36 - n)],
    tip: 'Scrub vertically along the right edge to find a gold result.',
  },
);
add(
  'Flashlight tabs',
  'Light up the part of a tab bar nearest the cursor',
  'Move a soft spotlight along a row of buttons',
  'Flashlight tabs reveal a shared highlight around the pointer. Cropping the light to each tab makes neighboring edges brighten before the pointer crosses into them.',
  'Does the glow continue across adjacent controls? Position one radial highlight in parent coordinates and clip it to each segment.',
  [R('Pointer X', 30, 390, 247, 'px'), R('Light radius', 28, 150, 82, 'px')],
  (g, x, r) => {
    ['Trips', 'Cities', 'Guides', 'Saved'].forEach((s, i) => {
      const u = 30 + i * 91;
      clip(
        g,
        u,
        54,
        87,
        48,
        () => {
          g.r(u, 54, 87, 48, '#27354b');
          g.glow(x, 56, r, '#986aff');
          g.glow(x, 52, r * 0.46, '#e8dcff');
          g.txt(s, u + 44, 81, white, 14);
        },
        8,
      );
    });
    handle(g, x, 47);
    return 'Light center ' + x + ' px · shared radius ' + r + ' px';
  },
  { tip: 'Slide across the labels and watch both edges of a gap.', point: (x) => [x] },
);
