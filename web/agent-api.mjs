let enginePromise = null;

async function withSilentLog(fn) {
  const original = console.log;
  console.log = () => {};
  try {
    return await fn();
  } finally {
    console.log = original;
  }
}

function decimals(n) {
  const s = String(n);
  const exp = s.indexOf('e-');
  if (exp !== -1) {
    const dot = s.indexOf('.');
    const frac = dot === -1 ? 0 : exp - dot - 1;
    return Number(s.slice(exp + 2)) + frac;
  }
  const dot = s.indexOf('.');
  return dot === -1 ? 0 : s.length - dot - 1;
}

const STACK_NOTES = {
  css: 'Target stack: CSS · express this using standard CSS properties, custom properties, selectors, transitions/animations, or @media queries (including prefers-reduced-motion where relevant).',
  react:
    'Target stack: React · implement with idiomatic React components, hooks, state/effects, and accessible JSX without unnecessary global side effects.',
  tailwind:
    'Target stack: Tailwind CSS · express layout, spacing, typography, states, and transitions with standard Tailwind utility classes and theme tokens.',
  sql: 'Target stack: SQL · implement using standard relational SQL clauses, constraints, indexes, or transactions appropriate for the target database dialect.',
  http: 'Target stack: HTTP · apply using standard HTTP methods, status codes, headers, caching directives, and content negotiation.',
  godot:
    'Target stack: Godot · implement using idiomatic Godot nodes, scenes, signals, and GDScript (or shaders/resources) in the appropriate lifecycle callbacks.',
  unity:
    'Target stack: Unity · implement using idiomatic Unity components, C# MonoBehaviours, update/physics lifecycle hooks, or shaders/materials as appropriate.',
};

const CHUNK_SPLIT = /[.,!?;]+|\b(?:but also|so that|and|also|plus|then|while)\b/i;

