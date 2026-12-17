import { encoder, decode } from './encoder.js';
import { readFileSync } from 'node:fs';
export function buildIndex({ concepts }) {
  const weights = readFileSync(new URL('potion4.bin', import.meta.url));
  const { encode } = encoder(weights);
  const vectors = [];
  for (const c of concepts) {
    const subjects = [c.title, c.description, ...c.discovery.phrases.slice(0, -1), c.query]
      .filter(Boolean)
      .join(' ');
    const behavior = [c.title, c.definition, c.discovery?.traits, c.apply].filter(Boolean).join(' ');
    for (const segment of [subjects, behavior])
      vectors.push(Buffer.from(Int8Array.from(encode(segment), (x) => Math.round(127 * x))));
  }
  return Buffer.concat([weights, ...vectors]);
}
export function train(data) {
  return decode(buildIndex(data), data.concepts);
}
