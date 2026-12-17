import {
  section,
  experiment as demo,
  R,
  pct,
  seq,
  clamp,
  muted,
  mint,
  blue,
  lilac,
  gold,
  pink,
  banner,
  footer,
  round,
} from './lesson.js';
import { branch, journey, compare } from './models.js';
const add = section('automation', 'Context & Memory'),
  option = branch(add),
  path = journey(add);

function recall(name, items, check) {
  const labels = items.split('|');
  return demo(
    [R('Capacity', 1, 5, 3), R('Recall item', 1, 5, 4)],
    check,
    'Choose any card to see whether the last few observations still include it.',
    (g, n, i) => {
      const found = i > 5 - n;
      banner(g, name, n + ' slots');
      labels.forEach((s, j) => {
        const x = 50 + j * 80;
        g.box(x, 91, s, j < 5 - n ? muted : blue, 73, 56);
        if (j < 5 - n)
          g.p(
            [
              [x - 30, 91],
              [x + 30, 91],
            ],
            pink,
            2,
          );
        if (j === i - 1) g.d(x, 135, 5, gold);
      });
      const result = labels[i - 1] + (found ? ' · retrieved' : ' · evicted');
      footer(g, result, found ? mint : gold);
      return 'Most recent ' + n + ' retained · ' + result + '.';
    },
    (x) => [null, Math.ceil((x - 10) / 80)],
    [
      ['Oldest', [null, 1]],
      ['Newest', [null, 5]],
    ],
  );
}
add(
  'Working Memory',
  'Keep a few recent facts handy while doing a task',
  'Working memory holds a limited set of items needed for immediate decisions.',
  'Keep the newest task details and show which items fall out.',
  recall('Active details', 'File|Owner|Date|Title|Goal', 'Which detail is lost when capacity shrinks?'),
);
add(
  'Episodic Memory',
  'Remember what happened during a previous session',
  'Episodic memory records particular events with their surrounding context.',
  'Retrieve a dated episode from a bounded history.',
  recall(
    'Dated events',
    'M · Edit|T · File|W · Call|T · Save|F · Send',
    'Can a specific older event still be recalled?',
  ),
);
option(
  'Semantic Memory',
  'Remember facts independently of when they were learned',
  'Semantic memory keeps reusable facts and relationships, such as which project belongs to which client, across different tasks.',
  'Query a small fact table by entity and relation.',
  'Entity|Paris|Rome',
  'Relation|Country|River',
  'France|Seine|Italy|Tiber',
  'Can different questions retrieve different facts about one entity?',
);
path(
  'Procedural Memory',
  'Remember how to do a familiar task',
  'Procedural memory encodes a repeatable sequence for performing an operation.',
  'Recall the matching routine and expose each operation in order.',
  'Skill|Save copy|Find text',
  'File menu|Save As|Choose filename',
  'Edit menu|Find|Enter keyword',
  'Can the routine transfer to another document?',
);
option(
  'Spatial Memory',
  'Remember where a control was on the screen',
  'Spatial memory retains location relative to landmarks or a coordinate frame.',
  'Recall a location relative to the sidebar and recheck after a layout change.',
  'Tool|Search|Help',
  'Sidebar|Left|Right',
  'Top left|Top right|Bottom left|Bottom right',
  'Does relocating the sidebar invalidate the old position?',
);
add(
  'Visual Memory',
  'Recognize a previously seen screen from its appearance',
  'Visual memory retains a representation of prior visual features.',
  'Compare a stored grid with a changed observation and count matching cells.',
  demo(
    [R('Changed cells', 0, 12, 3), pct('Required match', 75)],
    'How much visual change breaks recognition?',
    'Select a tile in the right grid to change the number of mismatches.',
    (g, n, t) => {
      const score = ((12 - n) / 12) * 100;
      banner(g, 'Stored → observed', round(score) + '% match');
      seq(2, (j) =>
        seq(12, (i) =>
          g.r(
            47 + j * 198 + (i % 4) * 33,
            44 + Math.floor(i / 4) * 33,
            29,
            29,
            j && i < n ? pink : i % 3 ? blue : lilac,
            4,
          ),
        ),
      );
      g.r(205, 41, 11, 100, '#394766', 4);
      g.r(205, 141 - score, 11, score, score >= t ? mint : pink, 4);
      g.r(194, 140 - t, 33, 2, gold);
      footer(g, (score >= t ? 'Recognized' : 'Different') + ' · require ' + t + '%');
      return 12 - n + ' matching cells · ' + (score >= t ? 'recognized' : 'different') + '.';
    },
    (x, y) =>
      x < 245 ? [0] : [1 + clamp(Math.floor((x - 245) / 33), 0, 3) + 4 * clamp(Math.floor((y - 44) / 33), 0, 2)],
  ),
);
option(
  'Cross-Application Memory',
  'Carry an approved detail from one app to another',
  'Cross-app context preserves provenance and sharing boundaries between applications.',
  'Share the selected note with the calendar only when explicitly permitted.',
  'Source|Title|Private body',
  'Scope|Title only|No sharing',
  'Use note title|Block title|Block private body|Block all',
  'Can a private field cross the boundary?',
);
add(
  'Temporal Context',
  'Use the age of a fact to decide whether to refresh it',
  'Temporal context gives observations an order and a freshness interval.',
  'Expire the observation once its age reaches the selected lifetime.',
  compare(
    'Freshness',
    [R('Age', 1, 60, 12, 'min'), R('Lifetime', 1, 60, 15, 'min')],
    (x, t) => [
      [
        ['Age', x],
        ['Lifetime', t],
      ],
      x >= t ? 'Refresh' : 'Reuse',
      ' min',
    ],
    'Is expired information refreshed?',
  ),
);
add(
  'Interaction History',
  'Look back at recent clicks and typing',
  'Interaction history records the ordered events from a session.',
  'Retain a sliding window of input events and look up a prior step.',
  recall('Session history', 'Open|Type|Select|Copy|Paste', 'Is the most recent event still available?'),
  'task-timeline',
);
path(
  'Action Trajectories',
  'Follow the sequence of states and actions that led to a result',
  'A trajectory links observations, actions and resulting states across time.',
  'Record the initial state, action and subsequent observation for each path.',
  'Move|Save|Undo',
  'Draft v2|Press Save|Saved v2',
  'Draft v2|Undo edit|Draft v1',
  'Can the state change be attributed to a specific move?',
);
add(
  'User Preference Learning',
  'Adapt a default to repeated choices',
  'Preference learning estimates a tendency from feedback with uncertainty.',
  'Compare explicit light and dark choices and leave ties undecided.',
  compare(
    'Observed choices',
    [R('Dark', 0, 20, 7), R('Light', 0, 20, 3)],
    (a, b) => [
      [
        ['Dark', a],
        ['Light', b],
      ],
      a === b
        ? 'Ask first'
        : (a > b ? 'Dark' : 'Light') + ' · ' + round((100 * Math.max(a, b)) / (a + b)) + '%',
    ],
    'Is a tie handled without imposing a preference?',
  ),
);
add(
  'Context Window Management',
  'Fit the conversation and answer into a fixed token limit',
  'A context budget accounts for instructions, observations, history and generated output.',
  'Reserve 1,000 output tokens and identify excess input before generation.',
  compare(
    'Token budget',
    [R('Input', 500, 12000, 7500, '', 500), R('Window', 2000, 16000, 8000, '', 1000)],
    (a, b) => [
      [
        ['Input', a],
        ['Available', b - 1000],
      ],
      Math.max(0, a + 1000 - b) + ' tokens to trim',
    ],
    'Is there always room for the reserved reply?',
  ),
  'context-map context-compaction context-pinning',
);
add(
  'Observation Compression',
  'Shrink a long screen description to the important parts',
  'Observation compression removes redundant detail before context is consumed.',
  'Keep a fixed share of whole regions and verify that required targets remain.',
  compare(
    'Retained regions',
    [R('Regions', 1, 100, 40), pct('Keep', 30)],
    (n, b) => [
      [
        ['Original', n],
        ['Retained', Math.ceil((n * b) / 100)],
      ],
      n - Math.ceil((n * b) / 100) + ' removed',
    ],
    'Does the compact view still include the goal?',
  ),
  'context-compaction',
);
function vectors(search) {
  return demo(
    [R('Direction', -90, 90, 25, '°', 5), R('Reference', -90, 90, 60, '°', 5)],
    'Do identical directions give maximum similarity?',
    'Drag the mint vector. Compare its angle with the reference.',
    (g, a, b) => {
      const score = Math.cos(((a - b) * Math.PI) / 180);
      const other = Math.cos(((a + 45) * Math.PI) / 180);
      banner(g, 'Cosine similarity', round(score));
      g.p(
        [
          [158, 32],
          [158, 158],
        ],
        muted,
        1,
      );
      [b, a, ...(search ? [-45] : [])].forEach((v, i) => {
        const angle = (v * Math.PI) / 180,
          x = 158 + 90 * Math.cos(angle),
          y = 95 - 53 * Math.sin(angle);
        const col = [blue, mint, gold][i];
        g.arrow(158, 95, x, y, col);
        g.txt(['Reference', 'Query', 'Other'][i], 340, 58 + 36 * i, col);
      });
      const out = search
        ? Math.abs(score - other) < 1e-9
          ? 'Tie'
          : score > other
            ? 'Reference wins'
            : 'Other wins'
        : 'Angle gap · ' + Math.abs(a - b) + '°';
      footer(g, out);
      return out + ' · reference ' + round(score) + (search ? ' · other ' + round(other) : '') + '.';
    },
    (x, y) => [(Math.atan2((95 - y) / 53, (x - 158) / 90) * 180) / Math.PI],
    [
      ['Align', (a, b) => [b]],
      ['Right angle', [0, 90]],
    ],
  );
}
add(
  'Vector Embeddings',
  'Represent meaning as numbers that can be compared',
  'An embedding maps an item to a vector whose geometry can capture similarity.',
  'Compare two unit directions with cosine similarity in a two-dimensional sketch.',
  vectors(false),
);
add(
  'Semantic Search',
  'Find a relevant result even when the wording is different',
  'Semantic search ranks representations of meaning against a query embedding.',
  'Rank two sample documents by cosine similarity to the query and preserve ties.',
  vectors(true),
);
path(
  'Application-Specific Skills',
  'Use a different routine depending on which app is open',
  'An app-specific skill connects a goal to that application’s controls and conventions.',
  'Resolve an export goal against the active app and check the resulting type.',
  'App|Sheet|Editor',
  'Select table|Export CSV|Check rows',
  'Select page|Export PDF|Check pages',
  'Does the skill match the active application?',
);
path(
  'Demonstration Learning',
  'Show an assistant an example of a task to imitate',
  'Demonstration learning extracts a pattern from observed examples.',
  'Infer the reusable operation from two example renames.',
  'Pattern|Prefix|Suffix',
  'A → new_A|B → new_B|C → new_C',
  'A → A_new|B → B_new|C → C_new',
  'Does the learned rule generalize to a new filename?',
);
path(
  'Learning from Demonstrations (LfD)',
  'Learn a control policy by watching an expert',
  'Learning from demonstrations uses examples of an expert performing a task to teach a system which actions to take in similar situations.',
  'Infer the direction to move from demonstrated corrections on each side of a goal.',
  'Position|Left of goal|Right of goal',
  'Observe expert moving right|Learn correction|Move right',
  'Observe expert moving left|Learn correction|Move left',
  'Does a reversed error reverse the predicted action?',
);
add(
  'Behavioral Cloning',
  'Predict what an expert would do in the same situation',
  'Behavioral cloning trains a policy on demonstrated state-action pairs using supervised learning.',
  'Fit a simple majority action for repeated examples of a single state.',
  compare(
    'Expert labels',
    [R('Move left', 0, 20, 8), R('Move right', 0, 20, 4)],
    (a, b) => [
      [
        ['Left', a],
        ['Right', b],
      ],
      a === b ? 'No majority' : a > b ? 'Predict left' : 'Predict right',
    ],
    'How does the policy handle an unseen state?',
  ),
);
path(
  'Trajectory Replay',
  'Replay recorded actions and check where the result changes',
  'Replay applies recorded actions from a specified start state and compares observations.',
  'Stop when a recorded target no longer matches the current state.',
  'Layout|Same|Changed',
  'Load fixture|Open menu|Select Save|Compare badge',
  'Load fixture|Open menu|Save missing|Stop on divergence',
  'Is the first divergent step reported?',
  'replay-from-event',
);