async function initEngine() {
  const [
    { data },
    { labs, fmt, initial },
    { examplePrompt },
    { createSearch, normalize },
    { train },
    { contrastPairs },
    { skillGuide, indexMarkdown },
    { origin, conceptPath, areaPath },
  ] = await withSilentLog(() =>
    Promise.all([
      import('./catalog.mjs'),
      import('./labs/index.js'),
      import('./instructions.js'),
      import('./search.js'),
      import('./semantic/build.mjs'),
      import('./contrasts.mjs'),
      import('./markdown.mjs'),
      import('./pages.js'),
    ]),
  );

  const byId = new Map(data.concepts.map((c) => [c.id, c]));
  const byTitle = new Map();
  const byAlias = new Map();
  const byNormTitle = new Map();
  const byNormAlias = new Map();
  for (const c of data.concepts) {
    const titleLower = c.title.toLowerCase();
    if (!byTitle.has(titleLower)) byTitle.set(titleLower, c);
    const titleNorm = normalize(c.title);
    if (!byNormTitle.has(titleNorm)) byNormTitle.set(titleNorm, c);
    for (const alias of c.aliases || []) {
      const aLower = alias.toLowerCase();
      if (!byAlias.has(aLower)) byAlias.set(aLower, c);
      const aNorm = normalize(alias);
      if (!byNormAlias.has(aNorm)) byNormAlias.set(aNorm, c);
    }
  }

  let ranker = null;
  let modelLoaded = false;
  function getRanker() {
    if (!ranker) ranker = createSearch(data);
    if (!modelLoaded) {
      modelLoaded = true;
      const orig = console.log;
      console.log = () => {};
      try {
        ranker.useModel(train(data));
      } finally {
        console.log = orig;
      }
    }
    return ranker;
  }

  const conceptUrl = (id) => origin + conceptPath(id);
  const conceptMdUrl = (id) => origin + conceptPath(id) + 'index.md';
  const ref = (c) => ({ id: c.id, title: c.title, md_url: conceptMdUrl(c.id) });

  function summary(c) {
    return {
      id: c.id,
      title: c.title,
      area: c.area,
      discipline: data.disciplines[c.area]?.[0] || c.area,
      topic: c.topic,
      kind: c.kind || 'concept',
      description: c.description,
      aliases: c.aliases ? [...c.aliases] : [],
      solved_by: c.solvedBy ? [...c.solvedBy] : [],
      compare: c.discovery?.compare ? [...c.discovery.compare] : [],
      url: conceptUrl(c.id),
      md_url: conceptMdUrl(c.id),
    };
  }

  function resolveConcept(input) {
    const raw = String(input ?? '').trim();
    if (!raw) return null;
    if (byId.has(raw)) return byId.get(raw);
    const lower = raw.toLowerCase();
    if (byId.has(lower)) return byId.get(lower);
    if (byTitle.has(lower)) return byTitle.get(lower);
    if (byAlias.has(lower)) return byAlias.get(lower);
    const norm = normalize(raw);
    if (byNormTitle.has(norm)) return byNormTitle.get(norm);
    if (byNormAlias.has(norm)) return byNormAlias.get(norm);
    const slugged = lower
      .replace(/['’]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');
    if (byId.has(slugged)) return byId.get(slugged);
    return null;
  }

  function resolveFieldIndex(fields, key) {
    const trimmed = String(key).trim();
    if (/^\d+$/.test(trimmed)) {
      const idx = Number(trimmed);
      if (idx >= 0 && idx < fields.length) return idx;
    }
    const lower = trimmed.toLowerCase();
    const exact = fields.findIndex((f) => f.name.toLowerCase() === lower);
    if (exact !== -1) return exact;
    const norm = normalize(trimmed);
    return fields.findIndex((f) => normalize(f.name) === norm);
  }

  function resolveFieldValue(field, rawVal) {
    if (rawVal === undefined || rawVal === null || rawVal === '') return undefined;
    if (field.options) {
      // Structured numeric values are indices. Strings prefer the displayed label.
      if (Number.isInteger(rawVal)) return Math.max(0, Math.min(field.max, rawVal));
      const trimmed = String(rawVal).trim();
      const lower = trimmed.toLowerCase();
      const exact = field.options.findIndex((opt) => opt.toLowerCase() === lower);
      if (exact !== -1) return exact;
      const norm = normalize(trimmed);
      const normIdx = field.options.findIndex((opt) => normalize(opt) === norm);
      if (normIdx !== -1) return normIdx;
      if (typeof rawVal === 'number' || /^-?\d+$/.test(trimmed)) {
        const idx = Math.trunc(Number(trimmed));
        if (Number.isFinite(idx)) return Math.max(0, Math.min(field.options.length - 1, idx));
      }
      return undefined;
    }
    let str = typeof rawVal === 'number' ? String(rawVal) : String(rawVal).trim();
    if (field.unit === 'powers of two' && /[x×]/i.test(str)) {
      const size = str.match(/^(\d+)\s*[x×]\s*(\d+)$/i);
      if (!size || size[1] !== size[2]) return undefined;
      const exponent = Math.log2(Number(size[1]));
      return Number.isInteger(exponent) && exponent >= field.min && exponent <= field.max
        ? exponent
        : undefined;
    }
    if (field.unit === 'f/') str = str.replace(/^f\//i, '');
    else if (field.unit === '1/s') str = str.replace(/^1\//, '');
    const num = Number.parseFloat(str);
    if (!Number.isFinite(num)) return undefined;
    const clamped = Math.max(field.min, Math.min(field.max, num));
    const snapped = field.min + Math.round((clamped - field.min) / field.step) * field.step;
    const places = Math.max(decimals(field.step), decimals(field.min));
    const rounded = Number(snapped.toFixed(places));
    return Math.max(field.min, Math.min(field.max, rounded));
  }

  function search(query, { area, kind, limit = 5 } = {}) {
    const raw = String(query ?? '').trim();
    const q = normalize(raw);
    const parsedLimit = Number(limit);
    const max = Number.isFinite(parsedLimit) && parsedLimit >= 0 ? Math.min(100, Math.floor(parsedLimit)) : 5;

    let source = data.concepts;
    if (area) {
      const areaKey = String(area).trim().toLowerCase();
      source = source.filter((c) => c.area === areaKey);
    }
    if (kind) {
      const kindKey = String(kind).trim().toLowerCase();
      source = source.filter((c) => (c.kind || 'concept') === kindKey);
    }
    if (!source.length || !q) {
      return { query: raw, total: 0, match: null, combination: [], facets: [], results: [] };
    }

    const res = getRanker()(source, raw);
    const items = res.items || [];
    return {
      query: raw,
      total: items.length,
      match: res.match ? summary(res.match) : null,
      combination: (res.combination || []).map(summary),
      facets: res.facets ? [...res.facets] : [],
      results: items.slice(0, max).map(summary),
    };
  }

  function get(id, { params = {}, stack = 'generic' } = {}) {
    const c = resolveConcept(id);
    if (!c) return null;
    const lab = labs.get(c.id);
    const values = initial(c.id);
    if (params && typeof params === 'object') {
      for (const [key, rawVal] of Object.entries(params)) {
        const idx = resolveFieldIndex(lab.fields, key);
        if (idx === -1) continue;
        const resolved = resolveFieldValue(lab.fields[idx], rawVal);
        if (resolved !== undefined) values[idx] = resolved;
      }
    }
    const stackKey = String(stack ?? 'generic')
      .trim()
      .toLowerCase();
    const stackNote = STACK_NOTES[stackKey];
    const prompt = examplePrompt(c, values) + (stackNote ? '\n\n' + stackNote : '');
    const fields = lab.fields.map((f, i) => ({
      name: f.name,
      type: f.options ? 'pick' : 'range',
      min: f.min,
      max: f.max,
      step: f.step,
      unit: f.unit || '',
      ...(f.options ? { options: [...f.options] } : {}),
      start: f.start,
      value: values[i],
      formatted: fmt(f, values[i]),
    }));
    const solved_by = (c.solvedBy || [])
      .map((sid) => byId.get(sid))
      .filter(Boolean)
      .map(ref);
    const contrasts = (c.discovery?.contrasts || [])
      .map(([otherId, difference, use_this, use_other]) => {
        const other = byId.get(otherId);
        return other
          ? {
              id: other.id,
              title: other.title,
              difference,
              use_this,
              use_other,
              md_url: conceptMdUrl(other.id),
            }
          : null;
      })
      .filter(Boolean);
    const compare = (c.discovery?.compare || [])
      .map((cid) => byId.get(cid))
      .filter(Boolean)
      .map(ref);
    return {
      id: c.id,
      title: c.title,
      area: c.area,
      discipline: data.disciplines[c.area]?.[0] || c.area,
      topic: c.topic,
      kind: c.kind || 'concept',
      description: c.description,
      definition: c.definition,
      apply: c.apply,
      aliases: c.aliases ? [...c.aliases] : [],
      stack: stackNote ? stackKey : 'generic',
      fields,
      prompt,
      solved_by,
      contrasts,
      compare,
      check: c.check,
      url: conceptUrl(c.id),
      md_url: conceptMdUrl(c.id),
    };
  }

  function compare(idA, idB) {
    const a = resolveConcept(idA);
    const b = resolveConcept(idB);
    if (!a || !b) {
      return {
        a: a ? summary(a) : null,
        b: b ? summary(b) : null,
        curated: null,
        shared_area: false,
        shared_topic: false,
      };
    }
    let curated = null;
    for (const pair of contrastPairs || []) {
      if (pair.a === a.id && pair.b === b.id) {
        curated = { difference: pair.difference, use_a: pair.useA, use_b: pair.useB };
        break;
      }
      if (pair.a === b.id && pair.b === a.id) {
        curated = { difference: pair.difference, use_a: pair.useB, use_b: pair.useA };
        break;
      }
    }
    return {
      a: summary(a),
      b: summary(b),
      curated,
      shared_area: a.area === b.area,
      shared_topic: a.topic === b.topic,
    };
  }

  function translate(rawPrompt) {
    const input = String(rawPrompt ?? '').trim();
    if (!input) return { input: '', concepts: [], upgraded_prompt: '' };

    const { positive, exclusions, excluded, remedies } = getRanker().intent(data.concepts, input);
    const seen = new Map();
    const add = (item) => {
      if (!item || seen.size >= 8 || seen.has(item.id)) return;
      const concept = byId.get(item.id);
      if (!concept || excluded.has(concept)) return;
      if (
        concept.kind !== 'anti-pattern' &&
        exclusions.some((phrase) => {
          const term = normalize(phrase);
          return (
            term &&
            labs
              .get(item.id)
              .fields.some((field) => (' ' + normalize(field.name) + ' ').includes(' ' + term + ' '))
          );
        })
      )
        return;
      seen.set(item.id, concept);
    };
    remedies.forEach(add);
    const candidate = (hit, phrase) => {
      const exact =
        resolveConcept(phrase) ||
        resolveConcept(phrase.replace(/^(?:please )?(?:use|add|show|apply|include) (?:an? |the )?/i, ''));
      if (exact) return exact;
      const text = ' ' + normalize(phrase) + ' ';
      const named = hit.results.find((c) =>
        [c.title, ...c.aliases].some((name) => {
          const term = normalize(name);
          return term.includes(' ') && text.includes(' ' + term + ' ');
        }),
      );
      return named || hit.match;
    };

    const whole = search(input, { limit: 8 });
    if (whole.combination.length) {
      for (const item of whole.combination) add(item);
    } else {
      add(candidate(whole, positive));
    }

    const chunks = positive
      .split(CHUNK_SPLIT)
      .map((part) => part.replace(/^[\s,:-]+|[\s,:-]+$/g, '').trim())
      .filter((part) => part && part !== positive);

    for (const chunk of chunks) {
      if (seen.size >= 8) break;
      if (whole.combination.length && !/\b(?:avoid|prevent|stop|protect|fix)\b/i.test(chunk)) continue;
      const exact = resolveConcept(chunk);
      if (exact) {
        add(exact);
        continue;
      }
      if (chunk.split(/\s+/).length < 3) continue;
      const hit = search(chunk, { limit: 3 });
      if (hit.combination.length) {
        for (const item of hit.combination) add(item);
      } else {
        add(candidate(hit, chunk));
      }
    }

    const concepts = [...seen.values()].map((c) => {
      const lab = labs.get(c.id);
      return {
        ...summary(c),
        parameters: lab.fields.map((f) => ({ name: f.name, value: f.start, formatted: fmt(f, f.start) })),
        solved_by: (c.solvedBy || [])
          .map((sid) => byId.get(sid))
          .filter(Boolean)
          .map((x) => ({ id: x.id, title: x.title, url: conceptUrl(x.id), md_url: conceptMdUrl(x.id) })),
      };
    });

    const upgraded_prompt = [
      'Goal: ' + input,
      exclusions.length && 'Keep these out of the result: ' + exclusions.join(', ') + '.',
      concepts.length && 'Use these starting points only where they fit the goal and its constraints.',
      ...[...seen.values()].map((c) => examplePrompt(c, initial(c.id))),
    ]
      .filter(Boolean)
      .join('\n\n');

    return { input, concepts, upgraded_prompt };
  }

  function listDisciplines() {
    const byArea = new Map();
    for (const c of data.concepts) {
      let list = byArea.get(c.area);
      if (!list) byArea.set(c.area, (list = []));
      list.push(c);
    }
    return Object.entries(data.disciplines).map(([id, [name]]) => {
      const items = byArea.get(id) || [];
      return {
        id,
        name,
        count: items.length,
        topics: [...new Set(items.map((c) => c.topic))].sort(),
        url: origin + areaPath(id),
        md_url: origin + areaPath(id) + 'index.md',
      };
    });
  }

  function listConcepts({ area, kind, topic } = {}) {
    let items = data.concepts;
    if (area) {
      const areaKey = String(area).trim().toLowerCase();
      items = items.filter((c) => c.area === areaKey);
    }
    if (kind) {
      const kindKey = String(kind).trim().toLowerCase();
      items = items.filter((c) => (c.kind || 'concept') === kindKey);
    }
    if (topic) {
      const topicKey = String(topic).trim().toLowerCase();
      items = items.filter((c) => c.topic.toLowerCase() === topicKey);
    }
    return items.map((c) => ({
      id: c.id,
      title: c.title,
      area: c.area,
      topic: c.topic,
      kind: c.kind || 'concept',
      description: c.description,
    }));
  }

  return {
    data,
    byId,
    search,
    get,
    compare,
    translate,
    listDisciplines,
    listConcepts,
    skill: () => skillGuide(data),
    index: () => indexMarkdown(data),
  };
}

export function loadEngine() {
  if (!enginePromise) {
    enginePromise = initEngine().catch((err) => {
      enginePromise = null;
      throw err;
    });
  }
  return enginePromise;
}
