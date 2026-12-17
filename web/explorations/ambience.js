import {
  fx,
  burst,
  env,
  noise,
  sine,
  tone,
  events,
  chirp,
  amount,
  ms,
  pitch,
  count,
  R,
  clamp,
} from './audio.js';
const rumble = (t) =>
  0.22 * sine(54 * t + 0.19 * sine(8 * t)) + 0.18 * sine(71 * t + 0.24 * sine(4 * t)) + 0.14 * sine(98 * t);
fx(
  'Room tone|Presence track|Room ambience',
  'Fill the quiet gap between two lines of dialogue',
  'Stop a room going completely silent at an edit',
  'Room tone is the quiet continuous background of a recording space. Matching it across edits keeps the room audible when dialogue clips end.',
  'Can you hear the room disappear when the fill is off? Keep the background fan and air noise continuous across the middle edit.',
  [amount('Fill level', 100), R('Fan pitch', 50, 180, 90, 'Hz', 5)],
  (v, f) => (t) => {
    const gain = 1 - (1 - v / 100) * clamp(Math.min(t - 0.54, 1.31 - t) * 55);
    return (0.14 * sine(f * t) + 0.06 * sine(f * t * 2) + 0.16 * noise(t)) * gain;
  },
  1.9,
);
fx(
  'Rain patter|Raindrops',
  'Scatter rain drops across a roof',
  'Change a light drizzle into heavy rain',
  'Rain patter combines scattered individual taps with a diffuse noise bed. As impacts get closer the separate drops merge into a wash.',
  'Can the drops be heard separately at low density? Place short pitched taps at uneven intervals and raise the background wash with density.',
  [R('Drops', 4, 84, 38), pitch(910)],
  (n, f) => {
    const rain = events(
      n,
      (i) => ((i + 0.42 * sine(i * 0.61)) * 1.89) / n,
      (t, i) => 0.26 * burst(t, 118) + 0.23 * tone(t, f * (1 + 0.38 * sine(i * 0.586)), 86),
    );
    return (t) => rain(t) + 0.0028 * n * noise(t);
  },
  2,
);
fx(
  'Thunder roll|Thunderclap',
  'Hear a low rumble roll away after a storm crack',
  'A sharp thunder strike with staggered echoes',
  'A thunder roll spreads one storm event over time. Sound arriving from different parts of a lightning channel and its reflections makes several overlapping low rumbles.',
  'Does a longer spread change the sense of scale? Mix one dry crack with irregular, fading clusters of bass energy.',
  [ms('Arrival spread', 920, 1700), amount('Crack strength', 65)],
  (d, p) => {
    const tails = events(
      7,
      (i) => 0.06 + (i * d * 0.001) / 7,
      (t, i) => rumble(t + i * 0.16) * env(t, 4) * (0.93 - i * 0.07) * clamp(t * 36) + 0.1 * burst(t, 11),
    );
    return (t) => p * 0.009 * burst(t, 20) + tails(t);
  },
  2.6,
);
fx(
  'Wind gust|Howling wind',
  'Build a rush of wind that swells and fades',
  'Make air whistle past a window',
  'A gust is a short increase in wind speed. Rising noise and a drifting narrow whistle suggest air flowing over an edge.',
  'Does the whistle follow the strongest gust? Shape a noise bed with a slow swell and pitch the whistling resonance upward near its peak.',
  [R('Gusts', 1, 4, 2), amount('Whistle', 50)],
  (n, p) => (t) => {
    const a = 0.5 - 0.5 * sine((t * n) / 2 + 0.25);
    return a * (0.4 * noise(t) + 0.35 * rumble(t) + p * 0.004 * sine(t * 370 - (23 * sine((t * n) / 2)) / n));
  },
  2,
);
fx(
  'Fire crackle|Campfire',
  'Make a campfire murmur with sparks popping',
  'Wood burns with uneven snaps and soft roaring',
  'Fire crackle combines a low continuous roar with sudden snaps. Spacing the snaps irregularly suggests pockets of gas escaping from burning wood.',
  'Can you hear the roar in the gaps? Place isolated bright bursts over a modulated low bed.',
  [count('Sparks', 10, 28), amount('Roar', 45)],
  (n, p) => {
    const fire = events(
      n,
      (i) => (1.78 * (i + 0.4 * sine(i * 0.38))) / n,
      (t, i) => 0.52 * burst(t, 80) + 0.32 * tone(t, 590 + i * 46, 100),
    );
    return (t) => fire(t) + p * 0.007 * (rumble(t) + 0.4 * noise(t)) * (0.72 + 0.18 * sine(3 * t));
  },
  1.9,
);
fx(
  'Drip|Water drop',
  'Drop water from a tap into a basin',
  'A small round liquid blip with a pitch rise',
  'A drip makes a short impact followed by a pitched sound from a trapped air bubble. A rising resonance gives it a rounded liquid quality.',
  'Can the initial tap and pitched bubble be heard separately? Repeat a soft tick followed by an upward chirp.',
  [pitch(990, 2200), ms('Drop interval', 460, 680)],
  (f, d) =>
    events(
      3,
      (i) => (i * d) / 1000,
      (t) => 0.13 * burst(t, 170) + 0.59 * chirp(t - 0.012, f, -f * 0.6, 17),
    ),
);
fx(
  'Gurgle|Bubbling water',
  'Make bubbles rise through a drain',
  'Water glugs with hollow notes of different sizes',
  'A gurgle is a succession of air bubbles resonating in liquid. Larger bubbles tend to sound lower and a faster stream packs the notes together.',
  'Does a low pitch make the bubbles sound larger? Group short rounded upward chirps at different pitches and uneven intervals.',
  [count('Bubbles', 13, 27), pitch(310)],
  (n, f) =>
    events(
      n,
      (i) => (1.4 * (i + 0.32 * sine(i * 0.31))) / n,
      (t, i) => 0.44 * chirp(t, f * (1.25 + 0.5 * sine(i * 0.83)), -f * 0.43, 20) * clamp(t * 160),
    ),
);
fx(
  'Ocean surf|Wave wash',
  'Hear a wave break and retreat along a beach',
  'A rush followed by a long foamy hiss',
  'Surf has a low swell, a noisy breaking crest and a slower wash as water recedes. Their timing separates a wave from steady wind.',
  'Does the bass peak before the foam? Build a low swell and crossfade it into a slower fading noise tail.',
  [ms('Crest time', 740, 1200), ms('Foam decay', 850, 1700)],
  (a, b) => (t) => {
    const x = t - a * 0.001;
    return (
      rumble(t) * clamp(1 - Math.abs(x + 0.1) * 1.8) +
      0.58 * noise(t) * clamp(1 + x * 9) * env(Math.max(x, 0), 2000 / b)
    );
  },
  2.6,
);
fx(
  'Bird chirp|Birdsong',
  'Add small rising bird calls to an outdoor scene',
  'A few bright tweets answering one another',
  'A bird chirp is a short tonal call with a quick pitch contour. Repeating a rising sweep at slightly different heights suggests a phrase.',
  'Can the individual calls be distinguished? Use separated upward whistles with a curved pitch and a soft start.',
  [count('Chirps', 4, 8), R('Sweep', 100, 1900, 800, 'Hz', 50)],
  (n, d) =>
    events(
      n,
      (i) => (1.36 * i) / n,
      (t, i) => 0.39 * chirp(t, 2210 + d * 0.48 + 170 * sine(i * 0.27), -d, 12) * clamp(t * 96),
    ),
);
fx(
  'Cricket trill|Insect chirring',
  'Hear a pulsing wall of insects at night',
  'A high insect tone in rhythmic groups',
  'A cricket trill repeats brief high-frequency pulses in groups. The pulse rate sets the fine texture while the group spacing sets the rhythm.',
  'Can you hear two different rates? Gate a narrow high tone with fast pulses inside slower calls.',
  [R('Pulse rate', 12, 65, 36, 'Hz'), R('Calls', 1, 7, 4)],
  (f, n) => (t) => 0.4 * sine(3420 * t) * (0.5 + 0.5 * sine(t * f)) ** 2 * clamp(3 * sine((n * t) / 1.8)),
  1.8,
);
fx(
  'Frog croak',
  'Hear a low throaty pond call',
  'A rough pitched call swells in short repeated bursts',
  'A croak has a low pulsing source shaped by resonances. A moving resonance makes a single burst sound as though a vocal sac is expanding.',
  'Does the croak open and close? Modulate a harmonic buzz with a lower pulse and a short swell.',
  [pitch(110, 380), count('Calls', 3, 6)],
  (f, n) =>
    events(
      n,
      (i) => (i * 1.68) / n,
      (t) =>
        0.44 *
        (sine(f * t) + 0.6 * sine(3 * f * t + 1.4 * sine(3 * t))) *
        (0.6 + 0.4 * sine(t * 23)) *
        clamp(1 - Math.abs(t - 0.11) * 8),
    ),
  1.9,
);
fx(
  'Creature growl|Monster roar',
  'Design a rough low animal warning',
  'Give a monster a deep vibrating throat sound',
  'A growl combines a low periodic vibration with rough, shifting overtones. Uneven pitch and a noisy throat texture make it sound less like a steady synthesizer.',
  'Does the roughness change without moving the base pitch? Add irregular pitch wobble, harmonics and pulsed noise under one swelling call.',
  [pitch(90, 240), amount('Rasp', 55)],
  (f, p) => (t) => {
    const phase = f * t + 0.35 * sine(4 * t) + 0.09 * sine(17 * t);
    return (
      (0.44 * sine(phase) + 0.25 * sine(phase * 3) + p * 0.004 * noise(t) * (0.5 + 0.5 * sine(phase))) *
      clamp(t * 5) *
      clamp((1.4 - t) * 3)
    );
  },
);
fx(
  'Engine rev|Motor acceleration',
  'Make an engine climb in pitch as the throttle opens',
  'Rev a motor from idle to high speed',
  'An engine rev speeds up a sequence of combustion pulses. The pitch and its harmonics climb together as the engine turns faster.',
  'Do all harmonics rise together? Model two firing pulses per revolution and increase engine speed linearly.',
  [R('Final speed', 1200, 7200, 4200, 'rpm', 100), ms('Acceleration', 880, 1500)],
  (rpm, d) => (t) => {
    const u = Math.min(t, d / 1000),
      p = 30 * t + (rpm / 30 - 30) * ((u * u * 500) / d + t - u);
    return 0.36 * sine(p) + 0.22 * sine(2 * p) + 0.14 * sine(4 * p) + 0.09 * noise(t) * sine(p);
  },
  2,
);
fx(
  'Rotor chop|Helicopter blades',
  'Hear helicopter blades thump overhead',
  'A motor drone chopped into rhythmic pulses',
  'Rotor chop is a pulse at each blade passage. Blade count times rotations per second sets the audible chopping rate above the engine drone.',
  'Does doubling blade count double the pulse rate? Gate turbulent noise at the blade-passage frequency over a steady motor.',
  [R('Rotor speed', 180, 480, 300, 'rpm', 10), count('Blades', 3, 6)],
  (r, n) => (t) =>
    0.19 * sine(r * t * 0.77) +
    (0.45 * noise(t) + 0.35 * sine(81 * t)) * (0.5 + 0.5 * sine((t * r * n) / 60)) ** 5,
);
fx(
  'Train clack|Rail joint rhythm',
  'Make train wheels cross gaps in the rails',
  'Paired knocks repeat faster as a train speeds up',
  'A train clack is the repeated impact of wheelsets crossing rail joints. The distance between axles gives each pair a smaller internal gap.',
  'Do both intervals shrink as speed increases? Sound a pair of knocks for axles crossing joints twelve meters apart.',
  [R('Speed', 15, 36, 25, 'm/s'), R('Axle spacing', 1, 4, 2.5, 'm', 0.25)],
  (v, a) =>
    events(
      6,
      (i) => (12 * i) / v,
      (t) =>
        0.5 * tone(t, 168, 31) +
        0.22 * burst(t, 81) +
        0.5 * tone(t - a / v, 219, 31) +
        0.2 * burst(t - a / v, 61),
    ),
  2.5,
);
fx(
  'Servo whine|Motorized joint',
  'Move a small robot arm with an electric motor',
  'A pitched mechanism spins up then stops at a detent',
  'A servo whine follows a powered joint through a move. A changing pitched buzz signals travel and a short click marks arrival.',
  'Does the motor stop at the click? Accelerate a harmonic whine, slow it near the target and end with a small mechanical tick.',
  [pitch(590), ms('Move time', 740, 1400)],
  (f, d) => (t) => {
    const a = (t * 1000) / d,
      p = f * (0.72 * t - 0.00005 * d * sine(a));
    return (
      (0.33 * sine(p) + 0.16 * sine(3 * p)) * clamp(9 * a) * clamp(9 * (1 - a)) +
      0.42 * burst(t - d / 1000, 94)
    );
  },
);
fx(
  'Electrical hum|Mains hum',
  'Hear a low steady buzz from a power supply',
  'Compare a 50 cycle hum with a 60 cycle hum',
  'Electrical hum is a persistent tone at a power frequency or its multiples. A strong second harmonic gives the buzz its double-frequency pitch.',
  'Can you hear the octave become dominant? Mix a stable mains tone with adjustable second and fourth harmonics.',
  [R('Line frequency', 50, 60, 50, 'Hz', 10), amount('Harmonics', 65)],
  (f, a) => (t) => 0.35 * sine(t * f) + a * 0.004 * sine(t * f * 2) + a * 0.002 * sine(t * f * 4),
);
fx(
  'Static|Radio interference',
  'Make a radio lose the signal in bursts of noise',
  'Broken reception interrupts a clear tone',
  'Radio static is audible interference in a received signal. Bursts of broadband noise that replace the original sound suggest intermittent reception.',
  'Is the original signal audible between dropouts? Crossfade a steady carrier tone into noise in short irregular bursts.',
  [R('Burst rate', 1, 12, 4, 'Hz'), amount('Interference', 80)],
  (f, a) => (t) => {
    const p = (clamp((sine(t * f) + 0.36 * sine(t * 13.4)) * 6) * a) / 100;
    return 0.3 * sine(410 * t) * (1 - p) + 0.61 * noise(t) * p;
  },
);
