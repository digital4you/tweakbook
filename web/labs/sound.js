import { lab, range as R, pick as P, seq, clamp, mix, tau, muted, mint, gold } from './core.js';
import { labs } from './core.js';
const pc = (name, start) => R(name, 0, 100, start, '%'),
  ms = (name, min, max, start) => R(name, min, max, start, 'ms');
const wave = (f, x, ph = 0) => Math.sin(tau * (x * f + ph)),
  fade = (x) => Math.exp(-Math.max(0, x)),
  pulse = (x, f, k = 9) => (x < 0 ? 0 : wave(f, x) * fade(k * x));
export const noise = (x) => {
  let n = ((Math.floor(x * 48000 + 1e-9) | 0) + 0x9e3779b9) | 0;
  n = Math.imul(n ^ (n >>> 16), 0x85ebca6b);
  n = Math.imul(n ^ (n >>> 13), 0xc2b2ae35);
  return ((n ^ (n >>> 16)) >>> 0) / 2147483648 - 1;
};
const detail = new Set([
  'sine-oscillator',
  'pulse-width',
  'triangle-wave',
  'sawtooth-wave',
  'soft-clipping',
  'bit-depth-reduction',
  'harmonic-series',
  'ring-modulation',
  'frequency-modulation',
  'equalization',
  'subtractive-synthesis',
  'phase-cancellation',
  'headroom',
  'stereo-image',
]);
export function register(id, fields, note, synth, duration = 1.6, spectrum) {
  const closeUp = !spectrum && detail.has(id);
  function make(...args) {
    const sample = synth(...args);
    return (x, ch = 0) => clamp(sample(x, ch), -1, 1);
  }
  lab(id, fields, (drawing, ...args) => {
    const { p, txt, r } = drawing;
    const sample = make(...args);
    const stereo = id === 'stereo-image' || spectrum?.stereo;
    if (spectrum) spectrum.draw(drawing, sample, duration, ...('stereo' in spectrum ? [stereo] : args));
    else if (closeUp) {
      // The full clip hides individual cycles. Keep it below the close-up
      // so the playback cursor follows the correct time axis.
      txt('First 15 ms', 26, 14, muted, 12, 'left');
      seq(stereo ? 2 : 1, (ch) => {
        const center = stereo ? 35 + ch * 32 : 51;
        r(26, center, 370, 1, muted + '75');
        drawing.plot(
          (u) => [26 + 370 * u, center - (stereo ? 15 : 31) * sample(u * 0.015, ch)],
          ch ? gold : mint,
          1.8,
          700,
        );
      });
    }
    const split = spectrum || closeUp;
    seq(stereo ? 2 : 1, (ch) => {
      const y = split ? (stereo ? 103 + ch * 38 : 122) : 88,
        h = split ? (stereo ? 17 : 36) : 70,
        f = ch ? gold : mint;
      p(
        [
          [24, y],
          [397, y],
        ],
        muted,
        1,
      );
      if (stereo) txt(ch ? 'R' : 'L', 13, y, f, 12);
      seq(370, (i) => {
        let hi = 0,
          lo = 0;
        seq(18, (j) => {
          let v = sample(((i + j / 18) * duration) / 370, ch);
          hi = Math.max(v, hi);
          lo = Math.min(v, lo);
        });
        r(26 + i, y - h * hi, 1, h * (hi - lo), closeUp ? f + 'aa' : f);
      });
    });
    seq(5, (i) => txt(+((i * duration) / 4).toFixed(2) + 's', 30 + 90 * i, 174, muted, 12));
    return note;
  });
  Object.assign(labs.get(id), { make, seconds: duration, closeUp });
}
register(
  'adsr-envelope',
  [ms('Attack', 1, 500, 120), ms('Decay', 10, 450, 310), pc('Sustain', 42), ms('Release', 10, 600, 400)],
  'The key lifts after one second. The release begins at the sustain level.',
  (a, d, s, r) => (x) =>
    wave(220, x) *
    0.93 *
    (x < a / 1000 ? (x * 1000) / a : s / 100 + (1 - s / 100) * clamp(1 - (x * 1000 - a) / d)) *
    clamp(1 - ((x - 1) * 1000) / r),
);
register(
  'transient',
  [ms('Burst length', 2, 100, 32), pc('Burst level', 85)],
  'The noisy spike changes independently of the low drum tone.',
  (a, b) => (x) => ((noise(x) * b) / 120) * clamp(1 - (x * 1000) / a) + pulse(x, 112, 6) * 0.55,
  0.65,
);
register(
  'harmonic-series',
  [R('Partials', 1, 12, 6), P('Include', 'All harmonics|Odd only'), R('Fundamental', 100, 350, 220, 'Hz')],
  'These partials are exact multiples of the base pitch. Listen for changes in tone color.',
  (a, b, f) => (x) => {
    let v = 0;
    for (let i = 1; i <= a; i++) if (!b || i % 2) v += wave(i * f, x) / i;
    return v * 0.54;
  },
  0.8,
);
register(
  'subtractive-synthesis',
  [R('Cutoff', 100, 2600, 750, 'Hz'), pc('Resonance', 36)],
  'A bank of harmonics approximates a filtered saw. The partials closest to the cutoff get a boost.',
  (a, b) => (x) => {
    let v = 0;
    for (let i = 1; i <= 24; i++)
      v +=
        (wave(110 * i, x) / i) *
        clamp((a + 110 - i * 110) / 110) *
        (1 + (b / 30) * fade(Math.abs(a - i * 110) / 110));
    return v * 0.37;
  },
  0.75,
);
register(
  'granular-synthesis',
  [ms('Grain length', 10, 210, 76), R('Grains per second', 5, 32, 17)],
  'Each short grain reuses part of a pitch sweep. Longer grains overlap.',
  (a, b) => (x) => {
    let v = 0;
    for (let i = Math.floor(x * b); i > Math.max(-1, x * b - (a * b) / 1000); i--) {
      let u = x - i / b,
        s = u + 0.2 * noise(i);
      v += wave(360 + s * 155, s) * Math.sin((Math.PI * u * 1000) / a) ** 2;
    }
    return v * 0.55;
  },
);
register(
  'foley',
  [R('Cadence', 90, 200, 134, 'steps/min'), P('Surface', 'Wood|Gravel|Metal')],
  'The initial heel impact is followed by a softer sole sound.',
  (a, b) => (x) => {
    let u = x % (60 / a);
    return (
      pulse(u, [105, 75, 700][b], b === 2 ? 11 : 28) * 0.65 +
      noise(x) * fade(u * 15) * (b === 1 ? 0.8 : 0.2) +
      pulse(u - 0.08, 85, 31) * 0.34
    );
  },
);
register(
  'diegetic-sound',
  [R('Radio distance', 1, 10, 3, 'm'), P('Door', 'Open|Shut')],
  'A closing door attenuates high notes. The radio gets quieter with distance.',
  (a, b) => (x) =>
    (((wave(220, x) * 0.55 + wave(660, x) * (b ? 0.04 : 0.35)) * Math.abs(wave(2, x))) / Math.sqrt(a)) *
    (b ? 0.6 : 1),
);
register(
  'audio-leitmotif',
  [R('Tempo', 80, 200, 146, 'bpm'), P('Instrument', 'Flute|Reed|Bell')],
  'The three pitches keep the same intervals across tempo and instrument changes.',
  (a, b) => (x) => {
    let f = [330, 495, 440][Math.floor((x * a) / 30) % 3];
    return (
      (wave(f, x) * 0.6 + wave(f * [2, 3, 2.7][b], x) * [0.08, 0.35, 0.29][b]) *
      fade((x % (30 / a)) * (b === 2 ? 14 : 6))
    );
  },
);
register(
  'audio-layering',
  [pc('Click', 59), pc('Thud', 78), pc('Texture', 26)],
  'Mute one layer at a time to isolate the onset, weight and tail.',
  (a, b, c) => (x) =>
    (pulse(x, 1520, 120) * a) / 100 + (pulse(x, 85, 10) * b) / 100 + (noise(x) * fade(4 * x) * c) / 100,
  1,
);
register(
  'round-robin-variation',
  [R('Variants', 1, 6, 3), ms('Interval', 120, 420, 250)],
  'Repeated triggers cycle through different hit pitches and decays.',
  (a, b) => (x) => {
    let i = Math.floor((1000 * x) / b) % a;
    return pulse(x % (b / 1000), 130 + 17 * i, 16 + 9 * i) * 0.9;
  },
);
register(
  'seamless-loop',
  [ms('Crossfade', 0, 120, 63), R('Pitch', 121, 164, 131, 'Hz')],
  'The same half-second clip repeats. At each join the end blends into the lead-in of the next clip.',
  (a, b) => (x) => {
    let u = x % 0.5,
      k = a ? clamp(((u - 0.5) * 1000) / a + 1) : 0;
    return 0.7 * mix(wave(b, u), wave(b, u - 0.5), k);
  },
  2,
);
register(
  'call-and-response',
  [ms('Answer gap', 10, 350, 146), R('Answer pitch', 220, 620, 440, 'Hz')],
  'The second phrase changes its opening pitch and keeps the shared final note.',
  (a, b) => (x) =>
    0.8 *
    (pulse(x, 330) + pulse(x - 0.28, 294) + pulse(x - 0.55 - a / 1000, b) + pulse(x - 0.83 - a / 1000, 294)),
);
register(
  'frequency-masking',
  [R('Backing pitch', 280, 580, 448, 'Hz'), pc('Backing level', 72)],
  'The lead pulses at 440 Hz. Move the competing tone away or reduce its level.',
  (a, b) => (x) => (wave(a, x) * b) / 130 + wave(440, x) * 0.25 * wave(2, x) ** 2,
);
register(
  'equalization',
  [R('Band center', 200, 1800, 880, 'Hz'), R('Gain', -18, 9, -7, 'dB')],
  'A simplified EQ applies a narrow gain curve to three partials at 220, 880 and 1540 Hz.',
  (a, b) => (x) =>
    [220, 880, 1540].reduce(
      (sum, f) => sum + 0.19 * wave(f, x) * 10 ** ((b / 20) * fade(Math.abs(f - a) / 130)),
      0,
    ),
  0.8,
);
register(
  'compression',
  [R('Threshold', -24, -1, -12, 'dB'), R('Ratio', 1, 10, 4, 'to 1'), ms('Attack', 1, 150, 15)],
  'Only levels above the threshold are compressed. Longer attacks let more of each onset through.',
  (a, b, c) => (x) => {
    let u = x % 0.4,
      db = -60 * u;
    return wave(154, x) * 10 ** (mix(db, db > a ? a + (db - a) / b : db, clamp((1000 * u) / c)) / 20);
  },
);
register(
  'sidechain-ducking',
  [pc('Reduction', 75), ms('Recovery', 20, 450, 280)],
  'A low pulse triggers the dip. The high tone returns as the gain recovers.',
  (a, b) => (x) =>
    wave(385, x) * 0.65 * (1 - (a / 100) * clamp(1 - ((x % 0.5) * 1000) / b)) + pulse(x % 0.5, 82, 30) * 0.65,
  2,
);
register(
  'headroom',
  [pc('Track A', 69), pc('Track B', 46)],
  'Peaks that exceed the digital ceiling are clipped flat. Lower either track to leave room.',
  (a, b) => (x) => (a * wave(100, x) + b * wave(110, x)) / 100,
  0.22,
);
register(
  'stereo-image',
  [R('Pan', -100, 100, -32, '% right'), pc('Level', 80)],
  'Compare left and right amplitudes. Use headphones to locate the sound.',
  (a, b) => (x, ch) => ((wave(330, x) * b) / 100) * Math.sqrt((100 + a * (ch ? 1 : -1)) / 200),
);
register(
  'phase-cancellation',
  [R('Phase difference', 0, 180, 130, '°'), pc('Second level', 98)],
  'At 180° with equal levels the two tones sum to silence.',
  (a, b) => (x) => (wave(220, x) + (wave(220, x, a / 360) * b) / 100) * 0.48,
  0.14,
);
for (const [id, name, max] of [
  ['reverb-pre-delay', 'Pre-delay', 260],
  ['early-reflections', 'First bounce', 80],
  ['delay-feedback', 'Delay', 450],
]) {
  register(
    id,
    [
      ms(name, 5, max, Math.floor(max / 2)),
      pc(id === 'delay-feedback' ? 'Feedback' : 'Reflection level', 65),
    ],
    'Compare the direct hit with ' +
      (id === 'delay-feedback'
        ? 'successive repeats. Each echo feeds the next.'
        : id === 'early-reflections'
          ? 'three distinct wall reflections.'
          : 'the onset of the diffuse tail.'),
    (a, b) => (x) => {
      let u = x - a / 1000,
        v = pulse(x, 250, 50) * 0.85;
      if (id === 'reverb-pre-delay') return v + (u > 0 ? (noise(x) * fade(4 * u) * b) / 130 : 0);
      for (let j = 1; j <= (id === 'early-reflections' ? 3 : 16); j++)
        v += pulse(x - (j * a) / 1000, 250, 50) * 0.78 * (b / 100) ** j;
      return v;
    },
  );
}
register(
  'psychoacoustic-contrast',
  [ms('Lead-in gap', 10, 700, 280), pc('Background level', 46)],
  'The final impact stays fixed. Listen for the change in perceived force after a quiet interval.',
  (a, b) => (x) => (x < 1 - a / 1000 ? (wave(330, x) * b) / 100 : pulse(x - 1, 130, 8) * 0.93),
);
register(
  'automation',
  [pc('Start level', 18), pc('End level', 92)],
  'A linear gain ride changes the loudness of repeated notes across the phrase.',
  (a, b) => (x) => ((wave(287, x) * mix(a, b, x / 1.6)) / 100) * (0.5 + 0.5 * wave(2, x)),
);
let context, source, gain;
export function silence() {
  if (!source) return;
  const now = context.currentTime;
  gain.gain.cancelScheduledValues(now);
  gain.gain.setValueAtTime(gain.gain.value, now);
  gain.gain.linearRampToValueAtTime(0, now + 0.012);
  source.stop(now + 0.012);
  source = null;
}
export function listen(id, values, position) {
  context ??= new AudioContext();
  context.resume();
  const { make, seconds } = labs.get(id),
    sample = make(...values),
    rate = context.sampleRate,
    n = Math.round(seconds * rate);
  const audio = context.createBuffer(2, n, rate);
  for (let c = 0; c < 2; c++) {
    let data = audio.getChannelData(c);
    for (let i = 0; i < n; i++) data[i] = 0.14 * sample(i / rate, c) * clamp(Math.min(i, n - 1 - i) / 80);
  }
  // Crossfade edits at the same point in the phrase.
  const offset = position() % 1;
  silence();
  source = context.createBufferSource();
  source.buffer = audio;
  source.loop = true;
  gain = context.createGain();
  source.connect(gain).connect(context.destination);
  const start = context.currentTime;
  gain.gain.setValueAtTime(0, start);
  gain.gain.linearRampToValueAtTime(1, start + 0.012);
  source.start(start, offset * audio.duration);
  return () => (offset + (context.currentTime - start) / audio.duration) % 1;
}
