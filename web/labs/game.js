import {
  lab,
  range as R,
  pick as P,
  seq,
  clamp,
  mix,
  tau,
  white,
  muted,
  mint,
  gold,
  blue,
  pink,
  lilac,
  ink,
} from './core.js';
import { platformer } from '../scenery.js';
import { labs } from './core.js';
const ms = (n, v, max = 300) => R(n, 0, max, v, 'ms', 5);
lab(
  'coyote-time',
  [ms('Grace window', 100, 220), ms('Jump after edge', 75, 220)],
  (g, a, b, t) => {
    const { p, d, txt, plot, r } = g,
      valid = b <= a,
      x = 144 + b * 0.58,
      y = 111 + 22 * (b / 220) ** 2;
    const jumper = platformer(g);
    const pos = (u) =>
      valid ? [mix(x, 342, u), mix(y, 102, u) - 222 * u * (1 - u)] : [x + 90 * u, y + 215 * u * u];
    const start = 0.14 + b / 1000;
    r(144, 113, a * 0.58, 14, '#ffc2735e');
    p(
      [
        [144, 110],
        [144, 130],
        [144 + 0.58 * a, 130],
        [144 + 0.58 * a, 110],
      ],
      gold,
      1.8,
    );
    txt(a + ' ms', 144 + 0.29 * a, 143, gold, 13);
    plot(pos, valid ? mint : pink, 2, 60, [4, 4]);
    d(x, y, 4, valid ? mint : pink);
    const play = clamp((t - start) / 0.59);
    if (t < start) jumper(mix(85, x, t / start), 111 + (y - 111) * (t / start) ** 4);
    else jumper(...pos(play));
    r(12, 11, 122, 24, ink + 'ee', 6);
    txt(valid ? 'Jump accepted' : 'Jump missed', 73, 23, valid ? mint : pink, 13);
    return valid
      ? 'The press lands inside the grace window with ' +
          (a - b) +
          ' ms to spare. The jump consumes that window.'
      : 'The input arrives ' + (b - a) + ' ms too late. The character keeps falling.';
  },
  2100,
);
labs.get('coyote-time').prompt = () =>
  'Allow one late jump after walking off a ledge. Consume the grace window on jump and reset it on landing. Demonstrate the test press below.';
lab(
  'input-buffering',
  [ms('Input buffer', 120), ms('Press before landing', 80)],
  ({ r, p, d, box, txt }, a, b, t) => {
    const x = 245 - b * 0.64;
    r(245 - a * 0.64, 73, a * 0.64, 42, mint + '44');
    p(
      [
        [20, 116],
        [397, 116],
      ],
      white,
    );
    p(
      [
        [245, 45],
        [245, 146],
      ],
      gold,
    );
    txt('Land', 245, 158, gold);
    d(x, 94, 7, blue);
    txt('Press', x, 56, blue);
    box(326, 34, b <= a ? 'Jump' : 'Expired', b <= a ? mint : pink);
    p(
      [
        [22 + t * 370, 72],
        [22 + t * 370, 120],
      ],
      pink,
    );
    return b <= a
      ? 'The stored press triggers one jump on landing.'
      : 'The press expires ' + (b - a) + ' ms before contact.';
  },
  1800,
);
const height = R('Jump height', 20, 115, 77, 'px'),
  rise = R('Time to apex', 200, 650, 400, 'ms', 10);
