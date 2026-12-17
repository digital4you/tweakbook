import { labs, slug, range as R, pick as P, seq, tau, clamp, muted } from './core.js';
import { register, noise } from './sound.js';

// Short-time sinusoidal projections of the same signal sent to the speakers.
// Hann windows reduce spectral leakage. The top strip shows 60 Hz to 6 kHz.
const sampleRate = 16000,
  cols = 120,
  win = 240,
  step = 370 / cols;
let bands;
export function spectrum(g, sample, duration, stereo = false) {
  bands ??= seq(22, (j) => {
    const freq = 60 * 100 ** (j / 21);
    return seq(win, (i) => {
      const phase = (i * tau * freq) / sampleRate,
        window = 0.5 - 0.5 * Math.cos((tau * i) / (win - 1));
      return [window * Math.cos(phase), window * Math.sin(phase)];
    });
  });
  const both = stereo === true;
  for (let k = 0; k < cols; k++) {
    const t = (k / cols) * duration,
      x = 26 + k * step,
      w = Math.min(step + 0.1, 396 - x);
    const signal = seq(win, (i) => {
      const u = t - 0.0075 + i / sampleRate;
      if (u < 0 || u > duration) return 0;
      return both ? (sample(u, 0) + sample(u, 1)) * 0.5 : sample(u, 0);
    });
    bands.forEach((weights, j) => {
      let u = 0,
        v = 0;
      for (let i = 0; i < win; i++) {
        u += signal[i] * weights[i][0];
        v += signal[i] * weights[i][1];
      }
      const e = clamp(Math.log1p((Math.hypot(u, v) * 320) / win) / 4);
      if (e > 0.02)
        g.r(x, 73 - j * 2.65, w, 2.7, 'hsl(' + (252 - 200 * e) + ' 89% ' + (17 + e * 57) + '%)');
    });
  }
  g.txt('6k', 13, 18, muted, 10);
  g.txt('60', 13, 73, muted, 10);
}
const sin = (x) => Math.sin(tau * x),
  env = (t, k) => (t < 0 ? 0 : Math.exp(-k * t));
