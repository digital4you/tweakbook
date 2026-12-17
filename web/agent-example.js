import { labs, fmt, seq } from './labs/core.js';
// These records describe a local scenario. No tool calls or timers run in the examples.
const scenarios = {
  'approval-gate': [
    'Reopen|Approve once|Decline',
    'Publish April.pdf to the team workspace? Only this report is included.|One publication authorized. Future reports still require approval.|No publication. April.pdf stays in Drafts.',
  ],
  'tool-call-card': [
    'Start read|Return result|Fail read',
    'read_file("brief.md") · waiting for the file|brief.md · 18 lines · 42 ms\n# Spring release\nShare the new map with reviewers.|File missing · 18 ms\nCheck the path to brief.md before retrying.',
  ],
  'task-timeline': [
    'Queue|Build|Finish',
    '12:02 · Job 42 enters the build queue.|12:03 · Compiling 18 modules. The source check passed.|12:04 · Build 42 produced preview.zip. All checks passed.',
  ],
  'agent-handoff': [
    'Propose|Accept|Reject',
    'Writer → Editor\nTransfer the draft with two unresolved comments?|Writer → Editor ✓\nEditor owns v2 and both open comments.|Editor declined the transfer. Writer keeps v2 and both comments.',
  ],
  'change-preview': [
    'Revert|Preview diff|Apply edit',
    'layout.css · original\n  gap: 12px|layout.css · proposed\n− gap: 12px\n+ gap: 20px|layout.css · saved\n  gap: 20px',
  ],
  'artifact-preview': [
    'v1|v2|Final',
    'notes-v1.md\nAdded maps. Fixed bugs.|notes-v2.md\nExplore the city map and save places.|release.md\nFind your next stop on the city map. Save places for later.',
  ],
  'evidence-links': [
    'Open citation|Inspect inference|Missing source',
    'Table 1 · March 100 · April 108\nThe 8% rise is supported by these two values.|The table has no seasonal breakdown. Treat seasonality as a hypothesis.|No source attached. Withhold the claim until a table is available.',
  ],
  'run-summary': [
    'Complete all|Skip a page|Fail export',
    '4 of 4 pages exported to brief.pdf.|3 of 4 pages exported. Page 2 is missing a font.|No pages exported. The output folder is read-only.',
  ],
  'run-cancellation': [
    'Start import|Request stop|Confirm stop',
    '2 of 8 files written. File 3 is open.|Finishing file 3. No further files will start.|3 files kept. Files 4 to 8 were never opened.',
  ],
  'checkpoint-and-resume': [
    'Pause|Change file|Validate and resume',
    'Saved after parsing brief.md at revision 4. Input still matches rev 4.|Revision 5 no longer matches rev 4. Reparse the input or restore rev 4 before continuing.|Input matches the saved checkpoint. Continue at formatting.',
  ],
  'scoped-retry': [
    'Fail read|Retry read|Lose receipt',
    'The source read failed before delivery. Retrying the read is safe.|Read succeeded. Report sent once. Receipt 081 confirms delivery.|Delivery status unknown. Check receipt 081 before trying another send.',
  ],
  'editable-plan': [
    'Restore|Remove source|Add review',
    '1. Read source\n2. Draft copy\n3. Edit copy|1. Draft copy · blocked until a source is attached\n2. Edit copy|1. Read source\n2. Draft copy\n3. Request peer review',
  ],
  'clarification-request': [
    'This file|Project|Choose paths',
    'Only /site/index.html is included.|All 18 project files are in scope. Review the list first.|/site/docs and /site/images only. Build files are excluded.',
  ],
};
// The available next actions depend on the outcome of the previous decision.
const nextActions = {
  'approval-gate': [[1, 2], [0], [0]],
  'agent-handoff': [[1, 2], [0], [0]],
  'change-preview': [[1], [2, [0, 'Discard']], [0]],
  'run-cancellation': [[1], [2], [0]],
  'tool-call-card': [[1, 2], [0], [0]],
  'checkpoint-and-resume': [
    [1, 2],
    [
      [2, 'Reparse input'],
      [0, 'Restore rev 4'],
    ],
    [0],
  ],
  'dry-run': [[1], [2, 0], [0]],
  'structured-output-repair': [[1], [2, 0], [0]],
  'human-escalation': [[1], [2], [0]],
  'undo-window': [[1, 2], [0], [0]],
};
export function agentExample(dialog, c, values, icon, esc, commit) {
  const { fields, flow, record } = labs.get(c.id);
  const panel = dialog.querySelector('.agent-panel'),
    params = dialog.querySelector('.params');
  const [a, b, n] = values;
  const group = (i, labels = fields[i].options, actions) =>
    '<div class="agent-choices" role="group" aria-label="' +
    esc(fields[i].name) +
    '">' +
    (actions ?? labels.map((_, j) => j))
      .map((item) => {
        const [j, label] = Array.isArray(item) ? item : [item, labels[item]];
        return (
          '<button data-field="' +
          i +
          '" data-value="' +
          j +
          '" ' +
          (actions ? '' : 'aria-pressed="' + (values[i] === j) + '"') +
          '>' +
          esc(label) +
          '</button>'
        );
      })
      .join('') +
    '</div>';
  const row = (name, value, ratio = 1, start = 0) =>
    '<div class="run-row"><span>' +
    esc(name) +
    '</span><i><b style="width:' +
    Math.min(100, ratio * 100) +
    '%;margin-left:' +
    start * 100 +
    '%"></b></i>' +
    esc(value) +
    '</div>';
  let title,
    status,
    body,
    actions = '',
    message;
  if (c.id === 'decision-inbox') {
    title = 'Decision inbox';
    status = [b, n].filter((v) => !v).length + ' pending';
    const items = ['Release build 42', 'Use the two-column brief', 'Archive draft'];
    const states = [fields[1].options[b], fields[2].options[n], 'Expired'];
    body = items
      .map(
        (item, i) =>
          '<button class="inbox-row" data-field="0" data-value="' +
          i +
          '" aria-pressed="' +
          (a === i) +
          '">' +
          item +
          '<span>' +
          states[i] +
          '</span></button>',
      )
      .join('');
    message = [
      'Urgent · A release to the team workspace needs review.',
      'Routine · Choose whether to use this layout for the project brief.',
      'The author withdrew this request. No decision is needed.',
    ][a];
    if (a < 2) {
      const decision = values[a + 1];
      actions = group(a + 1, ['Reopen request', 'Approve', 'Decline'], decision ? [0] : [1, 2]);
      if (decision) message = items[a] + ' · ' + states[a] + '. The other requests are unchanged.';
    }
  } else if (record) {
    const [buttons, notes] = scenarios[c.id] || [];
    title = record.title;
    status = fields[0].options[a];
    const detail = record.notes?.[a] ?? notes.split('|')[a];
    body = record.states[a] === status ? '' : '<strong>' + esc(record.states[a]) + '</strong>';
    actions = group(0, record.buttons || buttons.split('|'), nextActions[c.id]?.[a]);
    message = b ? detail : 'Expand the record to inspect this outcome.';
  } else if (flow) {
    title = flow.task;
    status = fields[1].options[b];
    body =
      group(
        0,
        fields[0].options.map((step, i) => i + 1 + ' · ' + step),
      ) +
      '<pre>' +
      esc(flow.notes[b][a]) +
      '</pre>';
    message =
      a === 2
        ? 'End of this run. Change the input to compare paths.'
        : 'Inspect the next step to see how the run handles this input.';
  } else if (c.id === 'agent-tree') {
    title = 'Coordinator';
    status = fields[1].options[b];
    body = seq(
      a,
      (i) =>
        '<details ' +
        (i === a - 1 ? 'open' : '') +
        '><summary>' +
        ['Search', 'Write', 'Check', 'Edit', 'Ship'][i] +
        '<span>' +
        esc(i === a - 1 ? status : 'Complete') +
        '</span></summary><pre>' +
        ['Find the source', 'Draft a summary', 'Verify totals', 'Review the draft', 'Prepare publication'][
          i
        ] +
        (n > 1 ? '\n└ Task ' + (i + 1) : '') +
        (n > 2 ? ' → Tool ' + (i + 1) : '') +
        (i === a - 1 ? [' · in progress', ' · needs permission', ' · done'][b] : ' · done') +
        '</pre></details>',
    ).join('');
    actions = group(1, ['Run', 'Block last task', 'Complete']);
    message =
      a * n +
      ' descendants. ' +
      [
        'The final worker is active.',
        'One blocked branch holds up the coordinator.',
        'All branches are complete.',
      ][b];
  } else if (c.id === 'trace-waterfall') {
    title = 'Build trace';
    const ms = b + n * (a - 1);
    status = ms + ' ms';
    body = seq(
      a,
      (i) =>
        '<details><summary>' +
        row('Call ' + (i + 1), b + ' ms', b / ms, (i * n) / ms) +
        '</summary><pre>Start ' +
        i * n +
        ' ms · End ' +
        (b + i * n) +
        ' ms</pre></details>',
    ).join('');
    message = 'Last call finishes at ' + ms + ' ms. Running these calls in sequence takes ' + a * b + ' ms.';
  } else if (c.id === 'context-map') {
    title = 'Active context';
    const total = a + b + 8,
      scale = Math.max(total, n);
    status = total + 'k / ' + n + 'k';
    body =
      row('Source', a + 'k', a / scale) +
      row('Tool results', b + 'k', b / scale) +
      row('History', '8k', 8 / scale);
    message = total > n ? total - n + 'k tokens need trimming.' : n - total + 'k tokens remain available.';
  } else if (c.id === 'budget-indicator') {
    title = 'Run cost';
    status = a + ' credits';
    const top = Math.max(a, b + n);
    body = row('Budget', a, a / top) + row('Spent', b, b / top) + row('Projected', b + n, (b + n) / top);
    message =
      b >= a
        ? 'Budget exhausted. Pause the run.'
        : b + n > a
          ? 'Projected overrun of ' + (b + n - a) + ' credits.'
          : a - b - n + ' credits left after the next step.';
  } else if (c.id === 'streaming-response') {
    const words =
      'The latest report is ready for review. Three sources agree on the main trend. Two figures still need checking before publication.'.split(
        ' ',
      );
    const count =
      b === 2 ? words.length : Math.min(words.length - (b ? 1 : 0), Math.floor((b ? 1.1 : 0.7) * a));
    title = 'Draft response · ' + a + ' words/s';
    status = count === words.length ? 'Complete' : fields[1].options[b];
    body = '<pre>' + words.slice(0, count).join(' ') + (count === words.length ? '' : ' ▏') + '</pre>';
    actions = group(1, ['First chunk', 'Interrupt', 'Finish']);
    message = count + ' of ' + words.length + ' words received at ' + a + ' words per second.';
  } else {
    title = 'File scanner';
    status = fields[0].options[a];
    body =
      '<strong>' +
      ['Scanning files', 'Approval required', 'Scan finished'][a] +
      '</strong>' +
      row('Updates', b, b / 8);
    actions = group(0, ['Run', 'Ask for approval', 'Finish']);
    message = [
      'The total number of files is unknown.',
      'Waiting on the reviewer. The scan is paused.',
      'The result is ready for inspection.',
    ][a];
  }
  const focused = panel.contains(document.activeElement) ? document.activeElement.dataset : null;
  const reading = dialog.querySelector('#reading');
  panel.innerHTML =
    '<div class="run-label">' +
    icon('Bot') +
    ' Simulation <span>' +
    esc(status) +
    '</span></div><h3>' +
    esc(title) +
    '</h3>' +
    body +
    actions;
  // Keep scope and consequences next to the action, including on narrow screens.
  if (record || c.id === 'decision-inbox') panel.insertBefore(reading, panel.querySelector('.agent-choices'));
  if (focused?.field != null)
    (
      panel.querySelector('[data-field="' + focused.field + '"][data-value="' + focused.value + '"]') ??
      panel.querySelector('[data-field="' + focused.field + '"]')
    )?.focus({ preventScroll: true });
  reading.textContent = message;
  reading.classList.toggle('record-output', Boolean(record && b));
  const choose = (e) => {
    const btn = e.target.closest('[data-field]');
    if (btn) commit(values.map((v, i) => (i === Number(btn.dataset.field) ? Number(btn.dataset.value) : v)));
  };
  panel.onclick = params.onclick = choose;
  if (!params.childElementCount && c.id !== 'decision-inbox') {
    params.innerHTML = fields
      .map((f, i) =>
        panel.querySelector('[data-field="' + i + '"]')
          ? ''
          : f.options
            ? '<div><span>' + esc(f.name) + '</span>' + group(i) + '</div>'
            : '<label><span>' +
              esc(f.name) +
              '</span><output></output><input type="range" min="' +
              f.min +
              '" max="' +
              f.max +
              '" step="' +
              f.step +
              '" aria-label="' +
              esc(f.name) +
              '" data-index="' +
              i +
              '"></label>',
      )
      .join('');
  }
  for (const btn of params.querySelectorAll('button'))
    btn.setAttribute('aria-pressed', String(values[btn.dataset.field] === Number(btn.dataset.value)));
  for (const el of params.querySelectorAll('input')) {
    const i = Number(el.dataset.index);
    el.value = values[i];
    el.previousElementSibling.textContent = fmt(fields[i], values[i]);
    el.setAttribute('aria-valuetext', fmt(fields[i], values[i]));
    el.oninput = () => commit(values.map((v, j) => (i === j ? Number(el.value) : v)));
  }
}
