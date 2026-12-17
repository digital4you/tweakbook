import { series, R, seq, clamp, blue, mint, white, muted, ink, gold } from './series.js';
const { abs, hypot, max, min, floor } = Math;
const grid = series(
  'game',
  'Tactical movement',
  'Which tiles change when you move the origin against the edge of the board?',
);
for (const [title, definition, apply, key, hit] of [
  [
    'Manhattan distance',
    'Manhattan distance adds the horizontal and vertical gaps between two points to count steps on a grid without diagonal movement.',
    'Highlight every tile reachable with orthogonal steps.',
    'Steps',
    (x, y, r) => abs(x) + abs(y) <= r,
  ],
  [
    'Chebyshev distance',
    'Chebyshev distance counts the fewest grid moves when diagonal and straight steps cost the same. It is the larger of the horizontal and vertical gaps.',
    'Allow diagonal moves for one point and highlight reachable cells.',
    'Steps',
    (x, y, r) => max(abs(x), abs(y)) <= r,
  ],
  [
    'Euclidean range',
    'Straight-line distance gives a circular footprint sampled at tile centers.',
    'Include cells whose centers lie within the radius.',
    'Radius',
    (x, y, r) => hypot(x, y) <= r,
  ],
  [
    'Octile distance',
    'Octile distance estimates the shortest route on an eight-direction grid. It uses diagonal steps costing about 1.41 units, then straight steps costing one.',
    'Price diagonals by length and show legal stops within budget.',
    'Budget',
    (x, y, r) => max(abs(x), abs(y)) + 0.41421356 * min(abs(x), abs(y)) <= r,
  ],
  [
    'Minimum attack range',
    'A ranged unit can have a blind zone close to its position.',
    'Mark a ring of valid targets outside the minimum distance.',
    'Blind radius',
    (x, y, r) => hypot(x, y) > r && hypot(x, y) <= 5,
  ],
  [
    'Cone targeting',
    'A forward fan constrains area damage by angle and distance.',
    'Highlight the forward wedge within a fixed reach.',
    'Half angle',
    (x, y, r) => hypot(x, y) <= 6 && abs(Math.atan2(y, x)) <= (r * Math.PI) / 180,
  ],
  [
    'Line attack',
    'A piercing attack affects multiple tiles along one axis.',
    'Project a one-cell-wide ray to the right through intervening targets.',
    'Reach',
    (x, y, r) => x > 0 && x <= r && !y,
  ],
  [
    'Cross blast',
    'A cross blast spreads from its center in four directions along grid rows and columns. Diagonal tiles stay outside the blast.',
    'Draw four arms of equal length that exclude diagonal cells.',
    'Arm length',
    (x, y, r) => (!x || !y) && abs(x + y) <= r,
  ],
  [
    'Cardinal movement',
    'An axis-locked piece can move several cells without turning.',
    'Separate exactly one straight move from a path that can turn.',
    'Stride',
    (x, y, r) => (!x || !y) && abs(x + y) === r,
  ],
  [
    'Diagonal movement',
    'Diagonal-only movement stays on cells of the same checkerboard color.',
    'Highlight legal diagonal destinations and preserve square parity.',
    'Reach',
    (x, y, r) => abs(x) === abs(y) && abs(x) <= r,
  ],
  [
    'Leaper movement',
    'A leaper moves by a fixed pair of offsets regardless of intervening squares.',
    'Reflect a long and a short stride across both axes.',
    'Long stride',
    (x, y, r) => max(abs(x), abs(y)) === r && min(abs(x), abs(y)) === 1,
  ],
  [
    'Movement cost',
    'Expensive terrain reduces the reachable area for the same action budget.',
    'Charge two points for each eastward step in mud and one otherwise.',
    'Action points',
    (x, y, r) => abs(x) + max(x, 0) + abs(y) <= r,
  ],
]) {
  grid(
    title,
    definition,
    apply,
    [key === 'Half angle' ? R(key, 10, 85, 45, '°', 5) : R(key, 1, 5, 3), R('Origin column', 2, 11, 6)],
    (g, a, b) => {
      let count = 0;
      seq(9, (j) =>
        seq(15, (i) => {
          const x = 93 + i * 17,
            y = 20 + j * 17,
            dx = i + 1 - b,
            dy = j - 4,
            origin = !dx && !dy,
            on = !origin && hit(dx, dy, a);
          if (on) count++;
          g.r(
            x,
            y,
            15,
            15,
            origin
              ? gold
              : on
                ? mint
                : key === 'Action points' && dx > 0
                  ? '#493641'
                  : (i + j) % 2
                    ? '#273653'
                    : '#24304a',
            3,
          );
          if (origin) g.d(x + 7.5, y + 7.5, 3, ink);
        }),
      );
      g.txt(title, 210, 10, white, 12);
      g.txt(count, 45, 80, mint, 26);
      g.txt('tiles', 45, 104, muted, 13);
      g.txt(a + (key === 'Half angle' ? '°' : ''), 383, 95, gold, 20);
      return count + ' highlighted tiles from column ' + b + '. The gold tile marks the origin.';
    },
  );
}
const meter = series(
  'game',
  'Resource mechanics',
  'At which turn does the next action become available or unavailable?',
);
for (const [title, definition, apply, key, measure, unit, rule] of [
  [
    'Health regeneration',
    'Recovery over time can replenish lost health up to a cap.',
    'Start at 20 HP and restore a fixed amount each turn.',
    'Healing',
    'HP',
    'per turn',
    (i, a) => min(100, 20 + a * i),
  ],
  [
    'Shield recharge delay',
    'An undamaged interval must pass before a shield recharges.',
    'Hold the empty shield for a delay before restoring 15 points per turn.',
    'Delay',
    'Shield',
    'turns',
    (i, a) => clamp((i - a) * 15, 0, 100),
  ],
  [
    'Stamina drain',
    'Maintaining a sprint consumes a finite reserve.',
    'Stop the sprint at zero stamina.',
    'Drain',
    'Stamina',
    'per turn',
    (i, a) => max(0, 100 - i * a),
  ],
  [
    'Mana cost',
    'An ability spends a fixed amount on each successful use.',
    'Attempt one spell per turn and retain the amount left after the last affordable cast.',
    'Cast cost',
    'Mana',
    'points',
    (i, a) => 100 - min(i, floor(100 / a)) * a,
  ],
  [
    'Ability cooldown',
    'An ability cooldown is the wait after using an action before it becomes available again. A timer helps the player plan the next use.',
    'Cast at the first opportunity and show the turns left before each recast.',
    'Cooldown',
    'Turns left',
    'turns',
    (i, a) => (a - (i % a)) % a,
  ],
  [
    'Magazine reload',
    'A weapon spends rounds until an empty magazine forces a refill.',
    'Use one turn to refill an empty magazine between bursts.',
    'Capacity',
    'Rounds',
    'rounds',
    (i, a) => a - (i % (a + 1)),
  ],
  [
    'Combo multiplier',
    'Consecutive hits can increase the reward for each new hit.',
    'Raise the multiplier every few hits and cap it at five.',
    'Hits per tier',
    'Multiplier',
    'hits',
    (i, a) => min(5, 1 + floor(i / a)),
  ],
  [
    'Critical hit',
    'A critical event multiplies the damage of an individual strike.',
    'Use a repeatable sequence of rolls and double damage on a successful roll.',
    'Chance',
    'Damage',
    '%',
    (i, a) => ((i * 37 + 8) % 100 < a ? 40 : 20),
  ],
  [
    'Armor mitigation',
    'A flat armor value subtracts damage from each incoming blow.',
    'Alternate between small and large attacks and floor damage at zero.',
    'Armor',
    'Damage',
    'points',
    (i, a) => max(0, (i % 2 ? 20 : 10) - a),
  ],
  [
    'Damage over time',
    'A status effect applies repeated damage until its duration ends.',
    'Subtract eight health each turn while the effect lasts.',
    'Duration',
    'HP',
    'turns',
    (i, a) => 100 - 8 * min(a, i),
  ],
  [
    'Resource decay',
    'A reserve loses a fraction of its current value over each interval.',
    'Remove the same percentage from the current reserve every turn.',
    'Loss',
    'Reserve',
    '%',
    (i, a) => Math.round(100 * (1 - a / 100) ** i),
  ],
  [
    'Experience curve',
    'A rising level threshold changes how long each advancement takes.',
    'Increase the cost of each subsequent level by a fixed amount.',
    'Cost increase',
    'Next level XP',
    'XP',
    (i, a) => 10 + i * a,
  ],
]) {
  const hi = unit === '%' ? 90 : unit === 'points' || unit === 'per turn' ? 20 : 8;
  const order = title === 'Experience curve' ? 'Level' : title === 'Combo multiplier' ? 'Hit count' : 'Turn';
  meter(
    title,
    definition,
    apply,
    [R(key, 2, hi, hi === 90 ? 32 : hi === 20 ? 12 : 4, unit), R(order, 0, 12, 7)],
    (g, a, b) => {
      const values = seq(13, (i) => rule(i, a)),
        top = max(1, ...values);
      g.txt(measure, 30, 27, blue, 14, 'left');
      g.txt(order + ' ' + b, 389, 27, muted, 14, 'right');
      g.txt(values[b], 210, 27, gold, 24);
      values.forEach((v, i) => {
        const h = (94 * v) / top,
          x = 30 + 28 * i;
        g.r(x, 144 - h, 21, h + 2, i === b ? gold : i < b ? mint : '#384968', 4);
        g.txt(i, x + 10, 163, i === b ? gold : muted, 11);
      });
      return (
        order +
        ' ' +
        b +
        ' · ' +
        measure +
        ' = ' +
        values[b] +
        '. ' +
        (b < 12 ? 'Next value = ' + values[b + 1] + '.' : 'End of the sample.')
      );
    },
  );
}