const tone = (t, f, k) => env(t, k) * sin(f * t);
const burst = (t, k) => env(t, k) * noise(t);
const tick = (t, f) => 0.68 * tone(t, f, 69) + 0.31 * burst(t, 127);
const drop = (t, f, r, k) => env(t, k) * sin(f * t + r * (1 - env(t, 31)));
const hz = (v, min = 60, max = 1200) => R('Pitch', min, max, v, 'Hz', 10);
const ms = (v, max = 800) => R('Decay', 40, max, v, 'ms', 10);
const amount = (s, v = 55) => R(s, 0, 100, v, '%', 5);
function sound(
  title,
  description,
  definition,
  apply,
  fields,
  synth,
  aliases = [],
  game = false,
  seconds = 1.4,
  stereo = false,
) {
  const id = slug(title),
    note =
      'Unmute to hear the loop. The upper strip shows low to high frequencies from bottom to top. The waveform below shows amplitude.';
  register(
    id,
    fields,
    note,
    (...v) => {
      const signal = synth(...v);
      return (x, ch) => (x < 0.02 ? 0 : signal(x - 0.02, ch));
    },
    seconds,
    { draw: spectrum, stereo },
  );
  const lesson = labs.get(id);
  lesson.study = {
    area: 'audio',
    topic: game ? 'Game audio' : 'Sound effects',
    title,
    description,
    definition,
    apply,
    aliases: aliases.length ? aliases : undefined,
    check: game
      ? 'Can you hear the intended spatial or musical change with the same source sound?'
      : 'Can you recognize the sound at low volume and hear the change when you adjust each control?',
  };
}
sound(
  'Bonk',
  'Make a hollow cartoon hit like a wooden mallet on a head',
  'A bonk is a short, pitched impact. Its hollow ring drops in pitch immediately after the strike.',
  'Layer a wooden attack with a pitch drop and a quieter off-key resonance.',
  [hz(320), ms(190)],
  (f, d) => (t) => 0.72 * drop(t, f, 6, 450 / d) + 0.22 * tone(t, 2.72 * f, 1900 / d) + 0.18 * burst(t, 123),
  ['Cartoon impact', 'Donk', 'Bop'],
);
sound(
  'Bang',
  'Give a slammed door a sharp explosive crack and a low punch',
  'A bang combines a sudden burst of broadband noise with a low resonant body that dies away more slowly.',
  'Blend a dry crack with a short bass impact and a faint room return.',
  [amount('Crack level', 75), ms(310)],
  (a, d) => (t) =>
    (a / 100) * burst(t, 31) + 0.63 * drop(t, 78, 3, 1100 / d) + 0.24 * burst(t - 0.084, 1700 / d),
  ['Slam', 'Blast'],
);
sound(
  'Thud',
  'Make a heavy object land on a soft surface',
  'A thud is a low, quickly damped impact with little high-frequency ringing.',
  'Use a fast downward pitch sweep and damp the bass as soon as the object lands.',
  [hz(90, 40, 230), ms(160)],
  (f, d) => (t) => 0.91 * drop(t, f, 1.7, 720 / d) + 0.08 * burst(t, 79),
  ['Thump', 'Thonk'],
);
sound(
  'Boom',
  'Add a deep rumble that hangs in the air after an impact',
  'A boom emphasizes the low-frequency tail of an impact, making it sound large or distant.',
  'Stack two low resonances and a delayed reflection beneath the initial hit.',
  [hz(70, 40, 160), ms(630, 1100)],
  (f, d) => (t) =>
    0.56 * drop(t, f, 2, 1900 / d) +
    0.32 * tone(t, f * 1.13, 2800 / d) +
    0.23 * tone(t - 0.13, f * 0.89, 2300 / d),
  ['Low boom', 'Cinematic impact'],
  false,
  2,
);
sound(
  'Clack',
  'Make two hard pieces of wood knock together',
  'A clack is a pair of brief, hard contacts separated by a tiny gap.',
  'Offset a lower return strike from a bright first contact.',
  [hz(920), R('Contact gap', 10, 190, 60, 'ms', 5)],
  (f, d) => (t) => tick(t, f) + 0.78 * tick(t - d / 1000, f * 0.74),
  ['Click-clack', 'Knock'],
);
sound(
  'Snap',
  'Create a crisp finger snap or twig breaking',
  'A snap has a very fast noisy attack followed by a weaker, short resonance.',
  'Follow the initial crack with one tunable, softer contact.',
  [amount('Split noise', 80), hz(520)],
  (a, f) => (t) => (a / 100) * burst(t, 81) + 0.52 * tone(t - 0.008, f, 78) + 0.32 * burst(t - 0.021, 132),
  ['Sharp snap'],
);
sound(
  'Click',
  'Give a small button a crisp press and release sound',
  'A click is a very short mechanical impulse. Different pitches on press and release distinguish the two events.',
  'Play two tiny ticks with a softer higher release.',
  [hz(780), R('Hold', 60, 600, 190, 'ms', 10)],
  (f, h) => (t) => tick(t, f) + 0.52 * tick(t - h / 1000, 1.43 * f),
  ['Button click', 'Tick'],
);
sound(
  'Pop',
  'Make a bubble pop or a message appear',
  'A pop uses a quick change in pitch and a short decay to suggest sudden release.',
  'Sweep a round tone upward with a very brief noise burst.',
  [hz(440), ms(90)],
  (f, d) => (t) => 0.82 * drop(t, f, -f * 0.024, 1050 / d) + 0.1 * burst(t, 154),
  ['Bubble pop', 'Plop'],
);
sound(
  'Boing',
  'Make a spring bounce with a funny wobble',
  'A boing is a resonant pitch wobble that shrinks as a spring settles.',
  'Modulate a pitched impact with a decaying sinusoidal wobble.',
  [hz(230), R('Wobble rate', 3, 24, 9, 'Hz')],
  (f, r) => (t) => 0.8 * sin(f * t + 4 * env(t, 3) * sin(t * r)) * env(t, 3),
  ['Sproing', 'Twang'],
);
sound(
  'Ding',
  'Play a bright little bell when something succeeds',
  'A ding is a clear bell-like tone whose higher partials fade before the main pitch.',
  'Stack a soft fundamental with two short bright partials.',
  [hz(860), ms(470)],
  (f, d) => (t) =>
    0.53 * tone(t, f, 1200 / d) + 0.27 * tone(t, f * 2.01, 3000 / d) + 0.16 * tone(t, f * 3.87, 4400 / d),
  ['Chime', 'Ping'],
);
sound(
  'Clang',
  'Make metal strike metal and ring out',
  'A clang is a metallic impact with several strong frequencies that are not integer multiples of one pitch.',
  'Use inharmonic modes with different decay rates and a noisy attack.',
  [hz(390), ms(510)],
  (f, d) => (t) =>
    0.18 * burst(t, 90) +
    0.27 * tone(t, f, 950 / d) +
    0.28 * tone(t, f * 2.71, 1650 / d) +
    0.21 * tone(t, f * 4.39, 2070 / d) +
    0.14 * tone(t, f * 6.18, 3100 / d),
  ['Metal hit'],
);
sound(
  'Crunch',
  'Make a bite or step break into many small cracks',
  'A crunch is a cluster of tiny impacts from material breaking under pressure.',
  'Scatter dry clicks through a short burst and let each contact vary in pitch.',
  [R('Fragments', 2, 20, 13), R('Spread', 80, 700, 230, 'ms', 10)],
  (n, d) => (t) => {
    let v = 0;
    for (let i = 0; i < n; i++) {
      const a = t - ((i ** 1.3 / n ** 1.3) * d) / 1000;
      if (a >= 0 && a < 0.08) v += tick(a, 300 + ((i * 619) % 1427)) * 0.49;
    }
    return v;
  },
  ['Crackle'],
);
sound(
  'Whoosh',
  'Hear air rush past as a sword swings or a card moves',
  'A whoosh rises and fades around the closest point of a fast movement. It combines air noise with a moving pitch.',
  'Shape filtered air and a falling tone around a single peak of speed.',
  [R('Pass duration', 100, 1100, 510, 'ms', 10), amount('Air', 70)],
  (d, a) => (t) => {
    const x = (t * 1000) / d;
    if (x > 1) return 0;
    return (
      sin(x * 0.5) ** 2 * ((noise(Math.floor(t * 5500) / 5500) * a) / 100 + 0.32 * sin(430 * t - 150 * x * t))
    );
  },
  ['Swoosh', 'Flyby'],
);
sound(
  'Zap',
  'Make a short laser sound that falls sharply in pitch',
  'A zap is a brief electronic sweep that rapidly crosses several pitches.',
  'Sweep down from the selected starting pitch with an exponential fall.',
  [hz(1770, 500, 3500), ms(160)],
  (f, d) => (t) => 0.64 * sin(((f * d) / 3000) * (1 - env(t, 3000 / d))) * env(t, 1450 / d),
  ['Pew', 'Laser', 'Zing'],
);
sound(
  'Buzz',
  'Make a rough electric hum with an audible vibration',
  'A buzz contains a low fundamental and dense upper harmonics that give it a raspy edge.',
  'Adjust how strongly a periodic signal saturates and preserve a smooth onset.',
  [hz(120, 50, 360), amount('Drive')],
  (f, d) => (t) => 0.42 * Math.tanh((1 + d * 0.15) * sin(t * f)) * clamp(t * 75) * env(t, 1.9),
  ['Bzz', 'Electric hum'],
);
sound(
  'Hiss',
  'Create a burst of escaping steam or air',
  'A hiss emphasizes sustained high-frequency noise without a clear musical pitch.',
  'Mix a bright noise bed with a narrow whistle and fade it away.',
  [amount('Whistle', 25), ms(560)],
  (a, d) => (t) => 0.56 * (noise(t) + (a / 100) * sin(t * 3700)) * env(t, 1100 / d),
  ['Steam'],
);
sound(
  'Splash',
  'Make a droplet hit water with smaller splatters behind it',
  'A splash layers a low initial impact with many smaller droplets and a spray of noise.',
  'Space pitched drops through a noisy decaying spray.',
  [R('Droplets', 1, 16, 9), amount('Spray', 40)],
  (n, a) => (t) => {
    let v = 0.61 * drop(t, 125, 3, 16) + (a / 100) * burst(t, 6);
    for (let i = 0; i < n; i++) v += 0.24 * drop(t - 0.046 * i, 420 + ((i * 553) % 670), -5, 30);
    return v;
  },
  ['Splatter'],
);
sound(
  'Riser',
  'Build tension with a sound that climbs before a reveal',
  'A riser increases pitch or energy before an event so the listener anticipates a change.',
  'Build a pitched sweep that grows in level and cuts at its peak.',
  [hz(200), R('Build time', 200, 1200, 820, 'ms', 20)],
  (f, d) => (t) => {
    const u = (t * 1000) / d;
    return u < 1 ? 0.61 * u * sin(t * f * (1 + u)) * clamp((1 - u) * 80) : 0;
  },
  ['Build-up'],
);
sound(
  'Stinger',
  'Play a short musical accent for a win or a failure',
  'A stinger is a short musical phrase tied to a specific event, such as completing a level.',
  'Trigger three notes on the event and let the last note ring.',
  [P('Event', 'Win|Fail'), R('Note gap', 40, 300, 110, 'ms', 10)],
  (a, d) => {
    const f = a ? [523, 392, 311] : [392, 494, 784];
    return (t) => f.reduce((v, h, i) => v + 0.47 * tone(t - (d * i) / 1000, h, 7), 0);
  },
  ['Sting', 'Victory jingle'],
);
sound(
  'Impact layers',
  'Shape the initial hit, its weight and the echo separately',
  'A layered impact separates the first sharp transient, the main body of the hit and the fading tail.',
  'Combine a short crack, a low resonant hit and delayed reflections with separate gains.',
  [amount('Transient', 80), amount('Body', 60), amount('Tail', 40)],
  (a, b, c) => (t) =>
    (a / 100) * burst(t, 89) +
    (b / 100) * drop(t, 110, 2, 14) +
    (c / 100) * (tone(t - 0.1, 184, 4) + 0.42 * burst(t - 0.14, 5)),
  ['Attack body tail', 'Impact sound', 'SFX'],
);
const pan = () => R('Direction', -90, 90, 45, '°', 5);
function game(title, description, definition, apply, fields, synth, aliases = [], stereo = false) {
  sound(title, description, definition, apply, fields, synth, aliases, true, 2, stereo);
}
game(
  'Spatial Audio',
  'Move a sound to my left or right and farther away',
  'Spatial audio makes a source seem to occupy a position. This stereo example changes ear levels with direction and reduces volume with distance.',
  'Pan the source using equal power and attenuate it with distance.',
  [pan(), R('Distance', 1, 10, 2, 'm')],
  (a, d) => (t, c) => (tone(t, 360, 2) * Math.sqrt((1 + (c ? 1 : -1) * sin(a / 360)) / 2)) / Math.sqrt(d),
  ['3D audio', 'Positional audio'],
  true,
);
game(
  'HRTF',
  'Hear why a sound from one side reaches your ears differently',
  'A head-related transfer function describes how the head and ears filter a sound arriving from a direction. This simplified model uses delay and high-frequency loss.',
  'Compare the near and far ear using a delayed, darker signal. Use measured ear filters for full binaural rendering.',
  [pan(), amount('Head shadow', 70)],
  (a, h) => (t, c) => {
    const far = Math.max(0, (c ? -1 : 1) * sin(a / 360)),
      x = t - 0.00065 * far;
    return 0.5 * tone(x, 380, 3) + 0.36 * (1 - (far * h) / 100) * tone(x, 2900, 4);
  },
  ['Binaural audio', 'Head-related transfer function'],
  true,
);
game(
  'Occlusion / Obstruction',
  'Make a sound behind a wall quieter and more muffled',
  'An obstacle attenuates direct sound. In this example obstruction leaves the reflected sound intact, while occlusion also weakens the return.',
  'Filter treble on a blocked path and choose whether room reflections are blocked too.',
  [P('Mode', 'Obstruction|Occlusion'), amount('Barrier', 65)],
  (m, a) => (t) =>
    0.49 * (1 - a / 170) * tone(t, 195, 4) +
    0.4 * (1 - a / 100) * tone(t, 2340, 5) +
    0.34 * (1 - (m * a) / 100) * tone(t - 0.12, 259, 4),
  ['Audio occlusion', 'Muffled sound'],
);
game(
  'Reverb Zones',
  'Hear the room change as a character walks through a doorway',
  'A reverb zone assigns an acoustic environment to a region and blends between rooms at the boundary.',
  'Crossfade between short room reflections and a long hall response.',
  [amount('Inside hall'), R('Hall return', 90, 230, 130, 'ms', 10)],
  (p, d) => (t, c) =>
    tick(t, 766) +
    0.55 * (1 - p / 100) * tick(t - 0.045, 766) +
    (p / 100) * (0.5 * tone(t - d / 1000, 766 + c * 2, 4) + 0.33 * burst(t - d / 1000, 5)),
  ['Room reverb'],
  true,
);
game(
  'Convolution Reverb',
  'Hear a clap take on the echo pattern of a space',
  'Convolution combines an input with a room impulse response. Each tap in this synthetic response adds a delayed, scaled copy of the input.',
  'Convolve a click with a sparse response and mix the reflections into the dry signal.',
  [R('Reflections', 1, 10, 7), R('First return', 20, 150, 60, 'ms', 5)],
  (n, d) => (t, c) => {
    let s = tick(t, 576);
    for (let i = 1; i <= n; i++) s += 0.66 ** i * tick(t - (d / 1000) * (i + c * 0.05), 576);
    return s;
  },
  [],
  true,
);
game(
  'Ambisonics',
  'Rotate a sound scene around the listener',
  'Ambisonics represents sound as directional components so a whole sound field can rotate. This horizontal first-order sketch decodes to two virtual microphones.',
  'Encode a mono source into omnidirectional and horizontal components, rotate it and decode a stereo pair.',
  [R('Source', 0, 360, 45, '°', 5), R('Rotation', -180, 180, 15, '°', 5)],
  (a, r) => (t, c) => tone(t, 418, 2.3) * (0.5 + 0.5 * Math.cos(((a - r - (c ? 45 : -45)) * tau) / 360)),
  [],
  true,
);
game(
  'Procedural Audio',
  'Generate a different engine note as a vehicle speeds up',
  'Procedural audio calculates sound from changing parameters so a game can respond to speed without switching recordings.',
  'Synthesize engine cycles from RPM and add upper harmonics as the throttle opens.',
  [R('Engine speed', 1200, 7200, 3000, 'rpm', 100), amount('Throttle')],
  (r, h) => (t) => {
    const p = (r * t) / 30;
    return (0.4 * sin(p) + 0.23 * sin(2 * p) + (h / 320) * sin(4 * p)) * clamp(18 * t);
  },
);
game(
  'Adaptive Music',
  'Bring in extra music layers when the game gets tense',
  'Adaptive music responds to game state by changing musical layers or transitions.',
  'Keep a common beat and introduce harmony and percussion as danger rises.',
  [P('State', 'Explore|Alert|Chase'), R('Tempo', 70, 160, 120, 'bpm', 5)],
  (s, b) => (t) => {
    const beat = 60 / b,
      x = t % beat;
    return (
      0.39 * tone(x, 196, 4) +
      (s ? 0.29 * tone(x, 294, 6) : 0) +
      (s === 2 ? 0.47 * drop(x % (beat / 2), 70, 2, 18) : 0)
    );
  },
  ['Interactive score'],
);
game(
  'Dynamic Mixing',
  'Keep an important cue audible over a busy game soundtrack',
  'A dynamic mix changes the relative levels of sounds in response to events. Lowering the music briefly makes a cue stand out.',
  'Duck the sustained bed when the bright notification arrives and recover smoothly.',
  [amount('Music reduction', 80), R('Return time', 100, 1000, 450, 'ms', 50)],
  (d, r) => (t) =>
    0.43 * sin(220 * t) * (1 - (d / 100) * env(t - 0.51, 2000 / r)) + 0.44 * tone(t - 0.51, 880, 8),
);
game(
  'Footstep Surface Detection',
  'Change footstep sounds between stone, grass and wood',
  'A game checks the surface under each foot and selects a matching impact and texture. Here the surface input stands in for a ground query.',
  'Use a sharp tick on stone, a soft rustle on grass and a resonant knock on wood.',
  [P('Ground', 'Stone|Grass|Wood'), R('Step interval', 210, 700, 450, 'ms', 10)],
  (m, d) => (t) => {
    const x = t % (d / 1000);
    return (
      0.49 * drop(x, 86, 2, 27) +
      (m === 0 ? 0.68 * tick(x, 1290) : m === 1 ? 0.21 * burst(x, 13) : 0.52 * tone(x, 280, 20))
    );
  },
  ['Footsteps'],
);
game(
  'Doppler Effect',
  'Make a passing siren drop in pitch as it goes by',
  'Relative motion changes the arrival rate of waves. An approaching source sounds higher and a receding one sounds lower.',
  'Sweep a passing tone by varying propagation delay with distance and pan it through the listener.',
  [hz(560), R('Speed', 5, 90, 45, 'm/s', 5)],
  (f, v) => (t, c) => {
    const x = v * (t - 1),
      d = Math.hypot(x, 7);
    return (sin(f * (t - d / 343)) * Math.sqrt((1 + ((c ? 1 : -1) * x) / d) / 2) * 7) / d;
  },
  ['Doppler shift'],
  true,
);
game(
  'Ambient Soundscapes',
  'Build an outdoor background with wind and distant birds',
  'A soundscape layers sustained ambience and intermittent details to suggest a location.',
  'Give the wind a slow swell and place short bird calls across the stereo field.',
  [amount('Wind', 35), R('Calls', 1, 7, 3)],
  (w, n) => (t, c) => {
    const a = (t + c * 0.05) % (2 / n);
    return (
      ((noise(Math.floor(t * 2400) / 2400) * w) / 220) * (0.6 + 0.3 * sin(t * 0.5)) +
      0.2 * sin(1080 * a + 790 * a * a) * env(a, 12) * clamp(a * 50)
    );
  },
  ['Ambience', 'Environment audio'],
  true,
);
