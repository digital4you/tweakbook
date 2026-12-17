import {
  section,
  experiment as demo,
  cases,
  R,
  P,
  pct,
  ms,
  seq,
  clamp,
  white,
  mint,
  blue,
  gold,
  pink,
  ink,
  banner,
  footer,
  round,
} from './lesson.js';
const add = section('speech', 'Realtime Voice & Speech');
const clips = ['turn on the lights', 'turn off the lights'];
function wave(g, y, n = 4, active = 3, amp = 1) {
  seq(92, (i) => {
    let t = (i / 92) * n;
    const height = amp * (2 + Math.sin(t * Math.PI) ** 2 * (11 + g.rand() * 23));
    g.r(26 + i * 4, y - height, 2.6, 2 * height, t < active ? mint : '#3e4865', 2);
  });
}
function words(name, read, check, second = P('Request', 'Lights on|Lights off')) {
  return demo(
    [R('Heard words', 1, 4, 3), second],
    check,
    'Scrub the recording to reveal one word at a time.',
    (g, n, b) => {
      banner(g, name, n + ' of 4 words');
      if (name === 'Speech to text') wave(g, 77, 4, n);
      else if (name === 'Intent preview') {
        const active = n === 4;
        g.glow(210, 72, 63, active && !b ? gold + 'aa' : blue + '23');
        g.d(210, 66, 23, active && !b ? gold : '#424e71');
        g.r(199, 87, 22, 12, white, 3);
        g.txt(active ? 'Ready' : 'Waiting', 311, 73, active ? mint : blue);
      } else if (name === 'Pass 1 → final') {
        g.box(108, 72, 'turn …', blue, 130);
        g.arrow(182, 72, 226, 72, gold);
        g.box(307, 72, n === 4 ? 'Final' : 'Revising', n === 4 ? mint : gold, 135);
      } else {
        const stable = name === 'Live decoder' ? n - (n % (b + 1)) : n === 4 ? n : Math.max(0, n - (b + 1));
        clips[0]
          .split(' ')
          .forEach((word, i) =>
            g.box(72 + i * 92, 74, i < n ? word : '…', i >= n ? blue : i < stable ? mint : gold, 83, 39),
          );
        if (name === 'Live decoder')
          for (let i = 0; i < 4; i += b + 1) g.r(31 + i * 92, 98, (b + 1) * 92 - 8, 3, blue);
      }
      const phrase = clips[second.name === 'Request' ? b : 0].split(' ').slice(0, n).join(' ');
      g.txt(phrase, 210, 129, white, 20);
      const result = read(n, b, phrase);
      footer(g, result, gold);
      return phrase + ' → ' + result + '.';
    },
    (x) => [Math.ceil((x - 26) / 92)],
    [
      ['Start over', [1]],
      ['Hear next word', (n) => [(n % 4) + 1]],
    ],
  );
}
add(
  'Automatic Speech Recognition (ASR)',
  'Turn a recording of my voice into written words',
  'Automatic speech recognition converts a recording of someone speaking into a written transcript.',
  'Transcribe the spoken request and mark missing audio explicitly.',
  words(
    'Speech to text',
    (n, b, s) => (n === 4 ? 'Final transcript · ' + s : 'Incomplete recording'),
    'Does the final transcript preserve on versus off?',
  ),
);
add(
  'Streaming ASR',
  'Show captions while someone is still talking',
  'Streaming recognition consumes short audio chunks and emits text before the recording ends.',
  'Reveal only complete chunks while marking the live tail as provisional.',
  words(
    'Live decoder',
    (n, b, s) =>
      'Published · ' +
      (s
        .split(' ')
        .slice(0, n - (n % (b + 1)))
        .join(' ') || 'buffering'),
    'Does the first caption arrive before the final word?',
    P('Chunk', 'One word|Two words'),
  ),
);
add(
  'Incremental Transcription',
  'Keep earlier captions stable while the last few words change',
  'Incremental recognition separates committed text from a revisable suffix.',
  'Commit all but the trailing revision window and flush on completion.',
  words(
    'Stable prefix',
    (n, b, s) =>
      'Locked · ' +
      (s
        .split(' ')
        .slice(0, n === 4 ? n : Math.max(0, n - b - 1))
        .join(' ') || 'none yet'),
    'Which words can still be rewritten?',
    P('Revision window', 'One word|Two words'),
  ),
);
add(
  'Partial Hypotheses',
  'Replace a guessed word when more audio arrives',
  'A partial hypothesis is a speech recognizer’s best guess so far. The words in a live caption may change as the rest of the recording arrives.',
  'Replace the draft transcript in place until the final hypothesis arrives.',
  words(
    'Pass 1 → final',
    (n, b, s) =>
      n === 1
        ? 'Draft · tern?'
        : n === 2
          ? 'Draft · turn out?'
          : n === 3
            ? 'Draft · ' + s + '…'
            : 'Final · ' + s,
    'Is an early mishearing replaced without duplicating text?',
  ),
);
add(
  'Speculative Intent Recognition',
  'Prepare likely actions before the speaker finishes',
  'A partial utterance can suggest a reversible preparation before intent is confirmed.',
  'Prepare the matching light scene but wait for the complete request before committing.',
  words(
    'Intent preview',
    (n, b) =>
      n === 1
        ? 'Need a verb phrase'
        : (n < 4 ? 'Prepare only · ' : 'Ready · ') + (b ? 'lights off' : 'lights on'),
    'Can a partial command ever change the lights?',
  ),
);
function gate(label, measure, check) {
  return demo(
    [pct('Detection threshold', 55), pct('Peak score', 80)],
    check,
    'Drag vertically to set the dotted threshold. Gold marks accepted frames.',
    (g, t, p) => {
      const data = [0.06, 0.1, 0.33, 0.72, 1, 0.85, 0.58, 0.18, 0.11, 0.23, 0.75, 0.9, 0.67, 0.22, 0.04].map(
        (v) => Math.round(p * v),
      );
      const first = data.findIndex((v) => v >= t);
      const n = data.filter((v) => v >= t).length;
      const result = measure(n, first, data, t);
      banner(g, label, t + '% cutoff');
      if (label === 'Speech frames')
        data.forEach((v, i) => g.r(26 + 25 * i, 142 - v, 18, v + 1, v >= t ? gold : blue + '78', 4));
      else {
        g.p(
          data.map((v, i) => [35 + 25 * i, 142 - v]),
          blue,
        );
        data.forEach((v, i) => g.d(35 + 25 * i, 142 - v, 4, v >= t ? gold : blue));
        if (label === 'First crossing' && first >= 0)
          g.arrow(35 + 25 * first, 37, 35 + 25 * first, 147, mint);
        if (label.startsWith('Keyword'))
          g.box(214, 61, n ? 'Hello Nova' : 'Listening', n ? gold : blue, 106, 27);
        if (label.startsWith('Sample'))
          data.forEach((v, i) => g.r(23 + 25 * i, 146, 23, 6, v >= t ? gold : ink));
      }
      g.p(
        [
          [20, 142 - t],
          [400, 142 - t],
        ],
        pink,
        2,
        [5, 3],
      );
      footer(g, result);
      return result + ' · peak ' + p + '% · threshold ' + t + '%.';
    },
    (x, y) => [142 - y],
    [
      ['Include faint frames', [20]],
      ['Strong only', [85]],
    ],
  );
}
add(
  'Voice Activity Detection (VAD)',
  'Tell when someone is talking instead of room noise',
  'A voice detector labels frames as speech when their scores cross a threshold.',
  'Gate a sequence of 20 ms frames by speech probability.',
  gate('Speech frames', (n) => n * 20 + ' ms of speech', 'Do low scores in the pause stay below the cutoff?'),
);
add(
  'Speech Onset Detection',
  'Mark the instant speech starts',
  'Speech onset detection marks the first moment a voice is heard, letting a recorder capture the beginning of an utterance.',
  'Report the first qualifying 20 ms frame and handle an entirely quiet clip.',
  gate(
    'First crossing',
    (n, i) => (i < 0 ? 'No onset' : i * 20 + ' ms from start'),
    'How far does raising the threshold move the onset?',
  ),
);
add(
  'Wake Word Detection',
  'Start listening only after hearing a trigger phrase',
  'A keyword detector compares a rolling phrase score to an activation threshold.',
  'Wake once when the first keyword score reaches the cutoff and ignore repeats in this clip.',
  gate(
    'Keyword · Hello Nova',
    (n, i) => (n ? 'Wake at window ' + (i + 1) : 'Remain asleep'),
    'Will a weak match leave the assistant asleep?',
  ),
);
add(
  'Silero VAD',
  'Use a small speech detector to trim quiet audio',
  'Silero VAD estimates whether short pieces of audio contain speech. Joining consecutive speech detections identifies which parts of a recording to keep.',
  'Use illustrative Silero scores to merge consecutive speech windows.',
  gate(
    'Sample Silero scores',
    (n, i, d, t) =>
      d.filter((v, j) => v >= t && (!j || d[j - 1] < t)).length + ' segments · ' + n + ' voiced windows',
    'Does an empty clip yield zero segments?',
  ),
);
function pause(label, delay, check) {
  return demo(
    [
      ms('Quiet gap', 400, 1200, 50),
      ms('Base wait', 400, 800, 50),
      P('Phrase', 'All done.|And then…', label === 'Fixed timer' ? 0 : 1),
    ],
    check,
    'Drag the boundary to extend the quiet tail after speech.',
    (g, n, b, p) => {
      const limit = delay(b, p),
        match = n >= limit;
      banner(g, p ? 'And then…' : 'All done.', n + ' ms quiet');
      wave(g, 82, 5, 2);
      g.r(174, 42, 218, 80, ink, 4);
      g.r(174, 42, n * 0.18, 80, (match ? mint : gold) + '25', 4);
      if (limit > b) {
        g.r(174 + b * 0.18, 42, (limit - b) * 0.18, 80, blue + '34');
        g.r(174 + b * 0.18, 42, 1, 80, blue);
      }
      g.txt(label, 84, 140, white, 13);
      g.r(174 + limit * 0.18, 39, 2, 86, pink);
      g.d(174 + n * 0.18, 113, 5, match ? mint : gold);
      g.txt('wait ' + limit + ' ms', clamp(174 + limit * 0.18, 180, 350), 140, pink);
      const result = match ? 'End turn' : 'Keep listening';
      footer(g, result, match ? mint : gold);
      return (
        label +
        ' · ' +
        result +
        ' at ' +
        n +
        ' ms of silence after ' +
        (p ? 'an unfinished' : 'a finished') +
        ' phrase.'
      );
    },
    (x) => [(x - 174) / 0.18],
    [
      ['Brief pause', [100]],
      ['Long pause', [1200]],
    ],
  );
}
add(
  'Semantic VAD',
  'Wait longer when a speaker sounds unfinished',
  'Semantic voice activity detection uses both silence and what the speaker has said to decide whether to wait. An unfinished phrase can keep the microphone open longer.',
  'Add a 400 ms grace period to an unfinished phrase in this simplified rule.',
  pause('Semantic cue', (b, p) => b + p * 400, 'Does an unfinished thought keep the microphone open longer?'),
);
add(
  'Adaptive Endpointing',
  'Adjust how much silence ends an utterance',
  'An adaptive endpoint changes the waiting interval in response to context.',
  'Give incomplete speech half a base interval of extra time.',
  pause('Adaptive timer', (b, p) => b * (1 + p * 0.5), 'Does the extra wait scale with the base interval?'),
);
add(
  'End-of-Turn Detection',
  'Decide when the assistant should take its turn',
  'A turn boundary combines acoustic evidence and conversational completion.',
  'Require at least 700 ms of silence for an unfinished phrase.',
  pause(
    'Turn boundary',
    (b, p) => (p ? Math.max(700, b) : b),
    'Can a speaker pause mid-thought without interruption?',
  ),
);
add(
  'Silence Thresholding',
  'Stop recording after a fixed stretch of quiet',
  'A fixed timer fires after a continuous silent interval regardless of wording.',
  'Apply the same silence duration to both sample phrases.',
  pause('Fixed timer', (b) => b, 'Do both phrases trigger at exactly the same interval?'),
);
function buffer(label, fields, span, check) {
  const [a] = fields;
  const model = demo(
    fields,
    check,
    'Drag horizontally to change ' + a.name.toLowerCase() + '.',
    null,
    (x) => [a.min + ((x - 25) / 370) * (a.max - a.min)],
  );
  model.calculate = (v, b) => {
    const [n, m, out] = span(v, b);
    return [[n, m], out];
  };
  model.outcome = (v, b) => span(v, b)[2];
  return model;
}
add(
  'Prefix Padding',
  'Keep the start of a word even if detection is late',
  'Prefix padding keeps a short rolling recording from just before speech was detected so the first syllable survives a late trigger.',
  'Prepend saved audio and report any speech missed before activation.',
  Object.assign(
    buffer(
      'Before onset',
      [ms('Pre-roll'), ms('Detector delay', 160)],
      (a, b) => [['Saved ms', a], ['Lag ms', b], Math.max(0, b - a) + ' ms lost'],
      'Is any consonant clipped when delay exceeds pre-roll?',
    ),
    {
      tip: 'Drag left of the trigger to extend pre-roll.',
      point: (x, y, pre, delay) => [(41 + delay * 0.5 - x) / 0.5],
    },
  ),
);
add(
  'Audio Ring Buffers',
  'Reuse fixed audio storage as new samples arrive',
  'A circular buffer overwrites its oldest samples once capacity is reached.',
  'Show retained audio and count overwritten milliseconds.',
  buffer(
    'Rolling audio',
    [ms('Received', 750, 1500, 50), ms('Capacity', 500, 1000, 50)],
    (a, b) => [['Received ms', a], ['Retained ms', Math.min(a, b)], Math.max(0, a - b) + ' ms overwritten'],
    'Does retained audio stay within capacity?',
  ),
  'ring-buffer',
);
add(
  'Jitter Buffers',
  'Smooth out uneven audio packet arrivals',
  'A playout buffer absorbs variation in packet delivery at the cost of delay.',
  'Compare a late arrival with the available playout delay.',
  buffer(
    'Playout',
    [ms('Lateness', 70), ms('Buffer', 100)],
    (a, b) => [['Late by ms', a], ['Cushion ms', b], a > b ? a - b + ' ms gap' : 'On time'],
    'What is the smallest buffer that absorbs the delay?',
  ),
);
add(
  'PCM Audio Streaming',
  'Calculate raw audio bytes per packet',
  'PCM streaming sends a sound wave as a sequence of amplitude measurements so a player can reproduce the sound as samples arrive.',
  'Budget uncompressed 16-bit packets at 48 kHz with the chosen channel count.',
  buffer(
    '16-bit PCM',
    [R('Packet', 5, 50, 20, 'ms', 5), R('Channels', 1, 2, 2)],
    (a, b) => [['Samples per channel', 48 * a], ['Bytes per packet', 96 * a * b], 96 * b + ' kB/s'],
    'Does stereo double the byte count?',
  ),
);
add(
  'Audio Resampling',
  'Change the sample rate without changing duration',
  'Resampling reconstructs a waveform at a new sampling frequency.',
  'Count one second of input and output and filter before downsampling.',
  buffer(
    'One second',
    [R('Source', 8, 48, 48, 'kHz', 8), R('Output', 8, 48, 16, 'kHz', 8)],
    (a, b) => [['Input samples', 1000 * a], ['Output samples', 1000 * b], round(b / a) + '× samples'],
    'Does duration remain one second?',
  ),
);
function filter(label, fn, check) {
  return demo(
    [pct('Input level', 75), pct('Processing', 55)],
    check,
    'Drag horizontally to change the amount of processing.',
    (g, v, p) => {
      const out = fn(v, p);
      banner(g, label, round(v) + '% → ' + round(out) + '%');
      wave(g, 69, 5, 5, v / 100);
      wave(g, 140, 5, 5, out / 100);
      return label + ' · input ' + v + '%, output ' + round(out) + '% at ' + p + '% processing.';
    },
    (x) => [null, (x - 26) / 3.68],
    [
      ['Bypass', [null, 0]],
      ['Maximum', [null, 100]],
    ],
  );
}
add(
  'Acoustic Echo Cancellation (AEC)',
  'Remove the speaker playback picked up by my microphone',
  'Echo cancellation estimates and subtracts a playback reference from microphone input.',
  'Model the remaining echo amplitude after subtracting a matched reference.',
  filter(
    'Echo component',
    (v, p) => v * (1 - p / 100),
    'How much playback leaks through with a partial match?',
  ),
);
add(
  'Automatic Gain Control (AGC)',
  'Even out quiet and loud voices automatically',
  'Automatic gain control turns quiet input up and loud input down to keep a recording near a target level.',
  'Move nonzero levels toward 65 percent using the selected correction strength.',
  filter(
    'Gain toward 65%',
    (v, p) => (v ? v + ((65 - v) * p) / 100 : 0),
    'Does the same controller lower loud input and raise soft input?',
  ),
);
add(
  'Noise Suppression',
  'Reduce the background hum on a voice call',
  'Noise suppression estimates which parts of a recording are background noise and turns them down to make the voice clearer.',
  'Preserve a 40 percent speech component and attenuate the remaining noise in this example.',
  filter(
    'Speech + noise',
    (v, p) => v * (1 - (0.6 * p) / 100),
    'Is the speech component still visible at maximum suppression?',
  ),
);
function option(t, d, f, a, l, r, o, q) {
  add(t, d, f, a, cases(t, l, r, o, q));
}
option(
  'Barge-In',
  'Interrupt an assistant while it is speaking',
  'Barge-in lets a person interrupt a speaking assistant. It stops the outgoing reply when the person starts talking so the conversation can change direction.',
  'Pause output only on an accepted interruption.',
  'Assistant|Talking|Idle',
  'User|Starts speaking|Silent',
  'Stop playback|Continue reply|Listen to request|Stand by',
  'Does interruption silence the active reply?',
);
option(
  'Full-Duplex Audio',
  'Listen and speak at the same time',
  'Full duplex supports simultaneous incoming and outgoing audio.',
  'Route incoming and outgoing streams independently.',
  'Microphone|Open|Muted',
  'Speaker|Playing|Quiet',
  'Both directions|Receive voice|Play reply|Idle',
  'Can both directions remain active?',
);
option(
  'Speech-to-Speech Models',
  'Answer a spoken question directly in audio',
  'A speech model can condition generated audio on voice input including prosody.',
  'Compare direct and text-mediated responses to different intonations.',
  'Voice|Question|Statement',
  'Path|Audio|Text bridge',
  'Rising reply cue|Transcribe question|Steady reply cue|Transcribe statement',
  'Which path preserves an explicit acoustic cue?',
);
option(
  'Native Audio Tokens',
  'Represent sound as discrete units a model can generate',
  'An audio codec can map short spans of sound to token indices.',
  'Count one token per codebook per frame for a one-second clip.',
  'Frames/sec|25|50',
  'Codebooks|One|Four',
  '25 tokens|100 tokens|50 tokens|200 tokens',
  'Do more codebooks increase sequence size?',
);
option(
  'Streaming Text-to-Speech (TTS)',
  'Start reading a reply before all its text is ready',
  'Streaming text to speech converts text into short pieces of audio so playback can begin while the rest of the answer is still being generated.',
  'Queue available text units and begin playback at the chosen boundary.',
  'Text arrived|First word|First clause',
  'Start at|Word|Clause',
  'Speak one word|Wait for clause|Queue each word|Speak whole clause',
  'Does the clause mode avoid starting mid-phrase?',
);
option(
  'Speaker Diarization',
  'Label which person spoke when in a meeting',
  'Speaker diarization divides a recording into turns and labels who spoke when, even when the speakers’ names are unknown.',
  'Merge adjacent matching speaker labels and preserve overlaps.',
  'Voices|Same|Different',
  'Timing|Adjacent|Overlap',
  'A · one interval|A · merge overlap|A then B|A and B together',
  'Can two voices share a timestamp?',
);
option(
  'Whisper',
  'Turn foreign speech into captions or an English translation',
  'Whisper models support speech transcription and multilingual variants can translate speech to English.',
  'Use a multilingual model and choose between original text and English output.',
  'Example|Spanish|French',
  'Task|Transcribe|Translate',
  'Buenos días|Good morning|Merci|Thank you',
  'Does transcription retain the original language?',
);
option(
  'NVIDIA Parakeet',
  'Compare a speech transcript with word timing labels',
  'Parakeet is a family of speech recognition models with variant-specific decoding options.',
  'Show sample text and available word times from a timestamp-capable variant.',
  'Segment|First|Second',
  'Timing|Off|Word',
  'open|open · 0.0 s|settings|settings · 0.4 s',
  'Does timing metadata preserve the decoded words?',
);
option(
  'On-Device Speech Inference',
  'Transcribe voice locally without sending audio away',
  'Local speech inference depends on a usable model and available compute on the device.',
  'Keep audio local and report when the model is unavailable.',
  'Weights|Present|Missing',
  'Network|Offline|Online',
  'Decode locally|Decode locally · no upload|Ask to install later|Offer model download',
  'Does missing equipment ever cause an audio upload?',
);
