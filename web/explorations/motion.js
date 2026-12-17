import { labs, slug, lab } from '../labs/core.js';
import {
  collection,
  R,
  P,
  seq,
  clip,
  white,
  mint,
  ink,
  gold,
  muted,
  blue,
  pink,
  lilac,
  percent,
  round,
  handle,
  mix,
  sin,
  cos,
  tau,
  hills,
  sun,
  tree,
} from './kit.js';
const css = collection('motion', 'CSS keyframes');
css(
  'Partial keyframes|Implicit keyframes',
  'Leave out the end of a CSS animation so it lands at the current style',
  'Animate from a fixed start to whatever width the element normally has',
  'Partial keyframes omit a start or end value. The browser takes that missing value from the underlying style, so the same entrance can land at different sizes.',
  'Does changing the resting width update the destination without editing the keyframe? Specify only a from keyframe with width 40px. Let the normal CSS width supply the end.',
  [R('Resting width', 80, 340, 260, 'px'), percent('Progress', 66)],
  (g, w, t) => {
    const width = mix(40, w, t / 100);
    g.txt('from { width: 40px }', 40, 25, muted, 15, 'left');
    g.txt('to: omitted', 380, 25, gold, 14, 'right');
    g.r(40, 50, w, 54, null, 10, gold, 2);
    g.r(40, 50, width, 54, g.grad(40, 50, 380, 50, lilac, blue), 10);
    g.txt(round(width) + ' px', 40 + width / 2, 77, ink, 15, 'center', width - 6);
    handle(g, 40 + w, 105, gold);
    g.txt('Resting style · ' + w + ' px', 40, 134, white, 14, 'left');
    return '40 px → ' + w + ' px · ' + t + '% complete';
  },
  {
    tip: 'Drag the gold edge. Scrub progress or jump to the missing endpoint.',
    point: (x) => [x - 40],
    actions: [
      ['Start', [null, 0]],
      ['Middle', [null, 50]],
      ['End', [null, 100]],
    ],
    links: 'keyframe-offset',
  },
);
css(
  'Animation fill mode|Backwards fill|Forwards fill',
  'Keep the last animation pose after it finishes',
  'Why a moving badge jumps back when the animation ends',
  'CSS animation fill mode chooses whether the first keyframe applies during a delay and whether the final one persists after playback ends.',
  'Do frames outside the active interval use the intended style? Move a badge between 20% and 80% of the timeline. Show which value applies outside that interval.',
  [percent('Playhead', 92), P('Fill', 'None|Backwards|Forwards|Both', 2)],
  (g, t, m) => {
    const base = 210,
      x = t < 20 ? (m % 2 ? 62 : base) : t > 80 ? (m >= 2 ? 358 : base) : 62 + ((t - 20) * 296) / 60;
    g.p(
      [
        [62, 59],
        [358, 59],
      ],
      muted,
      1,
      [3, 4],
    );
    g.r(182, 40, 56, 38, null, 16, muted);
    g.r(x - 28, 40, 56, 38, blue, 16);
    g.txt('New', x, 59, ink);
    g.r(28, 108, 364, 9, muted, 3);
    g.r(100.8, 108, 218.4, 9, mint, 3);
    handle(g, 28 + 3.64 * t, 112);
    return (
      (t < 20 ? 'Delay' : t > 80 ? 'Finished' : 'Playing') +
      ' · ' +
      ((t < 20 || t > 80) && x === base ? 'resting style' : 'keyframe value')
    );
  },
  {
    tip: 'Scrub across the gray lead-in and tail, then change the fill mode.',
    point: (x) => [(x - 28) / 3.64],
  },
);
css(
  'Negative animation delay',
  'Start an animation halfway through its cycle',
  'Set several looping dots in motion immediately at different phases',
  'A negative delay starts an animation as if it had already been playing. Repeated elements can enter the first frame at different points in the same cycle.',
  'Are the dots already at different phases at time zero? Give each dot the same one-second loop and subtract a larger delay from each successive start.',
  [R('Delay increment', -500, 0, -125, 'ms', 5), R('Elapsed', 0, 1000, 170, 'ms', 10)],
  (g, d, t) => {
    seq(8, (i) => {
      const x = 53 + i * 45,
        v = sin(((t - i * d) * tau) / 1000);
      g.r(x - 1, 25, 2, 96, muted);
      g.d(x, 73 - v * 43, 12, i === 0 ? gold : lilac);
      g.txt(i * d, x, 140, muted, 11);
    });
    return 'Delays in ms · ' + Math.round(-d * 0.36) + '° phase step';
  },
);
css(
  'Keyframe variables|CSS custom properties in keyframes',
  'Reuse one CSS animation with a different jump height per item',
  'Change a keyframe distance without writing another animation',
  'CSS custom properties supply per-element values inside keyframes. One animation rule can move several elements by different amounts while keeping their timing aligned.',
  'Do all three badges reach their different peaks together? Share one vertical keyframe rule and feed each element its own lift variable.',
  [R('Middle lift', 5, 90, 83, 'px'), percent('Progress', 45)],
  (g, h, t) => {
    [28, h, 55].forEach((v, i) => {
      const x = 100 + i * 110,
        y = 119 - v * sin((t * tau) / 200);
      g.r(x - 27, 106, 54, 25, null, 10, muted);
      g.r(x - 27, y - 13, 54, 26, [mint, pink, gold][i], 10);
      g.txt(v + ' px', x, 145, white, 13);
    });
    return 'One keyframe · three values of --lift';
  },
);
const touch = collection('motion', 'Interface choreography');
touch(
  'Clip path reveal|CSS clip-path|Wipe transition',
  'Reveal a picture through a growing circular cutout',
  'Open a hole in one scene to see another underneath',
  'A clip path shows only the part of a layer inside a shape. Growing the shape reveals the image without resizing or shifting it.',
  'Does the landscape remain still under the moving edge? Place day and night scenes on the same coordinates and expand a circular clip over the day scene.',
  [R('Origin X', 10, 410, 165, 'px'), R('Reveal radius', 5, 425, 91, 'px')],
  (g, x, r) => {
    const scene = (day) => {
      g.r(0, 0, 420, 153, day ? g.grad(0, 0, 0, 150, '#c87592', '#ffd773') : ink);
      sun(g, 309, 46, day ? 24 : 12, day ? gold : white);
      hills(g, 83, day ? '#bc516d' : '#324361', 17, 1);
      hills(g, 110, day ? '#763561' : '#243050', 26);
      for (let i = 0; i < 11; i++) tree(g, 13 + 38 * i, 152, 42 + 19 * sin(i), day ? '#482551' : ink);
    };
    clip(g, 0, 0, 420, 153, () => {
      scene(false);
      g.ctx.save();
      g.ctx.beginPath();
      g.ctx.arc(x, 76, r, 0, tau);
      g.ctx.clip();
      scene(true);
      g.ctx.restore();
      handle(g, x, 76);
    });
    return 'Circular window · ' + r + ' px radius';
  },
);
touch(
  'Liquid swipe|Elastic page transition',
  'Pull a flexible edge across the screen to reveal the next page',
  'Make the page stretch toward my finger like a drop',
  'A liquid swipe bends the boundary between two pages toward the touch point. The edge bulges most at the finger and stays anchored farther away.',
  'Does the bulge follow the contact point? Clip the incoming page with a smooth curve and increase its width as the user pulls.',
  [R('Edge X', 15, 360, 132, 'px'), R('Touch Y', 10, 143, 70, 'px')],
  (g, x, y) => {
    const base = x * 0.7;
    g.r(10, 7, 400, 145, '#fdb760', 14);
    g.txt('Dune', 330, 80, ink, 24);
    clip(
      g,
      10,
      7,
      400,
      145,
      () => {
        const path = seq(74, (i) => [
          base + (x - base) * Math.exp(-(((i * 2 + 7 - y) / 34) ** 2)),
          i * 2 + 7,
        ]);
        g.p([[10, 7], ...path, [10, 153]], '#5846a3', 0);
        g.p(path, white, 2);
        if (x > 110) g.txt('Dusk', Math.min(90, base / 2), 80, white, 24);
        handle(g, x, y);
      },
      14,
    );
    return 'Pull ' + x + ' px · contact ' + y + ' px from top';
  },
  { point: (x, y) => [x, y], tip: 'Grab the curved boundary and pull it around the screen.' },
);
touch(
  'Pointer tracking eyes|Cursor following avatar',
  'Make an illustrated face look at the cursor',
  'Eyes follow the mouse without leaving the sockets',
  'Pointer tracking eyes aim each pupil along the line to the pointer. Limiting the displacement keeps each pupil inside its eye even at the screen edge.',
  'Are both eyes aimed at the pointer without crossing the rim? Compute a separate direction for each pupil and cap its distance from the eye center.',
  [R('Pointer X', 4, 406, 327, 'px'), R('Pointer Y', 4, 136, 41, 'px')],
  (g, x, y) => {
    g.d(210, 83, 88, '#aa8afa', 67);
    for (const u of [178, 242]) {
      g.d(u, 72, 27, white, 31);
      const k = Math.min(1, 13 / Math.hypot(x - u, y - 72)),
        a = u + (x - u) * k,
        b = 72 + (y - 72) * k;
      g.d(a, b, 13, ink);
      g.d(a - 4, b - 4, 4, white);
    }
    g.plot((t) => [194 + t * 32, 113 + 6 * sin((t * tau) / 2)], ink, 3);
    g.arrow(x + 10, y + 14, x, y, gold);
    return 'Gaze target · (' + x + ', ' + y + ')';
  },
  { tip: 'Move the target around the face.', point: (x, y) => [x, y] },
);
function animate(title, description, query, definition, apply, check, fields, duration, draw) {
  const id = slug(title);
  lab(id, fields, draw, duration);
  labs.get(id).study = {
    area: 'motion',
    topic: 'Interface choreography',
    title,
    description,
    query,
    definition,
    apply,
    check,
  };
}
animate(
  'Kinetic typography',
  'Make individual letters bounce along a word',
  'Animate a title with a traveling wave of type',
  'Kinetic typography uses motion to shape how people read words. A timing offset across letters makes emphasis travel along the line.',
  'Animate each glyph on a vertical sine wave, offset the phase across the word and preserve its reading order.',
  'Does the word remain legible at the crest?',
  [R('Lift', 0, 42, 21, 'px'), R('Letter phase', 0, 100, 38, '°')],
  2200,
  (g, a, p, t) => {
    [...'RHYTHM'].forEach((c, i) => {
      const k = sin(t * tau - (i * p * tau) / 360);
      g.txt(c, 71 + i * 56, 94 + a * k, k < -0.3 ? gold : white, 68);
    });
    return 'Each letter peaks ' + round((p * 2200) / 360) + ' ms after the previous one.';
  },
);
animate(
  'Stroboscopic motion',
  'Freeze a spinning shape in a series of bright flashes',
  'Why a spinning wheel can appear to rotate backwards',
  'A strobe illuminates motion at discrete instants. If the wheel almost completes a turn between flashes, each sample can look a small step backward.',
  'Show the true rotation and a held sample of the same wheel side by side with a marked spoke.',
  'Do the marked spokes drift in different directions?',
  [R('Rotations per second', 1, 10, 4), R('Samples per second', 2, 16, 5)],
  3000,
  (g, f, h, t) => {
    [t * 3, Math.floor(t * 3 * h) / h].forEach((time, i) => {
      const x = 113 + i * 193;
      g.d(x, 81, 63, i ? '#503865' : '#243754');
      seq(6, (k) => {
        const a = tau * (time * f + k / 6);
        g.p(
          [
            [x, 81],
            [x + cos(a) * 55, 81 + sin(a) * 55],
          ],
          k ? muted : gold,
          k ? 3 : 7,
        );
      });
      g.d(x, 81, 6, white);
      g.txt(i ? 'Sampled' : 'Continuous', x, 166, white, 14);
    });
    return 'The sampled spoke moves by ' + round(360 * (f / h - Math.round(f / h))) + '° per sample.';
  },
);
