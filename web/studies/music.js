import { labs, slug, range as R, tau } from '../labs/core.js';
import { register } from '../labs/sound.js';
const { sin, floor, PI } = Math;
function sound(topic, title, definition, apply, fields, synth, check) {
  const id = slug(title);
  register(id, fields, apply, synth, 2);
  labs.get(id).study = { area: 'audio', topic, title, definition, apply, check };
}
const note = R('Base pitch', 110, 550, 220, 'Hz', 5);
for (const [title, def, act, control, sample] of [
  [
    'Sine oscillator',
    'A sinusoid has a single frequency component.',
    'Use a pure reference tone and compare the spacing of consecutive cycles.',
    R('Level', 10, 90, 60, '%'),
    (t, f, k) => (sin(tau * f * t) * k) / 100,
  ],
  [
    'Pulse width',
    'Duty cycle sets the fraction of a cycle spent high.',
    'Change the high interval while keeping pitch stable.',
    R('Duty cycle', 10, 90, 35, '%'),
    (t, f, k) => ((t * f) % 1 < k / 100 ? 1 : 0) - k / 100,
  ],
  [
    'Triangle wave',
    'Linear rises and falls produce a mellow periodic tone.',
    'Move the peak within the cycle and listen for the change in brightness.',
    R('Peak position', 10, 90, 50, '%'),
    (t, f, k) => {
      const p = (f * t) % 1;
      return 2 * Math.min((p * 100) / k, ((1 - p) * 100) / (100 - k)) - 1;
    },
  ],
  [
    'Sawtooth wave',
    'A repeating ramp has a sharp reset and many harmonics.',
    'Build a band-limited approximation by adding progressively weaker harmonics.',
    R('Harmonics', 2, 30, 14),
    (t, f, k) => {
      let x = 0;
      for (let i = 1; i <= k; i++) x += sin(tau * i * f * t) / i;
      return 0.53 * x;
    },
  ],
  [
    'Tremolo',
    'Slow amplitude modulation creates rhythmic swells.',
    'Keep pitch steady while cycling gain.',
    R('Pulses per second', 1, 12, 5, 'Hz'),
    (t, f, k) => sin(tau * f * t) * (0.56 + 0.41 * sin(k * tau * t)),
  ],
  [
    'Vibrato',
    'Small periodic pitch shifts animate a sustained note.',
    'Oscillate the pitch around a stable center.',
    R('Vibrato rate', 1, 11, 6, 'Hz'),
    (t, f, k) => 0.75 * sin(tau * f * t + (5 / k) * sin(tau * k * t)),
  ],
  [
    'Ring modulation',
    'Multiplying two pure tones creates sum and difference components.',
    'Multiply the carrier by a bipolar modulator and listen for sidebands.',
    R('Modulator', 20, 400, 94, 'Hz'),
    (t, f, k) => sin(tau * f * t) * sin(tau * k * t),
  ],
  [
    'Frequency modulation',
    'An audio-rate oscillator varies the instantaneous frequency of another.',
    'Keep the modulator at twice the carrier frequency and raise its modulation index.',
    R('Index', 1, 8, 3),
    (t, f, k) => 0.8 * sin(tau * f * t + k * sin(tau * f * 2 * t)),
  ],
  [
    'Beating',
    'Close frequencies drift in and out of phase.',
    'Mix two adjacent frequencies and count the amplitude peaks each second.',
    R('Pitch difference', 1, 12, 4, 'Hz'),
    (t, f, k) => 0.47 * (sin(tau * f * t) + sin(tau * (f + k) * t)),
  ],
  [
    'Glissando',
    'A continuous pitch slide connects two notes.',
    'Sweep linearly from the starting frequency to the target over two seconds.',
    R('Target pitch', 220, 880, 490, 'Hz'),
    (t, f, k) => 0.7 * sin(tau * (f * t + ((k - f) * t * t) / 4)),
  ],
  [
    'Soft clipping',
    'Rounding high signal peaks adds harmonics gradually.',
    'Increase input gain into a smooth saturating curve.',
    R('Drive', 1, 12, 4, '×'),
    (t, f, k) => 0.72 * Math.tanh(k * sin(tau * f * t)),
  ],
  [
    'Bit depth reduction',
    'Coarse amplitude steps add quantization distortion.',
    'Quantize a sine wave to a small set of amplitude levels.',
    R('Resolution', 2, 9, 3, 'bits'),
    (t, f, k) => {
      const m = 2 ** k - 1;
      return (Math.round((sin(tau * f * t) + 1) * 0.5 * m) / m) * 1.6 - 0.8;
    },
  ],
])
  sound(
    'Signal design',
    title,
    def,
    act,
    [note, control],
    (f, k) => (t) => sample(t, f, k),
    'Can you hear the change while holding the base frequency fixed?',
  );
