import {
  lab,
  range as R,
  pick as P,
  seq,
  tau,
  white,
  muted,
  mint,
  gold,
  blue,
  pink,
  lilac,
  ink,
  palette,
} from './core.js';
const workers = R('Agents', 2, 5, 3),
  state = P('Run state', 'Running|Blocked|Complete', 1);
lab('agent-tree', [workers, state, R('Delegation depth', 1, 3, 2)], ({ box, p, d }, n, s, h) => {
  const col = [blue, gold, mint][s],
    w = 400 / n;
  box(210, 25, 'Coordinator', lilac, 123, 29);
  for (let i = 0; i < n; i++) {
    const x = 10 + (i + 0.5) * w,
      highlight = i === n - 1;
    for (let j = 0; j < h; j++) {
      const y = 75 + j * 46;
      p(
        j
          ? [
              [x, y - 32],
              [x, y - 13],
            ]
          : [
              [210, 40],
              [210, 50],
              [x, 50],
              [x, 62],
            ],
        highlight ? col : muted,
        1.4,
      );
      box(
        x,
        y,
        j === 0
          ? ['Search', 'Write', 'Check', 'Edit', 'Ship'][i]
          : j === 1
            ? 'Task ' + (i + 1)
            : 'Tool ' + (i + 1),
        highlight ? col : mint,
        Math.min(w - 12, 100),
        27,
      );
      if (highlight) d(x + Math.min(w - 12, 100) / 2 - 2, y - 13, 4, col);
    }
  }
  return (
    n * h +
    ' descendants. ' +
    [
      'The last branch is working.',
      'A blocked leaf marks its entire branch in amber.',
      'All branches have completed.',
    ][s]
  );
});
lab(
  'trace-waterfall',
  [
    R('Parallel calls', 1, 5, 3),
    R('Call latency', 50, 600, 310, 'ms', 10),
    R('Stagger', 0, 150, 40, 'ms', 10),
  ],
  ({ r, txt }, n, a, b) => {
    const total = a + b * (n - 1);
    r(85, 26, 290, 11, lilac, 4);
    txt('Run', 49, 32);
    seq(n, (i) => {
      let y = 56 + 24 * i;
      r(85 + ((i * b) / total) * 290, y, (290 * a) / total, 14, palette[i], 4);
      txt('Call ' + (i + 1), 49, y + 7, white, 12);
    });
    txt(total + ' ms', 337, 14, mint, 12);
    return 'The last call finishes at ' + total + ' ms. Fully serial execution would take ' + n * a + ' ms.';
  },
);
lab(
  'context-map',
  [
    R('Source text', 1, 60, 23, 'k tokens'),
    R('Tool results', 1, 35, 14, 'k tokens'),
    R('Capacity', 30, 90, 64, 'k tokens'),
  ],
  ({ r, txt }, a, b, n) => {
    const w = (a / (a + b + 8)) * 338;
    r(38, 31, w, 122, blue, 6);
    r(42 + w, 31, 338 - w, (119 * b) / (b + 8), mint, 6);
    r(42 + w, 34 + (119 * b) / (b + 8), 338 - w, (119 * 8) / (b + 8), lilac, 6);
    txt('Files ' + a + 'k', 38 + w / 2, 89, ink, 15, 'center', w - 4);
    txt('Tools ' + b + 'k', 210 + w / 2, 31 + (59 * b) / (b + 8), ink, 14, 'center', 334 - w);
    txt(a + b + 8 + 'k / ' + n + 'k', 210, 171, a + b + 8 > n ? pink : white);
    return (
      'Including 8k history tokens, ' +
      (a + b + 8 > n ? a + b + 8 - n + 'k must be trimmed.' : n - a - b - 8 + 'k remain.')
    );
  },
);
lab(
  'budget-indicator',
  [
    R('Budget', 10, 100, 60, 'credits'),
    R('Spent', 1, 100, 26, 'credits'),
    R('Forecast', 1, 60, 23, 'credits'),
  ],
  ({ bars }, a, b, c) => {
    bars(['Budget', 'Actual', 'Projected'], [a, b, b + c], Math.max(100, b + c));
    return b >= a
      ? 'Budget exhausted. Pause before more work.'
      : b + c > a
        ? 'Forecast exceeds the limit by ' + (b + c - a) + ' credits.'
        : 'Forecast leaves ' + (a - b - c) + ' credits.';
  },
);
lab(
  'streaming-response',
  [R('Output rate', 2, 20, 9, 'words/s'), P('Stream', 'Live|Interrupted')],
  ({ wrap, r, txt }, a, b, t) => {
    const words =
      'The latest report is ready for review. Three sources agree on the main trend. Two figures still need checking before publication.'.split(
        ' ',
      );
    const k = Math.floor(Math.min(b ? 1.1 : 4, t * 4) * a);
    r(34, 30, 352, 131, ink, 12, blue);
    wrap(words.slice(0, k).join(' ') + ' ▏', 54, 55, 310, white, 15);
    txt(
      k >= words.length ? 'Complete' : b && t > 0.275 ? 'Interrupted' : 'Streaming',
      118,
      139,
      b ? gold : mint,
    );
    return (
      'At ' +
      a +
      ' words per second, ' +
      (b && a * 1.1 < words.length
        ? 'an interruption at 1.1 seconds leaves a partial response.'
        : 'the full message takes ' + (words.length / a).toFixed(1) + ' seconds.')
    );
  },
  4000,
);
lab(
  'activity-indicator',
  [state, R('Published events', 1, 8, 4)],
  ({ d, txt, r }, s, n, t) => {
    const f = [blue, gold, mint][s];
    seq(n, (i) => {
      r(60 + i * 37, 115, 30, 8, f, 4);
    });
    d(96, 73, s ? 8 : 7 + 3 * Math.sin(t * tau), f);
    txt(['Scanning files', 'Approval required', 'Scan finished'][s], 232, 73, white, 19);
    return (
      n +
      ' updates received. ' +
      [
        'Activity is indeterminate.',
        'Stop the animation until a decision arrives.',
        'Replace motion with a final status.',
      ][s]
    );
  },
  1300,
);
const cases = [
  [
    'approval-gate',
    'Publish report',
    'Awaiting|Approved|Declined',
    'Review publication|Publication allowed|Draft retained',
    'Approve or decline|Send once|Edit draft',
  ],
  [
    'tool-call-card',
    'read_file',
    'Running|Success|Error',
    'Reading input…|18 lines returned|Missing input',
    'Stop|Open result|Choose file',
  ],
  [
    'task-timeline',
    'Build run',
    'Start|Build|Finish',
    '12:02   Queued|12:03   Compiling|12:04   Ready',
    'Show queue|View log|Open build',
  ],
  [
    'agent-handoff',
    'Hand off draft',
    'Proposed|Accepted|Failed',
    'Writer owns draft|Editor owns draft|Writer still owns draft',
    'Review brief|Inspect transfer|Retry handoff',
  ],
  [
    'change-preview',
    'Theme update',
    'Original|Proposed|Applied',
    '−  gap 12px|+  gap 20px|✓  gap 20px',
    'Preview|Review diff|Undo edit',
  ],
  [
    'artifact-preview',
    'Release notes',
    'Draft|Revision|Final',
    'notes-v1.md|notes-v2.md|release.md',
    'Inspect draft|Compare versions|Open final',
  ],
  [
    'evidence-links',
    'Verify claim',
    'Cited|Inference|Missing',
    'Revenue rose 8% [1]|Likely seasonal|No data available',
    'Open table 1|Check assumption|Find evidence',
  ],
  [
    'run-summary',
    'Export batch',
    'Success|Partial|Failure',
    'All files exported|One page skipped|No outputs written',
    'Open folder|Review skipped page|Inspect error',
  ],
  [
    'decision-inbox',
    'Decision queue',
    'Routine|Urgent|Expired',
    'Pick a layout|Release blocked|Request withdrawn',
    'Choose style|Review release|Dismiss',
  ],
  [
    'run-cancellation',
    'Import job',
    'Active|Stop requested|Stopped',
    'Writing files|Finishing current file|Earlier writes remain',
    'Stop import|Check status|Review changes',
  ],
  [
    'checkpoint-and-resume',
    'Checkpoint',
    'Paused|Changed input|Valid input',
    'Saved after parsing|Source changed|Resume at formatting',
    'Validate input|Parse again|Continue',
  ],
  [
    'scoped-retry',
    'Send report',
    'Read error|Sent|Uncertain',
    'No data fetched|Delivery confirmed|Receipt missing',
    'Retry read|Open receipt|Check delivery first',
  ],
  [
    'editable-plan',
    'Create outline',
    'Original|Missing input|Revised',
    'Read → Draft → Edit|Draft needs source|Read → Draft → Review',
    'Edit steps|Restore source|Run revised plan',
  ],
  [
    'clarification-request',
    'Choose scope',
    'Current file|Project|Custom',
    'One file affected|All folders included|Select paths',
    'Apply locally|Review file list|Enter a path',
  ],
];
for (const [id, title, opts, states, actions] of cases)
  lab(
    id,
    [P('Scenario', opts, id === 'approval-gate' ? 0 : 1), P('Detail level', 'Compact|Expanded', 1)],
    ({ r, d, txt }, a, b) => {
      const y = b ? 20 : 45,
        col = [gold, mint, pink][a];
      r(43, y, 334, b ? 150 : 100, ink, 11, '#42536d');
      d(68, y + 23, 5, col);
      txt(title, 84, y + 23, col, 14, 'left');
      txt(states.split('|')[a], 65, y + 56, white, 18, 'left', 286);
      if (b) {
        r(64, y + 81, 288, 1, muted + '4e');
        txt('Run 07   /   ' + opts.split('|')[a], 65, y + 109, muted, 12, 'left', 113);
        r(188, y + 93, 169, 31, col, 6);
        txt(actions.split('|')[a], 272, y + 109, ink, 14, 'center', 156);
      }
      return (
        states.split('|')[a] +
        '. ' +
        (b
          ? 'The relevant action is “' + actions.split('|')[a] + '”.'
          : 'Expand the record to see the available action.')
      );
    },
  );
