import { white, muted, mint, blue, lilac, pink, gold, clamp, tau } from '../../labs/core.js';
import { palette, each, pane, tag, tiles, ring, chip, cloud, signal, head, box, device } from './kit.js';

const voice = (t) => Math.sin(t * 17);
export default {
  'prefix-padding'(g, pre, delay) {
    head(g, 'Voice begins at 0', delay + ' ms until trigger');
    const X = 41 + delay * 0.5,
      left = X - pre * 0.5;
    g.r(Math.max(15, left), 45, X - Math.max(15, left), 78, blue + '33');
    signal(g, 41, 84, 347, 39, voice, (t) => (41 + 347 * t < left ? pink : mint));
    g.r(X, 39, 2, 92, gold);
    tag(g, clamp(X, 88, 334), 142, 'Trigger', gold);
  },
  'audio-ring-buffers'(g, x, k) {
    ring(g, 120, 80, 57, k ? x / k : 0, mint, 16);
    const a = k ? (x / k) * tau : 0;
    g.d(120 + 57 * Math.sin(a), 80 - 57 * Math.cos(a), 7, gold);
    const laps = k ? Math.floor(x / k) : 0;
    tag(g, 120, 81, k ? laps + (laps === 1 ? ' lap' : ' laps') : 'No slots');
    tag(g, 305, 58, g.a + ' in', blue);
    tag(g, 305, 103, g.b + ' capacity', white, 166);
  },
  'jitter-buffers'(g, a, b) {
    head(g, 'Late packet', g.a);
    each(5, (i) => box(g, 63 + i * 72, 106, 54, i + 1, i === 2 && a > b ? pink : mint));
    g.r(34 + b * 0.68, 39, 2, 46, gold);
    g.d(34 + a * 0.68, 58, 9, a > b ? pink : blue);
    tag(g, 210, 141, 'Playout budget ' + g.b, gold, 252);
  },
  'pcm-audio-streaming'(g, x, n) {
    head(g, '48 kHz PCM', x * 96 * n + ' bytes');
    each(n, (i) =>
      signal(
        g,
        31,
        43 + ((i + 0.5) * 99) / n,
        352,
        43 / n,
        (t) => Math.sin(t * x * 0.2 + i),
        palette[i],
        x * 2,
      ),
    );
  },
  'audio-resampling'(g, a, b) {
    [a, b].forEach((n, j) => {
      const fn = (t) => [93 + 291 * t, 45 + 76 * j + 27 * Math.sin(t * tau * 2)];
      tag(g, 47, 45 + 76 * j, n + ' kHz', palette[j]);
      g.plot(fn, muted, 1);
      each(n, (i) => g.d(...fn(i / n), 3, palette[j]));
    });
  },
  'barge-in'(g, a, b) {
    head(g, 'Assistant', g.a);
    if (!a) signal(g, 28, 56, b ? 357 : 149, 28, voice, blue);
    if (!b) {
      g.r(182, 28, 2, 118, gold);
      signal(g, 187, 117, 195, 29, voice);
      tag(g, 71, 116, 'You');
    }
  },
  'full-duplex-audio'(g, a, b) {
    tag(g, 53, 81, 'You');
    tag(g, 364, 81, 'Agent');
    [a, b].forEach((muted, j) => {
      const y = 47 + 71 * j;
      if (!muted) {
        signal(g, 96, y, 211, 32, voice, palette[j]);
        g.arrow(j ? 330 : 69, y, j ? 69 : 330, y, palette[j]);
      } else tag(g, 210, y, j ? 'Quiet' : 'Muted');
    });
  },
  'speech-to-speech-models'(g, a, b) {
    head(g, 'Pitch contour', g.b);
    g.plot((t) => [25 + t * 141, 111 - (a ? 14 : 66) * t * t + 7 * Math.sin(9 * t)], blue, 4);
    g.arrow(184, 87, 229, 87, gold);
    if (b) tag(g, 311, 81, a ? 'Ready.' : 'Ready?', white, 137, 22);
    else g.plot((t) => [247 + 145 * t, 107 - (a ? 5 : 54) * t + Math.cos(t * 11) * 5], mint, 4);
  },
  'native-audio-tokens'(g, a, b) {
    signal(g, 22, 37, 369, 29, voice, white);
    tiles(g, 20, 80, 382, 64, a ? 50 : 25, b ? 4 : 1, (i) => palette[(i * 19 + Math.floor(i / 5)) % 5]);
  },
  'streaming-text-to-speech'(g, a, b) {
    ['Ready', 'to', 'begin?'].forEach((s, i) => g.box(79 + i * 132, 45, s, !i || a ? mint : muted));
    if (a && !b) each(3, (i) => signal(g, 28 + i * 132, 112, 102, 34, voice, i ? blue : mint, 16));
    else if (a || !b) signal(g, 28, 112, a ? 364 : 109, 34, voice);
    else tag(g, 210, 112, 'Waiting for punctuation', gold, 275);
  },
  'speaker-diarization'(g, a, b) {
    head(g, 'Speaker tracks', g.b);
    tag(g, 43, 65, 'A', blue);
    tag(g, 43, 119, 'B', lilac);
    signal(g, 69, 66, 164, 27, voice, blue);
    signal(g, b ? 163 : 235, a ? 119 : 66, 149, 26, (t) => Math.sin(t * 11), a ? lilac : blue);
    if (b) g.r(163, 40, 70, 105, gold + '33', 4);
  },
  whisper(g, a, b) {
    pane(g, 31, 11, 358, 138, 'Multilingual clip');
    signal(g, 57, 64, 310, 29, voice, lilac);
    tag(g, 209, 119, a ? 'Merci' : 'Buenos días', white, 205, 22);
    tag(g, 331, 119, b ? '→ EN' : a ? 'FR' : 'ES', mint);
  },
  'nvidia-parakeet'(g, a, b) {
    signal(g, 26, 60, 364, 38, voice, (t) => (+(t >= 0.5) === a ? mint : muted));
    ['open', 'settings'].forEach((s, i) => {
      tag(g, 119 + i * 180, 112, s, i === a ? mint : white);
      if (b) tag(g, 119 + i * 180, 141, (0.4 * i).toFixed(1) + ' s', gold);
    });
  },
  'on-device-speech-inference'(g, a, b) {
    device(g, 22, 18, 197, 114);
    if (!a) {
      chip(g, 79, 72, 'ASR', mint, 49);
      signal(g, 121, 74, 78, 28, voice, blue);
    } else tag(g, 120, 72, 'Missing model');
    cloud(g, 332, 67, b ? blue : muted);
    tag(g, 331, 115, g.b);
    if (a && b) g.arrow(292, 72, 226, 72, gold);
  },
};
