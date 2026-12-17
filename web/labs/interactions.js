import {
  lab,
  range as R,
  pick as P,
  clamp,
  mix,
  tau,
  white,
  ink,
  muted,
  gold,
  mint,
  blue,
  pink,
  lilac,
  palette,
} from './core.js';

const ms = (name, min, max, start) => R(name, min, max, start, 'ms', 25);
const px = (name, min, max, start) => R(name, min, max, start, 'px');
const ease = (u) => 0.5 - 0.5 * Math.cos(Math.PI * clamp(u));
const travel = (t, duration) => ease((t - 0.08) / duration) - ease((t - 0.58) / duration);
function marker(g, x, y, color) {
  g.glow(x, y, 34, color + '55');
  g.d(x, y, 12, g.grad(x - 4, y - 12, x + 5, y + 12, white, color, color + 'ad'));
}
lab(
  'duration',
  [ms('First duration', 100, 1200, 300), ms('Second duration', 100, 1200, 850)],
  (g, a, b, t) => {
    [a, b].forEach((duration, i) => {
      const y = 56 + i * 78,
        f = i ? lilac : mint;
      g.txt(duration + ' ms', 26, y, f, 15, 'left');
      g.r(112, y - 2, 260, 4, f + '42', 2);
      g.d(372, y, 15, f + '20');
      marker(g, 112 + 260 * travel(t, duration / 3000), y, f);
    });
    return a === b
      ? 'The markers travel together.'
      : 'The ' +
          (a < b ? 'top' : 'bottom') +
          ' marker arrives ' +
          Math.abs(a - b) +
          ' ms earlier on each pass.';
  },
  3000,
);

lab(
  'shared-element-transition',
  [ms('Travel time', 200, 1200, 725), px('Thumbnail size', 40, 88, 68)],
  (g, duration, size, t) => {
    const u = travel(t, duration / 3100),
      x = mix(48, 63, u),
      y = mix(95 - size / 2, 26, u),
      w = mix(size, 294, u),
      h = mix(size, 99, u);
    g.r(28, 13, 364, 164, '#1b243c', 13, '#405072');
    g.ctx.globalAlpha = 1 - u;
    g.txt('Solar studies', 157, 76, white, 21, 'left');
    g.txt('View collection  →', 157, 109, lilac, 14, 'left');
    g.ctx.globalAlpha = 1;
    g.ctx.save();
    g.r(x, y, w, h, g.grad(x, y, x + w, y + h, '#543690', '#dd6376', gold), 9);
    g.ctx.clip();
    g.d(x + w * 0.54, y + h * 0.42, h * 0.245, '#ffecb7');
    for (let i = 0; i < 3; i++)
      g.p(
        [
          [x, y + h],
          [x, y + h * (0.63 + i * 0.14)],
          [x + w * 0.29, y + h * (0.41 + i * 0.16)],
          [x + w * 0.7, y + h * (0.87 - i * 0.04)],
          [x + w, y + h * (0.48 + i * 0.2)],
          [x + w, y + h],
        ],
        ['#a44f69', '#62396b', '#332455'][i],
        0,
      );
    g.ctx.restore();
    g.ctx.globalAlpha = ease((u - 0.62) / 0.38);
    g.txt('Solar studies', 63, 148, white, 18, 'left');
    g.txt('01 / 06', 357, 148, gold, 13, 'right');
    return (
      'The same sunset expands from a ' +
      size +
      ' px thumbnail into the detail view. The caption appears near arrival.'
    );
  },
  3100,
);

lab(
  'interruptible-animation',
  [R('Reverse after', 20, 85, 56, '%'), P('On reversal', 'Keep velocity|Restart easing')],
  (g, at, restart, t) => {
    const k = at / 100,
      turn = ease(k),
      velocity = (Math.sin(Math.PI * k) * Math.PI) / 2;
    // A cubic Hermite return keeps position continuous and optionally keeps velocity.
    const position = (u) => {
      if (u <= k) return ease(u);
      const v = clamp((u - k) / 0.72);
      return turn * (1 - 3 * v * v + 2 * v ** 3) + (restart ? 0 : velocity * 0.72 * v * (1 - v) ** 2);
    };
    const u = t * 1.8;
    g.plot((v) => [40 + 340 * v, 112 - 78 * position(v * 1.8)], lilac, 2.5);
    const x = 40 + (340 * k) / 1.8;
    g.p(
      [
        [x, 32],
        [x, 121],
      ],
      gold,
      1,
      [4, 3],
    );
    g.txt('Reverse', x, 19, gold, 13);
    g.d(40 + 340 * t, 112 - 78 * position(u), 5, white);
    g.r(40, 150, 340, 3, muted + '50');
    marker(g, 40 + 340 * position(u), 151, mint);
    return restart
      ? 'The new move starts at rest, creating a corner in the position graph.'
      : 'The marker briefly coasts past the reversal point as it slows and changes direction.';
  },
  2600,
);

