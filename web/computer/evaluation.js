import {
  section,
  experiment as demo,
  R,
  P,
  seq,
  clamp,
  white,
  mint,
  blue,
  lilac,
  gold,
  pink,
  banner,
  footer,
  round,
  line,
} from './lesson.js';
import { branch, journey, compare, trace } from './models.js';
const add = section('evaluation', 'Computer Use Benchmarks & Evaluation'),
  option = branch(add),
  path = journey(add);

function fixture(environment, targets, compact = false) {
  const buttons = targets.split('|');
  return demo(
    [P('Find', targets, 1), P('Point at', targets), R('Target width', 32, 110, compact ? 48 : 92, 'px', 2)],
    'Does the chosen control match the requested one?',
    'Pick the requested control. This is a miniature original task, not a benchmark score.',
    (g, i, j, w) => {
      banner(g, environment, 'Find ' + buttons[i]);
      g.r(17, 40, 386, 102, '#202941', 10, '#455574');
      if (environment === 'Design tools') {
        g.p(
          [
            [37, 71],
            [119, 48],
            [278, 70],
            [371, 49],
          ],
          lilac,
          2,
        );
        for (const [x, y] of [
          [37, 71],
          [119, 48],
          [278, 70],
          [371, 49],
        ])
          g.r(x - 4, y - 4, 8, 8, white);
      } else if (environment === 'Desktop grounding') {
        g.r(94, 49, 232, 24, blue + '44', 3);
        g.txt('Selected text in a document', 210, 61, white, 13);
      } else if (environment === 'Screen target') {
        g.p(
          [
            [64, 73],
            [118, 45],
            [153, 61],
            [290, 50],
            [366, 73],
          ],
          '#657d98',
          0,
        );
        g.d(225, 59, 9, gold);
      } else if (environment === 'Test toolbar') {
        g.d(42, 60, 10, mint);
        g.txt('Record ' + (i + 1), 64, 60, white, 14, 'left');
      } else {
        for (const [k, c] of [pink, gold, mint].entries()) g.d(34 + 11 * k, 52, 3, c);
        seq(12, (k) => g.r(27 + k * 31, 65, 23, 6, '#42536d', 2));
      }
      buttons.forEach((s, k) => {
        const x = 84 + 126 * k;
        g.box(x, 99, s, blue, w, 36);
        if (k === j)
          g.p(
            [
              [x + 5, 104],
              [x + 24, 118],
              [x + 14, 120],
              [x + 10, 130],
            ],
            white,
            0,
          );
      });
      const out = i === j ? 'Correct control' : 'Try again';
      footer(g, out + ' · simulated task', i === j ? mint : gold);
      return 'Practice only · selected ' + buttons[j] + ' · ' + out + '.';
    },
    (x, y, i, j, w) => {
      const k = Math.round((x - 84) / 126);
      return k >= 0 && k < 3 && Math.abs(y - 99) <= 18 && Math.abs(x - 84 - 126 * k) <= w / 2
        ? [null, k]
        : [];
    },
    [
      ['Next target', (a) => [(a + 1) % 3]],
      ['Next selection', (a, b) => [null, (b + 1) % 3]],
    ],
  );
}
function task(t, d, f, a, choice, p, q, check) {
  add(t, d, f, a, trace(t + ' · practice', choice, p, q, check));
}
task(
  'OSWorld',
  'Test whether a desktop assistant actually completed a task',
  'OSWorld evaluates computer-use agents on tasks in real operating system environments.',
  'Practice an example file goal and check final state independently of the action path.',
  'Save to|Requested folder|Other folder',
  'Create report|Save to Reports|Check path|Goal met',
  'Create report|Save elsewhere|Check path|Wrong destination',
  'Does the saved file satisfy the requested destination?',
);
add(
  'OSWorld-G',
  'Test whether an agent can locate a desktop interface element',
  'OSWorld-G tests whether an agent can turn a written instruction into the correct location of a control on a desktop screen.',
  'Locate the requested desktop command in a compact practice toolbar.',
  fixture('Desktop toolbar', 'File|View|Edit', true),
);
add(
  'ScreenSpot',
  'Check if a point matches the control named in an instruction',
  'ScreenSpot tests whether an agent can use a written instruction to point inside the correct control in a screenshot.',
  'Select the control corresponding to a short instruction in a practice screenshot.',
  fixture('Screen target', 'Back|Save|Share'),
);
add(
  'ScreenSpot-Pro',
  'Practice finding a tiny control in a dense professional interface',
  'ScreenSpot-Pro focuses on grounding in high-resolution professional software.',
  'Reduce target width and identify a tool among neighboring controls.',
  fixture('Design tools', 'Pan|Pen|Fill', true),
);
task(
  'WebArena',
  'Test whether a browser agent changes the right website state',
  'WebArena uses reproducible web environments for functional task evaluation.',
  'Practice checking a shopping cart against a requested quantity.',
  'Quantity|Two|One',
  'Open item|Add two|Read cart|Goal met',
  'Open item|Add one|Read cart|Quantity mismatch',
  'Is final cart state verified?',
);
task(
  'VisualWebArena',
  'Test whether an agent uses the picture when choosing a product',
  'VisualWebArena tests web tasks that require reading the page and inspecting images, such as choosing the correct product by its appearance.',
  'Use the product image to distinguish two equally named items in a practice task.',
  'Thumbnail|Blue|Red',
  'Find blue mug|Inspect thumbnail|Choose blue|Visual match',
  'Find blue mug|Inspect thumbnail|Choose red|Wrong variant',
  'Would the title alone distinguish the variants?',
);
task(
  'BrowserGym',
  'Try a repeatable observe and act loop for browser tasks',
  'BrowserGym offers a common environment interface for browser agents and evaluations.',
  'Trace a local example through reset, observation, action and outcome.',
  'Action|Submit|Cancel',
  'Reset task|Observe form|Submit|Goal reached',
  'Reset task|Observe form|Cancel|Goal pending',
  'Can the task restart from a known observation?',
);
task(
  'WebVoyager',
  'Check a multimodal web assistant on a realistic browsing goal',
  'WebVoyager is a web agent and evaluation setup for tasks on real websites. It uses screenshots and text to decide what to do next.',
  'Simulate a travel search and verify the requested date on the result.',
  'Date|Friday|Saturday',
  'Read Friday request|Select Friday|Search|Date matches',
  'Read Friday request|Select Saturday|Search|Date mismatch',
  'Is a plausible result rejected when the requested date differs?',
);
task(
  'Mind2Web',
  'Compare the next browser action against a recorded demonstration',
  'Mind2Web provides annotated web tasks for studying generalization across websites.',
  'Compare the proposed target and operation against a held-out demonstration.',
  'Candidate|Correct link|Other link',
  'Read task|Choose account|Compare click|Step matches',
  'Read task|Choose support|Compare click|Wrong element',
  'Does correct action type still require the right element?',
);
task(
  'AndroidWorld',
  'Check an Android assistant against actual app state',
  'AndroidWorld supports dynamically parameterized mobile tasks and programmatic evaluation.',
  'Practice verifying an alarm against the requested hour.',
  'Alarm|07:00|08:00',
  'Request 07:00|Set 07:00|Read alarms|Match',
  'Request 07:00|Set 08:00|Read alarms|Wrong hour',
  'Does the stored alarm match the generated task?',
);
task(
  'Windows Agent Arena',
  'Evaluate a desktop task in a Windows environment',
  'Windows Agent Arena evaluates agents performing tasks in Windows applications.',
  'Review a practice task by checking a file property after a desktop action.',
  'Extension|CSV|TXT',
  'Open spreadsheet|Export CSV|Check extension|Goal met',
  'Open spreadsheet|Export TXT|Check extension|Wrong format',
  'Does the final file match the requested format?',
);
add(
  'UI-Vision',
  'Evaluate how well an assistant understands a desktop screen',
  'UI-Vision studies desktop GUI understanding through grounding, spatial reasoning and action prediction.',
  'Practice the element-grounding part with a compact row of controls.',
  fixture('Desktop grounding', 'Cut|Copy|Paste', true),
);
function hit(click) {
  return demo(
    [
      R('Point X', 0, 380, 235, 'px', 5),
      R('Target width', 20, 160, 80, 'px', 10),
      R('Point Y', 0, 100, 45, 'px', 5),
    ],
    'Does the verdict change exactly at the target boundary?',
    'Drag the marker inside and outside the target rectangle.',
    (g, x, w, y) => {
      const ok = Math.abs(x - 190) <= w / 2 && Math.abs(y - 50) <= 25;
      banner(g, click ? 'Click location' : 'Predicted center', ok ? 'Hit' : 'Miss', ok ? mint : pink);
      g.r(20, 40, 380, 100, '#19253c', 7);
      g.r(210 - w / 2, 65, w, 50, blue + '22', 6, blue);
      g.d(x + 20, y + 40, 6, ok ? mint : pink);
      footer(g, '(' + x + ', ' + y + ') · ' + w + ' × 50 px');
      return 'One sample · ' + (ok ? 'inside' : 'outside') + ' the inclusive target box.';
    },
    (x, y) => [x - 20, null, y - 40],
    [
      ['Center', [190, null, 50]],
      ['Miss', [30, null, 10]],
    ],
  );
}
add(
  'Grounding Accuracy',
  'Count how often a predicted point is inside the correct region',
  'Point-based grounding accuracy is the proportion of predictions inside annotated target boxes.',
  'Score a predicted point against inclusive box bounds before averaging over examples.',
  hit(false),
);
add(
  'Click Accuracy',
  'Measure whether a click landed inside the intended button',
  'Click accuracy measures how many executed clicks hit the intended targets.',
  'Score the actual click position against a rectangular hit area.',
  hit(true),
  'touch-target fittss-law',
);
function rate(t, d, f, a, numerator, other, check, link) {
  add(
    t,
    d,
    f,
    a,
    demo(
      [R(numerator, 0, 50, 16), R(other, 0, 50, 4)],
      check,
      'Drag along the sample bar to change the count in the first group.',
      (g, x, y) => {
        const total = x + y,
          out = total ? round((100 * x) / total) + '%' : 'No observations';
        banner(g, t, out);
        seq(total, (i) =>
          g.r(32 + (i % 20) * 18, 46 + Math.floor(i / 20) * 15, 14, 10, i < x ? mint : lilac, 2),
        );
        line(g, 32, 126, 356, total ? x / total : 0, mint);
        footer(g, x + ' ' + numerator.toLowerCase() + ' / ' + total + ' total');
        return total
          ? x + ' of ' + total + ' · ' + out + '.'
          : 'Add at least one observation to calculate a rate.';
      },
      (px, py, x, y) => {
        const r = clamp((px - 32) / 356, 0, 0.99);
        return [y ? (r * y) / (1 - r) : r * 50];
      },
      [
        ['No samples', [0, 0]],
        ['All in first group', [20, 0]],
      ],
    ),
    link,
  );
}
rate(
  'Step Success Rate',
  'See how many individual steps worked',
  'Step success rate counts successful operations among all evaluated steps.',
  'Divide successful steps by the combined passed and failed step count.',
  'Passed steps',
  'Failed steps',
  'Can a failed task contain successful steps?',
  'task-success-rate',
);
rate(
  'First-Attempt Success Rate',
  'Track how often the first try works without retries',
  'First-attempt success counts tasks completed on the initial attempt among all attempted tasks.',
  'Treat a later recovery as a failed first attempt.',
  'First try wins',
  'Other tasks',
  'Do retry successes stay out of the numerator?',
  'task-success-rate',
);
rate(
  'False Action Rate',
  'Count how often an agent acts when it should stay still',
  'A false action rate needs an explicit population of negative opportunities.',
  'Divide unwanted actions by situations requiring no action.',
  'False actions',
  'Correct holds',
  'Are ordinary positive cases excluded from this rate?',
);
rate(
  'Recovery Rate',
  'Measure how many failed runs get back on track',
  'Recovery rate measures successful recoveries among eligible failures.',
  'Count failures that recovered and those still unresolved.',
  'Recovered',
  'Unresolved',
  'Does the denominator contain only eligible failures?',
);
rate(
  'Human Intervention Rate',
  'Measure how often a person has to step in',
  'Intervention rate is the fraction of runs requiring at least one human intervention.',
  'Count a run once even if a person takes control repeatedly.',
  'Assisted runs',
  'Autonomous runs',
  'Is each run counted at most once?',
  'human-escalation',
);
function unit(cost) {
  return compare(
    cost ? 'Spend per success' : 'Actions per task',
    [
      R(cost ? 'Spend' : 'Actions', 0, 200, 80, cost ? 'USD' : ''),
      R(cost ? 'Successes' : 'Tasks', 0, 30, 10),
    ],
    (x, y) => [
      y
        ? [
            ['Total', x],
            [cost ? 'Per success' : 'Per task', x / y],
          ]
        : [['Total', x]],
      y ? round(x / y) + (cost ? ' USD per success' : ' actions per task') : 'No average · zero denominator',
    ],
    'Is a zero denominator reported without claiming a valid average?',
  );
}
add(
  'Actions per Task',
  'Find how many actions each task took on average',
  'Mean actions per task divides all counted actions by the number of tasks in the cohort.',
  'Include all attempted tasks and document whether retries count.',
  unit(false),
);
add(
  'Cost per Successful Task',
  'Include failed runs when estimating the price of a success',
  'Cost per successful task divides aggregate spend by successful completions.',
  'Keep unsuccessful run costs in the numerator and flag zero completions.',
  unit(true),
);
option(
  'Execution-Based Evaluation',
  'Score the actual result even if the agent took another route',
  'Execution-based evaluation inspects the resulting environment against a goal.',
  'Judge final file existence and contents independent of the recorded path.',
  'Output|Correct|Missing',
  'Path|Reference|Alternate',
  'Pass|Pass via alternate path|Fail despite path|Fail · output missing',
  'Can a different path still pass?',
);
option(
  'Trajectory Evaluation',
  'Score the steps taken as well as the result',
  'Trajectory evaluation inspects intermediate actions for constraints and efficiency.',
  'Compare outcome and path compliance as separate dimensions.',
  'Goal|Reached|Missed',
  'Path|Allowed|Violates rule',
  'Pass both|Path violation|Goal failed|Fail both',
  'Is a forbidden step visible even on success?',
);
path(
  'Deterministic Replay',
  'Repeat a recorded run from the same starting conditions',
  'Deterministic replay controls initial state and external sources of variation.',
  'Replay a saved input and compare output with a frozen or changed clock.',
  'Clock|Frozen|Changed',
  'Restore state|Replay input|Same time|Match',
  'Restore state|Replay input|New time|Divergence',
  'Is time controlled along with inputs?',
  'replay-from-event',
);
add(
  'Synthetic UI Fixtures',
  'Build a tiny fake screen for repeatable interaction checks',
  'A synthetic fixture provides a controlled interface with known targets and reproducible state.',
  'Recreate a three-button toolbar and vary the requested action and target width.',
  fixture('Test toolbar', 'Add|Edit|Remove'),
);
