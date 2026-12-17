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
fx(
  'Bleep|Beep|UI bleep',
  'Play a short clean electronic confirmation tone',
  'A tiny digital chirp when the menu accepts a choice',
  'A bleep is a brief pitched electronic cue. A short fade on both sides of the tone makes a clean confirmation without an unintended click.',
  'Can you hear the pitch even at the shortest length? Gate a sine tone with a five millisecond edge fade for interface feedback.',
  [pitch(780), ms('Length', 130, 520)],
  (f, d) => (t) => 0.52 * sine(f * t) * clamp(t * 200) * clamp((d / 1000 - t) * 200),
  0.9,
);
fx(
  'Bloop|Bubble UI',
  'Make a soft rounded notification that slides down',
  'A little watery bloop when closing a panel',
  'A bloop is a rounded synthetic note with a quick pitch bend. A soft onset and a low final pitch give it a liquid quality.',
  'Is the bend audible before the note disappears? Sweep a sine down from a higher pitch and round off the onset.',
  [pitch(320), R('Pitch drop', 40, 900, 510, 'Hz', 10)],
  (f, d) => (t) => 0.61 * chirp(t, f, d, 11) * clamp(100 * t),
  0.9,
);
fx(
  'Coin pickup|Collectible chime',
  'Play a fast pair of rising notes when I collect an item',
  'A game reward sound with a tiny high sparkle',
  'A pickup chime uses a brief rising interval to mark collection. The brighter second note separates it from a plain button tone.',
  'Can you hear the higher note even during fast play? Trigger a short first tone and a longer upper chime at the instant of collection.',
  [pitch(880), R('Interval', 2, 12, 7, 'semitones')],
  (f, n) => (t) =>
    0.48 * tone(t, f, 34) +
    0.55 * tone(t - 0.072, f * 2 ** (n / 12), 12) +
    0.12 * tone(t - 0.072, 2 * f * 2 ** (n / 12), 17),
  1.1,
);
fx(
  'Power-up sound|Upgrade arpeggio',
  'Play an ascending run when a character gains a boost',
  'A quick climb of notes signals an upgrade',
  'A power-up sound climbs through pitches to suggest a gain in energy or ability. A longer last note marks the moment the boost takes effect.',
  'Does the top note punctuate the climb? Play evenly spaced rising tones with a sustained final step.',
  [count('Notes', 6, 10), ms('Step time', 80, 140)],
  (n, d) =>
    events(
      n,
      (i) => (i * d) / 1000,
      (t, i) =>
        0.5 * tone(t, 290 * 2 ** (i / 3), i === n - 1 ? 7 : 27) + 0.14 * tone(t, 580 * 2 ** (i / 3), 39),
    ),
  2,
);
fx(
  'Error buzzer|Denial tone',
  'Give an invalid action a short low double buzz',
  'Make a wrong answer sound different from a reward',
  'An error buzzer uses low, rough pulses to signal rejection. A second descending burst makes the ending easy to distinguish from a successful chime.',
  'Is the rejection recognizable at low volume? Pair two gently clipped tones with a descending pitch and a short gap.',
  [pitch(180, 500), ms('Pulse spacing', 190, 480)],
  (f, d) =>
    events(
      2,
      (i) => (i * d) / 1000,
      (t, i) => 0.53 * Math.tanh(3 * sine(t * f * (1 - 0.24 * i))) * env(t, 14),
    ),
  1.1,
);
fx(
  'Heartbeat cue|Low health pulse',
  'Make a double heartbeat speed up as health falls',
  'A low pulsing warning that feels like a heart beating',
  'A heartbeat cue pairs a stronger low thud with a smaller follow-up. Faster repetition creates urgency without relying on a visual warning.',
  'Does each beat have two distinct contacts? Space the two low sounds inside each cycle and increase the repetition rate as urgency rises.',
  [R('Pulse', 55, 160, 95, 'bpm'), ms('Second beat gap', 140, 240)],
  (p, d) =>
    events(
      7,
      (i) => (i * 60) / p,
      (t) => 0.8 * chirp(t, 62, 55, 32) + 0.53 * chirp(t - d * 0.001, 84, 37, 28),
    ),
  2.7,
);
fx(
  'Braam|Trailer horn',
  'Make a huge low brass hit for a dramatic reveal',
  'A deep rough trailer horn swells then trails off',
  'A braam is a sustained cinematic impact built from a low brassy pitch and rough harmonics. A short swelling attack gives the note weight.',
  'Can you distinguish the swelling body from the first hit? Saturate a low stack of detuned harmonics and let it decay slowly.',
  [pitch(70, 190), amount('Drive', 65)],
  (f, p) => (t) =>
    0.64 *
      Math.tanh((1 + p / 14) * (sine(f * t) + 0.43 * sine(f * 2.01 * t) + 0.23 * sine(f * 3.97 * t))) *
      clamp(t * 13) *
      env(t, 1.7) +
    0.29 * burst(t, 24),
  2.2,
);
fx(
  'Downlifter|Pitch fall|Downer',
  'Release tension with a falling sweep after a reveal',
  'A descending rush of air for the end of a scene',
  'A downlifter sweeps from a high pitch to a low one while fading out. It helps the ear settle after a sudden transition or impact.',
  'Does the sweep lose energy as it falls? Bend a pitched layer downward and fade the noise bed with it.',
  [R('Start frequency', 400, 2400, 1300, 'Hz', 50), ms('Fall time', 810, 1500)],
  (f, d) => (t) => {
    const u = (t * 1000) / d;
    return (0.42 * sine(f * t * (1 - 0.48 * u)) + 0.28 * noise(t)) * clamp(1 - u);
  },
  1.8,
);
fx(
  'Reverse cymbal|Reverse swell',
  'Build a bright rush that stops exactly on a cut',
  'Pull a transition forward with a reversed metallic tail',
  'A reverse cymbal plays a metallic decay backward. The increasing noise and inharmonic tones lead the ear toward a sharp ending.',
  'Does the swell stop precisely at the edit? Reverse a metallic noise envelope and align its loudest moment with the transition.',
  [ms('Cut point', 910, 1450), amount('Metallic tone', 50)],
  (d, p) => (t) => {
    const x = d / 1000 - t;
    return 0.52 * burst(x, 4) + p * 0.0021 * (tone(x, 2411, 6) + tone(x, 3371, 5) + tone(x, 5143, 8));
  },
);
fx(
  'Drone|Sustained atmosphere',
  'Add a slowly shifting low background tone',
  'A dark continuous note under an eerie scene',
  'A drone sustains one pitch or a cluster for a long time. Nearby frequencies drift in and out of phase, creating movement without a melody.',
  'Does movement slow as the two pitches approach each other? Sustain a low fundamental under two gently detuned upper tones.',
  [pitch(110, 330), R('Detune', 0.25, 4, 0.75, 'Hz', 0.25)],
  (f, p) => (t) =>
    (0.31 * sine(t * f) + 0.24 * sine(t * f * 2) + 0.25 * sine(t * (2 * f + p))) * clamp(t * 6),
  3,
);
fx(
  'Glitch stutter|Buffer repeat',
  'Make a short electronic sound get stuck and repeat',
  'Chop the audio into a rapidly looping fragment',
  'A glitch stutter repeats a tiny section of sound. Shortening the repeated buffer turns a rhythm into a new rough pitch.',
  'Does a shorter fragment create a faster buzz? Restart the same chirp at each buffer boundary and stop after a fixed number of repeats.',
  [ms('Fragment', 90, 150), count('Repeats', 8, 12)],
  (d, n) => (t) => (t < (d * n) / 1000 ? 0.55 * chirp(t % (d / 1000), 300, 1000, 18) : 0),
  2,
);
fx(
  'Music source separation|Stem separation',
  'Isolate the beat or the melody from a mix',
  'Turn down the backing music while keeping a drum track',
  'Music source separation estimates the individual sounds in a mixed recording. This demonstration uses known drum and melody tracks so you can hear what an isolated stem and unwanted bleed sound like.',
  'Can you hear the unwanted source leak through? Compare the full mix with each isolated stem and blend in a controlled amount of the other track.',
  [R('Melody level', 0, 100, 90, '%'), R('Drum level', 0, 100, 30, '%')],
  (a, b) => (t) => {
    const n = Math.floor(t * 4) % 4;
    return (
      a * 0.0045 * tone(t % 0.25, [330, 392, 494, 440][n], 9) +
      b * 0.006 * (chirp(t % 0.5, 70, 151, 23) + 0.54 * burst((t % 0.5) - 0.25, 47))
    );
  },
  2,
);