lab(
  'origin-aware-animation',
  [P('Trigger position', 'Left|Middle|Right', 2), ms('Opening time', 150, 950, 500)],
  (g, side, duration, t) => {
    const x = 128 + 82 * side,
      u = travel(t, duration / 2600);
    g.r(104, 18, 212, 34, '#26334d', 10);
    for (let i = 0; i < 3; i++) {
      const cx = 128 + 82 * i;
      if (i === side) g.r(cx - 21, 21, 42, 28, lilac, 7);
      for (let j = -1; j <= 1; j++) g.d(cx + 7 * j, 35, 2, i === side ? ink : muted);
    }
    g.d(x, 56, 3, gold);
    g.ctx.translate(x, 56);
    g.ctx.scale(0.12 + 0.88 * u, 0.12 + 0.88 * u);
    g.ctx.translate(-x, -56);
    g.ctx.globalAlpha = u;
    g.r(105, 58, 210, 117, g.grad(105, 58, 305, 180, '#58468f', '#302451'), 10, '#bea8ff');
    ['Rename', 'Duplicate', 'Move to folder'].forEach((s, i) => {
      g.d(128, 81 + i * 35, 5, palette[i]);
      g.txt(s, 147, 81 + i * 35, white, 15, 'left');
    });
    return (
      'The menu grows from the ' +
      ['left', 'middle', 'right'][side] +
      ' trigger. Its resting bounds stay the same.'
    );
  },
  2600,
);

lab(
  'keyframe-offset',
  [R('Middle keyframe', 15, 85, 35, '%'), px('Peak height', 25, 99, 76)],
  (g, pct, height, t) => {
    const k = pct / 100,
      peak = 146 - height;
    const pos = (u) => [45 + 330 * u, 146 - height * (u < 0.5 ? ease(2 * u) : ease(2 - 2 * u))];
    g.plot(pos, muted, 1.5, 80, [4, 5]);
    [0, 0.5, 1].forEach((v) => g.d(...pos(v), 5, lilac));
    g.txt(pct + '%', 210, peak - 27, gold, 15);
    marker(g, ...pos(t < k ? (0.5 * t) / k : 0.5 + (0.5 * (t - k)) / (1 - k)), mint);
    g.r(45, 171, 330, 2, muted);
    g.d(45 + 330 * k, 172, 5, gold);
    g.d(45 + 330 * t, 172, 3, white);
    return (
      'The ascent takes ' +
      pct +
      '% of the duration and the descent takes ' +
      (100 - pct) +
      '%. The path stays fixed.'
    );
  },
  2400,
);

lab(
  'parallax-scrolling',
  [R('Distant layer speed', 0, 100, 16, '%'), px('Scroll distance', 45, 280, 192)],
  (g, speed, distance, t) => {
    const travelX = distance * (1 - Math.cos(t * tau)) * 0.5;
    g.r(0, 0, 420, 190, g.grad(0, 0, 0, 180, '#313674', '#ef8894', '#f8c486'));
    g.d(306, 63, 31, '#ffeabb');
    for (let layer = 0; layer < 3; layer++) {
      const rate = mix(speed / 100, 1, layer / 2),
        color = ['#845080', '#483865', '#1f203e'][layer];
      const ridge = [];
      for (let x = 0; x <= 420; x += 3) {
        const s = x + travelX * rate,
          h = 91 + layer * 37 + Math.sin(s * 0.027 + layer * 3) * 19 + Math.cos(s * 0.068) * 7;
        ridge.push([x, h]);
      }
      g.p([...ridge, [420, 190], [0, 190]], color, 0);
      if (layer === 2)
        for (let j = 0; j < 35; j++) {
          const x = 22 * j - travelX,
            h = 35 + g.rand() * 47;
          g.p(
            [
              [x - 15, 190],
              [x, 190 - h],
              [x + 15, 190],
            ],
            color,
            0,
          );
        }
    }
    return (
      'A ' +
      distance +
      ' px foreground scroll moves the far ridge ' +
      Math.round((distance * speed) / 100) +
      ' px.'
    );
  },
  5500,
);