for (const [title, definition, apply, steps] of [
  [
    'Major triad',
    'A root, major third and perfect fifth outline a major chord.',
    'Arpeggiate semitone offsets 0, 4 and 7.',
    [0, 4, 7, 4],
  ],
  [
    'Minor triad',
    'Lowering the third by one semitone changes major to minor.',
    'Play the root, minor third and fifth, then return through the third.',
    [0, 3, 7, 3],
  ],
  [
    'Diminished triad',
    'Stacking two minor thirds places a tritone above the root.',
    'Alternate the diminished fifth with its supporting third.',
    [0, 3, 6, 3],
  ],
  [
    'Augmented triad',
    'Two stacked major thirds divide the octave symmetrically.',
    'Rise through the augmented triad into the octave.',
    [0, 4, 8, 12],
  ],
  [
    'Suspended fourth',
    'A fourth replaces the third and can resolve downward.',
    'Delay the third by sounding the fourth before it.',
    [0, 7, 5, 4],
  ],
  [
    'Dominant seventh',
    'A major triad gains a minor seventh above its root.',
    'Outline all four chord tones in ascending order.',
    [0, 4, 7, 10],
  ],
  [
    'Octave doubling',
    'An octave doubles a pitch frequency while preserving pitch class.',
    'Alternate a note and its upper octave.',
    [0, 12],
  ],
  [
    'Chromatic scale',
    'Successive semitones divide an equal-tempered octave into twelve steps.',
    'Advance one semitone on each beat.',
    [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12],
  ],
  [
    'Whole-tone scale',
    'Equal whole steps create a six-note pitch collection.',
    'Use only two-semitone steps up to the next octave.',
    [0, 2, 4, 6, 8, 10, 12],
  ],
  [
    'Major pentatonic',
    'Five distinct degrees omit the fourth and seventh of a major scale.',
    'Build a melody from scale degrees 1, 2, 3, 5 and 6.',
    [0, 2, 4, 7, 9, 12],
  ],
  [
    'Blues scale',
    'A flattened fifth adds tension to the minor pentatonic collection.',
    'Pass through the blue note between the fourth and fifth.',
    [0, 3, 5, 6, 7, 10, 12],
  ],
  [
    'Ostinato',
    'A short repeated musical figure anchors a changing texture.',
    'Repeat the same four-note contour with a strong first accent.',
    [0, 7, 2, 7],
  ],
])
  sound(
    'Pitch and harmony',
    title,
    definition,
    apply,
    [R('Root frequency', 110, 330, 196, 'Hz'), R('Notes per second', 4, 12, 8)],
    (f, k) => (t) => {
      const j = floor(t * k),
        u = t * k - j,
        hz = f * 2 ** (steps[j % steps.length] / 12);
      return (j % steps.length ? 0.65 : 0.92) * sin((tau * hz * u) / k) * sin(PI * u) ** 0.55;
    },
    'Which intervals change the character of the figure when you transpose the root?',
  );
