import {
  collection,
  R,
  P,
  seq,
  grid,
  white,
  mint,
  ink,
  gold,
  muted,
  blue,
  pink,
  palette,
  clamp,
  round,
  handle,
  mix,
  cos,
  sin,
  tau,
  abs,
  circle,
  percent,
} from './kit.js';
const check = collection('evaluation', 'Changing interfaces');
const agent = collection('automation', 'Learning from actions');
function windowBar(g, x, label) {
  g.r(x, 13, 178, 133, '#293651', 10, muted);
  g.r(x + 9, 21, 160, 23, ink, 6);
  g.txt(label, x + 89, 33, white, 13);
}
function download(g, x, v) {
  g.r(x - 38, 92, 76, 31, v ? mint : '#6e7b96', 6);
  g.txt('Export', x, 108, ink, 14);
}
check(
  'Environment drift|UI drift|Workflow drift',
  'Move a button after the agent learns where it is',
  'My bot learned the old app layout and now the screen has changed',
  'Environment drift is a change in an interface or workflow that makes a previously successful action unreliable. A coordinate from the old layout can miss a moved control.',
  'Does the stored click still land inside Export? Compare the old and current screens and verify the button again before replaying a saved coordinate.',
  [R('Button shift', -44, 44, 42, 'px'), P('Target', 'Saved point|Locate again')],
  (g, a, b) => {
    for (let i = 0; i < 2; i++) {
      const x = 15 + i * 212;
      windowBar(g, x, i ? 'Current layout' : 'Learned layout');
      g.r(x + 17, 62, 109, 7, muted, 4);
      download(g, x + 89 + i * a, 1);
      handle(g, x + 89 + i * b * a, 108, gold);
    }
    return abs(a * (1 - b)) <= 38
      ? 'Export is under the pointer'
      : 'Miss · the button moved away from the saved point';
  },
  {
    actions: [
      ['Swap layout', (a) => [-a]],
      ['Locate again', [null, 1]],
    ],
    links: 'stale-element-detection',
  },
);
check(
  'Memory repair|Trajectory memory repair',
  'Fix just the stale steps of a saved workflow',
  'Reuse an old plan when the settings menu changes',
  'Memory repair updates the invalid parts of a stored workflow after the interface changes. Verified steps remain reusable, reducing the need to relearn a complete task.',
  'Which instructions still need checking? Preserve matching steps, replace an obsolete menu label and insert any new confirmation.',
  [P('New workflow', 'Rename|Add step|Both', 2), P('Repair', 'None|Label|Label and step', 1)],
  (g, k, p) => {
    const renamed = k !== 1,
      extra = k !== 0;
    const current = ['Settings', renamed ? 'Privacy' : 'Sharing', 'Export', ...(extra ? ['Confirm'] : [])];
    const saved = [
      'Settings',
      renamed && p ? 'Privacy' : 'Sharing',
      'Export',
      ...(extra && p === 2 ? ['Confirm'] : []),
    ];
    g.txt('Stored recipe', 113, 15, muted, 13);
    g.txt('Current screen', 306, 15, muted, 13);
    current.forEach((s, i) => {
      const ok = saved[i] === s,
        y = 39 + i * 31;
      g.txt(saved[i] || 'Missing', 113, y, ok ? white : pink);
      g.txt(ok ? '✓' : '×', 210, y, ok ? mint : pink, 18);
      g.box(306, y, s, ok ? mint : gold, 121, 25);
    });
    return current.every((s, i) => saved[i] === s)
      ? 'Recipe matches · ready to replay'
      : 'Hold replay · repair the red rows';
  },
  { links: 'environment-drift' },
);
check(
  'Grounding refusal|Negative grounding',
  'Stop the assistant clicking when no usable button exists',
  'There is an export label but I cannot press it',
  'Grounding refusal means declining to point at a target that is absent or unusable. A visible word or a high visual match score alone cannot make a control actionable.',
  'Will the agent abstain on a disabled lookalike? Require a present enabled control and a sufficient match score. Explain why any rejected action was skipped.',
  [P('Export control', 'Absent|Disabled|Enabled', 1), percent('Match score', 94)],
  (g, a, b) => {
    windowBar(g, 35, 'Export settings');
    g.txt('Export format', 124, 64, muted, 13);
    if (a) download(g, 124, a === 2);
    const ok = a === 2 && b >= 75;
    g.txt(ok ? 'Click' : 'Abstain', 312, 54, ok ? mint : pink, 21);
    g.txt('Match ' + b + '%', 312, 91, white);
    g.r(244, 113, 136, 8, ink, 3);
    g.r(244, 113, b * 1.36, 8, ok ? mint : gold, 3);
    if (ok) g.arrow(217, 127, 158, 110, gold);
    return !a
      ? 'No button · ignore the heading'
      : a === 1
        ? 'Disabled control · wait for availability'
        : ok
          ? 'Enabled and over the threshold'
          : 'Match is below 75%';
  },
  { links: 'actionability-checks explicit-no-action-choice' },
);
check(
  'Visual memory retrieval|Pixel memory',
  'Remember which swatch I selected even when the label is identical',
  'Recover a detail that text recognition left out',
  'Visual memory retrieval brings back image details from a prior screen. It can distinguish two items with the same text when their appearance matters to the next action.',
  'Can a transcript identify the exact shade? Compare a label-only memory with the matched screenshot crop before selecting a swatch.',
  [R('Earlier swatch', 1, 5, 3), P('Memory', 'Text only|Screenshot', 1)],
  (g, n, f) => {
    windowBar(g, 16, 'Saved observation');
    g.r(61, 55, 88, 47, f ? palette[n - 1] : ink, 8);
    if (!f) g.txt('?', 105, 78, muted, 22);
    g.txt('“Accent”', 105, 122, white);
    seq(5, (i) => {
      const x = 231 + i * 37;
      g.r(x, 57, 31, 42, palette[i], 6);
      if (f && i === n - 1) g.r(x - 3, 54, 37, 48, null, 8, white, 2);
    });
    g.txt('Five “Accent” choices', 321, 123, muted, 13);
    return f ? 'Match found · swatch ' + n : 'Label alone leaves five possible answers';
  },
  { links: 'visual-memory optical-character-recognition' },
);
check(
  'Counterfactual evaluation|Paired evaluation',
  'Check if an agent noticed a change by altering just one detail',
  'See if the model always clicks the first option',
  'Counterfactual evaluation changes one relevant detail of a task while holding the rest constant. Comparing both outcomes reveals whether a shortcut worked by accident.',
  'Does the decision move with the changed evidence? Put the same instruction above two menus in different orders and score both runs.',
  [P('Strategy', 'First item|Read label'), P('Task', 'Open map|Open list')],
  (g, a, b) => {
    let score = 0;
    for (let i = 0; i < 2; i++) {
      const x = 19 + i * 204;
      windowBar(g, x, 'Run ' + (i + 1));
      for (let j = 0; j < 2; j++) {
        const chosen = (a ? b ^ i : 0) === j,
          correct = (j ^ i) === b;
        if (chosen && correct) score++;
        g.box(x + 89, 72 + j * 41, i ^ j ? 'List' : 'Map', chosen ? (correct ? mint : pink) : muted, 134, 32);
      }
    }
    return 'Open ' + (b ? 'List' : 'Map') + ' · ' + score + ' of 2 correct';
  },
);
agent(
  'Trajectory synthesis|Synthetic demonstrations',
  'Generate several valid examples from one app navigation map',
  'Make training paths by joining known screen transitions',
  'Trajectory synthesis builds example action sequences from valid state changes. Joining known transitions can produce a new route without recording a separate demonstration.',
  'Does each generated step have an available edge? Connect pages using allowed actions and enumerate routes that reach the destination under a step budget.',
  [R('Step budget', 1, 4, 3), P('Shortcut', 'Closed|Enabled', 1)],
  (g, n, s) => {
    const pts = [
        [48, 80],
        [153, 30],
        [153, 130],
        [260, 79],
        [369, 79],
      ],
      labels = ['Home', 'Menu', 'Profile', 'Files', 'Save'];
    const edges = [[0, 1], [0, 2], [1, 3], [2, 3], [3, 4], [1, 2], ...(s ? [[0, 3]] : [])];
    const routes = [];
    function walk(path) {
      const u = path.at(-1);
      if (u === 4) routes.push(path);
      else if (path.length <= n) for (const [a, b] of edges) if (a === u) walk([...path, b]);
    }
    walk([0]);
    for (const [a, b] of edges) {
      const hit = routes.some((r) => r[r.indexOf(a) + 1] === b && r.includes(a));
      const [x, y] = pts[a],
        [u, v] = pts[b];
      g.arrow(
        x,
        y,
        mix(x, u, a === 1 && b === 2 ? 0.82 : 0.67),
        mix(y, v, a === 1 && b === 2 ? 0.82 : 0.67),
        hit ? mint : muted,
      );
    }
    pts.forEach(([x, y], i) => g.box(x, y, labels[i], blue, 68, 32));
    return routes.length + ' valid routes from Home to Save';
  },
  { links: 'action-trajectories' },
);
agent(
  'Action-conditioned summarization|Action-guided OCR differencing',
  'Summarize what my last click changed on screen',
  'Ignore a changing clock when describing a saved edit',
  'Action-conditioned summarization compares screens and uses the preceding gesture to select relevant changes. This separates a task result from unrelated updates elsewhere.',
  'Can the summary ignore the clock? Compare text before and after a click and retain changes associated with the active control.',
  [P('Action', 'Save|Like|Send'), P('Scope', 'All changes|Action only', 1)],
  (g, k, f) => {
    const a = ['Draft', '7 likes', 'Queued'],
      b = ['Saved', '8 likes', 'Sent'];
    [
      ['10:25', '10:26'],
      [a[k], b[k]],
      ['3 online', '5 online'],
    ].forEach(([u, v], i) => {
      const c = i === 1 ? mint : f ? muted : blue;
      g.txt(u, 94, 36 + 42 * i, c);
      g.arrow(151, 36 + 42 * i, 211, 36 + 42 * i, c);
      g.r(240, 19 + 42 * i, 139, 33, c + '21', 7);
      g.txt(v, 309, 36 + 42 * i, c);
      if (f && i !== 1) g.r(252, 36 + 42 * i, 110, 1, c);
    });
    return f ? 'Report only “' + b[k] + '”' : 'Three changes compete for attention';
  },
);
agent(
  'Lookahead action scoring',
  'Check the likely next screen before choosing a button',
  'Avoid a promising click that leads to a dead end',
  'Lookahead scoring includes the predicted result of later steps in an action’s value. A less tempting first step can win when it leads to a better final state.',
  'Does the preferred branch change once future outcomes count? Add discounted future reward to each immediate reward and highlight the higher total.',
  [percent('Future weight', 75), R('Detour reward', 0, 12, 9)],
  (g, p, d) => {
    const values = [5, 1 + (d * p) / 100];
    g.box(53, 76, 'Start', white, 68);
    values.forEach((v, i) => {
      const y = 37 + 80 * i,
        c = v === Math.max(...values) ? mint : muted;
      g.arrow(86, 76, 121, y, c);
      g.box(158, y, i ? '+1' : '+5', c, 67);
      g.arrow(194, y, 234, y, c);
      g.box(273, y, i ? '+' + d : '+0', c, 69);
      g.txt(round(v), 361, y, c, 20);
    });
    return values[0] === values[1]
      ? 'Tie'
      : values[0] > values[1]
        ? 'Immediate reward wins'
        : 'Detour wins after lookahead';
  },
);
agent(
  'Adaptive stopping|Early exit policy',
  'Stop a model once it has enough evidence',
  'How long should the assistant keep checking its decision',
  'Adaptive stopping ends a reasoning process when an evidence threshold is met. A stricter threshold can increase computation or leave the system without a sufficiently confident answer.',
  'Does an unmet target lead to deferral? Inspect confidence after each pass and end at the first threshold crossing or the compute limit.',
  [percent('Target', 83), R('Pass budget', 1, 10, 8)],
  (g, p, n) => {
    const v = [29, 53, 49, 64, 77, 84, 82, 90, 94, 96],
      i = v.slice(0, n).findIndex((x) => x >= p),
      end = i < 0 ? n : i + 1;
    g.p(
      v.map((x, i) => [39 + i * 38, 140 - x * 1.18]),
      muted,
      1,
      [4, 4],
    );
    v.forEach((x, i) => g.d(39 + i * 38, 140 - x * 1.18, 6, i < end ? mint : muted));
    g.r(22, 140 - p * 1.18, 376, 2, gold);
    return i < 0 ? 'Defer · budget exhausted' : 'Stop after pass ' + end + ' · ' + v[i] + '%';
  },
);
agent(
  'Step-level recovery|Accept repair or restart',
  'Decide whether to fix a single agent step or redo the plan',
  'Reuse correct work after a tool makes a mistake',
  'Step-level recovery chooses how much progress to preserve after a failed action. A local error can be retried while a wrong starting assumption invalidates every dependent step.',
  'Does repair preserve only verified work? Mark the earliest invalid action and show which steps must run again if the foundation changes.',
  [R('Suspect step', 1, 7, 4), P('Review', 'Valid|Local error|Wrong premise', 1)],
  (g, n, k) => {
    const keep = [7, n - 1, 0][k];
    seq(7, (i) => {
      const x = 45 + 55 * i;
      g.r(x - 20, 45, 40, 52, i < keep ? mint : ink, 6, i < keep ? mint : i === n - 1 ? pink : gold, 2);
      g.txt(i + 1, x, 71, i < keep ? ink : white, 18);
      g.txt(i < keep ? '✓' : '↻', x, 121, i < keep ? mint : gold, 19);
    });
    return keep + ' verified · ' + (7 - keep) + ' steps to run';
  },
  { links: 'failure-recovery' },
);
agent(
  'Attention misalignment',
  'Show an assistant following an old request after a correction',
  'The bot keeps using the previous color even after I change it',
  'Attention misalignment occurs when a model emphasizes irrelevant context. In this illustrative vote, repeated earlier requests outweigh a more important correction.',
  'Does repeating the obsolete preference change the decision? Compare the total weight of old turns with an explicit correction and flag an outdated choice.',
  [R('Old mentions', 1, 6, 4), R('Correction weight', 1, 8, 3)],
  (g, n, b) => {
    seq(n, (i) => g.r(37 + 32 * i, 28, 24, 31, blue, 6));
    g.r(37, 95, 32 * b - 8, 31, gold, 6);
    g.txt('Original', 37, 16, muted, 12, 'left');
    g.txt('Correction', 37, 82, muted, 12, 'left');
    g.d(345, 80, 39, n < b ? gold : n === b ? muted : blue);
    return n === b
      ? 'Tie · check which instruction is current'
      : n > b
        ? 'Stale preference wins'
        : 'Correction wins';
  },
);
const model = collection('inference', 'Representation learning');
model(
  'Vector quantization|Codebook lookup',
  'Replace nearby points with one shared representative',
  'Compress a vector by storing its closest code',
  'Vector quantization replaces a continuous vector with the index of the nearest entry in a codebook. A larger codebook can reduce the distance to that entry.',
  'Does the selected code change only across a region boundary? Find the nearest codebook vector by Euclidean distance and show the reconstruction error.',
  [R('Input X', 24, 395, 214), R('Input Y', 14, 144, 89)],
  (g, x, y) => {
    const codes = [
      [75, 37],
      [111, 111],
      [194, 55],
      [265, 108],
      [330, 47],
      [366, 134],
    ];
    const nearest = (a, b) =>
      codes.reduce((best, q) =>
        Math.hypot(a - q[0], b - q[1]) < Math.hypot(a - best[0], b - best[1]) ? q : best,
      );
    grid(63, 23, (i, j) => {
      const a = 21 + i * 6,
        b = 12 + j * 6;
      g.r(a, b, 6, 6, palette[codes.indexOf(nearest(a, b)) % 5] + '32');
    });
    const v = nearest(x, y);
    g.arrow(x, y, ...v, white);
    codes.forEach((p, i) => g.box(...p, i + 1, p === v ? gold : muted, 26, 23));
    handle(g, x, y);
    return 'Code ' + (codes.indexOf(v) + 1) + ' · error ' + round(Math.hypot(x - v[0], y - v[1]));
  },
  { tip: 'Drag the outlined point across codebook boundaries.', point: (x, y) => [x, y] },
);
model(
  'Residual vector quantization|RVQ',
  'Refine a rough compressed signal one correction at a time',
  'Spend another code on the leftover error',
  'Residual vector quantization represents an input with a sequence of codebook entries. Each stage encodes the error left after subtracting earlier approximations.',
  'Does each refinement reduce or preserve the error? Approximate pairs of samples with the nearest vector on progressively finer grids and add the residual corrections.',
  [R('Stages', 1, 7, 2), R('Cycles', 1, 5, 2)],
  (g, n, f) => {
    const a = seq(100, (i) => 0.77 * sin((f * i * tau) / 100) + 0.18 * cos(i * 0.57)),
      b = a.map(() => 0);
    for (let j = 0; j < n; j++) {
      const step = 0.5 ** j;
      for (let i = 0; i < a.length; i += 2)
        for (const k of [i, i + 1]) b[k] += clamp(Math.round((a[k] - b[k]) / step), -1, 1) * step;
    }
    [a, b].forEach((v, i) =>
      g.p(
        v.map((y, j) => [20 + j * 3.82, 80 + 62 * y]),
        i ? mint : muted,
        i ? 2 : 4,
      ),
    );
    return 'Mean absolute error ' + (a.reduce((s, v, i) => s + abs(v - b[i]), 0) / a.length).toFixed(4);
  },
);
model(
  'Cosine similarity',
  'Match embeddings by direction instead of length',
  'Why a longer vector can mean the same thing',
  'Cosine similarity compares the angle between two nonzero vectors. Scaling either vector by a positive amount leaves the score unchanged.',
  'Does length leave the score unchanged? Draw a reference vector, vary a second vector and report the cosine of the angle between them.',
  [R('Angle', 0, 180, 38, '°'), R('Length', 20, 129, 110, 'px')],
  (g, a, d) => {
    g.arrow(210, 143, 372, 143, gold);
    g.arrow(210, 143, 210 + d * cos((a * tau) / 360), 143 - d * sin((a * tau) / 360), mint);
    g.p(circle(210, 143, 31, 36, 0, (-a * tau) / 360), white, 2);
    return 'Directional similarity · ' + cos((a * tau) / 360).toFixed(3);
  },
  { links: 'semantic-search vector-embeddings' },
);