lab(
  'touch-target',
  [px('Target size', 24, 68, 48), px('Tap offset', 0, 38, 19)],
  (g, size, offset, t) => {
    const u = travel(t, 0.32),
      x = 210 + offset * u;
    for (let i = -1; i <= 1; i++) {
      const cx = 210 + 82 * i,
        active = Math.abs(x - cx) <= size / 2;
      g.r(
        cx - size / 2,
        87 - size / 2,
        size,
        size,
        active ? mint + '35' : blue + '16',
        9,
        active ? mint : blue,
      );
      g.txt(['−', '+', '×'][i + 1], cx, 86, white, 26);
    }
    g.d(x, 87, 15, gold + '47');
    g.d(x, 87, 3, gold);
    g.txt(
      Math.abs(x - 210) <= size / 2 ? 'Tap inside target' : 'Tap missed',
      210,
      151,
      Math.abs(x - 210) <= size / 2 ? mint : pink,
      15,
    );
    return (
      'A ' +
      size +
      ' px square extends ' +
      size / 2 +
      ' px to each side. The furthest tap ' +
      (offset <= size / 2 ? 'lands inside it.' : 'falls outside it.')
    );
  },
  2600,
);

lab(
  'layout-shift',
  [px('Image height', 28, 78, 62), R('Space reserved', 0, 100, 20, '%')],
  (g, height, reserved, t) => {
    const before = (height * reserved) / 100,
      loaded = t >= 0.46 && t < 0.91,
      y = 68 + (loaded ? height : before);
    g.r(59, 9, 302, 172, '#1c2740', 11, '#41597c');
    g.txt('Weekend walks', 80, 30, white, 17, 'left');
    if (loaded) {
      g.r(80, 46, 260, height, g.grad(80, 46, 340, 90, '#d8837d', '#846ad7'), 5);
      g.d(260, 46 + height * 0.38, 10, gold);
      g.p(
        [
          [80, 46 + height],
          [147, 48],
          [224, 46 + height * 0.8],
          [308, 58],
          [340, 46 + height],
        ],
        '#44306b',
        0,
      );
    } else g.r(80, 46, 260, before, '#334263', 5);
    g.box(148, y, 'View trail', mint, 136, 30);
    g.txt(loaded ? 'Loaded' : 'Loading…', 337, y, muted, 13, 'right');
    g.d(199, 68 + before, 11, gold + '55');
    g.d(199, 68 + before, 3, gold);
    return (
      'The button moves ' +
      Math.round(height - before) +
      ' px on load. The gold tap point stays where the button started.'
    );
  },
  3200,
);

lab(
  'hover-intent',
  [ms('Open delay', 50, 750, 300), ms('Time over menu', 75, 950, 475)],
  (g, delay, dwell, t) => {
    const now = t * 2200 - 480,
      inside = now >= 0 && now <= dwell;
    const x =
      now < 0
        ? mix(31, 154, ease((now + 480) / 480))
        : now <= dwell
          ? mix(154, 266, now / dwell)
          : mix(266, 390, ease((now - dwell) / 540));
    g.r(36, 30, 348, 51, '#222f4a', 9);
    if (inside) g.r(154, 34, 112, 43, lilac + '37', 6);
    ['Home', 'Explore', 'Saved'].forEach((s, i) => g.txt(s, 95 + i * 115, 56, white, 15));
    g.r(154, 77, 112 * clamp((inside ? now : 0) / delay), 3, mint);
    if (inside && now >= delay) {
      g.r(154, 85, 112, 75, '#483b75', 8, lilac);
      g.txt('Artists', 210, 107, white);
      g.txt('Albums', 210, 135, white);
    }
    g.p(
      [
        [x, 59],
        [x + 2, 80],
        [x + 9, 73],
        [x + 18, 72],
      ],
      gold,
      0,
    );
    return dwell >= delay
      ? 'The pointer stays long enough to open Explore.'
      : 'The pointer leaves before the opening delay has elapsed.';
  },
  2200,
);

