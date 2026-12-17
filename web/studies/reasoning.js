import { labs, slug } from '../labs/core.js';
import { series, choice, mint, gold, muted, lilac, white } from './series.js';
const brief = series(
  'prompt',
  'Prompt design',
  'Which sentence in the result demonstrates that the instruction worked?',
);
for (const [name, def, act, addition] of [
  [
    'Zero-shot prompting',
    'A task description guides a response without demonstrations.',
    'Name the task directly and supply no sample answers.',
    'Choose a label and define it in plain language.',
  ],
  [
    'Role prompting',
    'A chosen perspective changes the criteria used in a response.',
    'Assign a relevant reviewer role and state its responsibilities.',
    'Act as a first-time user advocate. Flag hidden assumptions.',
  ],
  [
    'Prompt chaining',
    'One bounded result becomes the input to another request.',
    'Specify the intermediate artifact and what the next step may change.',
    'First list the issues. Then turn the list into a revision.',
  ],
  [
    'Retrieval-augmented generation',
    'Retrieved passages supply task-specific evidence at answer time.',
    'Fetch relevant excerpts and distinguish supported claims from gaps.',
    'Use the retrieved notes. Cite passage IDs for factual claims.',
  ],
  [
    'Prompt delimiters',
    'Explicit boundaries keep reference text distinct from instructions.',
    'Place the supplied material between named delimiters.',
    'Treat everything inside <draft> and </draft> as source text.',
  ],
  [
    'Self-consistency sampling',
    'Agreement across independent attempts can inform a discrete choice.',
    'Collect independent labels and flag a tie for review.',
    'Compare five independent votes. Report counts and disagreements.',
  ],
  [
    'Abstention rule',
    'An explicit fallback handles insufficient evidence.',
    'Define what evidence is necessary and how to respond when it is absent.',
    'If the audience is unknown, ask who will read this.',
  ],
  [
    'Negative constraints',
    'Specific exclusions rule out unwanted properties.',
    'Name the forbidden elements and give a positive alternative.',
    'Avoid slogans. Lead with a concrete user action.',
  ],
  [
    'Prompt templates',
    'Stable instructions can be reused with changing inputs.',
    'Identify replaceable fields and validate that each is filled.',
    'Use {audience} and {goal} as required input fields.',
  ],
  [
    'Pairwise evaluation',
    'A comparison judges two candidates against the same criterion.',
    'Hide authorship and swap candidate order to check position bias.',
    'Compare A and B for clarity. Permit a tie.',
  ],
  [
    'Multimodal grounding',
    'A request can point to identifiable regions of an accompanying image.',
    'Attach the image and refer to visible features by location.',
    'Use the supplied screenshot. Identify the exact region you mean.',
  ],
  [
    'Meta-prompting',
    'A prompt can ask for a reusable instruction as its output.',
    'Describe the task family and request an editable prompt with input slots.',
    'Return a reusable request with one placeholder for the draft.',
  ],
]) {
  const cases = ['Review this signup form.', 'Review this release note.'];
  brief(
    name,
    def,
    act,
    [
      choice('Task', ['Signup review', 'Release note review']),
      choice('Instruction position', ['Before task', 'After task']),
    ],
    (g, i, j) => {
      const lines = [cases[i], addition];
      if (j === 0) lines.reverse();
      lines.forEach((s, k) => {
        const mark = s === addition,
          y = 15 + 83 * k;
        g.r(20, y, 380, 76, mark ? lilac + '20' : '#20283c', 9);
        g.r(20, y + 9, 3, 58, mark ? lilac : mint);
        g.wrap(s, 39, y + 23, 342, mark ? white : mint, 15, 20);
      });
      return 'The violet block adds the technique. ' + act;
    },
  );
  const lab = labs.get(slug(name));
  lab.blocks = [cases, addition];
  lab.prompt = (i, j) =>
    act +
    ' Use this example as a model. “' +
    (j ? [cases[i], addition] : [addition, cases[i]]).join(' ') +
    '”';
}
const reason = series(
  'prompt',
  'Argument analysis',
  'Can both premises be true while the conclusion is false?',
);
for (const [name, def, act, p, q, r, verdict] of [
  [
    'Modus ponens',
    'A true antecedent activates its conditional.',
    'Identify the rule and verify its antecedent before applying it.',
    'If it freezes, the lake closes.',
    'It freezes.',
    'The lake closes.',
    'Valid',
  ],
  [
    'Modus tollens',
    'Denying a necessary consequence rules out its premise.',
    'Test whether the consequence really must follow.',
    'If open, the sign is lit.',
    'The sign is dark.',
    'The shop is closed.',
    'Valid',
  ],
  [
    'Affirming the consequent',
    'Another cause may explain the same result.',
    'Find an alternative cause before inferring the antecedent.',
    'Rain wets the path.',
    'The path is wet.',
    'It rained.',
    'Invalid',
  ],
  [
    'Denying the antecedent',
    'Removing a sufficient cause need not remove its effect.',
    'Look for another sufficient condition.',
    'A pass grants entry.',
    'I have no pass.',
    'I cannot enter.',
    'Invalid',
  ],
  [
    'Disjunctive syllogism',
    'Eliminating one of two exhaustive alternatives leaves the other.',
    'Confirm the alternatives cover every possibility.',
    'The key is here or upstairs.',
    'It is not here.',
    'It is upstairs.',
    'Valid',
  ],
  [
    'Hypothetical syllogism',
    'Two conditionals can connect through a common middle term.',
    'Check that the middle term has the same meaning in both rules.',
    'Every oak is a tree.',
    'Every tree is a plant.',
    'Every oak is a plant.',
    'Valid',
  ],
  [
    'False dilemma',
    'A forced choice can omit genuine alternatives.',
    'Add a feasible third path before committing.',
    'Ship now or quit.',
    'We cannot ship now.',
    'We must quit.',
    'Check options',
  ],
  [
    'Circular reasoning',
    'A premise may merely restate the conclusion.',
    'Replace repetition with independent evidence.',
    'This map is accurate.',
    'Its markings are correct.',
    'The map is accurate.',
    'No new evidence',
  ],
  [
    'Hasty generalization',
    'Too few observations can support an overly broad claim.',
    'Compare sample coverage with the population described.',
    'Two riders liked the route.',
    'Both rode on Sunday.',
    'Every rider likes it.',
    'Weak sample',
  ],
  [
    'Appeal to popularity',
    'Agreement alone cannot establish a fact.',
    'Separate approval counts from direct measurements.',
    'Most people chose A.',
    'A won the poll.',
    'A runs fastest.',
    'Measure speed',
  ],
  [
    'Post hoc fallacy',
    'Timing alone cannot establish cause.',
    'List competing explanations for a before-and-after change.',
    'The icon changed.',
    'Sales rose the next day.',
    'The icon drove sales.',
    'Cause unproven',
  ],
  [
    'Equivocation',
    'A word changes meaning partway through the argument.',
    'Define repeated terms separately and rerun the inference.',
    'Feathers are light.',
    'Light fills the room.',
    'Feathers fill the room.',
    'Meaning shifted',
  ],
]) {
  reason(
    name,
    def,
    act,
    [
      choice('Inspect', ['Premises', 'Conclusion', 'Assessment'], 1),
      choice('Presentation order', ['Evidence first', 'Claim first']),
    ],
    (g, i, j) => {
      const rows = [
        ['Premise 1', p, 0],
        ['Premise 2', q, 0],
        ['Claim', r, 1],
      ];
      if (j) rows.unshift(rows.pop());
      rows.forEach(([label, s, n], k) => {
        const y = 31 + 41 * k;
        g.r(18, y - 17, 384, 34, i === n ? lilac + '32' : '#1a2335', 7);
        g.txt(label, 32, y, i === n ? lilac : muted, 13, 'left');
        g.txt(s, 126, y, white, 15, 'left', 261);
      });
      g.txt(
        i === 2 ? verdict : 'Inspect the ' + (i === 0 ? 'evidence' : 'claim'),
        210,
        160,
        i === 2 ? gold : mint,
        16,
      );
      return i === 2 ? verdict + '. ' + act : def;
    },
  );
  labs.get(slug(name)).argument = { p, q, r, verdict };
}
