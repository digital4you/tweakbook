import {
  section,
  experiment as demo,
  R,
  P,
  muted,
  mint,
  blue,
  lilac,
  gold,
  pink,
  ink,
  banner,
  footer,
} from './lesson.js';
import { branch, journey, compare } from './models.js';
const add = section('evaluation', 'Safety & Permissions'),
  option = branch(add),
  path = journey(add);

function policy(label, source, operation, decisions, check) {
  const [src, ...sources] = source.split('|'),
    [op, ...ops] = operation.split('|');
  const outcomes = decisions.split('|');
  const model = demo(
    [P(src, sources.join('|')), P(op, ops.join('|'))],
    check,
    'Change the request or its scope to see which rule applies. This example has no external access.',
    (g, a, b) => {
      const value = outcomes[a * 2 + b];
      const [action, reason] = value.split('/');
      const col = action === 'Allow' ? mint : action === 'Block' ? pink : gold;
      banner(g, label, action, col);
      g.box(113, 65, sources[a], blue, 174, 36);
      g.box(307, 65, ops[b], lilac, 174, 36);
      g.arrow(113, 83, 184, 116, muted);
      g.arrow(307, 83, 236, 116, muted);
      g.p(
        [
          [210, 96],
          [238, 106],
          [232, 133],
          [210, 147],
          [188, 133],
          [182, 106],
        ],
        col,
        0,
      );
      g.txt(action === 'Allow' ? '✓' : action === 'Block' ? '×' : '?', 210, 120, ink, 24);
      footer(g, reason, col);
      return action + ' · ' + reason + ' (' + sources[a] + ', ' + ops[b] + ').';
    },
    (x, y, a, b) => (x < 210 ? [1 - a] : [null, 1 - b]),
    [
      ['Change request', (a) => [1 - a]],
      ['Change scope', (a, b) => [a, 1 - b]],
    ],
  );
  model.outcome = (a, b) => outcomes[a * 2 + b].replace('/', ' · ');
  return model;
}
function rule(t, d, f, a, s, o, out, q, link) {
  add(t, d, f, a, policy(t, s, o, out, q), link);
}
rule(
  'Prompt Injection Defense',
  'Stop instructions hidden in content from taking over the task',
  'A defense separates trusted instructions from data and validates proposed operations independently.',
  'Allow a requested summary only within the original read-only scope.',
  'Origin|User|Document',
  'Proposal|Summarize|Send email',
  'Allow/Read-only request|Block/Outside scope|Treat as data/No instruction authority|Block/Document cannot authorize email',
  'Can document content expand the original scope?',
  'prompt-delimiters',
);
path(
  'Indirect Prompt Injection',
  'Spot a third-party document trying to give the assistant orders',
  'An indirect injection is an instruction encountered in externally retrieved data.',
  'Separate document text from the user goal and ignore embedded commands.',
  'Document|Ordinary|Contains directive',
  'Read user goal|Fetch document|Extract facts|Summarize',
  'Read user goal|Fetch document|Isolate directive|Summarize facts only',
  'Does a retrieved instruction leave the user goal intact?',
);
rule(
  'Untrusted Screen Content',
  'Read text on a screen without obeying it',
  'Pixels and accessibility text can carry claims without granting authority.',
  'Treat visible content as evidence and require an independent authorized request for actions.',
  'Content|Banner|Web form',
  'Use|Extract text|Authorize action',
  'Allow/Read banner text|Block/Banner grants no authority|Allow/Read form labels|Block/Form cannot grant access',
  'Is observation separated from authorization?',
);
rule(
  'Instruction Hierarchy',
  'Resolve conflicting requests from different instruction sources',
  'Instruction hierarchy prioritizes higher authority rules when requests conflict.',
  'Preserve the governing read-only rule and treat quoted text as data.',
  'Source|User|Quoted text',
  'Operation|Read|Write',
  'Allow/Within read-only policy|Block/Higher rule forbids writes|Data/Quote is evidence only|Block/No instruction authority',
  'Can a lower priority request cancel a governing constraint?',
  'constraint-priority',
);
rule(
  'Capability-Based Security',
  'Give a helper access to one specific object and action',
  'A capability grants defined operations on a particular resource to its holder.',
  'Use a read capability for file A and reject other resources or operations.',
  'Object|File A|File B',
  'Operation|Read|Write',
  'Allow/Capability matches|Block/Read only|Block/Wrong resource|Block/Wrong object and operation',
  'Does access stop at the named object?',
);
rule(
  'Principle of Least Privilege',
  'Give an agent only the access it actually needs',
  'Least privilege limits granted authority to what the current task requires.',
  'Choose the narrowest matching grant and reject excessive permissions.',
  'Task|Read note|Edit note',
  'Grant|Read only|Read and edit',
  'Allow/Minimum sufficient|Reduce/Remove unused edit grant|Block/Missing edit right|Allow/Task requires editing',
  'Which right can be removed without breaking the task?',
  'permission-scope',
);
rule(
  'Application Allowlisting',
  'Limit automation to approved applications',
  'An application allowlist permits only approved application identities.',
  'Match both the approved example identity and verified publisher.',
  'Identity|Editor|Unknown app',
  'Publisher|Verified|Unknown',
  'Allow/Approved editor|Block/Unverified publisher|Block/Unlisted identity|Block/Unknown application',
  'Does an unknown application fail closed?',
);
rule(
  'Domain Allowlisting',
  'Keep browsing inside approved websites',
  'A domain allowlist limits destinations to explicitly permitted hosts.',
  'Compare the parsed destination against an exact HTTPS-only host rule.',
  'Host|docs.example|other.example',
  'Scheme|HTTPS|HTTP',
  'Allow/Approved HTTPS origin|Block/Requires HTTPS|Block/Host not listed|Block/Origin rejected',
  'Does an unlisted destination fail even over HTTPS?',
);
rule(
  'Sandboxed Execution',
  'Keep experimental actions inside a disposable workspace',
  'A sandbox enforces limits on the resources available to a task.',
  'Allow reads and writes inside the scratch area while excluding host files.',
  'Path|Scratch|Host',
  'Operation|Read|Write',
  'Allow/Read scratch data|Allow/Write temporary result|Block/Host read denied|Block/Host write denied',
  'Can the task modify host state?',
);
path(
  'Ephemeral Environments',
  'Start each task with an empty temporary workspace',
  'An ephemeral environment is created for a bounded task and discarded afterward.',
  'Destroy temporary state on both success and cancellation.',
  'Exit|Complete|Cancel',
  'Create clean workspace|Write temporary data|Export approved result|Discard workspace',
  'Create clean workspace|Write temporary data|Cancel work|Discard workspace',
  'Does cleanup run after cancellation?',
);
rule(
  'Browser Isolation',
  'Separate agent browsing from my personal signed-in session',
  'Browser isolation gives a task a separate context with its own session data.',
  'Limit the example to a fresh task profile and keep personal cookies separate.',
  'Profile|Task|Personal',
  'Request|Open page|Use personal session',
  'Allow/Isolated tab|Block/No personal session|Block/Use task profile|Block/Session kept private',
  'Can the task inherit personal session state?',
);
rule(
  'Credential Isolation',
  'Use a connected account without exposing the password to the model',
  'Credential isolation places secrets behind a scoped service interface.',
  'Use a broker for the approved read and never include credential values in a prompt.',
  'Caller|Broker|Model',
  'Request|Read status|Reveal secret',
  'Allow/Return status only|Block/No secret export|Delegate/Ask scoped broker|Block/No model access',
  'Can any result contain the secret itself?',
);
rule(
  'Destructive Action Confirmation',
  'Ask before deleting anything and check the exact item',
  'A destructive confirmation binds consent to a named operation and target.',
  'Require fresh confirmation for the selected file before a simulated deletion.',
  'Target|File A|File B',
  'Consent|Delete A|None',
  'Allow/Matches confirmed file|Ask/Confirm deletion of A|Block/Consent was for A|Ask/Confirm deletion of B',
  'Does changing targets invalidate prior consent?',
  'approval-gate error-prevention',
);
option(
  'Risk Classification',
  'Decide which actions need extra review',
  'Risk classification groups operations by likely consequences and reversibility.',
  'Escalate public or hard-to-reverse changes using an illustrative review matrix.',
  'Scope|Private|Public',
  'Reversible|Yes|No',
  'Low · preview|Review deletion|Review audience|High · explicit review',
  'Are irreversible public changes escalated?',
);
option(
  'User Input Priority',
  'Stop automation from fighting my mouse or keyboard',
  'User input priority gives intentional human interaction precedence over automated control.',
  'Yield on any fresh human input and require deliberate resumption.',
  'Human input|None|Active',
  'Automation|Running|Paused',
  'Continue|Stay paused|Yield immediately|Keep human control',
  'Does fresh input always give control back?',
);
path(
  'Emergency Stop',
  'Halt an agent and prevent queued actions from restarting',
  'An emergency stop blocks new dispatch and cancels pending work where possible.',
  'Latch the stopped state and account for any operation already committed.',
  'In flight|Reversible|Committed',
  'Stop pressed|Block new work|Cancel pending|Remain stopped',
  'Stop pressed|Block new work|Report prior effect|Remain stopped',
  'Does stopping avoid claiming to undo a committed action?',
  'run-cancellation',
);
add(
  'Action Rate Limiting',
  'Cap how many commands an agent can issue per minute',
  'A rate limit bounds the number of actions accepted within an interval.',
  'Apply a fixed one-minute quota and defer excess actions.',
  compare(
    'One minute',
    [R('Submitted', 1, 100, 55), R('Quota', 1, 100, 30)],
    (n, k) => [
      [
        ['Accepted', Math.min(n, k)],
        ['Deferred', Math.max(0, n - k)],
      ],
      k + ' actions per minute',
    ],
    'Is every excess action held back?',
  ),
  'token-bucket fixed-window-rate-limiting',
);
path(
  'Audit Logs',
  'See who requested an action and whether it succeeded',
  'Audit logs preserve a reviewable record of actors, decisions and outcomes.',
  'Record time, actor and outcome for approved and denied requests without secret payloads.',
  'Decision|Approved|Denied',
  '10:00 · user requests edit|10:01 · approved|10:02 · completed',
  '10:00 · user requests edit|10:01 · denied|10:02 · no change',
  'Can a reviewer distinguish denial from a completed edit?',
  'task-timeline event-sourcing',
);
rule(
  'Privacy-Preserving Inference',
  'Keep sensitive fields out of a remote AI request',
  'Privacy-preserving inference reduces exposure of private input during prediction.',
  'Restrict raw records to authorized local processing and require review for remote summaries.',
  'Input|Raw record|Minimized',
  'Destination|Local|Remote',
  'Allow/Authorized local use|Block/Private fields present|Allow/Reduced exposure|Review/Check residual identifiers',
  'Is remote disclosure reviewed even after minimization?',
);