for (const [id, params] of Object.entries({
  'jump-arc': [height, rise],
  'variable-jump-height': [height, R('Jump held', 15, 100, 60, '%')],
  'air-control': [R('Side acceleration', -200, 240, 110, 'px/s²'), R('Steer from', 0, 90, 30, '%')],
  'apex-hang-time': [ms('Apex pause', 100), height],
  'fixed-timestep': [R('Physics rate', 10, 120, 50, 'Hz', 5), R('Display rate', 15, 120, 60, 'fps', 5)],
}))
  lab(
    id,
    params,
    ({ r, plot, d, txt }, a, b, t) => {
      const arc = id === 'jump-arc',
        fixed = id === 'fixed-timestep',
        air = id === 'air-control',
        hold = id === 'apex-hang-time';
      const h = air || fixed ? 94 : hold ? b : id === 'variable-jump-height' ? (a * b) / 100 : a;
      const point = (u) => {
        const v = hold
          ? clamp(u * (1 + a / 800) - (clamp(((u - 0.5) * (800 + a) + a / 2) / Math.max(a, 1)) * a) / 800)
          : u;
        return [
          42 + (arc ? b * 0.48 : air ? 210 : 330) * u + (air ? a * 0.5 * Math.max(0, u - b / 100) ** 2 : 0),
          148 - 4 * h * v * (1 - v),
        ];
      };
      r(20, 157, 380, 4, muted);
      plot(point, mint, 2, 80, [4, 4]);
      if (fixed) {
        for (let i = 0; i <= a; i++) d(...point(i / a), 2.8, blue);
        for (let i = 0; i <= b; i++) r(42 + (330 * i) / b, 165, 1.5, 9, gold);
        txt(b + ' displayed frames', 320, 24, gold, 14);
      }
      d(...point(fixed ? Math.floor(t * b) / b : t), 9, gold);
      txt(
        arc
          ? '↑ ' + Math.round((2000 * a) / b) + ' px/s'
          : fixed
            ? a + ' simulation ticks'
            : air
              ? '→ ' + Math.round(point(1)[0] - 42) + ' px'
              : '↑ ' + Math.round(h) + ' px',
        80,
        24,
        white,
        14,
      );
      return arc
        ? 'For constant gravity, launch at ' +
            Math.round((2000 * a) / b) +
            ' px/s and use ' +
            Math.round((2e6 * a) / b ** 2) +
            ' px/s² downward.'
        : fixed
          ? 'The dots show physics steps. The marker samples the interpolated arc at the display rate.'
          : air
            ? 'Steering changes the horizontal landing point while vertical motion stays the same.'
            : hold
              ? 'The flight includes ' + a + ' ms of extra time near the apex.'
              : 'The example scales jump height with hold time. A brief press produces a shorter hop.';
    },
    2000,
  );
lab(
  'corner-correction',
  [R('Corner overlap', 1, 20, 6, 'px'), R('Nudge limit', 0, 20, 8, 'px')],
  ({ r, arrow }, a, b, t) => {
    r(202, 0, 180, 83, lilac);
    const ok = b >= a;
    r(174 + a, 85, 28, 28, null, 4, muted);
    r(174 + a - (ok ? a : 0), Math.max(ok ? 20 : 83, 150 - t * 130), 28, 28, ok ? mint : pink, 4);
    arrow(201 + a, 120, 201, 120, gold);
    return ok
      ? 'A ' + a + ' px shift clears the corner.'
      : 'Overlap exceeds the correction limit. Stop at the ceiling.';
  },
  1600,
);
for (const [id, label] of [
  ['camera-dead-zone', 'Dead zone half-width'],
  ['camera-look-ahead', 'Forward offset'],
])
  lab(id, [R(label, 0, 65, 34, 'px'), R('Pan progress', 0, 100, 61, '%')], ({ r, d, p, txt }, a, b) => {
    const dead = id === 'camera-dead-zone',
      player = 110 + b * (dead ? 2 : 1.35),
      x = dead ? 210 + Math.sign(player - 210) * Math.max(0, Math.abs(player - 210) - a) : player + a;
    r(x - 100, 22, 200, 142, blue + '1f', 7, blue);
    if (dead) r(x - a, 23, 2 * a, 140, mint + '30');
    d(player, 105, 10, gold);
    p(
      [
        [x, 25],
        [x, 163],
      ],
      white,
      1,
      [4, 5],
    );
    txt('Camera', x, 42);
    return dead
      ? 'The camera follows only after the player leaves the tinted zone.'
      : 'The camera shows ' + Math.round(x + 100 - player) + ' px ahead of the player.';
  });
for (const [id, name, duration] of [
  ['hitstop', 'Freeze', 110],
  ['impact-frame', 'Accent', 30],
  ['telegraphing', 'Warning', 280],
  ['invincibility-frames', 'Immunity', 165],
  ['animation-canceling', 'Cancel window', 125],
])
  lab(
    id,
    [ms(name, duration, 450), ms(id === 'telegraphing' ? 'Reaction time' : 'Follow-up delay', 85, 450)],
    ({ r, d, txt, p, glow }, a, b, t) => {
      const now = t * 1200 - 500,
        lead = id === 'telegraphing',
        from = lead ? -a : 0,
        active = now >= from && now < from + a;
      const pos = clamp((now + 500) / 500) - 0.55 * clamp((now - (id === 'hitstop' ? a : 0)) / 340);
      r(40 + pos * 126, 66, 43, 51, blue, 8);
      r(215, 66, 43, 51, active ? gold : pink, 8);
      if (active) {
        glow(212, 84, 65, gold + 'aa');
        p(
          seq(16, (i) => [
            211 + Math.cos((i * tau) / 16) * (i % 2 ? 18 : 50),
            88 + Math.sin((i * tau) / 16) * (i % 2 ? 18 : 48),
          ]),
          gold,
          0,
        );
      }
      const x = (v) => 185 + v * 0.31;
      r(30, 144, 372, 8, muted + '55', 3);
      r(x(from), 141, a * 0.31, 14, gold, 2);
      d(x(lead ? from + b : b), 148, 5, b < a ? mint : pink);
      r(x(now), 132, 2, 31, white);
      txt(name + '  ' + a + ' ms', 210, 22, gold);
      return (
        'The gold interval marks ' +
        name.toLowerCase() +
        '. The ' +
        b +
        ' ms ' +
        (lead ? 'reaction time' : 'follow-up') +
        (b < a ? ' fits inside it.' : ' falls outside it.')
      );
    },
    2500,
  );
