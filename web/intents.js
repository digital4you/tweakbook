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
const seo = {
  Crawling: 'robots-txt xml-sitemap canonical-url noindex-directive http-redirects',
  'On-page': 'title-tag meta-description search-intent heading-hierarchy internal-linking',
  Structured: 'structured-data open-graph-tags rich-snippets breadcrumb-markup',
  Vitals: 'largest-contentful-paint interaction-to-next-paint cumulative-layout-shift time-to-first-byte',
  'AI search': 'llms-txt answer-first-formatting e-e-a-t',
};
const webcss = {
  Layout: 'flexbox-alignment css-grid-tracks container-queries css-subgrid stacking-context',
  Units: 'fluid-typography viewport-units safe-area-insets logical-properties',
  Cascade: 'css-specificity cascade-layers css-custom-properties box-model',
  Modern: 'anchor-positioning popover-api view-transitions-api overscroll-behavior',
  Performance: 'paint-vs-composite layout-thrashing list-virtualization css-containment',
};
const secnet = {
  Auth: 'authentication-vs-authorization session-cookies-vs-jwt oauth-2-0-pkce passkeys-webauthn row-level-security',
  Vulnerabilities: 'sql-injection cross-site-scripting csrf-protection idor-vulnerability server-side-request-forgery',
  Crypto: 'hashing-vs-encryption slow-password-hashing hmac-signature authenticated-encryption tls-handshake',
  HTTP: 'cache-control-headers etag-conditional-requests http-methods http-1-1-vs-http-2-vs-http-3 webhooks-vs-polling',
  Networking: 'dns-resolution tcp-vs-udp polling-vs-sse-vs-websockets reverse-proxy-cdn mutual-tls',
};
const gamedev = {
  Netcode: 'client-side-prediction server-reconciliation rollback-netcode lag-compensation entity-interpolation',
  Engine: 'entity-component-system object-pooling fixed-timestep-loop continuous-collision-detection navigation-mesh',
  Combat: 'frame-data hitstun-and-blockstun camera-trauma aim-assist diegetic-ui',
  '3D artifacts': 'z-fighting shadow-acne peter-panning premultiplied-alpha srgb-vs-linear-workflow',
  Math: 'dot-product cross-product exponential-damp quaternions-vs-euler-angles signed-distance-field',
};
const aesthetics = {
  Modern: 'neo-brutalism bento-ui liquid-glass aurora-ui flat-design',
  Tactile: 'neumorphism claymorphism skeuomorphism tactile-hardware-ui squircle',
  Retro: 'terminal-crt-aesthetic frutiger-aero y2k-aesthetic synthwave vaporwave',
  Futurist: 'cyberpunk-ui solarpunk blueprint-schematic grainy-gradient',
  Editorial: 'swiss-typographic-style bauhaus-style art-deco memphis-design japandi',
};
const growth = {
  Copy: 'value-proposition aida-framework pas-framework features-vs-benefits-vs-outcomes message-match',
  Persuasion: 'social-proof risk-reversal cta-hierarchy loss-aversion',
  Pricing: 'decoy-effect price-anchoring paywall-timing pricing-comparison',
  Metrics: 'aarrr-pirate-metrics growth-loops-vs-funnels ltv-to-cac-ratio net-dollar-retention',
  'Dark patterns': 'roach-motel confirmshaming drip-pricing forced-continuity positive-friction',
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
  else if (
    /\b(seo|google|search engine|search engines|ranking|rankings|organic traffic|discoverable)\b/.test(
      query,
    ) &&
    /\b(improve|better|fix|higher|boost|optimize|showing|appear|rank|audit|help)\b/.test(query)
  )
    groups = seo;
  else if (
    /\b(css|stylesheet|frontend|web app|webapp|browser|dom)\b/.test(query) &&
    /\b(fix|faster|better|improve|modern|clean|broken|responsive|speed|optimize|layout)\b/.test(query)
  )
    groups = webcss;
  else if (
    /\b(security|secure|harden|auth|authentication|login|api|http|network|networking)\b/.test(query) &&
    /\b(improve|better|fix|secure|harden|protect|checklist|audit|vulnerabilities|safe)\b/.test(query)
  )
    groups = secnet;
  else if (
    /\b(netcode|multiplayer|game engine|gamedev|game dev|3d artifact|shader bug|physics bug)\b/.test(
      query,
    ) &&
    /\b(fix|improve|better|sync|lag|debug|smooth|build|architecture)\b/.test(query)
  )
    groups = gamedev;
  else if (
    /\b(aesthetic|aesthetics|visual style|ui style|design style|vibe|theme)\b/.test(query) &&
    /\b(pick|choose|retro|modern|bold|minimal|glass|neon|ui|website|app|card)\b/.test(query)
  )
    groups = aesthetics;
  else if (
    /\b(landing page|pricing|copywriting|conversion|conversions|signup|signups|saas|churn|dark pattern|dark patterns)\b/.test(
      query,
    ) &&
    /\b(improve|better|increase|boost|higher|fix|write|copy|convert|avoid|metrics)\b/.test(query)
  )
    groups = growth;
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
    /\b(sequence|one by one|one after another|stagger|cascade|sequentially)\b/,
    /\b(appear|fade|cards|reveal|items|list|entrance)\b/,
  ],
  ['coyote-time', /\b(after|late)\b/, /\b(platform|ledge|edge)\b/],
  ['input-buffering', /\b(before|early)\b/, /\b(landing|land|lands|ground)\b/],
  ['camera-shake', /\b(shake|shakes|jolt)\b/, /\b(screen|camera|view)\b/],
  ['hitstop', /\b(freeze|pause)\b/, /\b(impact|hit|contact)\b/],
  ['layout-shift', /\b(jump|jumps|shift|moves|shifts)\b/, /\b(page|layout|content)\b/],
  ['skeleton-loading', /\b(placeholders?|skeletons?)\b/, /\b(loading|load|images|cards|content)\b/],
  ['canonical-url', /\b(canonical|duplicate)\b/, /\b(url|urls|sort|filter|page|pages|google)\b/],
  ['structured-data', /\b(schema|json ld|structured data)\b/, /\b(markup|snippet|snippets|product|article|faq|google|seo)\b/],
  ['noindex-directive', /\b(noindex|deindex|hide)\b/, /\b(google|search|index|crawl)\b/],
  ['open-graph-tags', /\b(open graph|og image|share card|link preview)\b/, /\b(social|twitter|slack|card|image|meta)\b/],
  ['stacking-context', /\b(z index|z-index|stacking)\b/, /\b(stuck|behind|trapped|under|above|working|overlay|modal)\b/],
  ['overscroll-behavior', /\b(scroll|scrolling|overscroll)\b/, /\b(chaining|overscroll|bleeds?|behind a modal|behind the modal|drawer)\b/],
  ['list-virtualization', /\b(thousands|10000|10k|virtualize|virtual|windowing)\b/, /\b(list|rows|table|feed|scroll|items)\b/],
  ['cors-preflight', /\b(cors|cross origin|preflight|options)\b/, /\b(error|blocked|request|api|fetch|header)\b/],
  ['sql-injection', /\b(sql|sqli|database)\b/, /\b(injection|inject|escaped|parameterized)\b/],
  ['cross-site-scripting', /\b(xss|cross site scripting|innerhtml)\b/, /\b(script|attack|escape|inject|sanitize|html)\b/],
  ['csrf-protection', /\b(csrf|cross site request forgery|samesite)\b/, /\b(token|form|cookie|attack|protect|forged)\b/],
  ['session-cookies-vs-jwt', /\b(jwt|json web token)\b/, /\b(session|cookie|cookies|revoke|stateless|auth)\b/],
  ['row-level-security', /\b(rls|row level|multi tenant|multitenant)\b/, /\b(tenant|tenants|isolation|security|leak|database)\b/],
  ['polling-vs-sse-vs-websockets', /\b(sse|server sent events|long polling)\b/, /\b(websocket|websockets|polling|realtime|stream)\b/],
  ['z-fighting', /\b(z fighting|z-fighting|coplanar)\b/, /\b(flicker|flickering|mesh|surface|depth|overlap|polygon|planes?)\b/],
  ['shadow-acne', /\b(shadow|shadows)\b/, /\b(acne|stripes|striped|striping|banding|self shadowing)\b/],
  ['premultiplied-alpha', /\b(premultiplied|straight alpha|dark fringe|dark halo)\b/, /\b(alpha|sprite|png|blend|edge|edges|transparent)\b/],
  ['rollback-netcode', /\b(rollback|ggpo)\b/, /\b(netcode|fighting|multiplayer|lag|ping|input|frames?)\b/],
  ['client-side-prediction', /\b(prediction|predict)\b/, /\b(client|multiplayer|netcode|lag|ping|movement|reconciliation)\b/],
  ['collision-tunneling', /\b(tunnel|tunneling|pass through)\b/, /\b(wall|walls|bullet|fast|collision|collider|physics|ccd)\b/],
  ['gimbal-lock', /\b(gimbal|euler)\b/, /\b(lock|locked|rotation|axis|quaternion|spin|flip)\b/],
  ['neo-brutalism', /\b(neo brutalism|neubrutalism|brutalist)\b/, /\b(ui|card|design|style|border|shadow|button)\b/],
  ['neumorphism', /\b(neumorphism|neumorphic|soft ui)\b/, /\b(ui|card|design|style|shadow|button|extruded)\b/],
  ['bento-ui', /\b(bento)\b/, /\b(grid|ui|layout|cards?|dashboard|tiles?|style)\b/],
  ['liquid-glass', /\b(liquid glass)\b/, /\b(ui|card|refract|style|design|apple|ios|frosted|button)\b/],
  ['confirmshaming', /\b(confirmshaming|guilt trip)\b/, /\b(popup|modal|button|decline|opt out|dark pattern|copy)\b/],
  ['roach-motel', /\b(roach motel|hard to cancel)\b/, /\b(cancel|subscription|signup|dark pattern|unsubscribe|account)\b/],
];
export function cueIds(query) {
  return cues.filter(([, a, b]) => a.test(query) && b.test(query)).map(([id]) => id);
}
export function combine(source, query, names, rank) {
  if (query.split(' ').length < 4) return [];
  const ids = new Map(source.map((c) => [c.id, c])),
    found = new Set();
  const take = (id) => {
    if (ids.has(id)) found.add(ids.get(id));
  };
  for (const id of cueIds(query)) take(id);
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
