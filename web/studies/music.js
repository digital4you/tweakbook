import { labs, slug, range as R, tau, mint, gold, muted, blue } from '../labs/core.js';
import { register } from '../labs/sound.js';
const { sin, floor, PI } = Math;
function sound(topic, title, definition, apply, fields, synth, check, steps) {
  const id = slug(title);
  let guide;
  if (steps)
    guide = {
      draw(g, sample, duration, root, rate) {
        const width = 370 / (duration * rate);
        for (let i = 0; i < duration * rate; i++) {
          const n = steps[i % steps.length];
          const height = 12 * Math.log2(root / 110) + n;
          g.r(26 + i * width, 68 - height * 1.8, width - 2, 7, n === 0 ? gold : blue, 3);
        }
        g.txt('Hz', 12, 15, muted, 10);
        g.txt(root, 24, 71 - 12 * Math.log2(root / 110) * 1.8, gold, 11, 'right', 21);
      },
    };
  if (id === 'vibrato' || id === 'glissando')
    guide = {
      draw(g, sample, duration, f, k) {
        const pitch = (u) => (id === 'vibrato' ? f + 5 * Math.cos(u * tau * duration * k) : f + u * (k - f));
        const y = (u) => (id === 'vibrato' ? 45 - (23 * (pitch(u) - f)) / 5 : 73 - (pitch(u) - 110) * 0.077);
        g.plot((u) => [26 + 370 * u, y(u)], mint, 2, 400);
        g.txt(f + ' Hz', 26, 10, muted, 11, 'left');
        g.txt(id === 'vibrato' ? '±5 Hz' : k + ' Hz', 396, 10, muted, 11, 'right');
      },
    };
  register(id, fields, apply, synth, 2, guide);
  labs.get(id).study = { area: 'audio', topic, title, definition, apply, check };
}
const note = R('Base pitch', 110, 550, 220, 'Hz', 5);
for (const [title, def, act, control, sample] of [
  [
    'Sine oscillator',
    'A sine oscillator produces a smooth repeating wave at one frequency. Raising that frequency makes the pure tone sound higher.',
    'Use a pure reference tone and compare the spacing of consecutive cycles.',
    R('Level', 10, 90, 60, '%'),
    (t, f, k) => (sin(tau * f * t) * k) / 100,
  ],
  [
    'Pulse width',
    'Pulse width sets how long a pulse stays high during each cycle. Changing that fraction alters the tone from hollow to thin and buzzy.',
    'Change the high interval while keeping pitch stable.',
    R('Duty cycle', 10, 90, 35, '%'),
    (t, f, k) => ((t * f) % 1 < k / 100 ? 1 : 0) - k / 100,
  ],
  [
    'Triangle wave',
    'A triangle wave rises and falls in straight lines. Its higher frequencies fade quickly, giving it a softer sound than a square wave.',
    'Move the peak within the cycle and listen for the change in brightness.',
    R('Peak position', 10, 90, 50, '%'),
    (t, f, k) => {
      const p = (f * t) % 1;
      return 2 * Math.min((p * 100) / k, ((1 - p) * 100) / (100 - k)) - 1;
    },
  ],
  [
    'Sawtooth wave',
    'A sawtooth wave rises steadily and then jumps back to its starting level. That abrupt edge gives the sound a bright, buzzy character.',
    'Build a band-limited approximation by adding progressively weaker harmonics.',
    R('Harmonics', 2, 30, 14),
    (t, f, k) => {
      let x = 0;
      for (let i = 1; i <= k; i++) x += sin(tau * i * f * t) / i;
      return -0.53 * x;
    },
  ],
  [
    'Tremolo',
    'Tremolo repeatedly raises and lowers the volume of a sound. Speed sets the pulse rate and depth controls how strongly it swells.',
    'Keep pitch steady while cycling gain.',
    R('Pulses per second', 1, 12, 5, 'Hz'),
    (t, f, k) => sin(tau * f * t) * (0.56 + 0.41 * sin(k * tau * t)),
  ],
  [
    'Vibrato',
    'Vibrato repeatedly bends a note slightly above and below its pitch, giving a sustained sound a wavering quality.',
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
    'Beating is the repeated rise and fall in loudness you hear when two nearby frequencies play together. Their frequency difference sets the pulse rate.',
    'Mix two adjacent frequencies and count the amplitude peaks each second.',
    R('Pitch difference', 1, 12, 4, 'Hz'),
    (t, f, k) => 0.47 * (sin(tau * f * t) + sin(tau * (f + k) * t)),
  ],
  [
    'Glissando',
    'A glissando slides from one pitch to another so the listener hears the notes or pitch range in between.',
    'Sweep linearly from the starting frequency to the target over two seconds.',
    R('Target pitch', 220, 880, 490, 'Hz'),
    (t, f, k) => 0.7 * sin(tau * (f * t + ((k - f) * t * t) / 4)),
  ],
  [
    'Soft clipping',
    'Soft clipping rounds the loudest waveform peaks gradually, limiting their level and adding harmonics that make the sound warmer or rougher.',
    'Increase input gain into a smooth saturating curve.',
    R('Drive', 1, 12, 4, '×'),
    (t, f, k) => 0.72 * Math.tanh(k * sin(tau * f * t)),
  ],
  [
    'Bit depth reduction',
    'Bit-depth reduction rounds each audio sample to one of fewer possible levels. The larger jumps add a gritty digital texture.',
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
    'A minor triad combines a root, a minor third and a perfect fifth. Lowering the middle note of a major triad by one semitone produces this darker chord.',
    'Play the root, minor third and fifth, then return through the third.',
    [0, 3, 7, 3],
  ],
  [
    'Diminished triad',
    'A diminished triad stacks two three-semitone intervals. The six-semitone span between the outer notes gives the chord a tense sound.',
    'Alternate the diminished fifth with its supporting third.',
    [0, 3, 6, 3],
  ],
  [
    'Augmented triad',
    'An augmented triad stacks two four-semitone intervals. Raising the fifth of a major chord by a semitone produces this unsettled sound.',
    'Rise through the augmented triad into the octave.',
    [0, 4, 8, 12],
  ],
  [
    'Suspended fourth',
    'A suspended fourth chord replaces the third with a note five semitones above the root. Moving it down to the third creates a familiar resolution.',
    'Delay the third by sounding the fourth before it.',
    [0, 7, 5, 4],
  ],
  [
    'Dominant seventh',
    'A dominant seventh adds a minor seventh to a major triad. Its internal tension often leads the ear toward the next chord.',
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
    'A whole-tone scale uses six notes a whole step apart. The equal spacing removes the strong half-step pull toward a home note.',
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
    steps,
  );
