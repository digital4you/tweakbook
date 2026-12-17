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
    'Anaphora repeats a word or phrase at the beginning of nearby clauses. “We wait. We watch. We listen.” builds a steady rhythm.',
    'Repeat a short opening three times and vary the consequence.',
    'We lost the tide. We lost the light. We lost the way.',
    'Every train late. Every gate shut. Every clock wrong.',
  ],
  [
    'Epistrophe',
    'Epistrophe repeats words at the ends of neighboring clauses, giving each line the same landing point, as in “Read for joy. Write for joy.”',
    'Close each clause with the same stressed phrase.',
    'We hauled by moonlight. We slept by moonlight.',
    'The shops went dark. The towers went dark.',
  ],
  [
    'Anadiplosis',
    'Anadiplosis carries the last word of one clause into the start of the next, linking ideas in a chain such as “Doubt breeds fear. Fear breeds silence.”',
    'Use the last noun to launch the following sentence.',
    'The tide carried ice. Ice carried the boat.',
    'The street fed the crowd. The crowd fed the noise.',
  ],
  [
    'Chiasmus',
    'Chiasmus reverses the order of parallel ideas to emphasize their relationship, as in “By day we work. We rest by night.”',
    'Reverse two grammatical roles around a hinge.',
    'We followed the sea. The sea followed us.',
    'People shape the city. The city shapes its people.',
  ],
  [
    'Asyndeton',
    'Asyndeton omits conjunctions between items, giving a list a quick rhythm, as in “She packed, waved, left.”',
    'Cut the joining words from an urgent sequence.',
    'Rope, salt, spray, a flash of rock.',
    'Horns, headlights, footsteps, rain.',
  ],
  [
    'Polysyndeton',
    'Polysyndeton repeats conjunctions between items to slow a list and stress each part, as in “Rain and wind and snow.”',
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
    'Alliteration repeats a starting consonant sound in nearby words. “Silver sails” links the words through sound and makes them easier to remember.',
    'Thread one initial sound through the stressed words.',
    'Salt spray stung the sailors.',
    'Brakes barked beside the bridge.',
  ],
  [
    'Assonance',
    'Assonance repeats a vowel sound across nearby words, as in “slow road”, giving a phrase an audible echo.',
    'Echo one stressed vowel across different endings.',
    'A slow boat rolled toward home.',
    'Pale trains raced through the rain.',
  ],
  [
    'Onomatopoeia',
    'Onomatopoeia uses words that imitate sounds, such as bonk, bang and hiss. The word gives a reader or sound designer a clue about the sound to imagine.',
    'Bring one audible action into the sentence.',
    'Slap. The loose sail cracked overhead.',
    'The turnstile clicked. The doors hissed shut.',
  ],
  [
    'Caesura',
    'A caesura is a pause inside a line of verse. It breaks the rhythm and can give the next word extra emphasis.',
    'Place a strong pause just before the reversal.',
    'The sea lay still. Then came the wall of white.',
    'One more step. No, the signal changed.',
  ],
  [
    'Internal rhyme',
    'Internal rhyme repeats matching sounds inside a single line. “A light in the night” links two beats before the line ends.',
    'Match two stressed syllables within a single line.',
    'The tide ran wide beneath the boat.',
    'The train in the rain shook every pane.',
  ],
  [
    'Metaphor',
    'A metaphor describes one thing as another to carry over an association. “The hallway was a freezer” conveys intense cold.',
    'Give a familiar subject a concrete second identity.',
    'The harbor was a bowl of ink.',
    'The station was a brass lung.',
  ],
  [
    'Simile',
    'A simile uses words such as “like” or “as” to compare two things. “The floor was smooth as ice” gives the reader a texture to imagine.',
    'Use like or as to connect two precise images.',
    'The sail hung like a soaked shirt.',
    'The skyline flickered like a failing bulb.',
  ],
  [
    'Personification',
    'Personification gives a nonhuman thing human behavior or feelings. “The floorboards complained” makes a creaking room feel alive.',
    'Let the setting perform a purposeful human action.',
    'The tide tugged at my sleeve.',
    'The station swallowed a yawn.',
  ],
  [
    'Hyperbole',
    'Hyperbole is deliberate exaggeration for emphasis. “I waited a century” communicates frustration without claiming the wait actually lasted that long.',
    'Exaggerate a single quantity past plausibility.',
    'We bailed out half the ocean.',
    'I waited a century for the lift.',
  ],
  [
    'Litotes',
    'Litotes expresses an idea by denying its opposite. Calling a difficult climb “no small feat” praises it with deliberate restraint.',
    'Understate the judgment by denying its opposite.',
    'That crossing was no small feat.',
    'The platform was hardly empty.',
  ],
  [
    'Oxymoron',
    'An oxymoron pairs apparently contradictory terms, such as “deafening silence”, to express a tension that either word alone would miss.',
    'Place two seemingly incompatible qualities together.',
    'A deafening silence followed the gale.',
    'We shared a little public privacy.',
  ],
  [
    'Metonymy',
    'Metonymy uses something closely associated with a subject to stand for it. “The newsroom called” refers to the people working there.',
    'Name an institution by a closely associated place.',
    'The bridge ordered us home.',
    'City Hall wants an answer.',
  ],
  [
    'Synecdoche',
    'Synecdoche lets a part stand for the whole. “All hands on deck” calls for the crew by naming the hands they use to work.',
    'Refer to a group through one characteristic part.',
    'Six hands hauled the net aboard.',
    'A hundred faces waited at the gate.',
  ],
  [
    'Apostrophe',
    'Apostrophe is a direct address to someone absent or something unable to answer. “Moon, keep my secret” turns a private thought into an appeal.',
    'Turn description into a direct address.',
    'Sea, will you keep our secret?',
    'Old station, do you remember me?',
  ],
  [
    'Synaesthesia',
    'Synaesthesia in writing describes one sense through another. Calling a voice “velvety” uses touch to suggest a sound.',
    'Describe a sound with color or tactile language.',
    'A velvet foghorn filled the bay.',
    'A bright yellow whistle cut the air.',
  ],
  [
    'Zeugma',
    'Zeugma makes one word serve two meanings in the same sentence. “She broke the silence and a cup” ties a figurative action to a literal one.',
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
