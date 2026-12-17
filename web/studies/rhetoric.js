import { labs, slug } from '../labs/core.js';
import { series, choice, mint, gold, muted, white } from './series.js';
const device = series(
  'writing',
  'Literary devices',
  'Which exact words create the effect and what changes when you remove them?',
);
for (const [title, def, act, sea, city] of [
  [
    'Anaphora',
    'Repeated openings give neighboring clauses a common pulse.',
    'Repeat a short opening three times and vary the consequence.',
    'We lost the tide. We lost the light. We lost the way.',
    'Every train late. Every gate shut. Every clock wrong.',
  ],
  [
    'Epistrophe',
    'Successive clauses land on the same final words.',
    'Close each clause with the same stressed phrase.',
    'We hauled by moonlight. We slept by moonlight.',
    'The shops went dark. The towers went dark.',
  ],
  [
    'Anadiplosis',
    'An ending becomes the next clause’s beginning.',
    'Use the last noun to launch the following sentence.',
    'The tide carried ice. Ice carried the boat.',
    'The street fed the crowd. The crowd fed the noise.',
  ],
  [
    'Chiasmus',
    'Two matched structures cross in reverse order.',
    'Reverse two grammatical roles around a hinge.',
    'We followed the sea. The sea followed us.',
    'People shape the city. The city shapes its people.',
  ],
  [
    'Asyndeton',
    'Omitting conjunctions crowds successive images together.',
    'Cut the joining words from an urgent sequence.',
    'Rope, salt, spray, a flash of rock.',
    'Horns, headlights, footsteps, rain.',
  ],
  [
    'Polysyndeton',
    'Repeated conjunctions give every item its own beat.',
    'Join each new detail with another and.',
    'And the wind and the rain and the endless swell.',
    'The wheels and the bells and the voices rolled on.',
  ],
  [
    'Antithesis',
    'Balanced phrasing brings opposing ideas into relief.',
    'Give opposite claims the same grammatical shape.',
    'The tide came in. Our hopes went out.',
    'The streets were full. The rooms were empty.',
  ],
  [
    'Alliteration',
    'Repeated starting consonant sounds bind nearby words.',
    'Thread one initial sound through the stressed words.',
    'Salt spray stung the sailors.',
    'Brakes barked beside the bridge.',
  ],
  [
    'Assonance',
    'Matching vowel sounds create an internal echo.',
    'Echo one stressed vowel across different endings.',
    'A slow boat rolled toward home.',
    'Pale trains raced through the rain.',
  ],
  [
    'Onomatopoeia',
    'A word imitates the sound it describes.',
    'Bring one audible action into the sentence.',
    'Slap. The loose sail cracked overhead.',
    'The turnstile clicked. The doors hissed shut.',
  ],
  [
    'Caesura',
    'A break inside a line interrupts its momentum.',
    'Place a strong pause just before the reversal.',
    'The sea lay still. Then came the wall of white.',
    'One more step. No, the signal changed.',
  ],
  [
    'Internal rhyme',
    'A rhyme inside a line links separate beats.',
    'Match two stressed syllables within a single line.',
    'The tide ran wide beneath the boat.',
    'The train in the rain shook every pane.',
  ],
  [
    'Metaphor',
    'One thing takes on the identity of another.',
    'Give a familiar subject a concrete second identity.',
    'The harbor was a bowl of ink.',
    'The station was a brass lung.',
  ],
  [
    'Simile',
    'An explicit comparison transfers a sensory quality.',
    'Use like or as to connect two precise images.',
    'The sail hung like a soaked shirt.',
    'The skyline flickered like a failing bulb.',
  ],
  [
    'Personification',
    'An object acquires a human intention or gesture.',
    'Let the setting perform a purposeful human action.',
    'The tide tugged at my sleeve.',
    'The station swallowed a yawn.',
  ],
  [
    'Hyperbole',
    'Deliberate exaggeration conveys intensity.',
    'Exaggerate a single quantity past plausibility.',
    'We bailed out half the ocean.',
    'I waited a century for the lift.',
  ],
  [
    'Litotes',
    'Negating an opposite creates restrained emphasis.',
    'Understate the judgment by denying its opposite.',
    'That crossing was no small feat.',
    'The platform was hardly empty.',
  ],
  [
    'Oxymoron',
    'Contradictory terms share a compact phrase.',
    'Place two seemingly incompatible qualities together.',
    'A deafening silence followed the gale.',
    'We shared a little public privacy.',
  ],
  [
    'Metonymy',
    'A related object stands in for a larger idea or group.',
    'Name an institution by a closely associated place.',
    'The bridge ordered us home.',
    'City Hall wants an answer.',
  ],
  [
    'Synecdoche',
    'A part can stand for the whole it belongs to.',
    'Refer to a group through one characteristic part.',
    'Six hands hauled the net aboard.',
    'A hundred faces waited at the gate.',
  ],
  [
    'Apostrophe',
    'The speaker addresses an absent or nonhuman listener.',
    'Turn description into a direct address.',
    'Sea, will you keep our secret?',
    'Old station, do you remember me?',
  ],
  [
    'Synaesthesia',
    'One sense borrows the language of another.',
    'Describe a sound with color or tactile language.',
    'A velvet foghorn filled the bay.',
    'A bright yellow whistle cut the air.',
  ],
  [
    'Zeugma',
    'One governing word serves two different senses.',
    'Make one verb govern a literal and a figurative object.',
    'She dropped the anchor and the argument.',
    'He missed the train and the point.',
  ],
  [
    'Rhetorical question',
    'A question steers judgment without expecting an answer.',
    'End with a question whose implication is clear.',
    'Who would trust a sea like that?',
    'How many more trains could we miss?',
  ],
]) {
  const samples = [sea, city];
  const fields = [
    choice('Setting', ['Harbor', 'City']),
    choice('Presentation', ['Continuous prose', 'Spoken beats']),
  ];
  device(title, def, act, fields, (g, i, b) => {
    const s = samples[i],
      parts = b ? s.split(/(?<=[.!?,]) /) : [s],
      color = i ? gold : mint;
    if (b && parts.length === 1) {
      const gap = s.indexOf(' ', Math.floor(s.length * 0.35));
      parts.splice(0, 1, s.slice(0, gap), s.slice(gap + 1));
    }
    g.r(18, 13, 384, 164, '#161d32', 12, color + '55');
    g.txt(i ? 'CITY' : 'HARBOR', 39, 36, color, 12, 'left');
    g.txt(title, 380, 36, muted, 13, 'right');
    if (parts.length > 1)
      parts.forEach((p, j) =>
        g.txt(
          p,
          39,
          107 + (j - (parts.length - 1) / 2) * 24,
          j % 2 ? color : white,
          19,
          'left',
          339,
          'Georgia',
        ),
      );
    else g.wrap(s, 39, 85, 337, white, 21, 27);
    return (
      act + ' ' + (parts.length > 1 ? 'Read the separated beats aloud.' : 'Read the sentence in one pass.')
    );
  });
  const lab = labs.get(slug(title));
  lab.draft = (i) => samples[i];
  lab.prompt = (i) => act + ' Follow the technique in this example. “' + samples[i] + '”';
}
