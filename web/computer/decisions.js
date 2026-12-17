import { section, experiment as demo, R, P, pct, ms, muted, mint, blue, gold, banner } from './lesson.js';
import { branch, journey, compare } from './models.js';
const add = section('automation', 'Decision Making & Action Selection'),
  option = branch(add),
  path = journey(add);

function rank(label, items, field, decide, check) {
  const choices = items.split('|');
  const model = demo(
    [pct(choices[0] + ' score', 65), field],
    check,
    'Drag horizontally to change the score for ' +
      choices[0] +
      '. Compare the decision with weaker or stronger evidence.',
    null,
    (x) => [(x - 20) / 3.8],
    [
      ['Weak match', [20]],
      ['Strong match', [95]],
    ],
  );
  model.calculate = (a, b) => {
    const scores = [a, 58, 24];
    const [out, weights = scores, kept = [weights.indexOf(Math.max(...weights))]] = decide(scores, b);
    return [choices.map((s, i) => [s, weights[i], kept.includes(i)]), out];
  };
  model.outcome = (...v) => model.calculate(...v)[1];
  return model;
}
function winner(names, key, variants, boost, check) {
  return rank(
    key,
    names,
    P('Evidence', variants),
    (scores, b) => {
      const s = scores.map((n, i) => Math.max(0, n + boost[b][i]));
      return ['Selected · ' + names.split('|')[s.indexOf(Math.max(...s))], s];
    },
    check,
  );
}
const actions = 'Save|Share|Archive';
add(
  'Candidate Generation',
  'List possible next actions before picking one',
  'Candidate generation proposes a pool of plausible actions for evaluation.',
  'Keep every proposed action reaching a minimum relevance score.',
  rank(
    'Proposals',
    actions,
    pct('Minimum', 40),
    (s, b) => {
      const ids = [0, 1, 2].filter((i) => s[i] >= b);
      return [ids.length + ' proposed', s, ids];
    },
    'Can a low cutoff retain all three candidates?',
  ),
);
add(
  'Candidate Ranking',
  'Put the most useful action first',
  'Candidate ranking scores possible actions or targets and orders them so the strongest match can be checked first.',
  'Sort by relevance, keeping source order on ties.',
  rank(
    'Best first',
    actions,
    P('Order', 'Highest|Lowest'),
    (s, b) => {
      const ids = [0, 1, 2].sort((i, j) => (s[j] - s[i]) * (b ? -1 : 1));
      return [ids.map((i) => actions.split('|')[i]).join(' → '), s, [ids[0]]];
    },
    'Does the leader change when its score drops?',
  ),
);
add(
  'Semantic Reranking',
  'Prefer the result that means what I asked even if words differ',
  'A second pass rescores candidates using the meaning of the full request.',
  'Compare literal scores with a twenty point boost for the intended action.',
  winner(
    'Save|Export|Email',
    'Relevance',
    'Literal|Get PDF',
    [
      [0, 0, 0],
      [0, 20, 0],
    ],
    'Does the PDF request promote Export?',
  ),
);
add(
  'Intent Classification',
  'Figure out what the user wants from a short message',
  'Intent classification identifies the task behind a request. For example, “put this on my calendar” can be classified as scheduling.',
  'Combine initial intent scores with a cue for a refund request.',
  winner(
    'Return|Support|Order',
    'Intent',
    'Unclear|Refund',
    [
      [0, 0, 0],
      [0, -25, -10],
    ],
    'Can a strong support signal still beat a weak return match?',
  ),
  'intent-routing',
);
add(
  'Action Classification',
  'Choose whether to type, click or scroll',
  'Action classification selects an operation such as click, type or scroll before choosing the target and other details.',
  'Penalize typing when no editable field is present.',
  winner(
    'Type|Click|Scroll',
    'Operation',
    'Editable|Read only',
    [
      [0, 0, 0],
      [-100, 0, 0],
    ],
    'Can read-only context remove typing from contention?',
  ),
);
add(
  'Action Masking',
  'Hide impossible moves before choosing what to do',
  'A mask excludes invalid actions before selecting among the remaining scores.',
  'Zero the save score for a locked document in this nonnegative example.',
  winner(
    actions,
    'Allowed moves',
    'Editable|Locked',
    [
      [0, 0, 0],
      [-100, 0, 0],
    ],
    'Does a locked document rule out Save even at peak confidence?',
  ),
);
add(
  'Target Disambiguation',
  'Ask which one when two buttons have nearly equal scores',
  'Target disambiguation resolves which of several similar controls a request refers to. A close score can trigger a question before any click.',
  'Ask for a specific target if the two highest scores are closer than the requested margin.',
  rank(
    'Which Save?',
    'Editor|Sidebar|Footer',
    R('Margin', 1, 40, 12),
    (s, b) => {
      const [top, second] = [...s].sort((x, y) => y - x);
      const best = s.indexOf(top);
      return [
        top - second < b ? 'Ask which Save' : 'Use ' + ['editor', 'sidebar', 'footer'][best],
        s,
        top - second < b ? [] : [best],
      ];
    },
    'Does a tie always prompt clarification?',
  ),
  'clarification-request',
);
add(
  'Top-K Selection',
  'Keep only the strongest few choices',
  'Top-k selection keeps a chosen number of the highest-scoring options. Setting k to three narrows a long list to its three strongest candidates.',
  'Keep exactly k actions with stable tie breaking.',
  rank(
    'Retained',
    actions,
    R('Keep', 1, 3, 2),
    (s, b) => ['Keep ' + b + ' of 3', s, [0, 1, 2].sort((i, j) => s[j] - s[i]).slice(0, b)],
    'Is the retained count independent of absolute scores?',
  ),
);
add(
  'Explicit No-Action Choice',
  'Do nothing if no action is convincing',
  'Abstention makes waiting a valid decision alongside active choices.',
  'Include a wait candidate with a tunable score and prefer waiting on ties.',
  rank(
    'Abstain',
    'Save|Share|Wait',
    pct('Wait score', 70),
    ([a, c], b) => {
      const i = b >= Math.max(a, c) ? 2 : a > c ? 0 : 1;
      return [['Save', 'Share', 'Wait'][i], [a, c, b], [i]];
    },
    'Can waiting outrank both operations?',
  ),
);
function probabilities(label, names) {
  return rank(
    label,
    names,
    P('Temperature', 'Cool|Warm'),
    (s, b) => {
      const w = s.map((v) => Math.exp(v / (b ? 40 : 10)));
      return ['Probability in percent', w.map((v) => (100 * v) / w.reduce((a, c) => a + c))];
    },
    'Do the probabilities sum to 100 percent before rounding?',
  );
}
add(
  'Probability Distributions',
  'Spread likelihood across several possible answers',
  'A categorical distribution assigns nonnegative probabilities summing to one.',
  'Normalize scores with softmax and compare the concentration at two temperatures.',
  probabilities('Softmax', 'A|B|C'),
);
add(
  'Policy Networks',
  'See how an agent favors different moves in one state',
  'A policy network maps an observation to action preferences or a distribution.',
  'Convert sample movement logits into action probabilities before sampling.',
  probabilities('Policy output', 'Left|Stay|Right'),
);
add(
  'Confidence Calibration',
  'Compare how sure the model was with how often it was right',
  'A calibrated forecast matches the observed frequency across comparable trials.',
  'Measure the absolute calibration gap in a single confidence bin.',
  compare(
    '100 trials',
    [pct('Predicted', 80), pct('Correct')],
    (a, b) => [
      [
        ['Forecast', a],
        ['Observed', b],
      ],
      Math.abs(a - b) + ' point gap',
      '%',
    ],
    'Does the gap vanish when frequencies agree?',
  ),
);
option(
  'System 1 / System 2 Reasoning',
  'Decide when to slow down and double check',
  'A two-speed design reserves extra deliberation for costly or uncertain decisions.',
  'Route familiar low-risk decisions directly and review unfamiliar ones.',
  'Task|Familiar|Novel',
  'Stakes|Low|High',
  'Quick response|Check impact|Explore options|Review alternatives',
  'Does novelty or high impact trigger review?',
);
option(
  'Structured Decision Models',
  'Use explicit fields for every decision',
  'A decision model separates evidence, allowed choices and outputs.',
  'Require a known target and sufficient evidence before returning an action.',
  'Target|Known|Missing',
  'Evidence|Strong|Weak',
  'act · target 7|defer · unsure|ask · target|defer · incomplete',
  'Can incomplete evidence produce an action?',
);
path(
  'TypeSafe JEV',
  'Ask a small decision model for a typed judgment',
  'JEV uses decision primitives for bounded judgments over supplied context.',
  'Choose a judgment type for an illustrative support ticket and inspect its result.',
  'Question|Urgent?|Route where?',
  'Read ticket|Noul|0.82 yes probability',
  'Read ticket|Choice|Billing',
  'Is the result the requested type?',
);
add(
  'Noul / Choice / Score',
  'Pick yes likelihood, a category or an ordered rating',
  'Noul estimates yes probability, Choice selects an unordered option and Score uses ordered levels.',
  'Match the primitive to a ticket question and display a sample typed result.',
  demo(
    [P('Primitive', 'Noul|Choice|Score'), P('Ticket', 'Outage|Invoice')],
    'Is an ordered severity distinct from a category?',
    'Select a primitive on the diagram.',
    (g, a, b) => {
      const labels = ['Noul', 'Choice', 'Score'];
      const out = [
        ['0.95 urgent', '0.12 urgent'],
        ['Support', 'Billing'],
        ['High', 'Low'],
      ][a][b];
      banner(g, 'Typed judgment', b ? 'Invoice' : 'Outage');
      labels.forEach((s, i) => g.box(80 + 130 * i, 72, s, i === a ? gold : muted));
      g.arrow(80 + 130 * a, 91, 210, 120, blue);
      g.box(210, 140, out, mint, 202);
      return labels[a] + ' → ' + out + '.';
    },
    (x) => [Math.floor(x / 140)],
  ),
);
option(
  'Constrained Decoding',
  'Stop the model generating invalid next tokens',
  'Constrained decoding filters the words or symbols a model can produce next so its response follows a required format.',
  'Allow only a key after an opening brace and only a value after the colon.',
  'Expect|Key|Number',
  'Token|Quoted key|42',
  'Allow key|Mask 42|Mask string|Allow 42',
  'Does the allowed set change with parser state?',
);
option(
  'Structured Outputs',
  'Return exactly the fields and types my app expects',
  'A schema describes required fields and types in a generated result.',
  'Require a numeric id and a present name before consuming the object.',
  'ID type|Number|String',
  'Name|Present|Absent',
  'Accept object|Missing name|Invalid id type|Reject both fields',
  'Can an invalid field reach the consumer?',
  'output-contract structured-output-repair',
);
option(
  'Model Routing',
  'Pick a model based on the job and budget',
  'A router chooses a model using request features and constraints.',
  'Choose an eligible text or vision model within the price tier.',
  'Input|Text|Image',
  'Budget|Small|Large',
  'Small text|Large text|Small vision|Large vision',
  'Can a text-only route receive an image?',
);
path(
  'Model Cascades',
  'Try a cheap model before escalating a hard case',
  'A cascade conditionally passes uncertain cases to stronger models.',
  'Evaluate the first answer before escalating.',
  'Confidence|High|Low',
  'Small model|Pass check|Return answer',
  'Small model|Fail check|Larger model',
  'Is the second call skipped on a clear pass?',
);
path(
  'Speculative Execution',
  'Start reversible work while waiting for a decision',
  'A speculative branch can save time if its prediction is confirmed.',
  'Stage work without side effects and discard a wrong guess.',
  'Guess|Correct|Wrong',
  'Prepare preview|Confirm|Reuse preview',
  'Prepare preview|Reject|Discard preview',
  'Can a rejected branch leave visible changes?',
);
add(
  'Parallel Tool Calling',
  'Run independent lookups together to save time',
  'Independent tools can overlap before their results are joined.',
  'Compare independent calls with a dependent sequence.',
  compare(
    'Lookups',
    [ms('Weather', 220), ms('Calendar', 180)],
    (a, b) => [
      [
        ['Serial', a + b],
        ['Parallel', Math.max(a, b)],
      ],
      Math.min(a, b) + ' ms saved',
      ' ms',
    ],
    'Is parallel duration set by the slower call?',
  ),
  'trace-waterfall parallel-sectioning',
);
path(
  'Function Calling',
  'Pass named arguments to a program from a chat',
  'A function call pairs a declared operation with structured arguments.',
  'Validate a sample lookup argument before dispatch.',
  'Argument|Number|Missing',
  'lookup(id=4)|Validate id|Return record 4',
  'lookup()|Missing id|Ask for id',
  'Does validation precede dispatch?',
  'tool-call-card tool-selection',
);
path(
  'Tool Use',
  'Let an assistant look up facts it does not know',
  'Tool use connects a request to an external operation and an observation.',
  'Select a read-only tool and use its returned evidence in the answer.',
  'Request|Weather|Schedule',
  'Forecast tool|Read 18°C|Report temperature',
  'Calendar tool|Read 14:00|Report next event',
  'Can each answer be traced to a tool result?',
  'tool-selection tool-call-card',
);
option(
  'Action Space Reduction',
  'Narrow hundreds of possible moves to relevant ones',
  'Action space reduction removes choices that do not make sense in the current situation so an agent can plan over fewer options.',
  'Filter actions by object type and edit permission.',
  'Target|Text|Image',
  'Access|Edit|Read',
  'Type or format|Select text|Crop or resize|Inspect image',
  'Are unsupported operations removed?',
);
path(
  'Hierarchical Decision Making',
  'Choose a broad goal before deciding the small steps',
  'A high-level policy selects an option that directs lower-level choices.',
  'Select an export or edit goal before picking a control.',
  'Goal|Export|Edit',
  'File menu|Export|Choose PDF',
  'Edit menu|Format|Choose bold',
  'Does each low-level action serve its parent goal?',
  'dynamic-delegation agent-tree',
);
