import {
  section,
  experiment as demo,
  R,
  P,
  ms,
  muted,
  mint,
  lilac,
  gold,
  pink,
  banner,
  footer,
  round,
} from './lesson.js';
import { branch, journey, compare } from './models.js';
const add = section('evaluation', 'Action Verification & Reliability'),
  option = branch(add),
  path = journey(add);

function verify(name, judge, check) {
  return demo(
    [R('Shift', -130, 130, 25, 'px', 5), P('Current state', 'Ready|Covered|Disabled|Replaced')],
    check,
    'Drag the current button away from the dotted outline. Change its state and check the result.',
    (g, x, s) => {
      const overlap = Math.max(0, 100 - Math.abs(x));
      const out = judge(x, s, overlap);
      const style = [mint, lilac, muted, gold][s];
      banner(g, name, ['Ready', 'Occluded', 'Disabled', 'New ID'][s], style);
      g.ctx.setLineDash([4, 4]);
      g.r(160, 62, 100, 54, null, 8, muted, 2);
      g.ctx.setLineDash([]);
      g.box(210 + x, 89, s === 3 ? 'Save #2' : 'Save #1', style, 100, 54);
      if (s === 1) g.box(210 + x, 89, 'Overlay', pink, 110, 66);
      g.d(210, 89, 4, pink);
      g.txt('Old center · ' + overlap + '% overlap', 210, 140, muted);
      footer(g, out);
      return 'Shift ' + x + ' px · ' + out + '.';
    },
    (x) => [x - 210],
    [
      ['Align', [0]],
      ['Cover', [null, 1]],
      ['Replace', [null, 3]],
    ],
  );
}
add(
  'Actionability Checks',
  'Check a button can really be clicked right now',
  'Actionability combines existence, visibility, hit testing and enabled state before input.',
  'Verify the original center still hits the enabled original button.',
  verify(
    'Before click',
    (x, s) => (s ? 'Blocked by state' : Math.abs(x) >= 50 ? 'Point misses' : 'Ready to click'),
    'Does a covered or disabled button stop the action?',
  ),
);
add(
  'State Change Detection',
  'Notice if a control has moved or changed state',
  'Change detection compares selected properties across observations.',
  'Compare the current box and state with the original ready button.',
  verify(
    'State snapshot',
    (x, s) => (x || s ? 'Changed' : 'No change'),
    'Does a state-only change register?',
  ),
  'state-delta',
);
add(
  'Screenshot Comparison',
  'Measure how much of a screen changed between captures',
  'A screenshot comparison measures visual differences between aligned images.',
  'Estimate changed pixels for two flat rectangular masks, counting removed and added areas.',
  verify(
    'Mask comparison',
    (x, s, k) => (200 - 2 * k) * 54 + ' px² symmetric difference',
    'Can identical geometry hide a change in identity?',
  ),
  'difference-blending',
);
add(
  'Accessibility Tree Diffing',
  'Spot changes to roles and enabled states even when pixels look alike',
  'A semantic diff compares identities and exposed properties between node trees.',
  'Compare ID, enabled state and bounds while ignoring overlays outside the selected subtree.',
  verify(
    'Node diff',
    (x, s) =>
      s === 3
        ? 'Removed 1 · added 2'
        : s === 2
          ? 'Enabled → false'
          : x
            ? 'Bounds changed'
            : 'Same node properties',
    'Can a different ID be detected in the same position?',
  ),
);
add(
  'Target Continuity',
  'Follow the same control as it moves',
  'Target continuity associates observations with the intended object over time.',
  'Track a stable sample identity across movement and pause when hidden.',
  verify(
    'Follow ID 1',
    (x, s) => (s === 3 ? 'New identity' : s === 1 ? 'Wait until visible' : 'Same ID at x ' + (210 + x)),
    'Does moving preserve the original identity?',
  ),
);
add(
  'Stale Element Detection',
  'Recognize when a saved reference points to a removed control',
  'A stale handle refers to an element that is no longer attached to the current interface.',
  'Compare live element identity before reusing a stored reference.',
  verify(
    'Stored handle',
    (x, s) => (s === 3 ? 'Stale · resolve again' : 'Still attached'),
    'Can a replacement at the same location invalidate the handle?',
  ),
);
add(
  'Element Re-identification',
  'Find a button again after the page rebuilds it',
  'Re-identification resolves a fresh target using stable semantic and spatial evidence.',
  'Require a matching Save label and at least half overlap for a replacement candidate.',
  verify(
    'Resolve Save',
    (x, s, k) => (s !== 3 ? 'Original ID' : k >= 50 ? 'Candidate #2 · verify' : 'Ask for another match'),
    'Is a distant replacement treated as uncertain?',
  ),
);
add(
  'Spatial Overlap Matching',
  'Pair boxes across frames by their shared area',
  'Spatial matching uses a geometric similarity score to propose correspondences.',
  'Use intersection over union and a 0.5 match threshold for equal height boxes.',
  verify(
    'Geometric match',
    (x, s, k) => 'IoU ' + round(k / (200 - k)) + ' · ' + (k / (200 - k) >= 0.5 ? 'match' : 'no match'),
    'Do boxes without shared pixels score zero?',
  ),
);
add(
  'Visibility Checks',
  'Check whether any of the button can be seen',
  'Visibility checks distinguish a rendered area from a fully hidden target.',
  'Report visibility independently of enabled state and identity.',
  verify(
    'Visible pixels',
    (x, s) => (s === 1 ? 'Fully hidden' : 'Visible in viewport'),
    'Can a disabled button be visible?',
  ),
);
add(
  'Occlusion Detection',
  'Tell when a popup covers the target',
  'An occluder blocks the intended surface at an interaction point.',
  'Inspect the top layer at the updated center before clicking.',
  verify(
    'Top layer',
    (x, s) => (s === 1 ? 'Overlay intercepts point' : 'Button is topmost'),
    'Does the overlay intercept input?',
  ),
  'occlusion-culling',
);
add(
  'UI Stability Detection',
  'Wait until a button stops moving before clicking',
  'Stable geometry across observations reduces clicks on moving targets.',
  'Compare positions across two consecutive observations with a five pixel tolerance.',
  verify(
    'Frame stability',
    (x) => (Math.abs(x) <= 5 ? 'Within tolerance' : 'Wait for next frame'),
    'Does a large shift restart the wait?',
  ),
  'layout-shift',
);
option(
  'Precondition Validation',
  'Catch missing requirements before an action starts',
  'A precondition must be true before execution is allowed.',
  'Require a selected record and edit access before updating.',
  'Record|Selected|Missing',
  'Access|Edit|Read',
  'Ready|Need write access|Select a record|Two blockers',
  'Do both conditions have to pass?',
  'dependency-gate',
);
option(
  'Postcondition Verification',
  'Check the expected change really happened afterwards',
  'A postcondition describes the state a successful action must produce.',
  'Require the expected saved version and matching content after writing.',
  'Version|New|Old',
  'Content|Matches|Differs',
  'Verified|Content mismatch|Stale version|Failed both checks',
  'Is a version bump alone insufficient?',
  'evaluator-loop',
);
function wait(auto) {
  return compare(
    auto ? 'Automatic checks' : 'Wait for ready',
    [ms('Ready after', 280, 800), ms('Timeout', 400, 800)],
    (t, b) => {
      const elapsed = auto ? Math.ceil(t / 100) * 100 : t;
      return [
        [
          ['Ready', t],
          ['Limit', b],
          ['Waited', Math.min(elapsed, b)],
        ],
        elapsed <= b ? 'Proceed' : 'Timeout',
        ' ms',
      ];
    },
    'Can the action proceed after its deadline?',
  );
}
add(
  'Explicit Waits',
  'Wait for a chosen condition up to a time limit',
  'An explicit wait blocks until a named condition succeeds or time runs out.',
  'Wait for the ready event up to the deadline.',
  wait(false),
);
add(
  'Auto-Waiting',
  'Let the automation recheck readiness before each click',
  'Auto-waiting retries built-in actionability checks within a timeout.',
  'Model automatic checks every 100 ms and stop at the deadline.',
  wait(true),
);
path(
  'Event-Based Synchronization',
  'Continue only once a specific event arrives',
  'A listener can synchronize work to an event without periodic polling.',
  'Subscribe before initiating work and ignore unrelated events.',
  'Signal|Saved|Resized',
  'Subscribe to saved|Start save|Saved received|Continue',
  'Subscribe to saved|Start save|Resize ignored|Keep waiting',
  'Does an unrelated event fail to release the wait?',
);
option(
  'Action Acknowledgements',
  'Tell a request being accepted apart from work finishing',
  'An acknowledgement can confirm receipt without establishing success.',
  'Report receipt and completion as independent signals.',
  'Receipt|Acknowledged|Missing',
  'Effect|Verified|Unknown',
  'Confirmed|Accepted · pending|Verified by observation|Unknown · reconcile',
  'Can an accepted action remain incomplete?',
  'run-cancellation',
);
path(
  'Failure Recovery',
  'Resume safely after a failed operation',
  'Recovery chooses a next step based on what failed and what state persisted.',
  'Recheck before retrying to avoid repeating a committed action.',
  'State|Committed|Unchanged',
  'Timeout|Read current state|Skip retry|Verify',
  'Timeout|Read current state|Retry once|Verify',
  'Can an already committed action be repeated?',
  'scoped-retry tool-fallback checkpoint-and-resume',
);
add(
  'Loop Detection',
  'Catch an agent repeating the same steps without progress',
  'Repeated state-action pairs can signal a loop when progress stalls.',
  'Count repeated A to B cycles and stop at a fixed limit.',
  compare(
    'A → B → A',
    [R('Cycles', 1, 10, 4), R('Stop after', 1, 10, 3)],
    (a, b) => [
      [
        ['Observed', a],
        ['Threshold', b],
      ],
      a >= b ? 'Break loop' : 'Continue monitoring',
    ],
    'Will an exact threshold match trigger a stop?',
  ),
  'run-termination',
);
option(
  'Deadlock Detection',
  'Find two jobs that are waiting on each other',
  'A cycle in a wait-for graph can reveal deadlock for single-instance exclusive resources.',
  'Trace which job holds the resource each other job needs.',
  'Job A|Needs B|Free',
  'Job B|Needs A|Free',
  'Cycle · deadlock|B can release A|A can release B|No waiting',
  'Is a single waiting job distinguished from a cycle?',
  'deadlock-freedom',
);
option(
  'Task Completion Verification',
  'Check the entire user goal before declaring success',
  'A completion verifier checks the requested end state against every acceptance condition.',
  'Verify that a file exists and contains the requested data.',
  'File|Found|Missing',
  'Data|Matches|Wrong',
  'Complete|Fix content|Find output file|Incomplete',
  'Do all requirements have to hold at once?',
  'run-summary task-success-rate',
);
