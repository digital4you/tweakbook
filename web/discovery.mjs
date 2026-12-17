import { labs } from './labs/index.js';
import { normalize } from './search.js';

// Observations from the outside of an interaction. Each line contrasts nearby terms
// and describes the visible or audible difference without requiring their names.
const observations = `
animated-gradient-meshes|blend soft blobs of different colors into each other|a colorful fuzzy background with moving patches|Overlapping pools of color drift independently and blend at their edges.|Headers, ambient screens and assistant backgrounds|A straight color ramp looks too rigid.|radial-gradient linear-gradient
environment-drift|the app looks different since my bot learned the task|old instructions miss a moved button after an update|The old pointer position stays put while the target moves in the new layout.|Saved macros and desktop assistants|A change to an app breaks a previously reliable action.|memory-repair stale-element-detection
fog-of-war|only reveal enemies in sight of friendly units|hide the map where no scout can see|The region around each unit is clear while distant opponents disappear.|Strategy and exploration games|The player can see hidden enemies through unexplored territory.|line-of-sight visibility-polygon
footstep-surface-detection|change the walking noise when shoes leave gravel for tiles|hear a different footstep on each ground material|The pace stays the same while the tone of each contact changes.|Character movement and Foley|A boot sounds identical on wood, gravel and tile.|foley-footsteps foley
ding|a high ringing note to confirm a choice|one quick bell after success|A bright pitched tap fades into a clean ring.|Success messages and attention signals|A silent confirmation can be missed.|coin-pickup bleep clink
scatterplot|compare two measurements by plotting dots|find a link between price and area|Each observation becomes a dot whose two coordinates encode values.|Paired values, correlations and outliers|An average hides clusters or unusual pairs.|pearson-correlation bubble-chart
logarithmic-scale|compare tiny values with numbers in the millions|fit very different magnitudes on one axis|Each equal step multiplies the value by the same factor.|Growth curves and data spanning many orders of magnitude|Small values disappear next to a very large one.|zero-baseline percentage-change
complementary-colors|pick a contrasting hue on the opposite side of the color wheel|pair two colors across a circle|Two swatches sit at opposite ends of a wheel diameter.|Accent colors and high contrast illustrations|Neighboring hues lack the desired separation.|analogous-colors split-complementary-palette
visual-hierarchy|direct the viewer’s eye to the main detail|guide attention in the intended reading order|The most prominent item draws attention first.|Headlines, calls to action and page composition|Everything looks equally important.|visual-weight information-hierarchy
niagara-style-vfx|combine smoke sparks and glow|give particles different jobs in one burst|Glowing particles shoot outward while a cloud rises more slowly.|Explosions and magical effects|One emitter cannot give smoke and sparks independent timing.|modular-emitters gpu-particles particle-systems
water-reflections|mirror a sky on rippling water|break up the reflected sunlight|The bright reflection fragments into horizontal streaks.|Lakes, harbors and ocean sunsets|A perfect mirror looks unnatural on a windy lake.|ripples planar-reflections gerstner-waves
depth-of-field|blurred background behind the subject|keep only a narrow slice of the picture sharp|Objects outside the focus range soften.|Portraits, product photos and close-ups|Too many background details distract from the subject.|bokeh focal-length
optical-character-recognition|recognize words in screenshots|read scanned writing|A cropped image becomes letters that can be searched and edited.|Scanned forms and screenshots|A label is only available as pixels.|scene-text-detection screen-parsing
bounding-box-detection|outline objects with boxes|return the rectangle around each shape|Four edges tightly enclose an object.|Screen analysis and image labeling|An object is visible but its position is unknown.|object-detection semantic-segmentation
approval-gate|check with me before an assistant sends anything|confirm a payment before it goes out|A proposed action waits for a human decision.|Purchases, sending email and publishing content|A tool might act before the user agrees.|permission-scope batch-approval
agent-handoff|redirect a conversation to a specialist|transfer context between assistants|The next agent sees a summary and takes over the unfinished work.|Support conversations and delegated tasks|A user must explain the same issue to a second assistant.|intent-routing context-map
agent-tree|inspect the chain of delegated work|see parent agents and their children|Branches connect a lead agent to the helpers it started.|Multi-agent runs and delegation|It is difficult to tell which assistant owns a subtask.|trace-waterfall task-timeline
trace-waterfall|time overlapping tasks|compare how long tools run|Horizontal bars line up on one clock so waiting and overlap are visible.|Run inspection and latency analysis|The slowest tool call is buried in a log.|agent-tree task-timeline
line-length|set a character limit per line|avoid reading all the way across a wide display|A narrower text column wraps sooner.|Articles, newsletters and documentation|The reader loses the next line on a wide monitor.|leading tracking
gestalt-proximity|move captions closer to their pictures|show which controls belong together by distance|Small gaps suggest a group and larger gaps separate it.|Forms, galleries and toolbars|A label seems to describe the neighboring field.|gestalt-similarity common-region
optimistic-ui|change a like count instantly|show an edit now and roll it back on failure|The visible change happens before confirmation arrives.|Likes, saves and editable lists|Waiting for a server makes a simple click feel slow.|undo optimistic-concurrency
race-condition|two updates overwrite each other|the last request to finish wins|Changing completion order changes which value survives.|Autosave, requests and concurrent writes|An old response overwrites a newer edit.|optimistic-concurrency cancellation
frequency-masking|a kick hides the bass|one instrument disappears behind another|One sound becomes difficult to hear when both occupy similar frequencies.|Mixing voices, bass and drums|A sound is clear alone but lost in the mix.|sidechain-ducking phase-cancellation
phase-cancellation|combine inverted waveforms|sounds get quieter when they play together|Opposing peaks and troughs reduce the combined level.|Stereo microphones and mono compatibility|A full recording sounds thin in mono.|frequency-masking stereo-image
ambient-soundscapes|make a game environment feel inhabited|loop layers of outdoor ambience|Continuous background layers and occasional events create a sense of place.|Games, room tone and exterior scenes|The space feels empty between actions.|foley reverb-zones
reverb-zones|hear a hall around a voice|switch echoes when entering a cathedral|The same source picks up a different reverberant tail as it crosses a boundary.|Virtual rooms and game environments|The space sounds identical indoors and outdoors.|convolution-reverb early-reflections
histogram|group measurements by range|see how values are distributed across bins|The height of each bar counts values within its interval.|Age distributions and timing data|Individual numbers hide the overall shape of a distribution.|line-chart heatmap
heatmap|show where users click most often|mark concentrations with stronger colors|Color intensity encodes the amount in each region.|Click maps and activity grids|A long list of counts hides clusters.|scatterplot histogram
exponential-backoff|wait longer before every retry|space failed network requests farther apart|The gap grows by a constant factor after each failure.|Network retries and overloaded services|Rapid repeated requests make outages worse.|retry-budget circuit-breaker
memoization|remember the output for each set of arguments|cache a costly calculation|A repeated input returns the saved answer without doing the work again.|Recursive functions and derived views|Identical calculations use time unnecessarily.|dynamic-programming cache-aside
parallax-scrolling|move foreground mountains at another speed|scroll layers to suggest depth|Nearby shapes cross the screen faster than distant ones.|Layered illustrations and game scenes|A flat background gives no sense of depth.|scroll-linked-motion layered-depth
shared-element-transition|move a thumbnail into a detail page|carry one picture between screens|One element changes its position and size continuously across views.|Photo grids and expandable cards|Opening a detail view makes readers lose their place.|layout-transition scroll-linked-motion
easing-curve|choose when a movement speeds up|change the pace without changing the duration|The slope of the curve controls the speed along the path.|Animation timing and transitions|A constant speed feels abrupt at the ends.|ease-in-and-out spring-motion
invincibility-frames|dodge an incoming strike unharmed|brief protection from repeated collisions|Hits inside the protection window cause no damage.|Dodges, respawns and platformer hazards|Repeated contact empties the health bar in an instant.|armor-mitigation hitstop
staggered-motion|cards cascade into view|a slight delay between list items|Each item starts a beat later than its neighbor.|Lists, menus and card grids|Everything appears at once and feels overwhelming.|cascade-entrance spring-motion duration
spring-motion|a control rebounds after a click|elastic movement that settles gently|The control travels past its target and springs back.|Tappable buttons, sliders and draggable cards|An abrupt stop makes a moving control feel lifeless.|squash-and-stretch ripple-effect easing-curve
squash-and-stretch|squeeze on press and stretch on release|a rubbery button reaction|The shape changes proportions as it moves.|Button feedback and cartoon impacts|An impact has no sense of weight.|spring-motion ripple-effect
ripple-effect|a spreading touch wave|ink expands under a finger|A circle grows from the point you touched.|Touch feedback and button presses|It is unclear where a tap registered.|spring-motion button-wiggle
button-wiggle|a control jiggles after tapping|wobbling from side to side|The control shakes sideways, then returns to rest.|Form errors and invalid actions|A rejected click goes unnoticed.|ripple-effect camera-shake
layout-shift|words slide down when photos show up|an image pushes the paragraph out of place|Existing text moves when new content takes up space.|Image galleries, ads and feeds|A late picture pushes text down and moves the target.|skeleton-loading reflow
minimum-jerk-trajectories|give a mouse cursor a natural human rhythm|move the pointer with a gentle start and finish|The pointer speeds up in the middle and slows just before the target.|Human-like cursor movement and pointing demos|A constant-speed mouse path feels mechanical.|cursor-trajectory-planning bezier-curves
cursor-trajectory-planning|steer a pointer around an obstacle|choose where the mouse travels and how long it takes|The dots show the cursor position at regular time intervals.|Hover menus and assisted pointer movement|The pointer crosses a menu and opens it accidentally.|minimum-jerk-trajectories cursor-snapping
tracking|spread letters evenly in a heading|tighten a word with too much space between characters|The gap changes across the whole word.|Headlines, signage and capital letters|All the letters in the word look too far apart.|kerning leading
kerning|close an awkward gap between two letters|nudge the A next to the V|Only the selected letter pair moves closer or farther apart.|Logos, headlines and wordmarks|One pair looks wrong even though the rest of the word reads well.|tracking leading
leading|give rows of body text more vertical room|increase space between consecutive baselines|The gap between the baselines of consecutive lines changes.|Articles and text-heavy screens|Tall letters touch the row above and lines of copy collide.|tracking line-length
type-scale|balance heading sizes against body copy|give a site a refined typography system|Text roles use a predictable progression of sizes.|Editorial design and interface typography|The headings and body compete for attention.|font-pairing line-length
spacing-scale|give the layout consistent breathing room|align the gaps between blocks|The same few distances recur throughout the layout.|Premium web layouts and design systems|Slightly different margins make the design look untidy.|negative-space gutters
negative-space|make the site airy and uncluttered|clear some space around the focal point|Empty areas separate the content that matters.|Minimal layouts and product showcases|Too many things compete for attention.|spacing-scale gestalt-proximity
tabular-figures|digits of a live counter dance around|stop prices jumping as they change|Every numeral takes the same horizontal space.|Clocks, counters and price tables|Columns drift whenever a narrow digit replaces a wide one.|tracking kerning
glassmorphism|a glassy panel over a blurry background|frosted translucent navigation|The background stays visible but loses detail behind the panel.|Floating menus, toolbars and overlays|A panel needs to separate its content while showing what is behind it.|floating-navigation translucency
sticky-navigation|pin a header while the page moves|keep the top bar in reach|The bar stays pinned as the page passes under it.|Long articles and product catalogs|The menu disappears offscreen while reading.|floating-navigation scroll-linked-motion
floating-navigation|a detached menu hovering over the page|floating navigation bar with rounded corners|There is room between the bar and the edges of the viewport.|Floating headers and contextual toolbars|A full-width bar hides too much of the page.|sticky-navigation glassmorphism
scroll-linked-motion|shrink a header as the page scrolls|move a progress indicator as I read|The current scroll position sets the animation progress.|Collapsing navigation and reading progress|A timed animation gets ahead of the reader.|parallax-scrolling sticky-navigation
input-buffering|save an early jump until the feet touch down|queue the action just before landing|The press happens first and the jump starts on contact.|Platformers and chained attacks|An early press is lost a moment before the character lands.|coyote-time variable-jump-height
coyote-time|still allow jumping after the platform ends|accept a slightly late jump|The character has left the ledge but can briefly still jump.|Running jumps across platforms|A late press misses the last grounded frame.|input-buffering apex-hang-time
bonk|a silly knock with a hollow ring|wooden cartoon head bump|A pitched knock drops quickly and rings for a moment.|Cartoon collisions and playful mistakes|A plain click feels too light for a comic impact.|thud bang boing
bang|sharp impact with a noisy crack|a sudden blast like a slammed lid|A short noisy burst gives way to a low punch.|Door slams and abrupt game impacts|A hit lacks a sharp attack.|boom thud bonk
boing|a bouncy spring twang|a comic jump with wobbling pitch|The pitch swings up and down as it fades.|Elastic motion and playful reveals|A bounce needs a sound that follows its movement.|bonk pop
thud|a muffled bassy landing|a heavy dull knock|A low impact dies quickly with almost no ring.|Heavy landings and dropped props|A sharp metallic hit sounds wrong for soft contact.|bonk boom
whoosh|a quick rush of air as something flies past my ear|a swishing transition between scenes|A short band of noise swells and fades as the source passes.|Swipes, flybys and camera moves|A fast moving object lacks a sense of speed.|swish riser hiss
camera-shake|shake the whole screen on a hit|jolt the view after an explosion|The frame shifts and then settles around its original center.|Impact and explosion feedback|A strong collision looks weightless.|hitstop button-wiggle
hitstop|pause for a frame on contact|freeze briefly on a hit|Motion pauses right when an attack lands.|Melee combat and action games|The hit passes too quickly to read.|camera-shake impact-frame
skeleton-loading|show a preview silhouette while fetching|gray shapes in place of loading content|Blocks reserve the space of incoming text and images.|Loading feeds and dashboards|An empty screen gives no clue what will appear.|layout-shift progress-bar
debouncing|delay a search until the user stops typing|wait for a quiet moment after the last change|A new input restarts the timer before work begins.|Search suggestions and form validation|Each letter starts another expensive request.|throttling cancellation
throttling|cap the number of updates per second|run at intervals during a continuous gesture|Work continues at a limited rate while events keep arriving.|Scroll handlers and dragging|A stream of events overloads the handler.|debouncing backpressure
sidechain-ducking|dip the backing track under a voice|let a kick drum push the bass aside|One sound triggers a temporary drop in another.|Narration, podcasts and rhythmic mixes|The background drowns out the important sound.|frequency-masking compression
`;
const entries = new Map(
  observations
    .trim()
    .split('\n')
    .map((row) => {
      const [id, ...parts] = row.split('|');
      return [id, parts];
    }),
);

