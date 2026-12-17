import { series, P, seq, white, muted, mint, gold, blue, lilac, ink } from './series.js';
import { labs, slug } from '../labs/core.js';
const decide = series(
  'agent',
  'Permissions and recovery',
  'Can you tell what the agent may do next and which work remains untouched?',
);
for (const [title, definition, apply, target, buttons, status, body] of [
  [
    'Permission scope',
    'Permission scope sets the boundaries of an authorization, such as allowing one file edit once or allowing edits for the whole session.',
    'Label the target and lifetime of the grant. Require another choice after expiry.',
    'Read project notes',
    'Ask first|Allow once|Allow session',
    'Permission needed|One read allowed|Session access',
    'notes.md is outside the active file.|The next read consumes this grant. A second read asks again.|Only notes.md stays readable until this session ends.',
  ],
  [
    'Batch approval',
    'A bundle lets a reviewer authorize a subset of proposed changes.',
    'Expose the individual targets and keep excluded items pending.',
    'Review three edits',
    'Review|Accept docs|Accept all',
    '3 awaiting review|2 approved, 1 pending|3 approved',
    'README, guide and settings are proposed.|README and guide accepted. Settings still needs review.|All three edits can proceed in this draft.',
  ],
  [
    'Dry run',
    'A dry run calculates what an operation would change while leaving the original data untouched, giving the user a chance to inspect the result.',
    'Give the rehearsal a clear label and compare the plan with the applied result.',
    'Organize invoices',
    'Plan|Simulate|Apply plan',
    '3 files selected|Preview only|3 files moved',
    'Move three April invoices into Archive.|3 moves, 0 collisions, 0 writes. Originals remain in place.|Archive now contains three invoices. The original folder is empty.',
  ],
  [
    'Input redaction',
    'Sensitive fields can be masked before a tool receives the payload.',
    'Show a sanitized preview and indicate which fields are withheld.',
    'Prepare support log',
    'Review|Mask email|Remove contact',
    'Local draft|Masked payload|Contact excluded',
    'User 18 · demo@example.test · ticket 324|User 18 · d•••@example.test · ticket 324|User 18 · ticket 324',
  ],
  [
    'Conflict resolution',
    'Diverging versions need a visible decision about the winning edit.',
    'Compare incoming text and the local version before resolving the conflict.',
    'Resolve title conflict',
    'Compare|Keep local|Use incoming',
    '2 versions|Local retained|Incoming applied',
    'Local “Spring notes” · Incoming “April review”|The heading stays “Spring notes”. The incoming edit is dismissed.|The heading changes to “April review”. The original stays in history.',
  ],
  [
    'Human escalation',
    'A stalled task can transfer to a person with a concise case history.',
    'Name the transfer recipient and keep a return path to automation.',
    'Resolve duplicate order',
    'Inspect|Escalate|Resume',
    'Order on hold|Reviewer assigned|Agent resumed',
    'Two orders share the same reference. Shipping is paused.|Mira receives the order IDs and the duplicate warning. Shipping stays paused.|Mira cleared order 42. The agent can continue with that order only.',
  ],
  [
    'Tool fallback',
    'An unavailable integration can offer a substitute with different capabilities.',
    'Name the missing capability and explain what the substitute loses.',
    'Look up inventory',
    'Try live|Use snapshot|Wait',
    'Live lookup failed|Cached result|Waiting for live data',
    'Inventory service did not respond.|12 units at 09:00. Stock may have changed since the snapshot.|Reservations stay disabled until a fresh count arrives.',
  ],
  [
    'Replay from event',
    'An event log can reconstruct state up to a selected event.',
    'Label the event boundary and disable side effects during reconstruction.',
    'Reconstruct draft',
    'Load event 1|Load event 2|Load event 3',
    'Draft created|Title added|Draft archived',
    'Empty draft · revision 1|“Roadmap” · revision 2 · active|“Roadmap” · revision 3 · archived. No new writes.',
  ],
  [
    'Run branching',
    'A fork preserves the original attempt while trying another direction.',
    'Label the shared starting point and keep outputs isolated.',
    'Fork outline at step 2',
    'Original|Fork A|Fork B',
    'Base outline|Narrative branch|Data branch',
    'Two sections · Context, Results|Three sections · Story, Context, Results. Original intact.|Three sections · Context, Chart, Results. Original intact.',
  ],
  [
    'Undo window',
    'A completed action can offer a bounded chance to reverse it.',
    'Expose the remaining window and explain the recovery path after expiry.',
    'Move draft to trash',
    'Move|Undo|Expire window',
    'Undo available|Draft restored|Window closed',
    'Draft 72 moved to Trash. Undo is available for 10 seconds.|Draft 72 returned to the working folder. No duplicate was created.|Quick undo expired. Open Trash to recover Draft 72.',
  ],
  [
    'Context pinning',
    'Context pinning keeps selected facts or instructions in the model’s input when older messages are shortened or removed.',
    'Display the retained source and its cost when shortening a conversation.',
    'Trim project context',
    'Inspect|Pin brief|Pin examples',
    '12k of 8k tokens|Brief retained|Examples retained',
    'Instructions 4k · brief 4k · examples 4k. Remove one optional item.|Instructions and brief fit in 8k. Examples dropped.|Instructions and examples fit in 8k. Brief dropped.',
  ],
  [
    'Structured output repair',
    'A failed format check can identify the field that needs attention.',
    'Point at the invalid field and preview a repair before accepting the result.',
    'Validate event data',
    'Validate|Propose fix|Accept fix',
    'Type mismatch|Repair pending|Valid record',
    'seats = “12” · expected a number, received text.|Convert “12” to 12. All other fields stay the same.|seats = 12 · numeric field passed validation.',
  ],
]) {
  const states = status.split('|'),
    notes = body.split('|');
  decide(
    title,
    definition,
    apply,
    [P('Outcome', status), P('Detail level', 'Compact|Expanded', 1)],
    (g, a, b) => {
      const c = [gold, mint, lilac][a];
      g.r(34, 19, 352, 152, ink, 12, '#455271');
      g.d(57, 44, 5, c);
      g.txt(target, 73, 44, white, 15, 'left', 292);
      g.txt(states[a], 52, 79, c, 19, 'left', 309);
      if (b) g.wrap(notes[a], 52, 107, 311, muted, 13, 17);
      seq(3, (i) => g.r(53 + 105 * i, 156, 98, 3, i === a ? c : '#383e59', 1));
      return notes[a];
    },
  );
  labs.get(slug(title)).record = { title: target, states, buttons: buttons.split('|'), notes };
}
const flow = series(
  'agent',
  'Agent orchestration',
  'If this step changes, which other workers depend on its output?',
);
for (const [title, definition, apply, task, paths, steps, normal, alternate] of [
  [
    'Dependency gate',
    'A downstream worker waits until its required inputs are valid.',
    'Expose a missing prerequisite at the stage that needs it and mark skipped work.',
    'Draft newsletter',
    'Full brief|Missing topic',
    'Outline|Draft|Review',
    'Three sections agreed.|Writer expands the three headings.|Editor verifies the draft against the outline.',
    'Outline has no subject.|Writer waits for a subject.|Review skipped because no draft exists.',
  ],
  [
    'Intent routing',
    'Intent routing uses the meaning of a request to send it to an appropriate tool or specialist, such as a calendar assistant.',
    'Show the matching signal and the chosen destination.',
    'Route support request',
    'Invoice|Delivery',
    'Classify|Route|Answer',
    '“Duplicate charge” matches billing.|Billing receives invoice 18.|Billing found a duplicate entry.',
    '“Missing parcel” matches shipping.|Delivery receives parcel 42.|Shipping found the latest scan.',
  ],
  [
    'Parallel sectioning',
    'Independent workers can each own a distinct part of one output.',
    'Expose each section owner and block assembly until every section arrives.',
    'Compile weekly report',
    'All ready|Late metrics',
    'Summary|Metrics|Assemble',
    'Writer supplied the narrative.|Analyst supplied three charts.|Both sections are included.',
    'Narrative ready for assembly.|Charts still pending from analyst.|Publish waits for the charts.',
  ],
  [
    'Majority voting',
    'Multiple independent attempts can vote for one candidate.',
    'Expose the votes and the rule used to resolve a tie.',
    'Classify feedback',
    'Majority|Split',
    'Votes|Tally|Result',
    'A picks bug, B picks bug, C picks request.|Bug 2 · request 1|Bug passes the two-vote threshold.',
    'A picks bug, B picks praise, C picks request.|One vote for each label.|No majority. Ask a reviewer.',
  ],
  [
    'Evaluator loop',
    'A critic checks work against a rubric and can return it for revision.',
    'Show the failed criterion and bounded revision count.',
    'Check summary',
    'Pass|Revise',
    'Draft|Evaluate|Next step',
    'Draft contains 68 words.|Within the 80-word limit.|Return draft 1 to the editor.',
    'Draft contains 96 words.|16 words over the limit.|Return to writer with a shorter target. Revision 1 of 2.',
  ],
  [
    'Dynamic delegation',
    'A planner discovers subtasks from the input and assigns workers on demand.',
    'Tie each worker to the part of the input that created it.',
    'Review changes',
    'Docs only|Mixed diff',
    'Inspect|Assign|Collect',
    'Only documentation changed.|One copy editor reviews the guide.|One completed review.',
    'Guide and stylesheet changed.|Assign a copy editor and a UI reviewer.|Collect both reviews before merging.',
  ],
  [
    'Tool selection',
    'A run can expose why a particular capability fits the task.',
    'List the matched capability and the selected tool input.',
    'Find a meeting',
    'By date|By phrase',
    'Request|Match|Call',
    'Find Tuesday meetings.|Calendar supports date ranges.|calendar.list for Tuesday returns 4 events.',
    'Find meetings about maps.|Notes support text search.|notes.search for “maps” returns 2 notes.',
  ],
  [
    'Context compaction',
    'A summary can replace older turns to free space for new evidence.',
    'Expose what the summary retains and preserve links to the original turns.',
    'Make room for sources',
    'Keep quotes|Keep tasks',
    'History|Summarize|Available',
    '12k history · 16k limit|Quotes and references compress to 5k.|11k available for new sources.',
    '12k history · 16k limit|Three tasks and owners compress to 2k.|14k available. Quote details require opening history.',
  ],
  [
    'State snapshot',
    'A complete baseline lets a reconnecting view rebuild the current run.',
    'Include the revision and show how later updates reconcile with it.',
    'Reconnect editor',
    'Current|Behind',
    'Snapshot|Compare|Sync',
    'Revision 6 contains four steps.|Latest revision is 6.|No updates needed.',
    'Revision 4 contains two steps.|Latest revision is 6.|Apply updates 5 and 6 to recover all four steps.',
  ],
  [
    'State delta',
    'Small ordered changes can update a shared view incrementally.',
    'Show the target field, changed value and required base version.',
    'Update checklist',
    'In order|Gap',
    'Base|Patch|Result',
    'At revision 7, step 2 is pending.|Patch 8 marks step 2 complete.|Revision 8 shows two completed steps.',
    'At revision 6, step 2 is absent.|Patch 8 requires revision 7.|Hold patch 8 and request a new snapshot.',
  ],
  [
    'Run termination',
    'Explicit stop conditions prevent a task from looping indefinitely.',
    'Identify the condition that ended a run and retain the last valid output.',
    'Search for sources',
    'Goal met|Limit hit',
    'Goal|Attempt|Stop',
    'Need three sources in five calls.|Call 4 finds source three.|Goal reached. Return all three citations.',
    'Need three sources in five calls.|Call 5 still has only two results.|Call limit reached. Return two citations and mark the gap.',
  ],
  [
    'Critic disagreement',
    'Competing evaluations expose uncertainty about the same artifact.',
    'Show both judgments against the same criterion and surface unresolved differences.',
    'Check accessibility',
    'Agree|Disagree',
    'Review A|Review B|Reconcile',
    'Reviewer A finds a label.|Reviewer B confirms its association.|Both reviewers pass the field.',
    'Reviewer A sees visible label text.|Reviewer B finds no accessible name.|Escalate the mismatch for keyboard and screen reader review.',
  ],
]) {
  const labels = steps.split('|'),
    notes = [normal.split('|'), alternate.split('|')];
  flow(title, definition, apply, [P('Inspect step', steps, 1), P('Input', paths)], (g, a, b) => {
    const c = b ? gold : mint;
    g.txt(task, 26, 26, white, 15, 'left');
    g.txt(paths.split('|')[b], 394, 26, c, 13, 'right');
    g.p(
      [
        [64, 77],
        [355, 77],
      ],
      muted,
      1,
    );
    labels.forEach((s, i) => g.box(77 + i * 133, 77, s, i === a ? c : blue, 117, 38));
    g.r(20, 114, 380, 58, ink, 9, '#344362');
    g.wrap(notes[b][a], 36, 135, 347, white, 14);
    return notes[b][a];
  });
  labs.get(slug(title)).flow = { task, notes };
}
