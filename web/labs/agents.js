import {
  lab,
  labs,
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
lab(
  'agent-tree',
  [workers, state, R('Delegation depth', 1, 3, 2)],
  ({ box, p, d, r, glow, grad, txt }, n, s, h, t) => {
    const col = [blue, gold, mint][s],
      w = 400 / n;
    const start = 34,
      step = 128 / h;
    const bot = (x, y, w, label, f, status) => {
      glow(x, y, 62, f + '39');
      r(
        x - w / 2,
        y - 16,
        w,
        32,
        grad(x - w / 2, y - 16, x + w / 2, y + 16, '#263956', '#161b32'),
        9,
        f + 'bc',
        1.4,
      );
      let center = x;
      if (w >= 90) {
        const X = x - w / 2 + 18;
        r(X - 9, y - 6, 18, 13, null, 4, f, 1.6);
        r(X - 4, y - 2, 2, 5, f, 1);
        r(X + 2, y - 2, 2, 5, f, 1);
        p(
          [
            [X, y - 7],
            [X, y - 10],
          ],
          f,
          1.6,
        );
        d(X, y - 10, 1.8, f);
        center += 12;
      }
      txt(label, center, y + 0.5, white, 13, 'center', w - (w >= 90 ? 39 : 10));
      d(x + w / 2 - 3, y - 14, 6, ink);
      d(x + w / 2 - 3, y - 14, 4, status);
    };
    const progress = 0.5 - 0.5 * Math.cos(Math.PI * t);
    bot(210, start, 135, 'Coordinator', blue, [blue, gold, mint][s]);
    for (let i = 0; i < n; i++) {
      const x = 10 + (i + 0.5) * w,
        highlight = i === n - 1;
      for (let j = 0; j < h; j++) {
        const y = start + (j + 1) * step,
          f = palette[(i + 1) % 5];
        const x0 = j ? x : 210,
          y0 = y - step + (j ? 14 : 16),
          y1 = y - (j ? 13 : 16);
        const at = (u) => [x0 + (x - x0) * u, y0 + (y1 - y0) * u];
        p([at(0), at(1)], f + '80', 1.5);
        const u = progress * h - j;
        if (u >= 0 && u <= 1) {
          const dot = at(u);
          p([at(0), dot], f, 1.8);
          glow(...dot, 12, f);
          d(...dot, 3, white);
        }
        const status = highlight ? col : mint;
        if (!j) bot(x, y, Math.min(w - 14, 104), ['Search', 'Write', 'Check', 'Edit', 'Ship'][i], f, status);
        else
          box(
            x,
            y,
            (j === 1 ? 'Task ' : 'Tool ') + (i + 1),
            s === 2 || u > 0 ? status : muted,
            Math.min(w - 18, 79),
            26,
          );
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
  },
  3200,
);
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
    const span = (338 * (a + b + 8)) / Math.max(n, a + b + 8);
    const w = (a / (a + b + 8)) * span;
    r(38, 31, 342, 122, '#263045', 6);
    r(38, 31, w, 122, blue, 6);
    r(42 + w, 31, span - w, (119 * b) / (b + 8), mint, 6);
    r(42 + w, 34 + (119 * b) / (b + 8), span - w, (119 * 8) / (b + 8), lilac, 6);
    if (n < a + b + 8) r(38 + (342 * n) / (a + b + 8), 25, 3, 133, pink);
    txt('Files ' + a + 'k', 40, 17, blue, 13, 'left');
    txt('Tools ' + b + 'k', 210, 17, mint, 13);
    txt('History 8k', 379, 17, lilac, 13, 'right');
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
  [R('Output rate', 2, 20, 9, 'words/s'), P('Stream', 'Live|Interrupted|Complete')],
  ({ wrap, r, txt }, a, b) => {
    const words =
      'The latest report is ready for review. Three sources agree on the main trend. Two figures still need checking before publication.'.split(
        ' ',
      );
    const k = b === 2 ? words.length : Math.min(words.length - (b ? 1 : 0), Math.floor((b ? 1.1 : 0.7) * a));
    r(34, 30, 352, 131, ink, 12, blue);
    wrap(words.slice(0, k).join(' ') + (k >= words.length ? '' : ' ▏'), 54, 55, 310, white, 15);
    txt(a + ' words/s', 359, 139, muted, 12, 'right');
    txt(
      k >= words.length ? 'Complete' : b ? 'Interrupted' : 'Streaming',
      118,
      139,
      k >= words.length ? mint : b ? gold : mint,
    );
    return (
      'At ' +
      a +
      ' words per second, ' +
      (b === 1 && k < words.length
        ? 'an interruption at 1.1 seconds leaves a partial response.'
        : 'the full message takes ' + (words.length / a).toFixed(1) + ' seconds.')
    );
  },
);
lab(
  'activity-indicator',
  [P('Run state', 'Running|Blocked|Complete'), R('Published events', 1, 8, 4)],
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
    [gold, mint, pink],
  ],
  [
    'tool-call-card',
    'read_file',
    'Running|Success|Error',
    'Reading input…|18 lines returned|Missing input',
    'Stop|Open result|Choose file',
    [blue, mint, pink],
  ],
  [
    'task-timeline',
    'Build run',
    'Start|Build|Finish',
    '12:02   Queued|12:03   Compiling|12:04   Ready',
    'Show queue|View log|Open build',
    [gold, blue, mint],
  ],
  [
    'agent-handoff',
    'Hand off draft',
    'Proposed|Accepted|Failed',
    'Writer owns draft|Editor owns draft|Writer still owns draft',
    'Review brief|Inspect transfer|Retry handoff',
    [gold, mint, pink],
  ],
  [
    'change-preview',
    'Theme update',
    'Original|Proposed|Applied',
    '−  gap 12px|+  gap 20px|✓  gap 20px',
    'Preview|Review diff|Undo edit',
    [blue, gold, mint],
  ],
  [
    'artifact-preview',
    'Release notes',
    'Draft|Revision|Final',
    'notes-v1.md|notes-v2.md|release.md',
    'Inspect draft|Compare versions|Open final',
    [blue, gold, mint],
  ],
  [
    'evidence-links',
    'Verify claim',
    'Cited|Inference|Missing',
    'Revenue rose 8% [1]|Likely seasonal|No data available',
    'Open table 1|Check assumption|Find evidence',
    [mint, gold, pink],
  ],
  [
    'run-summary',
    'Export batch',
    'Success|Partial|Failure',
    'All files exported|One page skipped|No outputs written',
    'Open folder|Review skipped page|Inspect error',
    [mint, gold, pink],
  ],
  [
    'run-cancellation',
    'Import job',
    'Active|Stop requested|Stopped',
    'Writing files|Finishing current file|Earlier writes remain',
    'Stop import|Check status|Review changes',
    [blue, gold, pink],
  ],
  [
    'checkpoint-and-resume',
    'Checkpoint',
    'Paused|Changed input|Valid input',
    'Saved after parsing|Source changed|Resume at formatting',
    'Validate input|Parse again|Continue',
    [gold, pink, mint],
  ],
  [
    'scoped-retry',
    'Send report',
    'Read error|Sent|Uncertain',
    'No data fetched|Delivery confirmed|Receipt missing',
    'Retry read|Open receipt|Check delivery first',
    [pink, mint, gold],
  ],
  [
    'editable-plan',
    'Create outline',
    'Original|Missing input|Revised',
    'Read → Draft → Edit|Draft needs source|Read → Draft → Review',
    'Edit steps|Restore source|Run revised plan',
    [blue, pink, mint],
  ],
  [
    'clarification-request',
    'Choose scope',
    'Current file|Project|Custom',
    'One file affected|All folders included|Select paths',
    'Apply locally|Review file list|Enter a path',
    [mint, gold, blue],
  ],
];
for (const [id, title, opts, states, actions, tones] of cases) {
  lab(id, [P('Scenario', opts, 0), P('Detail level', 'Compact|Expanded', 1)], ({ r, d, txt }, a, b) => {
    const y = b ? 20 : 45,
      col = tones[a];
    r(43, y, 334, b ? 150 : 100, ink, 11, '#42536d');
    d(68, y + 23, 5, col);
    txt(title, 84, y + 23, col, 14, 'left');
    txt(states.split('|')[a], 65, y + 56, white, 18, 'left', 286);
    if (b) {
      r(64, y + 81, 288, 1, muted + '4e');
      txt(opts.split('|')[a], 65, y + 109, muted, 13, 'left', 113);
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
  });
  labs.get(id).record = { title, states: states.split('|') };
}
const decisions = 'Pending|Approved|Declined';
lab(
  'decision-inbox',
  [P('Request', 'Release|Layout|Archive'), P('Release', decisions), P('Layout', decisions)],
  ({ r, txt, d }, current, release, layout) => {
    const status = ['Pending', 'Approved', 'Declined', 'Expired'];
    const values = [release, layout, 3];
    ['Build 42', 'Brief layout', 'Archive draft'].forEach((title, i) => {
      const col = [gold, mint, pink, muted][values[i]],
        y = 24 + 50 * i;
      r(32, y, 356, 42, ink, 8, current === i ? lilac : '#374563');
      d(52, y + 21, 4, col);
      txt(title, 68, y + 21, white, 15, 'left');
      txt(status[values[i]], 365, y + 21, col, 14, 'right');
    });
    const pending = values.filter((v) => v === 0).length;
    return pending + (pending === 1 ? ' request needs review.' : ' requests need review.');
  },
);
