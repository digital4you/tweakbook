// Frequently confused concept pairs: a|b|difference|useA|useB.
// Keep difference to one crisp sentence (<= 110 chars) and useA/useB to short phrases (<= 70 chars).
const pairs = `
debouncing|throttling|Debouncing waits for a quiet pause after the last event; throttling runs at a steady cap during activity.|search boxes and validation after typing pauses|scroll, resize, or drag handlers firing continuously
kerning|tracking|Kerning adjusts the gap between one specific letter pair; tracking shifts spacing evenly across whole text.|fixing an awkward pair like AV in a logo or headline|opening or tightening a whole heading or caption
leading|tracking|Leading sets vertical distance between text baselines; tracking sets horizontal spacing between characters.|giving body lines room to breathe vertically|adjusting horizontal density of uppercase labels
coyote-time|input-buffering|Coyote time forgives a jump pressed just after leaving a ledge; input buffering queues one before landing.|letting runners jump a hair past a platform edge|honoring a jump pressed right before feet touch down
hitstop|camera-shake|Hitstop briefly freezes motion on impact; camera shake jolts the viewport frame to convey kinetic force.|making melee contact feel heavy and readable|selling explosions, slams, and heavy recoil
spring-motion|easing-curve|Springs respond to velocity and settle naturally without a fixed end; easing curves follow a set duration.|interruptible drags, toggles, and tactile physics|choreographed fades and timed transitions
sticky-navigation|floating-navigation|Sticky navigation locks flush to the viewport edge; floating navigation hovers detached with outer margins.|full-width headers or section bars on long pages|compact pill menus or contextual toolbars over canvas
optimistic-ui|skeleton-loading|Optimistic UI shows the expected change before saving; skeleton loading holds layout space while reading.|instant likes, toggles, and edits that rarely fail|initial page loads where real data is not known yet
progress-bar|meter-control|A progress bar tracks completion of an ongoing task; a meter displays a current measurement within a range.|uploads, exports, and multi-step jobs finishing|storage quota, battery level, or password strength
switch-control|radio-group|A switch flips one binary setting immediately; a radio group picks a single option from two or more choices.|instant on/off preferences like dark mode or alerts|choosing one mutually exclusive mode or plan
canonical-url|http-redirects|A canonical tag hints which duplicate URL to index; a redirect sends both users and crawlers to the target.|keeping accessible filter or tracking URLs consolidated|permanently moving a page or retiring an old URL
canonical-url|noindex-directive|Canonical merges duplicate pages into one preferred URL; noindex removes a page from search results entirely.|consolidating near-duplicate URLs and signals|keeping thank-you, admin, or private pages out of search
noindex-directive|robots-txt|Noindex tells crawlers to drop a crawled URL from the index; robots.txt blocks them from crawling it at all.|deindexing a page crawlers must still read first|saving crawl budget on useless directories or endpoints
largest-contentful-paint|time-to-first-byte|LCP measures when the main visible element finishes rendering; TTFB measures how fast the first byte arrives.|diagnosing slow hero images, fonts, or render blocking|diagnosing slow servers, queries, or cache misses
cumulative-layout-shift|layout-shift|A layout shift is one movement of visible content. CLS is the largest sum of unexpected shift scores in a session window during a visit.|scoring overall visual stability across a page visit|pinpointing one late element pushing text aside
internal-linking|backlink-profile|Internal links connect pages inside your own site; a backlink profile is links pointing in from other domains.|routing crawlers, readers, and authority within a site|measuring external trust, mentions, and referrals
xml-sitemap|crawl-depth|An XML sitemap lists URLs directly for crawlers; crawl depth counts clicks needed from the home page.|helping bots discover fresh, deep, or isolated URLs|keeping key pages reachable in just a few clicks
title-tag|meta-description|The title tag sets the clickable headline and directly aids ranking; the meta description summarizes it.|signaling page topic and primary query to search|writing compelling copy that earns more clicks
structured-data|open-graph-tags|Structured data tells search engines what a page means; Open Graph shapes how links preview on social apps.|unlocking rich snippets and machine-readable facts|shaping the title, summary, and image on shared cards
soft-404|orphan-pages|A soft 404 returns HTTP 200 for a missing page; an orphan page is real content with zero internal links.|catching empty pages pretending to load normally|finding live pages hidden from site navigation
exponential-backoff|jitter|Exponential backoff widens waits after failures; jitter adds randomness so clients do not retry in lockstep.|backing off steadily against an overloaded dependency|breaking up synchronized retry waves from many clients
circuit-breaker|bulkhead-isolation|A circuit breaker stops calls to a failing service fast; a bulkhead caps resources to isolate one caller.|failing fast while a downstream service recovers|preventing one slow feature from exhausting shared pools
token-bucket|leaky-bucket|Token bucket permits short bursts using saved tokens; leaky bucket drains queued work at one constant rate.|APIs that should absorb brief traffic spikes gracefully|smoothing uneven input into a strict steady output
fixed-window-rate-limiting|token-bucket|Fixed window resets quota at clock boundaries; token bucket refills smoothly to prevent double edge bursts.|simple coarse counters where boundary spikes are fine|fair rate limits without double-burst edge spikes
canary-release|blue-green-deployment|Canary shifts a small slice of traffic first to watch errors; blue-green flips all traffic between two stacks.|verifying risky changes on real users incrementally|instant full cutover with fast rollback to standby
eventual-consistency|linearizability|Eventual consistency converges after a delay; linearizability guarantees every read sees the latest write.|high availability across regions when brief lag is okay|balances, locks, and inventory requiring strict order
cache-aside|cache-stampede|Cache-aside loads missing keys into cache on demand; a cache stampede is many callers rebuilding one at once.|explicit application-level read caching with fallback|diagnosing load spikes when a popular key expires
memoization|dynamic-programming|Memoization caches results by input. Dynamic programming solves overlapping subproblems using a recurrence, either top-down with memoization or bottom-up with a table.|reusing results for repeated calls with the same inputs|defining subproblems, base cases and how to combine their answers
breadth-first-search|depth-first-search|BFS explores graphs layer by layer with a queue; DFS follows one branch to its end before backtracking.|shortest path in unweighted graphs or nearest neighbor|cycle checks, backtracking, and topological ordering
a-pathfinding|dijkstras-algorithm|A* adds a heuristic aiming toward one goal; Dijkstra expands uniformly to find shortest paths everywhere.|fast single-target navigation with an admissible guide|multi-target distance maps or graphs with no heuristic
a-pathfinding|greedy-best-first-search|A* balances distance traveled with estimated remaining cost; greedy best-first chases only the estimate.|guaranteed shortest paths with smart pruning|fast approximate paths where optimality is optional
parallel-sectioning|prompt-chaining|Parallel sectioning runs independent subtasks concurrently; prompt chaining feeds each output forward.|cutting latency when sections do not depend on each other|staged workflows where later steps need earlier outputs
few-shot-prompting|zero-shot-prompting|Few-shot prompting includes worked input-output examples; zero-shot relies on instructions alone.|pinning down tone, edge cases, or strict output format|simple, unambiguous requests where context is tight
retrieval-augmented-generation|source-grounding|RAG fetches external passages into context; source grounding ties each model claim back to cited evidence.|supplying fresh or private facts outside model weights|requiring traceable citations and curbing unsupported claims
closed-loop-control|open-loop-execution|Closed-loop reads feedback after each step to correct drift; open-loop executes a fixed sequence blindly.|noisy UIs or physical tasks where state can shift|fast, predictable sequences with reliable outcomes
plan-and-execute|react|Plan-and-execute drafts all steps upfront; ReAct alternates thinking, acting, and observing step by step.|structured multi-step tasks with stable goals|exploratory tasks where each result changes the plan
model-routing|model-cascades|Routing picks one model upfront from request signals; cascades try a cheap model first and escalate on doubt.|known task tiers when upfront classification is easy|cutting cost while keeping accuracy on hard edge cases
prefix-caching|kv-cache|KV cache stores attention state inside one run; prefix caching reuses a shared prompt start across calls.|shared system prompts or docs reused across many calls|avoiding recomputation token by token while decoding
semantic-vad|silero-vad|Semantic VAD weighs meaning and silence to judge turn end; Silero VAD detects raw acoustic speech energy.|knowing whether a speaker paused to think or finished|fast, low-latency frame-level speech start and stop
j-cut|l-cut|In a J-cut, the next scene’s audio enters before its video; in an L-cut, the prior audio trails into the next.|pulling viewers forward and building anticipation|letting a remark resonate over a reaction shot
dolly-in|zoom-shot|Dollying moves the camera physically, shifting parallax; zooming narrows the lens and magnifies evenly.|immersive approach where foreground separates from back|flattening depth or isolating a subject from afar
camera-pan|truck-shot|Panning pivots a stationary camera left or right; trucking slides the whole camera sideways with parallax.|scanning a scene or following motion from one spot|gliding past foreground objects to reveal space
depth-of-field|bokeh|Depth of field is how much depth stays acceptably sharp; bokeh is the visual quality of the blurred areas.|deciding whether background stays readable or soft|shaping specular discs and smooth out-of-focus rendering
anaphora|epistrophe|Anaphora repeats words at the start of successive clauses; epistrophe repeats them at the end.|building momentum and parallel rhythm upfront|hammering home a closing punchline or refrain
metaphor|simile|A metaphor states one thing is another directly; a simile compares them explicitly with like or as.|bold, compressed imagery with immediate fusion|softer, literal-friendly comparisons that flag resemblance
metonymy|synecdoche|Metonymy swaps a thing for a closely linked associate; synecdoche swaps a part for the whole, or vice versa.|shorthand via symbols like “the crown” or “the press”|concrete part-for-whole phrasing like “all hands”
lead-time|cycle-time|Lead time runs from initial request to delivery; cycle time measures only active work once started.|setting customer expectations on total wait time|spotting bottlenecks inside active execution
arithmetic-mean|median|The mean averages every value and pulls toward outliers; the median picks the middle value and resists skew.|symmetric measurements where totals matter|skewed data like income, latency, or home prices
standard-deviation|interquartile-range|Standard deviation measures spread around the mean; IQR spans the middle half and ignores extreme tails.|roughly bell-shaped data without heavy outliers|skewed distributions where tails distort variance
normal-mapping|displacement-mapping|Normal mapping fakes fine bumps by tilting shading normals; displacement actually moves mesh vertices.|crisp surface detail without raising geometry cost|close-up silhouettes and shadows that must truly protrude
shadow-mapping|ray-traced-shadows|Shadow mapping projects a depth texture from the light; ray-traced shadows trace rays directly to the source.|fast real-time shadows across many dynamic lights|razor-sharp contacts and physically accurate penumbras
rayleigh-scattering|mie-scattering|Rayleigh scatters short blue wavelengths from tiny gas molecules; Mie scatters all light forward off haze.|blue daytime skies and warm red-orange sunsets|haze, fog, clouds, and bright halos around the sun
tremolo|vibrato|Tremolo rhythmically modulates loudness (amplitude); vibrato rhythmically modulates pitch (frequency).|pulsing shimmer on guitar amps or synth pads|vocal warmth and expressive string pitch wobble
compression|sidechain-ducking|Compression tames a track using its own peaks; sidechain ducking lowers it whenever another signal plays.|evening out vocals, drums, or a full mix bus|carving space under a voiceover or punchy kick drum
reverb-pre-delay|early-reflections|Pre-delay inserts a quiet gap before reverb begins; early reflections are the first distinct wall bounces.|keeping a close vocal clear above a lush tail|conveying room size, width, and wall material
dependency-inversion|dependency-injection|Dependency inversion is the rule to depend on abstractions; dependency injection supplies them from outside.|decoupling high-level policy from concrete details|passing concrete collaborators for wiring and tests
complementary-colors|analogous-colors|Complementary hues sit opposite on the color wheel for punch; analogous hues sit side by side for harmony.|high-contrast accents and focal calls to action|calm, cohesive palettes and natural gradients
value-grouping|chroma-hierarchy|Value grouping merges light and dark tones into clear masses; chroma hierarchy guides eyes with saturation.|locking in composition readability in grayscale first|reserving vivid color solely for key focal points
clustered-forward-deferred-lighting|tiled-lighting|Clustered lighting bins lights by screen tile and depth slice; tiled lighting bins only by 2D screen tile.|dense 3D scenes with many overlapping depths|simpler views where depth discontinuities stay rare
cursor-pagination|pagination|Cursor pagination resumes from an ordered key without drift; classic pagination jumps to numbered pages.|live feeds and large tables where rows shift often|static catalogs where jumping to page 5 matters
flexbox-alignment|css-grid-tracks|Flexbox arranges items along one axis at a time; CSS Grid aligns rows and columns together on two tracks.|toolbars, nav bars, and wrapping groups of items|page shells, card matrices, and aligned rows and columns
box-model|margin-collapsing|The box model sizes content, padding, border, and margin; margin collapsing merges adjacent vertical margins.|computing total width and height with box-sizing|predicting why stacked block margins do not add up
stacking-context|popover-api|A stacking context scopes z-index inside a parent layer; the Popover API lifts overlays to the top layer.|debugging why a high z-index stays trapped behind siblings|menus, tooltips, and popovers that must sit above all UI
container-queries|responsive-composition|Container queries adapt a component to its parent’s size; responsive composition shifts the whole viewport.|reusable cards placed in both sidebars and main columns|page-level grids rearranging across phone and desktop
css-specificity|cascade-layers|Specificity scores selector weight; cascade layers rank whole rule groups before specificity is compared.|explaining why an ID selector overrides a class rule|keeping resets, libraries, and utilities in clear order
viewport-units|safe-area-insets|Viewport units measure the screen frame; safe-area insets measure space blocked by notches and home bars.|full-height heroes and panels sizing to the visible screen|padding sticky bars and edges clear of phone cutouts
text-wrapping|word-overflow|Text wrapping balances breaks between words; word overflow breaks or handles overly long unbroken strings.|preventing ragged headings and lonely last-line words|stopping long URLs or IDs from blowing out narrow cards
oklch-color-space|css-color-mix|OKLCH specifies perceptually uniform lightness, chroma, and hue; color-mix blends two colors at a ratio.|building palettes where hues share even perceived contrast|deriving hover tints, shades, and borders dynamically
view-transitions-api|shared-element-transition|View Transitions is the browser API animating state snapshots; shared-element is the morphing UX pattern.|implementing native cross-fades across route or DOM updates|designing a thumbnail smoothly expanding into a detail view
overscroll-behavior|rubber-banding|Overscroll behavior controls scroll chaining at edges; rubber-banding is the elastic bounce felt at a stop.|stopping a modal or drawer from scrolling the page behind|signaling a scroll boundary with tactile spring resistance
paint-vs-composite|layout-thrashing|Paint vs composite separates pixel redraws from GPU layers; layout thrashing forces repeated style reflows.|picking transform and opacity for smooth 60 fps motion|fixing read-write DOM loops that stall animation frames
web-rendering-modes|hydration|Rendering modes decide when and where HTML is built; hydration attaches JavaScript behavior to that HTML.|choosing between CSR, SSR, SSG, and streaming per route|making server-rendered markup interactive in the browser
list-virtualization|pagination|List virtualization renders only visible rows during scroll; pagination splits data into discrete pages.|smoothly scrolling tens of thousands of rows in one view|browsing catalogs where sharing or jumping to a page helps
progressive-enhancement|graceful-degradation|Progressive enhancement starts minimal and adds layers; graceful degradation starts rich and adds fallbacks.|forms and core flows that must work even without JS|keeping complex features usable when an API or widget fails
authentication-vs-authorization|rbac-vs-abac|AuthN vs AuthZ separates identity from access; RBAC vs ABAC picks how permission rules evaluate access.|distinguishing login checks from permission errors|picking role tables versus attribute-based policies
session-cookies-vs-jwt|refresh-token-rotation|Sessions vs JWT picks stateful or stateless auth; refresh rotation swaps long-lived tokens on each renewal.|choosing how each request proves who is signed in|limiting damage if a refresh token gets stolen
sql-injection|command-injection|SQL injection alters database queries with untrusted text; command injection runs OS shell commands.|unparameterized database queries built from strings|shelling out with unescaped user-supplied arguments
cross-site-scripting|csrf-protection|XSS runs attacker JavaScript in a victim’s browser; CSRF tricks a browser into sending forged requests.|stopping injected scripts from stealing page data|blocking cross-site forms from reusing session cookies
idor-vulnerability|row-level-security|IDOR exposes another user’s record via a raw ID; RLS enforces per-user ownership rules inside the database.|auditing endpoints that trust URL or body object IDs|locking tenant rows centrally at the database layer
hashing-vs-encryption|hmac-signature|Hashing is one-way and encryption is reversible; HMAC pairs a hash with a secret key to verify integrity.|choosing between one-way digests and reversible hiding|proving a message was not altered without hiding it
hmac-signature|digital-signatures|HMAC uses one shared secret key so any verifier can sign; digital signatures use a private/public key pair.|fast internal auth or webhooks sharing one secret|public verification where only the issuer may sign
symmetric-vs-asymmetric|authenticated-encryption|Symmetric vs asymmetric compares key counts; authenticated encryption adds a tag to keep ciphertext intact.|picking fast shared-key vs public-key cryptography|ensuring ciphertext stays both private and unaltered
tls-handshake|mutual-tls|Standard TLS verifies only the server’s certificate; mutual TLS checks both client and server certificates.|browsers connecting to public HTTPS websites|zero-trust service calls needing caller identity
tls-handshake|end-to-end-encryption|TLS protects traffic between client and server; E2EE keeps payloads encrypted even from the relay server.|securing web requests and APIs on public networks|private messaging where the server cannot read content
cache-control-headers|etag-conditional-requests|Cache-Control says how long to skip requests; ETags let servers confirm unchanged content with HTTP 304.|avoiding round trips until freshness expires|revalidating mutable data cheaply without resending it
http-1-1-vs-http-2-vs-http-3|tcp-vs-udp|HTTP versions define web multiplexing and framing; TCP vs UDP is the transport layer running underneath.|upgrading page loading and multiplexing behavior|comparing ordered delivery against low-latency UDP
webhooks-vs-polling|polling-vs-sse-vs-websockets|Webhooks vs polling covers server-to-server events; polling, SSE, and WebSockets cover browser channels.|notifying backend services when async jobs finish|streaming realtime updates directly to a web client
passkeys-webauthn|multi-factor-authentication|Passkeys replace passwords with phishing-resistant keys; MFA layers a second check onto a primary login.|passwordless sign-in bound tightly to one domain|adding an extra factor like TOTP onto existing logins
client-side-prediction|server-reconciliation|Prediction moves the local player before the server replies; reconciliation replays inputs after a correction.|making local controls feel instant over high ping|fixing drift cleanly without snapping backward
rollback-netcode|delay-based-netcode|Rollback simulates instantly and rewinds on mispredict; delay-based stalls every input until peers arrive.|fast fighting or action games over variable ping|simpler lockstep games where slight input lag is fine
entity-interpolation|lag-compensation|Entity interpolation renders remote players smoothly in the past; lag compensation rewinds hitboxes to check shots.|eliminating jerky motion between 20 Hz snapshots|awarding fair shooter hits despite client ping
fixed-timestep-loop|physics-substepping|Fixed timestep runs simulation at one steady interval; substepping splits each step into even finer slices.|keeping jump arcs identical across 30 and 144 FPS|stabilizing stiff springs, stacks, and fast joints
continuous-collision-detection|collision-tunneling|CCD sweeps volumes along motion to catch hits; tunneling is the bug where fast objects skip past thin walls.|fast bullets, dashes, and razor-thin colliders|diagnosing projectiles passing through walls
shadow-acne|peter-panning|Shadow acne causes dark stripes from too little bias; Peter Panning detaches shadows from too much bias.|spotting stair-stepped self-shadowing on slopes|spotting shadows floating away from object bases
depth-testing|reverse-z-depth-buffer|Depth testing discards occluded fragments; Reverse-Z flips the float range [1→0] to keep far precision high.|standard occlusion ordering in any 3D scene|large open worlds fighting distant z-fighting
premultiplied-alpha|alpha-masking|Premultiplied alpha stores RGB scaled by opacity for clean filtering; alpha masking discards pixels hard.|soft feathered sprites and UI without dark fringes|crisp foliage cutouts with zero blending sort cost
forward-vs-deferred-rendering|clustered-forward-deferred-lighting|Forward vs deferred compares shading paths; clustered adds 3D tile-depth binning for huge light counts.|choosing between MSAA-friendly forward and G-buffers|scaling hundreds of dynamic lights with transparency
dot-product|cross-product|Dot product returns a scalar measuring alignment; cross product returns a perpendicular vector and signed area.|checking facing direction, FOV cones, and shading|computing surface normals, torque, and winding order
quaternions-vs-euler-angles|gimbal-lock|Quaternions vs Euler compares rotation formats; gimbal lock is Euler losing one rotation axis at 90° pitch.|picking smooth shortest-arc 3D interpolation|diagnosing stuck or wildly flipping Euler rotations
smoothstep|exponential-damp|Smoothstep eases between two fixed edges; exponential damp smoothly chases a moving target independent of FPS.|bounded shader masks, fades, and edge transitions|cameras and values following live changing targets
quadtree|separating-axis-theorem|Quadtree is a broad-phase tree pruning distant pairs; SAT is a narrow-phase test proving convex overlap.|skipping collision checks across huge 2D maps|checking exact contact between two rotated polygons
frame-data|hitstun-and-blockstun|Frame data breaks an attack into startup, active, and recovery; stun tracks who recovers first after contact.|tuning move speed, reach, and whiff windows|balancing safe pressure versus punishable swings
pseudo-random-distribution|pity-timer|PRD ramps proc chance smoothly from miss one; a pity timer guarantees a drop after a long dry streak.|frequent crits and procs without streaky RNG|rare loot banners capping worst-case pull counts
camera-trauma|camera-shake|Camera trauma drives shake via squared decaying energy; camera shake is the visible viewport jolt itself.|stacking small and huge hits without sudden cuts|selling impact, recoil, or explosions on screen
neo-brutalism|neumorphism|Neo-brutalism uses hard black borders and crisp offset shadows; neumorphism extrudes soft monochrome relief.|bold, high-contrast, expressive web cards and posters|subtle, tactile soft-UI toggles and media dials
claymorphism|skeuomorphism|Claymorphism inflates puffy pastel candy shapes; skeuomorphism mimics real-world textures, bevels, and gloss.|playful 3D-like onboarding illustrations and badges|familiar audio knobs, switches, and physical tools
liquid-glass|glassmorphism|Liquid glass adds curved specular refraction rims; glassmorphism blurs a flat frosted translucent surface.|pill docks and floating controls over rich imagery|clean layered panels, headers, and sidebars
synthwave|vaporwave|Synthwave pairs dark twilight, glowing suns, and neon cyan grids; vaporwave mixes pastel tones and 90s UI.|energetic nocturnal retro-futurist visuals|dreamy, nostalgic, surreal 1990s-inspired scenes
swiss-typographic-style|bauhaus-style|Swiss style centers on strict grids and clean sans typography; Bauhaus centers on primary geometric shapes.|posters, editorial systems, and data-heavy layouts|iconic geometric marks and modernist compositions
aida-framework|pas-framework|AIDA builds attention, interest, and desire toward action; PAS opens on a sharp pain point before solving it.|full landing pages introducing a desirable product|short hooks and emails targeting urgent frustration
decoy-effect|price-anchoring|Decoy effect adds a worse option to steer choice toward its neighbor; anchoring sets a reference price first.|nudging shoppers from basic to a flagship bundle|making a mid-tier plan feel fair beside enterprise
aarrr-pirate-metrics|growth-loops-vs-funnels|AARRR slices a linear journey into five funnel stages; growth loops feed outputs back as new acquisition input.|pinpointing where users drop off in a funnel|designing compounding referrals, content, or invites
roach-motel|positive-friction|Roach motel traps users in a maze to block leaving; positive friction adds a brief guard before a risky act.|flagging deceptive hard-to-cancel account flows|preventing accidental deletion or irreversible sends
confirmshaming|social-proof|Confirmshaming guilts users who decline an offer; social proof builds honest confidence via real peer outcomes.|auditing manipulative opt-out popup copy|reassuring buyers with real reviews and usage counts
drip-pricing|pricing-comparison|Drip pricing hides mandatory fees until checkout; pricing comparison lays out clear options side by side.|catching surprise service or junk fees late in flow|helping buyers compare total costs honestly upfront
forced-continuity|risk-reversal|Forced continuity silently charges after a trial without notice; risk reversal lowers fear with clear guarantees.|fixing sneaky auto-renew trials that break trust|offering transparent refunds or no-card free trials
`;

