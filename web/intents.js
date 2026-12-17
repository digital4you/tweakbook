// Small groups of neighboring concepts let a reader narrow a broad request
// without replacing their words or changing the global discipline filter.
const visual = {
  Typography: 'type-scale font-pairing tracking leading line-length',
  Spacing: 'negative-space spacing-scale gutters gestalt-proximity',
  Colors: 'monochromatic-palette 60-30-10-balance analogous-colors text-contrast',
  Motion: 'spring-motion staggered-motion ease-in-and-out shared-element-transition',
  Lighting: 'three-point-lighting rim-lighting soft-particles ambient-occlusion',
};
const button = {
  Movement: 'spring-motion squash-and-stretch button-wiggle',
  Feedback: 'ripple-effect microinteractions optimistic-ui',
  Sound: 'click pop ding',
};
const sound = {
  Impacts: 'bonk thud bang boom impact-layers',
  Cartoon: 'boing pop bonk zap',
  Interfaces: 'ding click stinger',
  Space: 'spatial-audio reverb-zones ambient-soundscapes',
};
const action = {
  Impact: 'hitstop camera-shake juice impact-frame',
  Animation: 'anticipation squash-and-stretch follow-through',
  Audio: 'impact-layers thud bang',
  Timing: 'input-buffering responsive-controls coyote-time',
};
const reading = {
  Typography: 'leading line-length tracking font-pairing',
  Contrast: 'text-contrast value-hierarchy',
  Structure: 'information-hierarchy visual-hierarchy negative-space',
};
export function clarify(query, source, facet) {
  let groups;
  if (
    /\b(premium|luxury|expensive|professional|elegant|polished|cheap|high end|sleek)\b/.test(query) &&
    /\b(design|site|website|layout|brand|page|app|interface|ui|web|store|dashboard)\b/.test(query)
  )
    groups = visual;
  else if (
    /\b(button|cta|tap|click)\b/.test(query) &&
    /\b(alive|fun|playful|satisfying|interesting|feedback|delightful|responsive)\b/.test(query)
  )
    groups = button;
  else if (
    /\b(sounds|sfx|noises|audio)\b/.test(query) &&
    /\b(game|funny|interesting|cartoon|playful|interface|cool|better)\b/.test(query)
  )
    groups = sound;
  else if (
    /\b(combat|attack|attacks|game|punch|hits)\b/.test(query) &&
    /\b(feel|punchy|punchier|satisfying|juice|weight|heavy|stronger)\b/.test(query)
  )
    groups = action;
  else if (
    /\b(read|readable|legible|readability)\b/.test(query) &&
    /\b(easy|easier|hard|difficult|more|better)\b/.test(query)
  )
    groups = reading;
  if (!groups) return;
  const byId = new Map(source.map((c) => [c.id, c]));
  const options = Object.entries(groups)
    .map(([k, ids]) => [
      k,
      ids
        .split(' ')
        .map((id) => byId.get(id))
        .filter(Boolean),
    ])
    .filter(([, items]) => items.length);
  if (!options.length) return;
  const active = options.find(([name]) => name === facet);
  const items = active?.[1] || [...new Set(options.flatMap(([, list]) => list))];
  const first =
    groups === button
      ? 'spring-motion squash-and-stretch ripple-effect'
      : groups === action
        ? 'hitstop camera-shake juice'
        : groups === sound
          ? 'bonk boing whoosh'
          : null;
  const choices =
    !active && first
      ? first
          .split(' ')
          .map((id) => byId.get(id))
          .filter(Boolean)
      : options.map(([, list]) => list[0]);
  const previews = (active ? items : choices).slice(0, 3);
  return {
    items: [...new Set([...previews, ...items])],
    previews,
    facets: options.map(([name]) => name),
    active: active?.[0],
    match: null,
  };
}

