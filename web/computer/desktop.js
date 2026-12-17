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
  footer,
  round,
} from './lesson.js';
import { branch, journey, compare } from './models.js';
const add = section('desktop', 'Mouse, Keyboard & Desktop Control'),
  option = branch(add),
  path = journey(add);

function screen(label, to, check, double = false) {
  return demo(
    [pct('Horizontal', 65), pct('Vertical', 35), P('Scale', '1×|2×', 1)],
    check,
    'Drag the cursor across the display. Compare logical and backing coordinates.',
    (g, x, y, k) => {
      const s = k + 1;
      const result = to(x, y, s);
      banner(g, label, s + '× scale');
      const X = 34 + 3.52 * x,
        Y = 41 + 1.08 * y;
      seq(double ? 2 : 1, (i) => {
        const w = double ? 176 : 352;
        g.r(34 + i * w, 41, w, 108, '#1b3149', 6, i ? lilac : blue);
        g.txt(double ? (i ? 'Primary' : 'Left') : '800 × 400', 34 + (i + 0.5) * w, 95, muted, 17);
      });
      g.p(
        [
          [34, Y],
          [386, Y],
        ],
        mint,
        1,
        [4, 4],
      );
      g.p(
        [
          [X, 41],
          [X, 149],
        ],
        mint,
        1,
        [4, 4],
      );
      g.d(X, Y, 6, mint);
      g.p(
        [
          [X, Y],
          [X + 3, Y + 15],
          [X + 7, Y + 9],
          [X + 15, Y + 8],
        ],
        white,
        0,
      );
      footer(g, result);
      return x + '% across and ' + y + '% down · ' + result + '.';
    },
    (x, y) => [(x - 34) / 3.52, (y - 41) / 1.08],
    [
      ['Center', [50, 50]],
      ['Top left', [0, 0]],
    ],
  );
}
add(
  'Coordinate Normalization',
  'Use the same click location at different resolutions',
  'Normalization expresses a location as a fraction of each dimension.',
  'Normalize continuous canvas coordinates to the unit square before scaling.',
  screen(
    'Unit square',
    (x, y, s) => x * 8 * s + ', ' + y * 4 * s + ' px → (' + x / 100 + ', ' + y / 100 + ')',
    'Do the fractions stay fixed at another scale?',
  ),
);
add(
  'Retina / HiDPI Scaling',
  'Fix clicks landing twice as far away on a high resolution screen',
  'A backing scale factor maps logical points to device pixels.',
  'Convert editor points to pixels using the active display scale.',
  screen(
    'Points to pixels',
    (x, y, s) => x * 8 + ', ' + y * 4 + ' pt → ' + x * 8 * s + ', ' + y * 4 * s + ' px',
    'Does doubling scale preserve the logical position?',
  ),
);
add(
  'Multi-Monitor Coordinate Mapping',
  'Find the right coordinates on a second display to the left',
  'Displays occupy rectangles in a shared desktop with a chosen origin.',
  'Map two equal displays relative to the upper left of the right monitor.',
  screen(
    'Virtual desktop',
    (x, y, s) =>
      'Global · (' + (x - 50) * 16 + ', ' + y * 4 + ') pt · ' + (x - 50) * 16 * s + ' px from origin in X',
    'Can the left display have negative horizontal coordinates?',
    true,
  ),
);
add(
  'Viewport Mapping',
  'Translate a screen point into a zoomed and scrolled page',
  'Viewport mapping inverts the display transform and restores the content offset.',
  'Divide viewport pixels by zoom and add a 200 unit vertical scroll.',
  screen(
    'Scroll offset +200',
    (x, y, s) => 'Page · (' + (x * 8) / s + ', ' + ((y * 4) / s + 200) + ')',
    'Does zoom alter the visible content range?',
  ),
  'interactive-canvas',
);
function move(mode) {
  const curve = mode === 1,
    smooth = mode === 2;
  return demo(
    [pct('Elapsed', 45), R(curve ? 'Control height' : 'Lift', 0, 100, 70)],
    'Do the start and end coordinates remain fixed as the path changes?',
    'Drag horizontally to scrub the move and vertically to bend its path.',
    (g, a, b) => {
      const path = (t) => {
        const u = smooth ? t ** 3 * (10 - 15 * t + 6 * t * t) : t;
        return [40 + 340 * u, 137 - 4 * u * (1 - u) * b];
      };
      banner(g, ['Planned path', 'Quadratic curve', 'Minimum jerk timing'][mode], a + '% elapsed');
      if (curve) {
        g.p(
          [
            [40, 137],
            [210, 137 - 2 * b],
            [380, 137],
          ],
          muted,
          1,
          [4, 3],
        );
        g.d(210, 137 - 2 * b, 4, gold);
      }
      g.plot(path, blue, 2);
      seq(11, (i) => g.d(...path(i / 10), 3, lilac));
      const [x, y] = path(a / 100);
      g.glow(x, y, 28, mint + '88');
      g.d(x, y, 7, mint);
      footer(g, round((x - 40) / 3.4) + '% across · height ' + round(137 - y));
      return 'Position ' + round((x - 40) / 3.4) + '% across at ' + a + '% of the duration.';
    },
    (x, y) => [(x - 40) / 3.4, 137 - y],
    [
      ['Start', [0]],
      ['Midpoint', [50]],
      ['Finish', [100]],
    ],
  );
}
add(
  'Cursor Trajectory Planning',
  'Plan a smooth pointer route between two controls',
  'Trajectory planning specifies intermediate positions and their timing.',
  'Lift the path above its baseline while preserving both endpoints.',
  move(0),
);
add(
  'Bézier Curves',
  'Bend a line by moving its control point',
  'A quadratic Bézier curve blends two endpoints through a control point.',
  'Set the middle control twice the desired peak displacement above the baseline.',
  move(1),
);
add(
  'Minimum Jerk Trajectories',
  'Ease a pointer into motion with zero end speed and acceleration',
  'A minimum-jerk straight move uses a quintic position profile to minimize integrated squared jerk.',
  'Use the quintic timing on the horizontal axis and compare it with a lifted path.',
  move(2),
);
add(
  'Pointer Acceleration',
  'Make quick mouse movements travel further',
  'Pointer acceleration varies the cursor gain with physical speed.',
  'Apply a linear speed-dependent gain to a ten unit stroke.',
  compare(
    'Ten unit stroke',
    [R('Speed', 1, 10, 6), pct('Acceleration', 50)],
    (a, b) => [
      [
        ['Raw', 10],
        ['Cursor', 10 + (a * b) / 10],
      ],
      round(1 + (a * b) / 100) + '× gain',
    ],
    'Does zero acceleration preserve the input distance?',
  ),
);
function target(drag) {
  return demo(
    [pct('Pointer', 65), R(drag ? 'Drop half-width' : 'Snap radius', 5, 65, 35, 'px')],
    'Does moving just outside the highlighted zone change the result?',
    'Drag the handle toward the highlighted center.',
    (g, x, r) => {
      const pos = 30 + x * 3.6,
        ok = Math.abs(pos - 300) <= r;
      banner(
        g,
        drag ? 'Move file' : 'Align pointer',
        ok ? (drag ? 'Drop accepted' : 'Snapped') : 'Outside',
        ok ? mint : gold,
      );
      g.r(300 - r, 50, 2 * r, 90, mint + '27', 6, mint);
      g.p(
        [
          [30, 95],
          [390, 95],
        ],
        muted,
      );
      g.d(300, 95, 6, mint);
      g.d(pos, 95, 7, pink);
      if (drag) g.box(pos, 95, 'File', ok ? mint : blue, 55);
      else g.d(ok ? 300 : pos, 95, 4, white);
      footer(g, round(Math.abs(pos - 300)) + ' px to center');
      return (ok ? 'Inside' : 'Outside') + ' the ' + r + ' px tolerance.';
    },
    (x) => [(x - 30) / 3.6],
    [
      ['Center', [75]],
      ['Move away', [25]],
    ],
  );
}
add(
  'Cursor Snapping',
  'Pull a nearby pointer onto an alignment target',
  'Snapping replaces a raw position inside a tolerance with the exact target.',
  'Snap the white dot to the center within the selected radius.',
  target(false),
);
add(
  'Drag-and-Drop Simulation',
  'Move a file to a drop zone and see if it would land',
  'A drag carries a payload until the drop target accepts or rejects it.',
  'Test a dragged file by its center before allowing a drop.',
  target(true),
  'direct-manipulation',
);
add(
  'Momentum Scrolling',
  'Let a list glide to a stop after a flick',
  'Inertial scrolling decreases velocity after input ends.',
  'Apply constant deceleration until the velocity reaches zero.',
  demo(
    [R('Speed', 100, 900, 500, 'px/s', 50), R('Deceleration', 300, 1500, 800, 'px/s²', 50)],
    'Does stronger braking shorten the travel?',
    'Drag across the curve to set the fling speed.',
    (g, v, d) => {
      const t = v / d,
        s = (v * t) / 2;
      banner(g, 'Scroll displacement', round(s) + ' px');
      g.p(
        [
          [30, 40],
          [30, 143],
          [390, 143],
        ],
        muted,
        1,
      );
      g.p(
        [
          [30 + 120 * t, 143 - (103 * s) / 1350],
          [390, 143 - (103 * s) / 1350],
        ],
        muted,
        1,
        [4, 4],
      );
      g.plot((u) => [30 + 120 * u * t, 143 - (103 * s * (2 * u - u * u)) / 1350], mint, 4);
      footer(g, 'Stops in ' + round(t) + ' s');
      return round(s) + ' px in ' + round(t) + ' seconds.';
    },
    (x) => [x * 2.3],
  ),
);
path(
  'Native Input Injection',
  'See how a program sends a click to the active window',
  'Synthetic input enters a platform event system and depends on permission and focus.',
  'Simulate a click intent and check permission before delivery.',
  'Access|Granted|Denied',
  'Create click|Check permission|Route to focus|Confirm effect',
  'Create click|Check permission|Block click|Request help',
  'Does denial prevent delivery?',
);
path(
  'Quartz Event Services',
  'Follow a macOS input event through a system event stream',
  'Quartz Event Services supports creating, posting and observing low-level events.',
  'Trace a simulated pointer or keyboard event to its intended receiver.',
  'Kind|Pointer|Key',
  'Create mouse event|Post to stream|Hit test view',
  'Create key event|Post to stream|Focused control',
  'Does event kind affect routing?',
);
option(
  'CGEvent',
  'Inspect the type and payload of a Mac input message',
  'A CGEvent represents one low-level input event with type-specific fields.',
  'Construct a sample event record with a matching transition.',
  'Device|Mouse|Key',
  'Phase|Down|Up',
  'leftMouseDown · x 80|leftMouseUp · x 80|keyDown · code 0|keyUp · code 0',
  'Do press and release have distinct event types?',
);
path(
  'SendInput',
  'Understand Windows synthetic input delivery and failure',
  'SendInput inserts keyboard or mouse events subject to Windows integrity constraints.',
  'Compare requested and inserted counts before inferring success.',
  'Delivery|Accepted|Blocked',
  'Two input records|Insert events|2 inserted|Check app state',
  'Two input records|Insert events|0 inserted|Report failure',
  'Does a zero return prevent a success claim?',
);
option(
  'Accessibility Actions',
  'Operate a named control without guessing its pixel location',
  'Accessibility actions address supported operations on semantic elements.',
  'Inspect the supported action before making a request.',
  'Role|Button|Slider',
  'Action|Press|Increment',
  'Invoke press|Unsupported increment|Unsupported press|Increase value',
  'Are actions checked against the selected role?',
);
option(
  'Keyboard Scancodes',
  'Tell a physical key position apart from the character it types',
  'A scancode represents a hardware key transition before character mapping.',
  'Use a sample physical key with two different layout mappings.',
  'Key position|US Q|US W',
  'Layout|US|French AZERTY',
  'Position Q → q|Position Q → a|Position W → w|Position W → z',
  'Does switching layout preserve the key position?',
);
path(
  'Modifier Key Management',
  'Avoid leaving Shift stuck after a keyboard shortcut',
  'Modifier keys remain active until released and need cleanup even on failure.',
  'Release a simulated Shift key on both completion and interruption.',
  'Path|Normal|Interrupted',
  'Shift down|Press A|Shift up|Next key · b',
  'Shift down|Cancel|Shift up|Next key · b',
  'Is the next keystroke lowercase on both paths?',
);
option(
  'Keyboard Layout Detection',
  'Choose the right physical key for a different language keyboard',
  'Layout detection selects the mapping between physical keys and characters.',
  'Resolve the desired letter to a US-position key for each example layout.',
  'Letter|A|Q',
  'Layout|US|French AZERTY',
  'Use US A|Use US Q|Use US Q|Use US A',
  'Can both layouts enter the same letter?',
);
path(
  'Clipboard Preservation',
  'Paste temporary text without losing what I copied',
  'A clipboard transaction preserves previous data and avoids overwriting newer user copies.',
  'Restore the previous sample only if the clipboard is still owned by the transaction.',
  'Clipboard|Unchanged|User copied',
  'Save old clip|Paste temporary|Check version|Restore old clip',
  'Save old clip|Paste temporary|New version|Keep user copy',
  'Is a newer user copy preserved?',
);
add(
  'Selected Range Replacement',
  'Replace only the selected letters in a field',
  'A range edit splices new text between the untouched prefix and suffix.',
  'Replace a half-open selection in the sample filename with X.',
  demo(
    [R('Start', 0, 8, 2), R('Length', 0, 8, 4)],
    'Can a zero-length selection insert text?',
    'Drag to set the insertion point in the original filename.',
    (g, a, b) => {
      const text = 'Note.txt';
      banner(g, 'Selected range', '[' + a + ', ' + Math.min(8, a + b) + ')');
      [...text].forEach((s, i) => g.box(56 + 44 * i, 75, s, i >= a && i < a + b ? gold : blue, 36));
      const out = text.slice(0, a) + 'X' + text.slice(a + b);
      g.txt(out, 210, 140, mint, 24);
      return 'Result · ' + out;
    },
    (x) => [(x - 34) / 44],
  ),
);
option(
  'Window Targeting',
  'Make sure an action goes to the correct window',
  'Window identity and ownership distinguish views with similar titles.',
  'Match both the title and application before directing an action.',
  'Window|Notes|Inbox',
  'Owner|Editor|Mail',
  'Select Notes|Wrong owner|Wrong title|Reject both',
  'Is a name match alone insufficient?',
);
option(
  'Process ID Pinning',
  'Keep automation attached to the same running app instance',
  'Pinning associates work with a process identity that can expire or be reused.',
  'Compare a saved PID of 42 and launch identity before reuse.',
  'Current PID|42|83',
  'Launch|Same|New',
  'Continue|Reject reused PID|PID changed|Rebind after review',
  'Can a reused number pass the launch check?',
);
option(
  'Background Window Automation',
  'Update another window without stealing focus',
  'Some app-specific interfaces can address an inactive window directly.',
  'Use a supported semantic operation or wait for focus.',
  'Window|Active|Background',
  'Interface|Named action|Keys only',
  'Invoke on active|Use focused input|Address inactive window|Wait for focus',
  'Are raw keystrokes withheld from background targets?',
);
option(
  'Foreground App Detection',
  'Notice if the user switched apps before typing',
  'The foreground application identifies the current recipient of focused input.',
  'Compare the expected application with the frontmost one immediately before typing.',
  'Expected|Editor|Mail',
  'Actual|Editor|Mail',
  'Type in editor|Hold · Mail active|Hold · editor active|Type in Mail',
  'Does a focus mismatch pause input?',
);
