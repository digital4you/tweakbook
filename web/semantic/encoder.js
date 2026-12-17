import { normalize } from '../search.js';
const width = 256;
export function encoder(bytes) {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const end = 4 + view.getUint32(0, true);
  const vocabulary = new TextDecoder().decode(bytes.subarray(4, end)).split('\n');
  const offsets = new Map(vocabulary.map((token, i) => [token, end + i * (width / 2 + 4)]));
  const size = end + vocabulary.length * (width / 2 + 4);
  if (bytes.length < size) throw Error('Incomplete word embeddings');
  function tokenize(word) {
    if (offsets.has(word)) return [offsets.get(word)];
    if (word.length > 48) return [];
    const parts = [];
    for (let i = 0; i < word.length; ) {
      let j = word.length,
        offset;
      for (; j > i; j--) {
        offset = offsets.get((i ? '##' : '') + word.slice(i, j));
        if (offset != null) break;
      }
      if (offset == null) return [];
      parts.push(offset);
      i = j;
    }
    return parts;
  }
  function encode(text) {
    const vector = new Float32Array(width);
    for (const word of normalize(text).split(' ').slice(0, 128)) {
      const ids = tokenize(word);
      for (const id of ids) {
        const weight = view.getFloat32(id, true) / Math.sqrt(ids.length);
        for (let i = 0; i < width; i += 2) {
          const pair = bytes[id + 4 + i / 2];
          vector[i] += ((pair & 15) - 7) * weight;
          vector[i + 1] += ((pair >> 4) - 7) * weight;
        }
      }
    }
    const length = Math.hypot(...vector) || 1;
    return vector.map((v) => v / length);
  }
  return { size, encode };
}
export function decode(bytes, concepts) {
  const { encode, size } = encoder(bytes);
  const stride = width * 2;
  if (size + stride * concepts.length !== bytes.length) throw Error('Search index version mismatch');
  const matrix = new Int8Array(bytes.buffer, bytes.byteOffset + size);
  return (query) => {
    const q = encode(query);
    const scores = new Map();
    for (let k = 0; k < concepts.length; k++) {
      let a = 0,
        b = 0;
      for (let j = 0; j < width; j++) {
        a += matrix[k * stride + j] * q[j];
        b += matrix[k * stride + width + j] * q[j];
      }
      scores.set(concepts[k], Math.max(a, b) / 127);
    }
    return scores;
  };
}
export async function loadModel(asset, concepts) {
  let bytes;
  if (asset.startsWith('/')) {
    const response = await fetch(asset, { credentials: 'omit', referrerPolicy: 'no-referrer' });
    if (!response.ok) throw Error('Search model unavailable');
    bytes = new Uint8Array(await response.arrayBuffer());
  } else bytes = Uint8Array.from(atob(asset), (s) => s.charCodeAt(0));
  return decode(bytes, concepts);
}