// Some phrases imply multiple compatible changes without an explicit "and".
// Keep direction and timing words intact when matching these clauses.
const cues = [
  [
    'glassmorphism',
    /\b(glassy|glassmorphism|frosted|glass)\b/,
    /\b(panel|bar|navigation|menu|header|navbar|ui|overlay|card|toolbar)\b/,
  ],
  [
    'floating-navigation',
    /\b(float|floating|hovering|detached)\b/,
    /\b(nav|bar|menu|header|navigation|navbar)\b/,
  ],
  ['sticky-navigation', /\b(pin|pinned|fixed|stick|sticky)\b/, /\b(menu|header|nav|navigation|navbar|bar)\b/],
  [
    'scroll-linked-motion',
    /\b(scroll|scrolls|scrolling)\b/,
    /\b(shrink|shrinks|small|smaller|collapse|collapses|progress|link|linked|resize|resizes|compress|grow|grows)\b/,
  ],
  ['parallax-scrolling', /\bparallax\b/, /\b(background|foreground|scroll|scrolling|layers)\b/],
  ['spatial-audio', /\b(3d|directional|position|spatial)\b/, /\b(footsteps|sound|audio|voices)\b/],
  ['sidechain-ducking', /\b(duck|ducks|ducking|dip|dips)\b/, /\b(music|backing|track|volume)\b/],
  [
    'spring-motion',
    /\b(spring|springs|springy|rebounds?|elastic|bounce|bounces)\b/,
    /\b(back|settle|settles|motion|animation|bounce|effect|click|press|button|scrolling|elastic|spring)\b/,
  ],
  ['ripple-effect', /\bripples?\b/, /\b(click|touch|button|tap|press)\b/],
  [
    'staggered-motion',
    /\b(sequence|one by one|stagger|cascade|sequentially)\b/,
    /\b(appear|cards|reveal|items|list|entrance)\b/,
  ],
  ['coyote-time', /\b(after|late)\b/, /\b(platform|ledge|edge)\b/],
  ['input-buffering', /\b(before|early)\b/, /\b(landing|land|lands|ground)\b/],
  ['camera-shake', /\b(shake|shakes|jolt)\b/, /\b(screen|camera|view)\b/],
  ['hitstop', /\b(freeze|pause)\b/, /\b(impact|hit|contact)\b/],
  ['layout-shift', /\b(jump|jumps|shift|moves|shifts)\b/, /\b(page|layout|content)\b/],
  ['skeleton-loading', /\b(placeholders?|skeletons?)\b/, /\b(loading|load|images|cards|content)\b/],
];
export function combine(source, query, names, rank) {
  if (query.split(' ').length < 4) return [];
  const ids = new Map(source.map((c) => [c.id, c])),
    found = new Set();
  const take = (id) => {
    if (ids.has(id)) found.add(ids.get(id));
  };
  for (const [id, a, b] of cues) if (a.test(query) && b.test(query)) take(id);
  const clauses = query
    .split(/\b(?:and|plus|then|along with|together with|as well as|next to|followed by|with a)\b/)
    .map((s) => s.trim())
    .filter(Boolean);
  if (clauses.length > 1 && clauses.length <= 5) {
    for (const clause of clauses) {
      const exact = source.filter((c) =>
        [names.get(c).title, ...names.get(c).aliases].some(
          (name) =>
            (name.includes(' ') || (c.topic === 'Sound effects' && name !== 'click')) &&
            (' ' + clause + ' ').includes(' ' + name + ' '),
        ),
      );
      if (exact.length) {
        const best = exact.sort((a, b) => names.get(b).title.length - names.get(a).title.length)[0];
        if (
          ![...found].some(
            (c) =>
              c === best || (c.discovery.compare.includes(best.id) && clause.includes(names.get(c).title)),
          )
        )
          take(best.id);
        continue;
      }
      if (
        found.size &&
        cues.some(([id, a, b]) => found.has(ids.get(id)) && (a.test(clause) || b.test(clause)))
      )
        continue;
      const first = rank(clause);
      if (first) take(first.id);
    }
  }
  return found.size >= 2 ? [...found].slice(0, 5) : [];
}
