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
  const settings = parameterText(c, values);
  const pitfall = c.kind === 'anti-pattern';
  if (pitfall || c.diagnostic) {
    const goal = pitfall ? 'Avoid ' + c.title + '. ' : c.title + '\n';
    return goal + c.apply + '\n\nExample only (current conditions to evaluate)\n' + settings;
  }
  const action = lab.prompt ? lab.prompt(...values) : c.apply;
  const label = c.simulation ? 'Use this example to check the result' : 'Starting settings';
  return c.title + '\n' + action + '\n\n' + label + '\n' + settings;
}