lab(
  'hitbox-and-hurtbox',
  [R('Attack reach', 20, 195, 110, 'px'), R('Target distance', 45, 220, 86, 'px')],
  ({ r }, a, b) => {
    r(53, 47, 42, 99, blue, 8);
    r(95 + b, 43, 50, 108, pink + '66', 6, pink);
    r(95, 63, a, 40, mint + '77', 5, mint);
    return a > b
      ? 'Volumes overlap by ' + Math.min(50, a - b) + ' px. Register a hit.'
      : 'The attack misses the vulnerable area.';
  },
);
lab('stagger', [R('Stagger per hit', 5, 60, 27), R('Hits', 1, 8, 3)], ({ r, txt }, a, b) => {
  for (let i = 0; i < b; i++) r(35 + (i * 350) / b, 40, 345 / b, 30, gold, 5);
  r(35, 108, 350, 19, muted + '52', 4);
  r(35, 108, 350 * clamp((a * b) / 100), 19, a * b >= 100 ? pink : mint, 4);
  txt(a * b + ' / 100', 210, 151);
  return a * b >= 100
    ? 'The target staggers on hit ' + Math.ceil(100 / a) + '.'
    : 100 - a * b + ' more stagger points are needed.';
});
for (const [id, x, y] of [
  ['damage-falloff', 'Full damage range', 'Minimum damage'],
  ['difficulty-curve', 'First challenge', 'Final challenge'],
  ['risk-and-reward', 'Failure chance', 'Reward'],
  ['positive-feedback-loop', 'Growth per round', 'Starting lead'],
  ['negative-feedback-loop', 'Recovery per round', 'Deficit'],
  ['sources-and-sinks', 'Income per round', 'Cost per round'],
])
  lab(
    id,
    [
      R(
        x,
        1,
        95,
        24,
        ['risk-and-reward', 'positive-feedback-loop', 'negative-feedback-loop'].includes(id) ? '%' : '',
      ),
      R(y, 1, 100, 65),
    ],
    ({ plot, p, d, txt }, a, b) => {
      const fn = {
        'damage-falloff': (t) => 100 - (100 - b) * clamp((100 * t - a) / (100 - a)),
        'difficulty-curve': (t) => mix(a, b, t * t),
        'risk-and-reward': (t) => b * (1 - t),
        'positive-feedback-loop': (t) => b * (1 + a / 100) ** (t * 6),
        'negative-feedback-loop': (t) => b * (1 - a / 100) ** (t * 6),
        'sources-and-sinks': (t) => 500 + 6 * t * (a - b),
      }[id];
      const max = Math.max(100, fn(0), fn(1)),
        low = Math.min(0, fn(1));
      const pt = (t) => [36 + 343 * t, 151 - (119 * (fn(t) - low)) / (max - low)];
      p(
        [
          [36, 22],
          [36, 151],
          [388, 151],
        ],
        muted,
        1,
      );
      plot(pt, mint, 3);
      const t = id === 'risk-and-reward' ? a / 100 : 1;
      d(...pt(t), 6, gold);
      txt(
        id === 'damage-falloff'
          ? 'Distance'
          : id === 'risk-and-reward'
            ? 'Chance of failure (%)'
            : 'Progress →',
        209,
        172,
      );
      return (
        (id === 'risk-and-reward'
          ? 'Expected reward'
          : id === 'sources-and-sinks'
            ? 'Balance after six rounds from 500'
            : 'End value') +
        ' = ' +
        Math.round(fn(t) * 10) / 10 +
        '.'
      );
    },
  );
