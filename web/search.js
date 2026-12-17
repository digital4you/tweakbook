import { clarify, combine, cueIds } from './intents.js';
import soundCategories from './explorations/ucs.json';
export const normalize = (s) =>
  s
    .toLowerCase()
    .replace(/\ba\*/g, 'a star ')
    .normalize('NFKD')
    .replace(/\p{M}/gu, '')
    .replace(/[’']/g, '')
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim();

// Keep punctuation until the scope of an exclusion is known. In a list,
// "and" continues an exclusion unless a new instruction follows it.
function splitIntent(input) {
  const marker =
    /\b(?:without|avoid(?:ing)?|no(?!\s+(?:more|longer)\b)|never|do not|don['’]?t|not(?!\s+only\b)|disable|turn off|skip|exclude|remove|instead of|except for)\b/i;
  if (!marker.test(input)) return { positive: input, exclusions: [] };
  const positive = [],
    exclusions = [];
  for (const clause of input.split(
    /[;!?\n]+|[.,](?!\d)|\b(?:but|then|instead use|and (?=(?:use|add|keep|make|show|include|enable|apply|give|let|allow)\b))\b/i,
  )) {
    const [head, ...rest] = clause.split(marker);
    if (head.trim()) positive.push(head.trim());
    for (const part of rest) {
      for (const term of part.split(/\b(?:or|and|nor)\b/i)) {
        const phrase = term
          .trim()
          .replace(/^(?:(?:use|using|add|adding|include|show|enable|apply|want|any|a|an|the)\s+)+/i, '');
        if (phrase && !/^(?:a|an|the|any)$/i.test(phrase)) exclusions.push(phrase);
      }
    }
  }
  return { positive: positive.join(', '), exclusions };
}

const categoryNames = new Set(
  soundCategories.flatMap(([code, group, type]) => [normalize(code), normalize(group + ' ' + type)]),
);
const filler = new Set(
  (
    'a an the to is am are was were be being do does did dont doesnt didnt ' +
    'i me my mine im we our you your it its he she they them this that these those there ' +
    'for of on at in as by with from and or but about into out up so can cant could would should ' +
    'how what whats why which where when while if then than please get gets got want need like make ' +
    'help show feel feels look looks just call called thing things name term effect known people ' +
    'very too really more much some something stuff have has had still keep keeps'
  ).split(' '),
);

// Normalize common ways of describing the same thing. Keep meaningful distinctions
// (before vs after, one vs all) for queries such as early and late jumps.
const forms = new Map();
for (const group of [
  'photo photograph photos photographs picture pictures image images',
  'hallucination hallucinate hallucinations hallucinating hallucinates',
  'element elements items item',
  'website site webpage page pages websites',
  'app application apps',
  'layout layouts',
  'ai model llm chatbot gpt chatgpt',
  'agent assistant agents bot bots assistants',
  'screen screens display displays',
  'screenshot screenshots screengrab screencaps',
  'recording recordings',
  'detect detects detecting detection',
  'interrupt interrupts interrupting interrupted interruption',
  'finish finishes finished finishing',
  'delete deleting deletes deleted deletion',
  'memory ram',
  'cut cuts cutting',
  'pause pauses pausing paused',
  'heard hear hearing',
  'answer reply replies response answers responses',
  'button buttons btn',
  'cursor pointer mouse',
  'move moving moves moved movement movements motion',
  'change changing changes changed',
  'shift shifts shifting shifted',
  'jump jumps jumped jumping',
  'type typing typed types',
  'key keystroke keystrokes keypress keypresses keys',
  'run runs running fired firing fires trigger triggers triggered triggering',
  'press pressing presses pressed',
  'search searching searches searched',
  'replace replacing replaces replaced overwrite overwrites overwriting',
  'slow slower slowly sluggish laggy',
  'fast faster quickly quick',
  'return returns returning returned',
  'ask asking asks asked',
  'edit editing edits edited',
  'file files',
  'clutter cluttered crowded busy messy',
  'cramped tight tightly squished squeezed packed',
  'gap gaps space spaces spaced spacing',
  'letter letters',
  'blurry blur blurred blurring fuzzy',
  'focus focused focussed',
  'send sent sends sending',
  'spam spammed spamming',
  'toward towards',
  'make made making makes',
  'delay delays delayed delaying wait waiting waits',
  'color colors colour colours',
  'center centered centre centred',
  'grey gray',
  'size sizes sizing',
  'small smaller tiny little',
  'large larger big bigger huge',
  'number numbers digit digits numerals',
  'animate animates animated animation animations animating',
  'smooth smoothly smoother fluid',
  'background backgrounds backdrop',
  'appear appearing appears appeared reveal reveals enter entrance entrances',
  'bounce bounces bouncing bouncy springy',
  'fade fading fades faded',
  'swipe swiping swipes',
  'line lines',
  'load loads loading loaded',
  'ledge ledges edge edges',
  'leave leaves leaving',
  'stop stops stopped stopping prevent prevents avoid avoiding',
  'walk walks walking',
  'land landing lands',
  'switch switching switches',
  'limit limits limiting',
  'error errors mistakes mistake',
  'talk talks talking speak speaking speaks speech',
  'quiet quieter lower softer',
  'loud louder noisy',
  'write writing written writes',
  'word words wording',
  'repeat repeated repeating repeats',
  'tap tapped taps tapping',
  'wiggle wiggles wobble wobbles wiggling jiggle',
  'card cards',
  'appear arrive arrival arriving arrives enters',
  'push pushes pushed pushing',
  'human natural naturally lifelike',
  'cancel cancels cancelled canceled cancellation cancelling',
  'debounce debouncing debounced',
  'sound sounds noise noises',
  'important importance',
  'scroll scrolling scrolled scrolls',
  'equal equally same',
  'turn turning turns',
  'click clicks clicking clicked',
  'drag dragging drags dragged',
  'save saves saving saved',
  'draw drawing draws drawn',
  'prompt prompts prompting',
  'proof evidence',
  'fact facts factual',
  'crawler crawlers googlebot spider',
  'index indexing indexed',
  'redirect redirects redirecting redirection',
  'snippet snippets preview previews',
  'canonical canonicalize canonicalization',
  'slip slips slipping slide slides sliding',
  'shove shoves shoving',
  'flip flips flipping invert inverted',
  'pivot pivots pivoting swivel',
  'tint tints',
  'compress compresses compressing',
  'overflow overflows overflowing',
  'hydrate hydrating hydrated hydration',
  'virtualize virtualizing virtualized virtualization',
  'flexbox flex',
  'popover popovers',
  'encrypt encryption encrypted decrypt decryption',
  'hash hashing hashed',
  'phish phishing',
  'cookie cookies',
  'webhook webhooks',
  'subdomain subdomains',
  'subnet subnetting subnets',
  'revoke revoking revoked revocation',
  'rollback rollbacks',
  'desync desynced desyncing desynchronize',
  'tunneling tunnel tunnels',
  'reconcile reconciles reconciling reconciliation',
  'quaternion quaternions',
  'substep substeps substepping',
  'dither dithered dithering',
  'shader shaders',
  'flicker flickers flickering',
  'quadtree quadtrees',
  'brutalist brutalism neubrutalism',
  'neumorphic neumorphism',
  'claymorphic claymorphism',
  'skeuomorphic skeuomorphism',
  'squircle squircles superellipse',
  'paywall paywalls',
  'upsell upsells upselling',
  'copywriting copywriter',
  'churn churns churning churned',
  'funnel funnels',
  'decoy decoys',
]) {
  const [base, ...others] = group.split(' ');
  for (const word of others) forms.set(word, base);
}
function terms(s) {
  const words = s
    .replace(/\bone (by one|after (the other|another))\b/g, 'one sequence')
    .split(' ')
    .filter((w) => w && !filler.has(w));
  return [
    ...new Set(
      words.map((w) => forms.get(w) ?? (w.length > 4 && !w.endsWith('ss') ? w.replace(/s$/, '') : w)),
    ),
  ];
}

// One insertion, deletion, substitution or adjacent transposition.
function near(word, other) {
  if (Math.abs(word.length - other.length) > 1) return false;
  if (word.length < other.length) return near(other, word);
  let i = 0;
  while (i < other.length && word[i] === other[i]) i++;
  if (word.length !== other.length) return word.slice(i + 1) === other.slice(i);
  return (
    word.slice(i + 1) === other.slice(i + 1) ||
    (word[i] === other[i + 1] && word[i + 1] === other[i] && word.slice(i + 2) === other.slice(i + 2))
  );
}

// Titles, descriptions and tags are intentional search terms. A passing
// mention in a check or a resource title should carry much less weight.
const titleWeight = 9,
  tagWeight = 6;
export function createSearch({ concepts, disciplines, resources, sheets }, model) {
  const tools = new Map(resources.map((r) => [normalize(r.title).replaceAll(' ', ''), r]));
  const library = new Map(resources.map((r) => [r.id, r.title]));
  const names = new Map(),
    postings = new Map(),
    titleWords = new Set();
  const add = (c, text, weight) => {
    if (!text) return;
    for (const word of terms(normalize(text))) {
      if (weight === titleWeight) titleWords.add(word);
      if (!postings.has(word)) postings.set(word, new Map());
      const matches = postings.get(word);
      matches.set(c, Math.max(weight, matches.get(c) ?? 0));
    }
  };
  for (const c of [...concepts, ...resources, ...sheets]) {
    const title = normalize(c.title),
      aliases = (c.aliases || []).map(normalize);
    names.set(c, {
      title,
      aliases,
      phrase: normalize(c.description || ''),
      alternative: normalize(c.query || ''),
    });
    add(c, [title, ...aliases].join(' '), titleWeight);
    add(c, c.description, 8);
    add(c, c.query, 8);
    if (c.discovery) {
      add(c, c.discovery.phrases.slice(1).join(' '), 5);
      add(c, c.discovery.traits, 5);
      add(c, c.discovery.uses, 4);
      add(c, c.discovery.problem, 5);
    }
    if (c.kind === 'anti-pattern') add(c, 'anti-pattern antipattern pitfall smell', 4);
    add(c, c.tags, tagWeight);
    add(
      c,
      [c.topic, disciplines[c.area]?.[0], c.url, ...(c.resources || []).map((id) => library.get(id))].join(
        ' ',
      ),
      4,
    );
    add(c, c.definition, 4);
    add(c, [c.apply, c.check].join(' '), 2);
  }
  function lookup(word) {
    if (postings.has(word)) return postings.get(word);
    if (word.length < 5 || word.length > 30) return;
    for (const [candidate, root] of forms)
      if (titleWords.has(root) && near(word, candidate)) return postings.get(root);
    for (const candidate of titleWords) if (near(word, candidate)) return postings.get(candidate);
  }
  function rank(source, query, facet = '', part = false) {
    const words = terms(query).slice(0, 32);
    const tool = tools.get(query.replaceAll(' ', ''));
    const natural = !!source[0]?.area && !tool && query.includes(' ') && words.length > 0;
    const similarity = natural && model?.(query);
    const hits = new Map();
    for (const word of words) {
      const matches = lookup(word);
      if (!matches) continue;
      const rarity = Math.log(1 + concepts.length / matches.size);
      for (const [item, weight] of matches) {
        let hit = hits.get(item);
        if (!hit) hits.set(item, (hit = { score: 0, count: 0, strong: 0 }));
        hit.score += weight * rarity;
        hit.count++;
        if (weight >= tagWeight) hit.strong++;
      }
    }
    const ranked = [];
    // Allow extra words in a sentence but avoid guesses based on one word.
    const minimum = Math.min(words.length, Math.max(2, Math.ceil(words.length * 0.4)));
    for (const item of source) {
      const { title, aliases, phrase, alternative } = names.get(item);
      const hit = hits.get(item);
      // Literal lookups always precede word matches, regardless of query length.
      let priority = 0;
      if (title === query) priority = 6;
      else if (aliases.includes(query)) priority = 5;
      else if (item.id === 'sound-effect-naming' && categoryNames.has(query)) priority = 3;
      else if (tool && item.resources) {
        if (!item.resources.includes(tool.id)) continue;
        priority = 4;
      } else if (phrase === query || (alternative && alternative === query)) priority = 3;
      else if (title.startsWith(query) || aliases.some((a) => a.startsWith(query))) priority = 2;
      else if (title.includes(' ' + query)) priority = 1;
      const cosine = similarity ? similarity.get(item) || 0 : 0;
      const relevant = hit && hit.count >= minimum && (hit.strong || hit.count === words.length);
      if (!priority && !relevant && cosine < (hit?.count >= 1 ? 0.37 : 0.49)) continue;
      let score = hit ? hit.score * (1 + hit.count / words.length) + hit.strong * 5 : 0;
      if (similarity) score = score * 0.55 + Math.max(0, cosine - 0.2) * 226;
      if (phrase.includes(query) || alternative.includes(query)) score += 20;
      ranked.push({ item, score, hit, priority, cosine });
    }
    // Keep curated order among matching title prefixes. A single letter
    // shouldn't push a visible preview out of the first page of results.
    ranked.sort((a, b) => b.priority - a.priority || (a.priority ? 0 : b.score - a.score));
    const best = ranked[0];
    const literal = best?.priority >= 3;
    if (natural && !literal && !part) {
      const sounds = source.filter((c) => c.topic === 'Sound effects' && words.includes(names.get(c).title));
      if (sounds.length > 1 && sounds.length === words.length)
        return { items: sounds, previews: sounds.slice(0, 3), match: null };
      const broad = clarify(query, source, facet);
      if (broad) return broad;
    }
    const describe =
      best?.item.area &&
      !tool &&
      (best.priority === 3 ||
        (best.priority === 0 &&
          (best.cosine >= 0.45 || (best.hit?.strong && best.hit.count >= Math.max(2, words.length * 0.5)))));
    const cutoff = describe ? best.score * 0.43 : 0;
    const items = ranked.filter((r) => r.priority || r.score >= cutoff).map((r) => r.item);
    if (part)
      return literal ||
        best?.cosine > 0.51 ||
        (best?.hit?.strong && best.hit.count >= Math.max(1, words.length * 0.66))
        ? best.item
        : null;
    if (!literal && natural) {
      const combination = combine(source, query, names, (s) => rank(source, s, '', true));
      if (combination.length)
        return {
          items: [...new Set([...combination, ...items])],
          combination,
          previews: combination.slice(0, 3),
          match: null,
        };
    }
    const plausible = natural && best?.priority === 0;
    let previews = best?.priority === 3 ? [best.item] : [];
    if (plausible) {
      const related = best.item.discovery?.compare || [];
      previews = items
        .filter((c) => c === best.item || c.area === best.item.area || related.includes(c.id))
        .slice(0, 3);
    }
    return { items, match: describe ? best.item : null, previews };
  }
  function intent(source, raw) {
    const query = normalize(raw);
    const split = splitIntent(raw);
    const excluded = new Set(),
      remedies = new Set();
    const unchanged = { positive: raw, exclusions: [], excluded, remedies };
    if (
      !split.exclusions.length ||
      source.some((c) => {
        const n = names.get(c);
        return (
          n.title === query || n.aliases.includes(query) || n.phrase === query || n.alternative === query
        );
      })
    )
      return unchanged;
    for (const phrase of split.exclusions) {
      const term = normalize(phrase).replace(/\b(effects|animations|ripples|springs)\b/g, (word) =>
        word.slice(0, -1),
      );
      const broadMotion = /^(animation|motion|movement)$/.test(term);
      const text = ' ' + term + ' ';
      for (const c of source) {
        const { title, aliases } = names.get(c);
        const named = [title, ...aliases].some(
          (name) => name === term || (name.includes(' ') && text.includes(' ' + name + ' ')),
        );
        const effect =
          (c.id === 'parallax-scrolling' && /\bparallax\b/.test(term)) ||
          (c.id === 'ripple-effect' && /\bripple\b/.test(term)) ||
          (c.id === 'tracking' && /\bletters?\b/.test(term) && /\b(spacing|spaced|apart)\b/.test(term)) ||
          (c.id === 'spring-motion' && /\b(spring|springy|bounce)\b/.test(term));
        const motion =
          c.area === 'motion' || ['ripple-effect', 'parallax-scrolling', 'button-wiggle'].includes(c.id);
        if (!named && !effect && !(broadMotion && motion && c.id !== 'reduced-motion')) continue;
        if (c.kind === 'anti-pattern') remedies.add(c);
        else excluded.add(c);
      }
    }
    // A symptom like “avoid recalculating identical inputs” describes
    // a problem. The whole sentence helps locate a solution.
    if (
      !excluded.size &&
      !remedies.size &&
      !/\b(?:never|turn off|disable|don['’]?t use|do not use)\b/i.test(raw)
    )
      return unchanged;
    return { ...split, excluded, remedies };
  }
  function search(source, raw, facet = '') {
    const { positive, exclusions, excluded, remedies } = intent(source, raw);
    const remaining = normalize(positive);
    if (!exclusions.length) return rank(source, remaining, facet);
    const available = source.filter((c) => !excluded.has(c));
    // A noun left over after stripping a constraint is weak evidence.
    // Retain named effects and short phrases that express a specific action.
    const subject = remaining.replace(/^(?:please )?(?:use|add|show|apply|include) (?:an? |the )?/, '');
    const meaningful =
      terms(remaining).length >= 3 ||
      /\b(bigger|smaller|faster|slower|lighter|darker)\b/.test(remaining) ||
      cueIds(remaining).length ||
      available.some((c) => {
        const { title, aliases } = names.get(c);
        return title === subject || aliases.includes(subject);
      });
    const result = meaningful ? rank(available, remaining, facet) : { items: [], previews: [], match: null };
    if (!remedies.size) return result;
    const items = [...new Set([...remedies, ...result.items])];
    return { ...result, items, previews: items.slice(0, 3), match: result.match || items[0] };
  }
  search.intent = intent;
  search.useModel = (next) => {
    model = next;
  };
  return search;
}
