// Retrieval benchmark for authored requests, separate from all build inputs.
import { data } from '../web/catalog.mjs';
import { file } from 'bun';
import { normalize } from '../web/search.js';
const baseline = process.argv[2];
const { createSearch } = await import(baseline || '../web/search.js');
const model = baseline ? null : await (await import('../web/semantic/build.mjs')).train(data);
const search = createSearch(data, model);
const rows = await file(new URL('queries.txt', import.meta.url)).text();
let kind;
const totals = {};
const failures = [];
for (const line of rows.split('\n')) {
  if (!line || line.startsWith('#')) continue;
  if (line.startsWith('[')) {
    kind = line.slice(1, -1);
    continue;
  }
  const [labels, ...examples] = line.split('|');
  const required = labels.split(' ').map((label) => label.split('/'));
  for (const example of examples) {
    const result = search(data.concepts, normalize(example));
    const compound = kind === 'compound';
    const top = (compound && result.combination?.length ? result.combination : result.items.slice(0, 3)).map(
      (c) => c.id,
    );
    const found = required.filter((one) => one.some((id) => top.includes(id))).length;
    const hit = found === required.length;
    const known = example === 'the page jumps when images load';
    for (const group of known ? ['known'] : compound ? [kind] : [kind, 'single']) {
      const total = (totals[group] ??= { queries: 0, hits: 0, covered: 0, intents: 0 });
      total.queries++;
      total.hits += +hit;
      total.covered += found;
      total.intents += required.length;
    }
    if (!hit) failures.push({ example, labels, top });
  }
}
console.table(totals);
if (process.env.DETAIL)
  for (const { example, labels, top } of failures)
    console.log(example, '=>', top.join(', '), 'expected', labels);
