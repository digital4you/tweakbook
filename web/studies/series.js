import { labs, lab, slug, range, pick } from '../labs/core.js';
export {
  range as R,
  pick as P,
  seq,
  mix,
  tau,
  clamp,
  mint,
  blue,
  gold,
  pink,
  lilac,
  white,
  ink,
  muted,
  palette,
} from '../labs/core.js';

// Keep the lesson and its renderer together when several concepts can be
// compared with the same instrument. The catalog reads this metadata at build time.
export function series(area, topic, question) {
  return (title, definition, apply, fields, draw, duration = 0, check = question) => {
    const id = slug(title);
    lab(id, fields, draw, duration);
    labs.get(id).study = { area, topic, title, definition, apply, check };
  };
}
export const percent = (name, start = 60) => range(name, 0, 100, start, '%');
export const px = (name, lo, hi, start) => range(name, lo, hi, start, 'px');
export const choice = (name, options, start = 0) => pick(name, options.join('|'), start);
