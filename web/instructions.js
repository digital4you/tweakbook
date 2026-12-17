import { labs, fmt } from './labs/index.js';

// Both the editable app and the published Markdown use the same prompt.
export function parameterText(c, values) {
  return labs
    .get(c.id)
    .fields.map((f, i) => f.name + ' = ' + fmt(f, values[i]))
    .join('\n');
}

export function examplePrompt(c, values) {
  const lab = labs.get(c.id);
  const action = lab.prompt ? lab.prompt(...values) : c.apply;
  const prefix = c.kind === 'anti-pattern' ? 'Avoid ' : 'Apply ';
  return prefix + c.title + '. ' + action + '\n\n' + parameterText(c, values);
}