const seenPairs = new Set();
export const contrastPairs = pairs
  .trim()
  .split('\n')
  .map((row) => {
    const parts = row.split('|').map((s) => s.trim());
    if (parts.length !== 5 || parts.some((s) => !s)) throw Error('Invalid contrast row: ' + row);
    const [a, b, difference, useA, useB] = parts;
    if (a === b) throw Error('Self-contrast on ' + a);
    const key = a < b ? a + '\0' + b : b + '\0' + a;
    if (seenPairs.has(key)) throw Error('Duplicate contrast pair ' + a + ' / ' + b);
    seenPairs.add(key);
    return { a, b, difference, useA, useB };
  });

// Genuine anti-patterns, failure modes, fallacies, and biases mapped to remedies.
export const antiPatterns = {
  'layout-shift': ['skeleton-loading', 'aspect-ratio', 'font-display'],
  'n-1-queries': ['request-batching', 'cache-aside', 'composite-index'],
  'cache-stampede': ['request-coalescing', 'cache-aside', 'jitter'],
  'race-condition': ['cancellation', 'optimistic-concurrency', 'idempotency'],
  'frequency-masking': ['equalization', 'sidechain-ducking'],
  'phase-cancellation': ['stereo-image', 'equalization'],
  'widows-and-orphans': ['line-length', 'line-clamping'],
  'false-dilemma': ['counterexample', 'disjunctive-syllogism'],
  'circular-reasoning': ['counterexample', 'source-grounding'],
  'hasty-generalization': ['counterexample', 'base-rate'],
  'appeal-to-popularity': ['evidence-links', 'first-principles'],
  'post-hoc-fallacy': ['random-assignment', 'counterexample'],
  equivocation: ['counterexample', 'output-contract'],
  'affirming-the-consequent': ['modus-ponens', 'modus-tollens'],
  'denying-the-antecedent': ['modus-tollens', 'modus-ponens'],
  'selection-bias': ['random-assignment', 'holdout-data'],
  'survivorship-bias': ['base-rate', 'cohort-analysis'],
  confounding: ['random-assignment', 'cohort-analysis'],
  'data-leakage': ['holdout-data', 'random-assignment'],
  'indirect-prompt-injection': ['prompt-injection-defense', 'instruction-hierarchy', 'approval-gate'],
  'untrusted-screen-content': ['prompt-injection-defense', 'instruction-hierarchy', 'sandboxed-execution'],
  'attention-misalignment': ['target-highlighting', 'precondition-validation', 'state-change-detection'],
  'environment-drift': ['memory-repair', 'stale-element-detection', 'element-re-identification'],
  'cold-start': ['model-prewarming', 'horizontal-scaling', 'connection-pooling'],
  'replication-lag': ['read-your-writes', 'linearizability'],
  'tail-latency': ['timeout-budget', 'load-shedding', 'retry-budget'],
  'soft-404': ['http-redirects', 'noindex-directive'],
  'orphan-pages': ['internal-linking', 'xml-sitemap', 'topic-clusters'],
  'keyword-cannibalization': ['canonical-url', 'http-redirects', 'topic-clusters'],
  'index-bloat': ['noindex-directive', 'canonical-url'],
  'thin-content': ['topic-clusters', 'answer-first-formatting', 'noindex-directive'],
  'keyword-stuffing': ['anchor-text', 'concrete-language', 'audience-design'],
  'simpsons-paradox': ['cohort-analysis', 'small-multiples'],
  'layout-thrashing': ['paint-vs-composite', 'css-containment', 'interaction-to-next-paint'],
  'prop-drilling': ['compound-components', 'url-as-state', 'single-source-of-truth'],
  'sql-injection': ['row-level-security', 'principle-of-least-privilege'],
  'cross-site-scripting': ['content-security-policy', 'cookie-security-flags'],
  'server-side-request-forgery': ['domain-allowlisting', 'sandboxed-execution'],
  'idor-vulnerability': ['row-level-security', 'authentication-vs-authorization', 'rbac-vs-abac'],
  'path-traversal': ['sandboxed-execution', 'principle-of-least-privilege'],
  'clickjacking': ['content-security-policy'],
  'timing-attack': ['hmac-signature', 'hashing-vs-encryption'],
  'command-injection': ['sandboxed-execution', 'principle-of-least-privilege'],
  'open-redirect': ['domain-allowlisting', 'passkeys-webauthn'],
  'network-desync': ['server-reconciliation', 'authoritative-server', 'fixed-timestep-loop'],
  'collision-tunneling': ['continuous-collision-detection', 'physics-substepping', 'fixed-timestep-loop'],
  'z-fighting': ['reverse-z-depth-buffer', 'depth-testing'],
  'shadow-acne': ['shadow-bias', 'shadow-mapping'],
  'peter-panning': ['shadow-bias', 'shadow-mapping'],
  'color-banding': ['ordered-dithering', 'tone-mapping', 'srgb-vs-linear-workflow'],
  'gimbal-lock': ['quaternions-vs-euler-angles'],
  'roach-motel': ['subscription-cancellation', 'risk-reversal'],
  'confirmshaming': ['concrete-language', 'cta-hierarchy'],
  'drip-pricing': ['pricing-comparison', 'risk-reversal'],
  'forced-continuity': ['subscription-cancellation', 'risk-reversal', 'positive-friction'],
  'fake-urgency': ['social-proof', 'risk-reversal', 'concrete-language'],
  'preselected-add-on': ['error-prevention', 'positive-friction', 'pricing-comparison'],
  'clickbait-curiosity-gap': ['message-match', 'answer-first-formatting', 'concrete-language'],
};

for (const [id, fixes] of Object.entries(antiPatterns)) {
  if (!Array.isArray(fixes) || !fixes.length) throw Error('Missing fixes for ' + id);
  if (new Set(fixes).size !== fixes.length) throw Error('Duplicate fix for ' + id);
  for (const fix of fixes) {
    if (fix === id) throw Error('Self-fix on ' + id);
    if (Object.hasOwn(antiPatterns, fix)) throw Error('Fix ' + fix + ' on ' + id + ' is an anti-pattern');
  }
}
