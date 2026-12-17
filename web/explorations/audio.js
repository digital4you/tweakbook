import { register } from '../labs/sound.js';
import { spectrum } from '../labs/sound-effects.js';
import { labs, slug, range as R, tau, clamp, seq } from '../labs/core.js';
export { R, seq, clamp };
export const sine = (x) => Math.sin(tau * x);
export const noise = (t) => {
  let n = Math.imul(Math.floor(t * 48000), 374761393);
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 2147483648 - 1;
};
export const env = (t, k) => (t < 0 ? 0 : Math.exp(-t * k));
export const tone = (t, f, k = 8) => sine(f * t) * env(t, k);
export const burst = (t, k = 18) => noise(t) * env(t, k);
export const chirp = (t, f, df, k) =>
  t < 0 ? 0 : sine(f * t + (k ? (df * (1 - env(t, k))) / k : df * t)) * env(t, k);
export const grain = (t, f) => (f ? 0.5 * (noise(t) + noise(t + 1 / f)) : noise(t));
export const amount = (name, v = 60) => R(name, 0, 100, v, '%', 5);
export const pitch = (v, max = 1600) => R('Pitch', 60, max, v, 'Hz', 10);
export const count = (name, v, max = 12) => R(name, 2, max, v);
export const ms = (name, v, max = 1000) => R(name, 10, max, v, 'ms', 10);
// Sum only the events that have started. Each transient has its own start
// time, decay and resonances, so the same recipe can be auditioned offline.
export function events(n, at, voice) {
  const offsets = seq(n, at);
  return (t) => {
    let s = 0;
    for (let i = 0; i < n; i++) if (t >= offsets[i]) s += voice(t - offsets[i], i);
    return s;
  };
}
export function fx(name, description, query, definition, brief, fields, synth, seconds = 1.7) {
  const [title, ...aliases] = name.split('|'),
    id = slug(title);
  const [check, apply] = brief.split('? ');
  register(
    id,
    fields,
    'Unmute to hear the effect. The color above shows energy by frequency and time. The waveform below shows the same signal.',
    (...values) => {
      const sample = synth(...values);
      return (t) => (t < 0.018 ? 0 : sample(t - 0.018) * clamp((seconds - t) * 30) * 0.78);
    },
    seconds,
    { draw: spectrum },
  );
  labs.get(id).study = {
    area: 'audio',
    topic: 'Sound effects',
    title,
    description,
    query,
    definition,
    apply,
    check: check + '?',
    aliases,
  };
}