// Use the brief, practice question and example controls already maintained with
// each lesson. Related terms are restricted to a topic unless explicitly linked.
export function discover(concepts) {
  const byId = new Map(concepts.map((c) => [c.id, c]));
  const groups = Map.groupBy(concepts, (c) => c.topic);
  const terms = new Map(
    concepts.map((c) => [
      c,
      new Set(
        normalize([c.title, c.definition, c.description, c.tags].join(' '))
          .split(' ')
          .filter((s) => s.length > 3),
      ),
    ]),
  );
  for (const c of concepts) {
    const [first, second, traits, uses, problem, compare] = entries.get(c.id) || [];
    const related = compare?.split(' ') || c.connections || [];
    for (const id of related) if (!byId.has(id)) throw Error('Unknown comparison ' + id);
    const nearest = groups
      .get(c.topic)
      .filter((v) => v !== c)
      .map((v) => {
        let common = 0;
        for (const token of terms.get(c)) if (terms.get(v).has(token)) common++;
        return [v.id, common / Math.sqrt(terms.get(c).size * terms.get(v).size)];
      })
      .sort((a, b) => b[1] - a[1])
      .map(([id]) => id);
    const [a, b] = labs.get(c.id).fields;
    const controls = [a, b].map((f) => f.name.toLowerCase());
    const question = 'What changes when I adjust ' + controls.join(' and ') + '?';
    const phrases = [
      ...new Set(
        [c.description, c.query, first || c.apply.split('. ')[0], second || c.check, question].filter(
          Boolean,
        ),
      ),
    ];
    c.discovery = {
      phrases,
      traits: traits || c.definition,
      uses: uses || c.apply,
      problem: problem || c.check,
      compare: [...new Set([...related, ...nearest])].slice(0, 3),
    };
    if (phrases.length < 3 || !c.discovery.compare.length)
      throw Error('Incomplete discovery notes for ' + c.id);
  }
}
