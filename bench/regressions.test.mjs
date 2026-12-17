import { test, expect } from 'bun:test';
import { loadEngine } from '../web/agent-api.mjs';

const engine = await loadEngine();

test('translation preserves exclusions even in a compound request', () => {
  for (const [input, excluded] of [
    ['please show the button without a ripple effect', 'ripple-effect'],
    ['keep the panel still without any spring motion', 'spring-motion'],
    ['turn off parallax scrolling', 'parallax-scrolling'],
    ['never use infinite scrolling', 'infinite-scrolling'],
    ["add a ripple effect but don't use spring motion", 'spring-motion'],
    ['use spring motion without ripple effect or parallax scrolling', 'parallax-scrolling'],
  ]) {
    const { concepts, upgraded_prompt } = engine.translate(input);
    expect(upgraded_prompt).toContain(input);
    expect(concepts.map((c) => c.id)).not.toContain(excluded);
  }
  expect(engine.translate('use spring motion without a ripple effect').concepts.map((c) => c.id)).toContain(
    'spring-motion',
  );
  expect(engine.translate('avoid layout shift').concepts.map((c) => c.id)).toContain('layout-shift');
});

test('direct lookup and comparison use short names', () => {
  for (const alias of ['OCR', 'VAD', 'MCP', 'IoU', 'DOM']) {
    const item = engine.search(alias).results[0];
    expect(engine.get(alias)?.id).toBe(item.id);
    expect(engine.compare(alias, 'memoization').a?.id).toBe(item.id);
    expect(item.aliases).toContain(alias);
  }
});

test('every formatted field at both ends and the default survives lookup', () => {
  for (const { id } of engine.data.concepts) {
    const { fields } = engine.get(id);
    for (const [i, field] of fields.entries()) {
      for (const value of new Set([field.min, field.start, field.max])) {
        const current = engine.get(id, { params: { [i]: value } }).fields[i];
        expect(current.value, id + ' ' + field.name).toBe(value);
        const again = engine.get(id, { params: { [i]: current.formatted } }).fields[i];
        expect(again.value, id + ' ' + current.formatted).toBe(value);
      }
    }
  }
});

test('the remedy is separate from the example being diagnosed', () => {
  for (const c of engine.data.concepts.filter((c) => c.kind === 'anti-pattern')) {
    const { prompt } = engine.get(c.id);
    expect(prompt).toContain('Example only');
    expect(prompt).toContain(c.apply);
  }
  expect(engine.get('preselected-add-on').prompt).toContain('unchecked');
  expect(engine.get('critical-rendering-path').prompt).toContain('Example only');
  expect(engine.get('css-grid-tracks', { params: { Template: 3 } }).prompt).toContain(
    'repeat(3, minmax(70px, 1fr))',
  );
});