lab(
  'scroll-snapping',
  [P('Snap to', 'Start|Center', 1), R('Release point', 1, 4, 2)],
  (g, side, item, t) => {
    const target = side ? 157 : 36,
      dx = target - item * 116;
    const x = dx + 116 - 78 * ease(t / 0.42) - 38 * ease((t - 0.45) / 0.24);
    g.ctx.save();
    g.ctx.beginPath();
    g.ctx.rect(36, 19, 348, 126);
    g.ctx.clip();
    for (let i = -2; i < 7; i++) {
      const color = palette[(i + 5) % 5],
        left = x + 116 * i;
      g.r(left, 31, 106, 103, g.grad(0, 31, 0, 134, color + 'ba', color + '23'), 10, color);
      if (left + 53 >= 36 && left + 53 <= 384)
        g.txt(String(i + 3).padStart(2, '0'), left + 53, 82, white, 29);
    }
    g.ctx.restore();
    const guide = side ? 210 : 36;
    g.p(
      [
        [guide, 13],
        [guide, 145],
      ],
      gold,
      1.5,
      [3, 4],
    );
    g.txt(side ? 'Center snap' : 'Start snap', 210, 165, gold, 14);
    return (
      'Tile ' +
      (item + 3) +
      ' settles at the ' +
      (side ? 'center' : 'starting edge') +
      ' of the strip after release.'
    );
  },
  2400,
);

lab(
  'drag-threshold',
  [px('Threshold', 4, 40, 20), px('Pointer travel', 3, 65, 48)],
  (g, threshold, distance, t) => {
    const u = distance * travel(t, 0.4),
      active = u >= threshold,
      dx = active ? u * 3 : 0;
    g.r(48, 46, 324, 79, '#1d2842', 12, '#425677');
    g.r(89 + dx, 63, 64, 44, active ? mint : lilac, 9);
    for (let i = 0; i < 3; i++) g.r(103 + i * 7 + dx, 76, 2, 18, ink, 1);
    const edge = 136 + threshold * 3;
    g.p(
      [
        [edge, 30],
        [edge, 135],
      ],
      gold,
      1.5,
      [3, 4],
    );
    g.d(136 + u * 3, 85, 8, white);
    g.d(136 + u * 3, 85, 4, ink);
    g.txt(active ? 'Dragging' : 'Waiting for movement', 210, 155, active ? mint : muted, 15);
    return (
      'The white pointer travels ' +
      distance +
      ' px. ' +
      (distance >= threshold
        ? 'Crossing the gold line starts a drag.'
        : 'It stays within the click tolerance.')
    );
  },
  3000,
);

lab(
  'long-press',
  [ms('Hold threshold', 250, 1250, 650), ms('Press length', 100, 1600, 975)],
  (g, threshold, duration, t) => {
    const now = t * 2400 - 200,
      progress = clamp(Math.min(now, duration) / threshold),
      done = progress === 1;
    const color = done ? mint : lilac;
    g.glow(133, 95, 100, color + '3d');
    g.d(133, 95, 54, '#2d3452');
    g.d(133, 95, 47, ink);
    g.ctx.beginPath();
    g.ctx.arc(133, 95, 51, -tau / 4, tau * (progress - 0.25));
    g.ctx.lineWidth = 6;
    g.ctx.strokeStyle = color;
    g.ctx.stroke();
    g.txt(Math.round(progress * 100) + '%', 133, 95, color, 22);
    g.txt(
      done ? 'Menu opened' : now < 0 ? 'Ready' : now < duration ? 'Holding…' : 'Released early',
      223,
      82,
      white,
      19,
      'left',
    );
    g.txt(threshold + ' ms required', 223, 111, muted, 14, 'left');
    return duration < threshold
      ? 'The press ends ' + (threshold - duration) + ' ms too early to open the menu.'
      : 'The secondary action activates after ' + threshold + ' ms.';
  },
  2400,
);
