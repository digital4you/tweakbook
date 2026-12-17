import {
  section,
  experiment as demo,
  R,
  P,
  pct,
  seq,
  white,
  muted,
  mint,
  blue,
  lilac,
  gold,
  pink,
  banner,
  round,
} from './lesson.js';

import { drag } from '../live/kit.js';
import { stage } from '../labs/core.js';
const add = section('agent', 'Agent UI & Interaction Design');
function reply(label, field, second, results, check, tip, actions, custom) {
  const fields = [field, second];
  const model = demo(
    fields,
    check,
    tip,
    (g, a, b) => {
      const result = results[a][b];
      const accent = [mint, gold, blue, lilac][a];
      banner(g, label, second.options[b], accent);
      g.r(32, 42, 356, 112, '#141d32', 12, '#334769');
      g.d(73, 91, 21, accent + '33');
      seq(5, (i) => {
        const h = [7, 15, 23, 12, 6][i];
        g.r(61 + i * 5, 91 - h / 2, 3, h, accent, 2);
      });
      g.txt(field.options[a], 111, 78, muted, 14, 'left', 254);
      g.txt(result, 111, 106, white, 18, 'left', 254);
      seq(field.options.length, (i) => g.r(111 + 37 * i, 130, 31, 4, i === a ? accent : '#31415b', 2));
      return field.options[a] + ' · ' + second.options[b] + ' → ' + result + '.';
    },
    null,
    actions,
    custom,
  );
  model.outcome = (a, b) => results[a][b];
  return model;
}
add(
  'Ambient Computing',
  'Show help quietly only when the situation calls for it',
  'Ambient interfaces use context to surface useful signals at the edge of attention.',
  'Keep reminders quiet during focus time and reveal context on demand.',
  reply(
    'Calendar helper',
    P('Activity', 'Working|Meeting'),
    P('Reminder', 'Soon|None'),
    [
      ['Meeting in five minutes', 'No alerts'],
      ['Silent calendar dot', 'Quiet mode'],
    ],
    'Can a meeting suppress the interruption?',
    'Enter a meeting or clear the reminder.',
    [
      ['Join meeting', [1]],
      ['Return to work', [0]],
      ['Dismiss', [null, 1]],
    ],
  ),
);
add(
  'Voice-First Interaction',
  'Control an assistant with short spoken commands and corrections',
  'Voice-first design uses spoken exchanges as the primary control surface with recovery paths.',
  'Offer a brief confirmation and a voice correction before setting a timer.',
  reply(
    'Timer assistant',
    P('Utterance', 'Five minutes|Make it ten|Cancel'),
    P('Delivery', 'Spoken|Caption'),
    [
      ['Say “Five minutes?”', '5 min · confirm?'],
      ['Say “Ten instead?”', '10 min · confirm?'],
      ['Say “Cancelled”', 'Timer cancelled'],
    ],
    'Can the latest utterance replace the original request?',
    'Choose a sample utterance. No microphone is used.',
    [
      ['“Five minutes”', [0]],
      ['“Make it ten”', [1]],
      ['“Cancel”', [2]],
    ],
  ),
);
add(
  'Mixed-Initiative Interaction',
  'Let me steer an assistant’s suggestion or take over',
  'Mixed initiative lets the user and assistant exchange the lead during a task.',
  'Present a suggested meeting time and let the user revise or accept it.',
  reply(
    'Schedule',
    P('Lead', 'Agent suggests|User edits|User confirms'),
    P('Time', '9 am|2 pm'),
    [
      ['Try 9 am?', 'Try 2 pm?'],
      ['Your change · 9 am', 'Your change · 2 pm'],
      ['Booked · 9 am', 'Booked · 2 pm'],
    ],
    'Can the user override a proposal before accepting it?',
    'Take the lead by changing the time. Confirm the result.',
    [
      ['Suggest', [0]],
      ['Change time', (a, b) => [1, 1 - b]],
      ['Confirm', [2]],
    ],
  ),
  'editable-plan clarification-request',
);
add(
  'Multimodal Interaction',
  'Point at something and say what to do with it',
  'Multimodal interaction resolves a request using more than one input channel.',
  'Resolve the word this against the selected visual object before showing the proposed edit.',
  reply(
    '“This” refers to…',
    P('Point at', 'Photo|Title'),
    P('Say', 'Enlarge this|Hide this'),
    [
      ['Larger photo', 'Hidden photo'],
      ['Larger title', 'Hidden title'],
    ],
    'Does the same spoken request affect the selected object?',
    'Point to an object, then choose a sample phrase.',
    [
      ['Photo', [0]],
      ['Title', [1]],
      ['“Enlarge this”', [null, 0]],
      ['“Hide this”', [null, 1]],
    ],
  ),
  'multimodal-grounding',
);
add(
  'Global Hotkey Activation',
  'Summon a helper with the same shortcut from different apps',
  'A global shortcut activates an app command independently of the foreground window.',
  'Show the same helper over either app when the assigned shortcut is pressed.',
  reply(
    'Shortcut · Shift + K',
    P('Current app', 'Mail|Notes'),
    P('Assistant', 'Closed|Open'),
    [
      ['Mail draft', 'Helper above Mail'],
      ['Notes editor', 'Helper above Notes'],
    ],
    'Does activation preserve the current app?',
    'Press Shift + K in this dialog or use the shortcut button. No system key is registered.',
    [
      ['Switch app', (a) => [1 - a]],
      ['Shift + K', (a, b) => [null, 1 - b]],
    ],
    ({ values, change, root }) => {
      const toggle = (e) => {
        if (e.shiftKey && e.code === 'KeyK' && !e.repeat) {
          e.preventDefault();
          change([null, 1 - values[1]]);
        }
      };
      const dlg = root.closest('dialog');
      dlg.addEventListener('keydown', toggle);
      return () => dlg.removeEventListener('keydown', toggle);
    },
  ),
  'keyboard-shortcut-hint',
);
add(
  'Floating Command Palette',
  'Open a small searchable action box above my work',
  'A floating palette offers keyboard-accessible commands without leaving the current view.',
  'Filter local commands by typed text and keep the active document in place.',
  reply(
    'Editor palette',
    P('Document', 'Draft|Notes'),
    P('Command', 'Save|Export|Print'),
    [
      ['Draft saved', 'Draft exported', 'Print draft'],
      ['Notes saved', 'Notes exported', 'Print notes'],
    ],
    'Can Enter apply the first filtered command?',
    'Type a command and press Enter to run it on the sample document.',
    [],
    ({ space, fields, change }) => {
      space.innerHTML =
        '<div class="sheet"><input type="search" aria-label="Filter commands" placeholder="Find a command"><div class="row"></div><small hidden>No matching commands</small></div>';
      const input = space.querySelector('input'),
        buttons = fields[1].options.map((s, i) => {
          const el = document.createElement('button');
          el.textContent = s;
          el.onclick = () => change([null, i]);
          space.querySelector('.row').append(el);
          return el;
        });
      input.oninput = () => {
        buttons.forEach(
          (el) => (el.hidden = !el.textContent.toLowerCase().includes(input.value.trim().toLowerCase())),
        );
        space.querySelector('small').hidden = buttons.some((el) => !el.hidden);
      };
      input.onkeydown = (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          buttons.find((el) => !el.hidden)?.click();
        }
      };
    },
  ),
  'command-palette',
);
add(
  'Live Transcription',
  'See words appear and correct themselves while I speak',
  'Live captions show partial speech recognition results and indicate which text is final.',
  'Show an editable hypothesis until the final utterance resolves the last word.',
  reply(
    'Sample captions',
    P('Audio received', 'First phrase|Next syllable|Final'),
    P('Destination', 'Home|Work'),
    [
      ['Take me…', 'Take me…'],
      ['Take me hope…', 'Take me word…'],
      ['Take me home.', 'Take me to work.'],
    ],
    'Does the correction replace the mistaken word?',
    'Feed one more audio segment or jump to the final transcript.',
    [
      ['Next segment', (a) => [(a + 1) % 3]],
      ['Finish', [2]],
      ['Replay', [0]],
    ],
  ),
);
function signal(mode) {
  const mesh = mode === 2;
  return demo(
    [pct(mesh ? 'Blend position' : 'Input level', 55), pct(mesh ? 'Spread' : 'Sensitivity', 75)],
    'Can the response be inspected at rest and at maximum input?',
    'Drag in two dimensions to change the sample. Each position holds still for inspection.',
    (g, x, y) => {
      const v = (x * y) / 10000;
      if (mesh) {
        const ctx = g.ctx;
        g.r(0, 0, 420, 190, '#0d132b');
        ctx.globalCompositeOperation = 'screen';
        [blue, lilac, pink].forEach((c, i) =>
          g.glow(
            210 + 145 * Math.sin(x * 0.06283 + i * 2.094),
            95 + 62 * Math.cos(x * 0.06283 + i * 2.094),
            65 + y * 1.5,
            c,
          ),
        );
        ctx.globalCompositeOperation = 'source-over';
        return 'Mesh position ' + x + '% · spread ' + y + '%.';
      }
      if (mode === 0) {
        seq(88, (i) => {
          const h = 2 + v * (20 + g.rand() * 48) * (1 + 0.6 * Math.sin(i / 6));
          g.r(35 + i * 4, 95 - h, 2.8, h * 2, g.grad(0, 30, 0, 145, lilac, blue, mint), 3);
        });
      } else {
        const r = 25 + v * 43;
        g.glow(210, 95, r * 1.9, lilac + '77');
        const grad = g.ctx.createRadialGradient(200, 82, 4, 210, 95, r);
        grad.addColorStop(0, white);
        grad.addColorStop(0.36, mint);
        grad.addColorStop(0.68, blue);
        grad.addColorStop(1, '#7654d0');
        g.d(210, 95, r, grad);
        seq(3, (i) =>
          g.plot(
            (t) => {
              const k = t * 2 * Math.PI,
                d = r + 5 + i * 5 + Math.cos(6 * k + i) * 5 * v;
              return [210 + Math.sin(k) * d, 95 + Math.cos(k) * d];
            },
            blue + '99',
            1.2,
          ),
        );
      }
      banner(g, 'Sample voice', round(v * 100) + '% response');
      return x + '% input at ' + y + '% sensitivity · ' + round(v * 100) + '% response.';
    },
    (x, y) => [x / 4.2, 100 - y / 1.9],
    [
      [mesh ? 'Start' : 'Quiet', [0]],
      [mesh ? 'Middle' : 'Talking', [55]],
      [mesh ? 'End' : 'Loud', [100]],
    ],
  );
}
add(
  'Audio-Reactive Waveforms',
  'Make a waveform grow as a voice gets louder',
  'Audio-reactive bars translate the energy in successive windows into height.',
  'Scale a fixed sample waveform by input level and sensitivity.',
  signal(0),
  'voice-reactive-ring',
);
add(
  'Voice Orbs',
  'Show the assistant listening with a glowing ball',
  'A voice orb maps audio energy to a compact spatial indicator.',
  'Scale the orb radius and rim distortion from a sample level while preserving a resting state.',
  signal(1),
  'voice-reactive-ring',
);
add(
  'Animated Gradient Meshes',
  'Blend drifting pools of color behind an assistant',
  'A gradient mesh changes overlapping color fields as control points move.',
  'Scrub a loop of three soft color centers and vary their spread.',
  signal(2),
);
add(
  'Microinteractions',
  'Give a tiny visible response when I save something',
  'A microinteraction links a focused trigger, rule and feedback to a small state change.',
  'Toggle a saved state and pair its icon with optional explanatory text.',
  reply(
    'Reading list',
    P('Article', 'Available|Saved'),
    P('Feedback', 'Icon and label|Icon'),
    [
      ['☆ Save article', '☆'],
      ['★ Added to reading list', '★'],
    ],
    'Is the action reversible without leaving the page?',
    'Toggle the bookmark and compare the two feedback styles.',
    [['☆ Toggle bookmark', (a) => [1 - a]]],
  ),
  'magnetic-hover toggle-button',
);
function guide(mode) {
  const labels = [
    'Quiet overlay',
    'Cursor label',
    'Target outline',
    'Spotlight',
    'Callout',
    'Ghost cursor',
    'Point only',
    'Spatial feedback',
  ];
  const targets = ['Save', 'Share', 'Print'];
  return demo(
    [P('Target', targets.join('|'), 1), pct('Emphasis', 70)],
    'Does the cue follow its target while leaving the underlying document unchanged?',
    'Select any control in the mock editor to move the guide. Drag vertically to adjust emphasis.',
    (g, i, v) => {
      const x = 88 + i * 122,
        k = v / 100;
      g.r(14, 16, 392, 158, '#17213b', 12, '#38547b');
      g.txt('Notes / Draft', 35, 43, muted, 14, 'left');
      seq(3, (j) => g.box(88 + j * 122, 102, targets[j], blue, 100, 39));
      if (mode === 3) {
        const ctx = g.ctx;
        ctx.beginPath();
        ctx.rect(0, 0, 420, 190);
        ctx.roundRect(x - 55, 77, 110, 50, 9);
        ctx.fillStyle = 'rgba(1,4,16,' + k + ')';
        ctx.fill('evenodd');
      } else if (mode === 2) g.r(x - 55, 77, 110, 50, null, 10, mint, 1 + 5 * k);
      else if (mode === 0) {
        g.ctx.globalAlpha = 0.4 + 0.6 * k;
        g.box(210, 148, 'Hint · ' + targets[i], lilac, 156, 29);
      } else if (mode === 4) {
        g.arrow(x, 61, x, 78, gold);
        g.box(x, 47, 'Step ' + (i + 1), gold, 89, 29);
      } else if (mode === 7) {
        g.glow(x, 104, 48 + k * 46, mint + '88');
        g.txt('✓ ' + targets[i], x, 143, mint, 15);
      } else {
        if (mode === 5)
          g.p(
            [
              [40, 155],
              [x, 110],
            ],
            lilac,
            2,
            [4, 4],
          );
        g.ctx.globalAlpha = 0.35 + 0.65 * k;
        g.p(
          [
            [x, 110],
            [x + 6, 139],
            [x + 13, 130],
            [x + 26, 127],
          ],
          white,
          0,
        );
        if (mode === 1) g.box(x + 18, 150, targets[i] + ' here', mint, 106, 26);
      }
      return labels[mode] + ' · ' + targets[i] + ' at ' + v + '% emphasis. No command dispatched.';
    },
    (x, y) => [Math.floor((x - 27) / 122), 100 - y / 1.9],
    targets.map((s, i) => ['Guide to ' + s, [i]]),
  );
}
add(
  'Non-Intrusive Overlays',
  'Give a hint without covering the thing I am working on',
  'A nonblocking overlay conveys information outside the primary task area.',
  'Place the hint below the target and keep the toolbar usable.',
  guide(0),
);
add(
  'Cursor Annotations',
  'Attach a little label beside a mouse pointer',
  'A cursor annotation travels with the pointer to explain its intent.',
  'Keep the label offset from the point and name the target.',
  guide(1),
);
add(
  'Target Highlighting',
  'Draw a bright outline around the button I should use',
  'A highlight separates one intended target from its surroundings.',
  'Apply an adjustable outline without changing layout.',
  guide(2),
);
add(
  'Spotlight Masking',
  'Dim everything except the next button',
  'A spotlight masks surrounding content while leaving a target cutout clear.',
  'Keep the selected control fully visible and dim the surrounding editor.',
  guide(3),
);
add(
  'Visual Callouts',
  'Add a label and arrow to explain a screen control',
  'Callouts connect short explanations to anchored interface regions.',
  'Place a numbered instruction above the selected toolbar item.',
  guide(4),
  'annotation',
);
add(
  'Ghost Cursors',
  'Preview where an assistant plans to move its pointer',
  'A ghost cursor suggests future movement without taking control of the real pointer.',
  'Show a dashed route and translucent pointer without activating the target.',
  guide(5),
);
add(
  'Point-Only Guidance',
  'Show me where to click and let me do it myself',
  'Point-only guidance locates an action but leaves execution to the user.',
  'Move a guide to the selected control without issuing clicks.',
  guide(6),
);
add(
  'Spatial Feedback',
  'Show confirmation right where the interaction happened',
  'Spatial feedback places a result beside its triggering object.',
  'Anchor a confirmation glow and label to the chosen target.',
  guide(7),
  'direct-manipulation',
);
add(
  'On-Screen Drawing',
  'Sketch an explanation over a screenshot',
  'An annotation layer captures strokes independently of the underlying interface.',
  'Use the selected ink and stroke width for a reversible drawing overlay.',
  demo(
    [R('Stroke', 1, 12, 4, 'px'), P('Ink', 'Mint|Pink|Gold')],
    'Can every mark be cleared without changing the base layer?',
    'Draw on the sample canvas. Clear or undo the sketch at any time.',
    (g, w, i) => {
      g.box(210, 95, 'Highlight me', blue, 135, 46);
      g.plot((t) => [210 + 95 * Math.cos(t * 6.1), 95 + 50 * Math.sin(t * 6.1)], [mint, pink, gold][i], w);
      return w + ' px annotation · draw over the sample.';
    },
    null,
    [],
    ({ space, one, local, values, draw }) => {
      const canvas = one('canvas'),
        ctx = canvas.getContext('2d');
      canvas.className = 'moveable';
      const strokes = (local.strokes ??= []);
      function paint() {
        if (local.cleared || strokes.length) {
          stage(canvas, blue).box(210, 95, 'Highlight me', blue, 135, 46);
        } else draw();
        ctx.save();
        ctx.setTransform(2.5, 0, 0, 2.5, 0, 0);
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        for (const { points, w, color } of strokes) {
          ctx.lineWidth = w;
          ctx.strokeStyle = color;
          ctx.beginPath();
          for (const p of points) ctx.lineTo(...p);
          ctx.stroke();
        }
        ctx.restore();
      }
      function append(e) {
        const rect = canvas.getBoundingClientRect();
        strokes
          .at(-1)
          .points.push([
            ((e.clientX - rect.left) * 420) / rect.width,
            ((e.clientY - rect.top) * 190) / rect.height,
          ]);
        paint();
      }
      drag(
        canvas,
        (e) => {
          strokes.push({ points: [], w: values[0], color: [mint, pink, gold][values[1]] });
          append(e);
        },
        append,
      );
      space.innerHTML =
        '<div class="row"><button>Undo stroke</button><button>Clear</button><button>Draw line</button></div>';
      const buttons = space.querySelectorAll('button');
      buttons[0].onclick = () => {
        strokes.pop();
        paint();
      };
      buttons[1].onclick = () => {
        strokes.length = 0;
        local.cleared = true;
        paint();
      };
      buttons[2].onclick = () => {
        strokes.push({
          points: [
            [145, 112],
            [275, 112],
          ],
          w: values[0],
          color: [mint, pink, gold][values[1]],
        });
        paint();
      };
      paint();
    },
  ),
);
add(
  'User Takeover',
  'Take the controls back from an assistant mid-task',
  'A takeover transfers ownership of further actions to the person.',
  'Stop assistant edits on handoff and preserve the current draft.',
  reply(
    'Draft owner',
    P('Control', 'Agent|You'),
    P('Document', 'Draft|Revised'),
    [
      ['Agent editing draft', 'Agent editing revision'],
      ['Your draft · agent paused', 'Your revision · agent paused'],
    ],
    'Does taking over preserve the document?',
    'Take control, revise the draft and return control explicitly.',
    [
      ['Take over', [1]],
      ['Edit myself', [1, 1]],
      ['Return control', [0]],
    ],
  ),
  'human-escalation',
);
add(
  'Immediate Cancellation',
  'Stop an assistant instantly and discard queued work',
  'Cancellation signals the current operation and prevents further dispatch.',
  'Keep completed items and drop pending items when the user cancels.',
  reply(
    'Export queue',
    P('Status', 'Running|Cancelled'),
    P('Completed', 'One|Two'),
    [
      ['1 done · 2 queued', '2 done · 1 queued'],
      ['1 kept · 2 cancelled', '2 kept · 1 cancelled'],
    ],
    'Can pending work still advance after cancellation?',
    'Complete one more item or cancel the queue.',
    [
      ['Complete next', (a, b) => (a ? [a, b] : [0, 1])],
      ['Cancel now', [1]],
      ['New run', [0, 0]],
    ],
  ),
  'run-cancellation',
);
