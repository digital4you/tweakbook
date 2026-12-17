import {
  section,
  experiment as demo,
  R,
  pct,
  ms,
  seq,
  clamp,
  mint,
  blue,
  lilac,
  gold,
  banner,
  footer,
  round,
} from './lesson.js';
import { branch, journey, compare } from './models.js';
const add = section('automation', 'Agent Architecture & Planning'),
  option = branch(add),
  path = journey(add);

path(
  'Computer Use Agents (CUA)',
  'Have an assistant operate an app by looking at the screen',
  'A computer use agent observes software, chooses an input and checks the changed interface.',
  'Ground a Save action in the latest editor view and verify persistence.',
  'Button|Enabled|Disabled',
  'Observe draft|Locate Save|Press once|Check saved badge',
  'Observe draft|Locate Save|Wait for edits|Report blocked',
  'Can a disabled target prevent execution?',
);
path(
  'Vision-Language-Action Models (VLA)',
  'Turn a camera view and a sentence into a movement',
  'A vision-language-action model combines a visual observation with an instruction and predicts an action, such as moving a cursor to the requested button.',
  'Follow a color request using positions from a sample camera frame.',
  'Instruction|Red cup|Blue cup',
  'Red left · blue right|Select red|Move left|Grasp',
  'Red left · blue right|Select blue|Move right|Grasp',
  'Does switching the instruction change the movement?',
);
path(
  'Observe → Think → Act → Verify',
  'Check whether a click actually did what I wanted',
  'A feedback cycle revisits the environment after acting to test a predicted outcome.',
  'Compare expected and observed save status before finishing.',
  'Result|Saved|Conflict',
  'Unsaved draft|Choose Save|Press Save|Confirm persisted',
  'Unsaved draft|Choose Save|Press Save|Resolve conflict',
  'Can a completed click still fail verification?',
  'evaluator-loop',
);
path(
  'ReAct',
  'Let each tool result guide the next decision',
  'ReAct interleaves reasoning and actions with observations from the environment.',
  'Use the first lookup result to choose the next action and record concise decisions.',
  'Lookup|Found|Empty',
  'Need record|Search|One match|Open record',
  'Need record|Search|No match|Broaden search',
  'Does the observation affect the next call?',
);
path(
  'Plan-and-Execute',
  'Write a checklist first and then work through it',
  'Planning produces an ordered set of steps for an execution phase.',
  'Prepare a short plan and execute each dependency in order.',
  'Job|Export|Import',
  'Plan · select then export|Select draft|Export PDF|Verify file',
  'Plan · select then import|Select CSV|Import rows|Verify count',
  'Are the executed steps consistent with the plan?',
  'editable-plan task-timeline',
);
path(
  'Planner-Executor Architecture',
  'Separate the agent making a plan from the one doing the work',
  'A planner defines objectives and constraints for an executor that reports results.',
  'Transmit a read-only assignment and route blockers back to the planner.',
  'Resource|Available|Missing',
  'Planner · inspect|Executor · read|Return evidence|Planner · finish',
  'Planner · inspect|Executor · read|Report missing|Planner · revise',
  'Does the executor return blockers without expanding scope?',
  'dynamic-delegation',
);
path(
  'Hierarchical Task Planning',
  'Break a large job down into smaller and smaller tasks',
  'Hierarchical task planning breaks a large goal into smaller goals until each remaining step can be carried out directly.',
  'Expand the chosen report branch until one direct operation remains.',
  'Branch|Data|Layout',
  'Create report|Collect data|Load sales|Read sheet',
  'Create report|Style page|Set headings|Apply H1',
  'Can each leaf be traced to the overall goal?',
  'task-decomposition dynamic-delegation',
);
option(
  'Subgoal Generation',
  'Find what needs to happen before reaching a goal',
  'A subgoal supplies a missing condition for a larger objective.',
  'Identify the first unmet condition for sharing a file.',
  'File|Missing|Ready',
  'Recipient|Unknown|Known',
  'Create file first|Create then address|Ask who receives it|Review share',
  'Does satisfying a condition remove its subgoal?',
  'task-decomposition',
);
path(
  'Dynamic Replanning',
  'Find another route when a planned step fails',
  'Replanning uses the latest observation to revise remaining steps.',
  'Keep completed work and choose an available export route.',
  'Menu|Present|Moved',
  'Open draft|Find menu|Pick Export|Check PDF',
  'Open draft|Menu missing|Find command palette|Search Export',
  'Does a route change avoid repeating completed work?',
);
function feedback(closed) {
  return demo(
    [R('Starting position', 0, 100, 15, '%'), R('Disturbance', -30, 30, 20, '%'), R('Moves', 1, 5, 3)],
    'How much error remains after the unexpected displacement?',
    'Drag to place the starting point. Add a disturbance after the first move.',
    (g, a, b, n) => {
      let pos = a;
      const at = (v) => 60 + v * 2.6;
      banner(g, closed ? 'Feedback' : 'Fixed commands', 'Target 75');
      g.r(at(75), 41, 2, 110, gold);
      const path = [[at(a), 145]];
      for (let i = 0; i < n; i++) {
        pos += (75 - (closed ? pos : a)) * (closed ? 0.6 : 1 / n);
        if (i === 0) pos += b;
        path.push([at(pos), 145 - (95 * (i + 1)) / n]);
      }
      g.p(path, mint, 3);
      path.forEach(([x, y]) => g.d(x, y, 5, blue));
      const out = 'Final ' + round(pos) + ' · error ' + round(Math.abs(75 - pos));
      footer(g, out);
      return out + ' after ' + n + (n === 1 ? ' move.' : ' moves.');
    },
    (x) => [(x - 60) / 2.6],
    [
      ['Push left', [null, -20]],
      ['Push right', [null, 20]],
    ],
  );
}
add(
  'Closed-Loop Control',
  'Correct a movement after drifting off target',
  'Closed-loop control uses measured error to adjust the next command.',
  'Correct 60 percent of the remaining error on each move.',
  feedback(true),
  'negative-feedback-loop',
);
add(
  'Open-Loop Execution',
  'See what happens when moves run without feedback',
  'An open-loop sequence follows commands computed before execution.',
  'Split the original distance into equal steps and observe the effect of drift.',
  feedback(false),
);
option(
  'Behavior Trees',
  'Choose a fallback when a behavior fails',
  'Selectors try alternatives while sequences require each child to succeed.',
  'Run two children in order and stop as soon as the parent result is known.',
  'Parent|Selector|Sequence',
  'First child|Succeeds|Fails',
  'Return success|Try next child|Run next child|Return failure',
  'Does a selector skip unused alternatives after success?',
);
path(
  'Event-Driven Architecture',
  'Run work only when something happens',
  'Event producers publish changes that interested consumers handle independently.',
  'Dispatch each event to a matching listener.',
  'Event|File saved|User joined',
  'Editor emits|Event bus|Refresh index',
  'Room emits|Event bus|Update count',
  'Is unrelated work skipped?',
  'publish-subscribe event-sourcing',
);
path(
  'Asynchronous Execution',
  'Keep the screen usable while waiting for work',
  'An asynchronous operation allows other tasks to proceed until completion.',
  'Keep editing while a lookup runs and ignore results after cancellation.',
  'Status|Active|Cancelled',
  'Start lookup|Edit title|Receive result|Show matches',
  'Start lookup|Cancel request|Receive result|Discard matches',
  'Can a late result overwrite cancelled state?',
  'cancellation race-condition',
);
function queue(batch) {
  return demo(
    [R('Pending', 0, 10, 7), R(batch ? 'Chunk size' : 'Workers', 1, 5, 3)],
    'What happens to a partial final group?',
    'Drag over the queue to change its length.',
    (g, n, k) => {
      const groups = Math.ceil(n / k);
      banner(g, batch ? 'Dispatch groups' : 'FIFO queue', groups + (batch ? ' batches' : ' rounds'));
      if (!batch) {
        seq(k, (j) => {
          const y = 96 + (j - (k - 1) / 2) * 24;
          g.txt('Worker ' + (j + 1), 48, y, blue, 13);
          for (let i = j; i < n; i += k)
            g.box(105 + Math.floor(i / k) * 30, y, i + 1, i < k ? mint : gold, 26, 21);
        });
        footer(
          g,
          n ? 'Running now · ' + Math.min(k, n) + '    Waiting · ' + Math.max(n - k, 0) : 'Queue empty',
        );
        return n + ' tasks in ' + groups + ' rounds across ' + k + ' workers.';
      }
      seq(n, (i) => {
        g.box(41 + 37.5 * i, 84, i + 1, [mint, blue, gold, lilac][Math.floor(i / k) % 4], 31, 42);
      });
      for (let i = 0; i < n; i += k)
        g.r(26 + i * 37.5, 115, Math.min(n - i, k) * 37.5 - 6, 4, [mint, blue, gold, lilac][(i / k) % 4], 2);
      footer(g, 'After first group · ' + Math.max(0, n - k) + ' pending');
      return (
        groups + (batch ? ' chunks' : ' processing rounds') + ' for ' + n + ' actions at ' + k + ' per group.'
      );
    },
    (x, y, n, k) =>
      batch
        ? [(x - 22) / 37.5]
        : x < 92
          ? [0]
          : [Math.floor((x - 92) / 30) * k + clamp(Math.round((y - 96) / 24 + (k - 1) / 2), 0, k - 1) + 1],
    [
      ['Process one group', (a, b) => [Math.max(0, a - b)]],
      ['Fill queue', [10]],
    ],
  );
}
add(
  'Action Queues',
  'Line up pending commands and process them in order',
  'An action queue holds commands in the order they arrived. Each available worker takes the next command, leaving the rest waiting.',
  'Assign independent jobs in arrival order to a fixed worker pool with equal task times.',
  queue(false),
  'queue',
);
add(
  'Action Chunking',
  'Send several planned moves together',
  'Action chunking packages several consecutive moves for one dispatch. This reduces round trips but delays the next opportunity to correct course.',
  'Partition a sequence into ordered chunks and recheck state at boundaries.',
  queue(true),
);
add(
  'Parallel Perception and Reasoning',
  'Analyze the next frame while deciding about the previous one',
  'Pipelining overlaps sensing and reasoning across consecutive frames.',
  'Compute elapsed time for three frames with and without stage overlap.',
  compare(
    'Three frames',
    [ms('Vision', 80), ms('Decision', 120)],
    (a, b) => [
      [
        ['Serial', 3 * (a + b)],
        ['Pipelined', a + b + 2 * Math.max(a, b)],
      ],
      2 * Math.min(a, b) + ' ms saved',
      ' ms',
    ],
    'Does the pipeline include initial fill time?',
  ),
);
add(
  'Continuous Observation',
  'Check the screen often enough to catch a quick change',
  'Repeated sampling provides fresh observations even between actions.',
  'Count evenly spaced observations in the selected interval.',
  compare(
    'Polling',
    [R('Updates per second', 1, 30, 8), R('Seconds', 1, 10, 5)],
    (a, b) => [
      [
        ['Per second', a],
        ['Total', a * b],
      ],
      round(1000 / a) + ' ms between samples',
    ],
    'How long can a change go unseen?',
  ),
);
option(
  'World Models',
  'Preview what the next screen might look like before acting',
  'A world model predicts the next state given a state and an action.',
  'Predict the state of a drawer after a toggle or dismissal.',
  'Drawer|Open|Closed',
  'Action|Toggle|Dismiss',
  'Predict closed|Close drawer|Predict open|Remain closed',
  'Does a second toggle reverse the first prediction?',
);
add(
  'State Estimation',
  'Combine a noisy reading with what was expected',
  'A state estimator reconciles a prediction with imperfect measurements.',
  'Blend a fixed prior of 40 with a new reading using the selected measurement weight.',
  compare(
    'Estimated position',
    [pct('Measurement', 80), pct('Trust')],
    (a, b) => [
      [
        ['Prior', 40],
        ['Observed', a],
        ['Estimate', 40 + ((a - 40) * b) / 100],
      ],
      b + '% observation weight',
    ],
    'Does zero weight keep the prior?',
  ),
);
path(
  'Model Context Protocol (MCP)',
  'Give an AI app a common way to discover tools and data',
  'The Model Context Protocol provides a common way for an AI application to discover and use tools and data exposed by connected servers.',
  'Trace discovery and an authorized read in a simulated MCP session.',
  'Capability|Resource|Tool',
  'Initialize|resources/list|resources/read|Resource contents',
  'Initialize|tools/list|tools/call|Tool result',
  'Does discovery precede use of the selected capability?',
);
path(
  'Agent Harnesses',
  'Put budgets and checks around each agent run',
  'A harness manages the execution loop, tools, observations and stopping conditions.',
  'Check the remaining budget before dispatch and capture an outcome.',
  'Budget|Available|Spent',
  'Read state|Check limit|Dispatch|Record result',
  'Read state|Check limit|Stop|Record limit',
  'Does an exhausted budget stop the loop before dispatch?',
);
path(
  'Reusable Agent Skills',
  'Package a repeatable task so an assistant can follow it later',
  'A skill groups task instructions with reusable resources and constraints.',
  'Select a skill for the task and load only its relevant steps.',
  'Job|Format|Summarize',
  'Match formatter|Read style rules|Apply format',
  'Match summarizer|Read length limit|Condense text',
  'Can each skill be reused on another document?',
);
option(
  'Deterministic Workflows',
  'Get the same sequence every time for the same inputs',
  'A deterministic workflow follows fixed transitions for each input state.',
  'Route records by a fixed validation and duplicate rule.',
  'Record|Valid|Invalid',
  'Seen before|No|Yes',
  'Insert|Skip duplicate|Reject new|Flag invalid copy',
  'Do identical inputs always select the same transition?',
);
path(
  'Human-in-the-Loop Control',
  'Let a person decide whether an agent may continue',
  'A human checkpoint suspends automation until an explicit decision.',
  'Show the proposed change and resume only with matching approval.',
  'Decision|Approve|Decline',
  'Prepare draft|Pause|Review approved|Apply change',
  'Prepare draft|Pause|Review declined|Keep original',
  'Can declining leave the original unchanged?',
  'approval-gate editable-plan human-escalation',
);
