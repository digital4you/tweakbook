// Optional regeneration of the vendored static word vectors from pinned model files.
import { createHash } from 'node:crypto';
import { file, write } from 'bun';
const base =
  'https://huggingface.co/minishlab/potion-base-8M/resolve/bf8b056651a2c21b8d2565580b8569da283cab23/';
async function load(name, digest) {
  const source = process.argv[2] ? file(process.argv[2] + '/' + name) : await fetch(base + name);
  const data = Buffer.from(await source.arrayBuffer());
  if (createHash('sha256').update(data).digest('hex') !== digest)
    throw Error('Unexpected model input ' + name);
  return data;
}
const tokenizer = JSON.parse(
  await load('tokenizer.json', 'e67e803f624fb4d67dea1c730d06e1067e1b14d830e2c2202569e3ef0f70bb50'),
);
const weights = await load(
  'model.safetensors',
  'f65d0f325faadc1e121c319e2faa41170d3fa07d8c89abd48ca5358d9a223de2',
);
const offset = 8 + Number(weights.readBigUInt64LE(0));
const {
  embeddings: {
    shape: [count, width],
  },
} = JSON.parse(weights.subarray(8, offset));
const vectors = new Float32Array(weights.buffer, weights.byteOffset + offset, count * width);
// Search normalizes to lower-case words. Strip punctuation and unused special tokens.
const entries = Object.entries(tokenizer.model.vocab).filter(([token]) =>
  /^(##)?[\p{L}\p{N}]+$/u.test(token),
);
const dictionary = Buffer.from(entries.map(([token]) => token).join('\n'));
const output = Buffer.alloc(4 + dictionary.length + entries.length * (4 + width / 2));
output.writeUInt32LE(dictionary.length);
dictionary.copy(output, 4);
let cursor = dictionary.length + 4;
for (const [, index] of entries) {
  const row = vectors.subarray(index * width, (index + 1) * width);
  const scale = Math.max(...row.map(Math.abs)) / 7 || 1;
  output.writeFloatLE(scale, cursor);
  cursor += 4;
  for (let i = 0; i < width; i += 2)
    output[cursor++] = Math.round(row[i] / scale + 7) | (Math.round(row[i + 1] / scale + 7) << 4);
}
await write(new URL('potion4.bin', import.meta.url), output);
console.log(entries.length + ' rows · ' + output.length + ' bytes');