lab(
  'checkpoint-placement',
  [R('Checkpoint', 0, 85, 55, '%'), R('Failure point', 86, 100, 95, '%')],
  ({ p, r, txt }, a, b) => {
    p(
      [
        [25, 114],
        [395, 114],
      ],
      muted,
      3,
    );
    r(25 + 3.7 * a, 103, (b - a) * 3.7, 20, gold, 3);
    r(25 + 3.7 * a, 56, 3, 58, mint);
    txt('⚑', 36 + 3.7 * a, 54, mint, 28);
    txt('×', 25 + 3.7 * b, 85, pink, 24);
    return 'Retrying repeats ' + (b - a) + '% of the level.';
  },
);
lab(
  'core-loop',
  [P('Loop', 'Explore|Craft|Compete'), R('Current step', 1, 3, 2)],
  ({ flow, arrow }, a, b) => {
    const steps = [
      ['Explore', 'Collect', 'Unlock'],
      ['Gather', 'Craft', 'Upgrade'],
      ['Train', 'Race', 'Improve'],
    ][a];
    flow(steps, b - 1);
    arrow(330, 137, 90, 137, mint);
    return steps[b - 1] + ' feeds into ' + steps[b % 3].toLowerCase() + '.';
  },
);
lab(
  'horizontal-progression',
  [R('Tool range', 10, 90, 65), R('Power budget', 95, 150, 110)],
  ({ bars }, a, b) => {
    bars(['Range', 'Power'], [a, b - a], 150);
    return 'Adding range leaves ' + (b - a) + ' points for power under the same budget.';
  },
);
lab('emergent-gameplay', [R('Wind strength', 0, 8, 6), R('Firebreak tile', 1, 9, 5)], ({ r, d }, a, b) => {
  seq(10, (i) => {
    r(18 + 39 * i, 65, 34, 59, i === b ? muted : '#32604a', 3);
    if (i <= a && i < b) d(35 + 39 * i, 88, 9, gold, 19);
  });
  return Math.min(a + 1, b) + ' tiles burn before the fire stops.';
});
for (const id of ['environmental-storytelling', 'level-landmarks', 'fog-of-war', 'procedural-generation'])
  lab(
    id,
    id === 'procedural-generation'
      ? [R('Map seed', 1, 45, 18), R('Obstacles', 1, 22, 10)]
      : id === 'fog-of-war'
        ? [R('Vision radius', 1, 6, 3), R('Scout column', 1, 15, 8)]
        : [
            R(id === 'level-landmarks' ? 'Tower height' : 'Clues', 1, 6, 4),
            P('Location', 'Western path|Eastern path'),
          ],
    ({ r, d, txt, p }, a, b) => {
      const fog = id === 'fog-of-war',
        proc = id === 'procedural-generation',
        tower = id === 'level-landmarks';
      const open = [];
      for (let i = 0; i < 15; i++)
        for (let j = 0; j < 6; j++) {
          const x = 28 + i * 24,
            y = 22 + j * 24,
            v = Math.hypot(i - b + 1, j - 3);
          r(
            x,
            y,
            22,
            22,
            fog ? (v < a ? mint + '99' : i < b ? '#353f59' : '#141b2b') : j === 3 ? '#5c5147' : '#224a41',
            4,
          );
          if (proc && j !== 3) open.push([x + 11, y + 11]);
        }
      if (fog) d(39 + 24 * (b - 1), 105, 8, white);
      else if (proc) {
        let s = (a * 2654435761) >>> 0;
        const next = () => (s = (Math.imul(1664525, s) + 1013904223) >>> 0) / 4294967296;
        for (let i = open.length - 1; i > 0; i--) {
          const k = Math.floor(next() * (i + 1));
          [open[i], open[k]] = [open[k], open[i]];
        }
        for (let i = 0; i < b; i++) d(open[i][0], open[i][1], 7, gold);
      } else if (tower) {
        r(102 + b * 176, 137 - a * 18, 27, a * 18, lilac, 2);
        txt('▲', 115 + b * 176, 130 - a * 18, gold, 26);
      } else if (!proc)
        seq(a, (i) => {
          d(63 + 35 * i + 94 * b, 95 + (i % 2) * 16, 4, gold, 7);
        });
      return fog
        ? 'Bright cells are visible now. Dim cells are remembered.'
        : proc
          ? 'Seeded obstacles vary around a guaranteed clear route.'
          : tower
            ? 'The tower anchors the chosen route from a distance.'
            : 'The trail of footprints suggests where the visitor went.';
    },
  );
