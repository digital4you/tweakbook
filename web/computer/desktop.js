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
import { hand, box, tag } from './scenes/kit.js';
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
  'Coordinate normalization expresses a point as a fraction of the screen width and height so the same relative position can be found at another resolution.',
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
  'High-density displays use several physical pixels for each logical point. The scale factor converts between screenshot positions and interface coordinates.',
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
function pointerRoute() {
  const height = (t, lift) => 128 - 4 * t * (1 - t) * lift;
  const clearance = (lift) => round(82 - height(120 / 160 / 2, lift));
  const model = demo(
    [
      pct('Time into move', 45),
      R('Arc height', 0, 100, 70, 'px'),
      R('Move duration', 200, 1600, 800, 'ms', 50),
    ],
    'Does the tip avoid the hover menu for the whole trip and reach Share at the chosen time?',
    'Drag the pointer along its route. Lift it over the menu until the red section disappears.',
    (g, p, lift, ms) => {
      const gap = clearance(lift);
      banner(
        g,
        Math.round((ms * p) / 100) + ' of ' + ms + ' ms',
        gap > 0 ? gap + ' px clear' : 'Menu triggered',
        gap > 0 ? mint : pink,
      );
      box(g, 50, 128, 75, 'File', blue, 32);
      box(g, 370, 128, 77, 'Share', mint, 32);
      g.r(170, 82, 80, 68, '#533047', 7, pink);
      tag(g, 210, 103, 'Hover', white);
      tag(g, 210, 122, 'menu', pink);
      const point = (t) => [50 + 320 * t, height(t, lift)];
      g.plot(point, blue, 2);
      g.plot((t) => point((t * p) / 100), mint, 3);
      for (let i = 1; i < 160; i++) {
        const [x, y] = point(i / 160);
        if (x >= 170 && x <= 250 && y >= 82) g.d(x, y, 2.5, pink);
      }
      for (let t = 100; t < ms; t += 100) g.d(...point(t / ms), 3, white);
      hand(g, ...point(p / 100), white, 0.87);
      footer(g, 'Dots show 100 ms intervals', muted);
      return gap > 0
        ? 'The cursor clears the menu by ' + gap + ' px at its closest vertical edge.'
        : 'This route crosses the menu. Increase arc height above 49 px to avoid it.';
    },
    (x, y) => [(x - 50) / 3.2, 128 - y],
    [
      ['Straight line', [50, 0]],
      ['Clear menu', [50, 68]],
      ['Arrive', [100]],
    ],
  );
  model.outcome = (p, lift, ms) =>
    'After ' +
    Math.round((p * ms) / 100) +
    ' ms the pointer is ' +
    p +
    '% across. ' +
    (clearance(lift) > 0 ? 'The route clears the menu.' : 'The pointer enters the hover menu.');
  return model;
}
function move(curve) {
  return demo(
    [pct('Elapsed', 45), R(curve ? 'Control height' : 'Lift', 0, 100, 70, 'px')],
    'Do the start and end coordinates remain fixed as the path changes?',
    'Drag horizontally to scrub the move and vertically to bend its path.',
    (g, a, b) => {
      const path = (t) => {
        const u = curve ? t : t ** 3 * (10 - 15 * t + 6 * t * t);
        return [40 + 340 * u, 137 - (curve ? 2 : 4) * u * (1 - u) * b];
      };
      banner(g, curve ? 'Quadratic curve' : 'Minimum jerk timing', a + '% elapsed');
      if (curve) {
        g.p(
          [
            [40, 137],
            [210, 137 - b],
            [380, 137],
          ],
          muted,
          1,
          [4, 3],
        );
        g.d(210, 137 - b, 5, gold);
        const t = a / 100;
        g.p(
          [
            [40 + 170 * t, 137 - b * t],
            [210 + 170 * t, 137 - b * (1 - t)],
          ],
          gold,
          2,
        );
      } else {
        g.plot((t) => [40 + 340 * t, 139 - 38 * 16 * t * t * (1 - t) * (1 - t)], gold, 1.8);
        tag(g, 68, 94, 'Speed', gold);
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
  'Move the mouse from File to Share without opening a menu in between',
  'Cursor trajectory planning chooses the route and timing of a mouse movement. A curved path can reach Share without crossing a menu that opens on hover.',
  'Route the pointer from File to Share, 320 px to the right. Bend the path above a centered 80 px wide menu that extends 46 px above the baseline. Mark positions every 100 ms and flag any crossing.',
  pointerRoute(),
);
add(
  'Bézier Curves',
  'Bend a line by moving its control point',
  'A Bézier curve uses control points to bend the path between two endpoints. Move the handle to steer the cursor around an obstacle.',
  'Place a control point above two fixed endpoints. Show how the line between interpolated points traces the curve and how the peak rises half as far as the handle.',
  move(true),
);
add(
  'Minimum Jerk Trajectories',
  'Ease a pointer into motion with zero end speed and acceleration',
  'A minimum-jerk trajectory makes the pointer start gently, move fastest in the middle and stop smoothly by minimizing abrupt changes in acceleration.',
  'Move the pointer smoothly from rest to rest. For normalized time t from 0 to 1, use progress 10t³ − 15t⁴ + 6t⁵. Check that speed peaks near the middle and reaches zero at both ends.',
  move(false),
);
add(
  'Pointer Acceleration',
  'Make quick mouse movements travel further',
  'Pointer acceleration moves the cursor farther for a fast mouse stroke than for a slow stroke of the same distance. This allows both fine aiming and long moves.',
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
    (x) => [100 + ((x - 30) / 360) * 800],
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
  'A CGEvent describes one macOS keyboard or mouse event, including details such as the pressed key or the position of the pointer.',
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
  'Accessibility actions let software ask a control to perform a supported operation, such as pressing Save, without aiming at screen coordinates.',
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
