import { lab, range as R, pick as P, seq, white, muted, gold, lilac, ink, palette } from './core.js';
import { labs } from './core.js';
// Each row supplies a specific editorial decision and two rendered drafts.
const edits = [
  [
    'inciting-incident',
    'Disruption',
    'Message|Arrival',
    'A note under #’s door gave her one hour to leave.|At noon, a stranger came to take #’s house.',
  ],
  [
    'setup-and-payoff',
    'Planted detail',
    'Key|Map',
    '# pocketed a brass key. At midnight, it opened the tower.|# traced the tunnel map. At midnight, she knew where to dig.',
  ],
  [
    'dramatic-irony',
    'Reader knowledge',
    'Secret|Shared',
    '# opened the door. Behind it, the thief held his breath.|# saw the thief’s shadow and opened the door.',
  ],
  [
    'subtext',
    'Conflict',
    'Distrust|Longing',
    '“Who else has a key?” # asked, folding his coat.|“You can leave your key here,” # said, holding his coat.',
  ],
  [
    'character-foil',
    'Contrasting trait',
    'Caution|Generosity',
    '# tested the ice. Jo ran straight across.|# split the last loaf. Jo hid his own.',
  ],
  [
    'unreliable-narrator',
    'Contradiction',
    'Time|Place',
    '“I left at ten,” said #. The photo showed her there at noon.|“I never went north,” said #. Her bag held a return ticket from Oslo.',
  ],
  [
    'in-medias-res',
    'Opening',
    'Decision|Action',
    'Cut the rope or lose the boat. # reached for the knife.|The roof gave way as # grabbed the last rung.',
  ],
  [
    'scene-and-sequel',
    'Reaction',
    'Retreat|Commitment',
    'The door jammed. # stepped back and looked for a window.|The door jammed. # raised the axe.',
  ],
  [
    'show-through-action',
    'Emotion',
    'Fear|Impatience',
    '# checked the lock a third time.|# hit the elevator button six times.',
  ],
  [
    'narrative-distance',
    'Distance',
    'Distant|Close',
    '# spent a difficult winter in the city.|Ice inside the window again. # rubbed a circle in it.',
  ],
  [
    'motif',
    'Recurring image',
    'Bell|Light',
    'A bell rang when # arrived. Years later it rang for her daughter.|# slept by the red beacon. Years later it guided her home.',
  ],
  [
    'inverted-pyramid',
    'Lead',
    'Chronology|Outcome',
    '# met the board on Friday. The bridge will close Monday.|The bridge closes Monday, # announced after Friday’s meeting.',
  ],
  ['active-voice', 'Voice', 'Passive|Active', 'The launch date was moved by #.|# moved the launch date.'],
  [
    'parallel-structure',
    'List structure',
    'Mixed|Parallel',
    '# needs to plan, testing and a review.|# needs to plan, test and review.',
  ],
  [
    'concrete-language',
    'Detail',
    'General|Specific',
    '# made the page faster.|# cut the page load from four seconds to two.',
  ],
  [
    'topic-sentences',
    'Opening focus',
    'Detail|Claim',
    '# counted six broken links. The page needs repair.|The page needs repair. # counted six broken links.',
  ],
  [
    'sentence-rhythm',
    'Cadence',
    'Even|Varied',
    '# heard the lock turn. She heard the latch click. She heard him leave.|# heard the lock turn and the latch click. Then silence.',
  ],
  [
    'reverse-outline',
    'Order',
    'Draft|Revised',
    '# proposes a fix → identifies a leak → measures damage.|# identifies a leak → measures damage → proposes a fix.',
  ],
  [
    'audience-design',
    'Reader',
    'Beginner|Expert',
    '# can save a local copy to use offline.|# can cache the response locally.',
  ],
  ['microcopy', 'Action label', 'Vague|Explicit', 'Continue|Send invitation to #'],
  [
    'problem-solution-structure',
    'Intervention',
    'Prevention|Recovery',
    '# loses work when the app closes. Save each edit automatically.|# loses work when the app closes. Restore the last draft on restart.',
  ],
  [
    'analogy',
    'Comparison',
    'Library|Kitchen',
    '# treats the index like a catalog. It locates a book but cannot replace it.|# treats the plan like a recipe. It lists steps but cannot taste the result.',
  ],
  [
    'voice-and-tone',
    'Situation',
    'Welcome|Failure',
    'Welcome, #. Let’s start your first sketch.|#, your sketch is safe. Try uploading again.',
  ],
];
for (const [id, name, opts, versions] of edits) {
  const draft = (a, b) => versions.split('|')[a].replaceAll('#', ['Mira', 'Bea', 'Leonie'][b]);
  lab(id, [P(name, opts, 1), P('Character name', 'Mira|Bea|Leonie')], ({ txt, wrap, r }, a, b) => {
    const s = draft(a, b);
    r(32, 18, 356, 154, '#232434', 9, '#71628b');
    r(32, 30, 4, 127, gold, 3);
    txt(opts.split('|')[a], 55, 42, gold, 14, 'left');
    wrap(s, 55, 72, 309, white, 17, 22);
    const count = s.split(' ').length;
    seq(count, (i) => r(54 + i * 13, 152, 9, 4, i % 5 ? lilac : gold, 2));
    return count + ' words. Switch ' + name.toLowerCase() + ' to compare the two drafts.';
  });
  labs.get(id).draft = draft;
  labs.get(id).prompt = (a, b) =>
    'Use the selected ' +
    name.toLowerCase() +
    ' in an original passage. Follow this example’s technique. “' +
    draft(a, b) +
    '”';
}
lab(
  'three-act-structure',
  [R('End of setup', 10, 40, 25, '%'), R('Start of resolution', 60, 90, 78, '%')],
  ({ p, r, txt }, a, b) => {
    const xs = [0, a, b, 100].map((v) => 30 + v * 3.6);
    for (let i = 0; i < 3; i++) {
      r(xs[i], 35, xs[i + 1] - xs[i] - 2, 116, palette[i] + '30', 4);
      txt(
        (xs[i + 1] - xs[i] < 62 ? ['I', 'II', 'III'] : ['Setup', 'Conflict', 'Resolution'])[i],
        (xs[i] + xs[i + 1]) / 2,
        134,
        palette[i],
        14,
        'center',
        xs[i + 1] - xs[i] - 6,
      );
    }
    p(
      [
        [30, 112],
        [xs[1], 87],
        [xs[1] + 25, 99],
        [xs[2], 49],
        [390, 110],
      ],
      gold,
      3,
    );
    return 'The central conflict occupies ' + (b - a) + '% of the story.';
  },
);
const pairs = [
  [
    'few-shot-prompting',
    'Task',
    'Sentiment|Length',
    'Great → Positive /Awful → Negative /Perfect → Positive|Ink → 3 /Paper → 5 /Pen → 3',
  ],
  [
    'context-selection',
    'Audience',
    'Visitor|Organizer',
    'Public hours /Directions /Entrance|Staff roster /Budget /Setup time',
  ],
  ['output-contract', 'Format', 'JSON|CSV', '{ /"city" : "Bern", /"count" : 4 }|city,count /Bern,4 /Lyon,6'],
  [
    'source-grounding',
    'Evidence',
    'Provided|Missing',
    'Log A · 08:00 /Service started /Cite Log A|No event log /Start unknown /Request source',
  ],
  [
    'constraint-priority',
    'Priority',
    'Speed|Detail',
    '60 seconds /Quick outline /Skip appendix|Complete evidence /Full analysis /Allow extra time',
  ],
  [
    'task-decomposition',
    'Deliverable',
    'Report|Prototype',
    'Clean data /Make chart /Write summary|Sketch flow /Build screen /Check interaction',
  ],
  [
    'contrast-examples',
    'Boundary',
    'Specificity|Voice',
    'Improve speed /Reduce load by 1s /Name a target|File was moved /Jo moved the file /Name the actor',
  ],
  [
    'evaluation-rubric',
    'Criterion',
    'Accuracy|Clarity',
    'Check date /Find source /Correct mismatch|Read aloud /Find jargon /Use plain word',
  ],
  [
    'critique-and-revision',
    'Problem',
    'Ambiguity|Repetition',
    'It broke /Name the object /The latch broke|Small tiny room /Cut a synonym /Tiny room',
  ],
  [
    'assumption-tracking',
    'Assumption',
    'Offline|Online',
    'No signal /Use local data /Sync later|Stable link /Load live data /Refresh now',
  ],
  [
    'prompt-ablation',
    'Removed instruction',
    'Length|Format',
    'Under 50 words /No word limit /Compare length|Table only /No format /Compare structure',
  ],
  [
    'structured-extraction',
    'Field',
    'Present|Missing',
    'Owner is Lea /owner = Lea /Source line 2|No owner given /owner = null /No evidence',
  ],
  [
    'first-principles',
    'Constraint',
    'Space|Power',
    'Must fit a pocket /Remove keyboard /Use touch|No grid power /Cut standby use /Wake on press',
  ],
  [
    'counterexample',
    'Claim',
    'All birds fly|All primes are odd',
    'Bird /Penguin /Cannot fly|Prime /Two /Even',
  ],
  [
    'inversion',
    'Failure',
    'Miss deadline|Lose draft',
    'Too much scope /Cut optional work /Protect release|No backup /Save versions /Restore changes',
  ],
  [
    'second-order-effects',
    'Change',
    'Free delivery|Instant replies',
    'More orders /More packing /Longer queues|Faster answers /More requests /More interrupts',
  ],
  [
    'opportunity-cost',
    'Choose',
    'Feature|Repair',
    'Two days /Build export /Delay fixes|Two days /Fix errors /Delay export',
  ],
  [
    'vacuous-truth',
    'Submissions',
    'None|One failure',
    'Empty set /No failures /All pass · true|One result /One failure /All pass · false',
  ],
  [
    'retrieval-practice',
    'Topic',
    'Design|Programming',
    'Recall grouping /Group by distance /Proximity|Recall retry rule /One effect /Idempotency',
  ],
  ['interleaving', 'Practice order', 'Blocked|Mixed', 'Sort /Sort /Search|Sort /Search /Sort'],
  ['worked-example', 'Calculation', 'Double|Square', 'Input 4 /4 + 4 /Result 8|Input 4 /4 × 4 /Result 16'],
  [
    'teach-back',
    'Listener',
    'Child|Developer',
    'A waiting line /Who goes first? /First arrival|FIFO queue /Which item pops? /Oldest entry',
  ],
  [
    'transfer-of-learning',
    'Destination',
    'Forms|Audio',
    'Game buffer /Accept early tap /Queue submit|Game buffer /Record early note /Align to beat',
  ],
];
for (const [id, name, opts, examples] of pairs) {
  const parts = (a) => examples.split('|')[a].split(' /');
  lab(id, [P(name, opts), R('Visible steps', 1, 3, 2)], ({ r, txt, d, p }, a, b) => {
    p(
      [
        [58, 40],
        [58, 150],
      ],
      '#637391',
    );
    parts(a).forEach((s, i) => {
      const y = 40 + i * 55,
        f = i < b ? palette[i] : muted;
      d(58, y, 13, f);
      txt(i + 1, 58, y, ink);
      r(84, y - 20, 286, 40, ink, 6, f);
      txt(i < b ? s : '…', 103, y, f, 15, 'left', 253, id === 'output-contract' ? 'monospace' : 'DM');
    });
    return 'Reveal the sequence one step at a time. Step ' + b + ' shows “' + parts(a)[b - 1] + '”.';
  });
  labs.get(id).parts = parts;
  labs.get(id).prompt = (a, b) =>
    'Demonstrate the principle in this worked example. ' +
    parts(a).slice(0, b).join(' → ') +
    '. ' +
    (b < 3 ? 'Ask me to supply the next step.' : 'Explain why each step matters.');
}
lab(
  'spaced-repetition',
  [R('Starting interval', 1, 5, 2, 'days'), R('Growth factor', 1, 2.5, 2, '×', 0.25)],
  ({ p, d, txt }, a, b) => {
    const days = [0];
    for (let i = 0; i < 4; i++) days.push(days.at(-1) + Math.round(a * b ** i));
    p(
      [
        [30, 96],
        [390, 96],
      ],
      muted,
    );
    days.forEach((v, i) => {
      const x = 30 + (360 * v) / days.at(-1);
      d(x, 96, 7, palette[i]);
      txt('Day ' + v, x, i % 2 ? 64 : 130, white, 12);
    });
    return 'Five reviews cover ' + days.at(-1) + ' days. Gaps grow after successful recall.';
  },
);
