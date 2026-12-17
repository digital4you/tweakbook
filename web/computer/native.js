import {
  section,
  experiment as demo,
  R,
  P,
  white,
  muted,
  mint,
  blue,
  lilac,
  gold,
  pink,
  ink,
  banner,
  footer,
  round,
} from './lesson.js';
import { branch, journey, compare } from './models.js';
const add = section('mac', 'Native macOS Engineering'),
  option = branch(add),
  path = journey(add);

function windowDemo(label, kind, check) {
  const states = [
    ['State', 'Hidden|Visible', 'Accent', 'Blue|Mint'],
    ['View', 'Small|Large', 'Event', 'Click|Resize'],
    ['Surface', 'App|Window', 'Capture', 'Full|Crop'],
    ['Geometry', 'Circle|Square', 'Fill', 'Solid|Outline'],
    ['Effect', 'Original|Invert', 'Crop', 'Full|Center'],
    ['Request', 'Text|Rectangles', 'Region', 'All|Top'],
    ['Panel', 'Inspector|Utility', 'Placement', 'Left|Right'],
    ['Panel', 'Activating|Nonactivating', 'Click', 'Panel|Editor'],
    ['Overlay', 'Interactive|Pass through', 'Click', 'Overlay|Editor'],
    ['Menu', 'Closed|Open', 'Status', 'Idle|Running'],
  ];
  const [a, b, c, d] = states[kind];
  return demo(
    [P(a, b, kind === 0 || kind === 8 || kind === 9 ? 1 : 0), P(c, d)],
    check,
    'Select the left or right side to change the example. Use the settings to compare states.',
    (g, i, j) => {
      const x = kind === 6 && j ? 236 : 75;
      const result = [
        i ? 'View inserted' : 'View removed',
        j ? 'Layout updated' : 'Button received event',
        (i ? 'One window' : 'App windows') + (j ? ' · crop' : ' · full'),
        (i ? 'Square' : 'Circle') + (j ? ' stroke' : ' fill'),
        (i ? 'Inverted' : 'Source') + (j ? ' · center' : ' · full'),
        i ? (j ? '1 box' : '2 boxes') : j ? 'Draft' : 'Draft, Save',
        (i ? 'Utility' : 'Inspector') + (j ? ' right' : ' left'),
        !i && !j ? 'Panel takes focus' : 'Editor stays active',
        !i && !j ? 'Overlay receives click' : 'Editor receives click',
        !i ? 'Menu hidden' : j ? 'Pause available' : 'Start available',
      ][kind];
      banner(g, label, result);
      if (kind === 4 || kind === 3) {
        if (kind === 4) {
          for (const k of [0, 1]) {
            g.ctx.save();
            const x = 32 + 196 * k;
            if (j && k) {
              g.r(x + 28, 58, 104, 80, ink);
              g.ctx.clip();
            }
            if (i && k) g.ctx.filter = 'invert(1)';
            g.r(x, 42, 160, 110, g.grad(x, 42, x, 152, '#2e508c', '#ffb265'));
            g.d(x + 88, 79, 17, '#fff5da');
            g.p(
              [
                [x, 135],
                [x + 37, 72],
                [x + 99, 130],
                [x + 123, 99],
                [x + 160, 129],
                [x + 160, 152],
                [x, 152],
              ],
              '#192545',
              0,
            );
            g.ctx.restore();
            if (!k && j) g.r(x + 28, 58, 104, 80, null, 0, mint, 2);
          }
          g.arrow(198, 96, 222, 96, white);
        } else {
          g.txt(i ? 'addRect(…)' : 'addEllipse(…)', 106, 78, blue, 16);
          g.txt(j ? 'strokePath()' : 'fillPath()', 106, 114, mint, 16);
          g.arrow(188, 96, 229, 96, white);
          if (i) g.r(252, 49, 94, 94, j ? null : mint, 0, mint, 4);
          else {
            g.d(299, 96, 48, mint);
            if (j) g.d(299, 96, 44, ink);
          }
        }
        footer(g, result);
        return label + ' · ' + result + '.';
      }
      g.r(30, 36, 360, 116, '#20304b', 7);
      g.r(30, 36, 360, 17, '#405375', 6);
      g.d(373, 44, 4, kind === 9 && j ? mint : muted);
      g.r(62, 60, kind === 1 && i ? 300 : 250, 84, '#101a2f', 6, blue);
      g.txt('Draft', 106, 77, white);
      if (kind !== 0 || i) g.box(115, 117, 'Save', (kind === 0 && j) || (kind === 1 && !j) ? mint : blue, 74, 27);
      if (kind === 1) {
        const rx = i ? 362 : 312;
        if (j) {
          g.r(62, 60, rx - 62, 84, null, 6, gold, 2);
          g.arrow(rx - 22, 126, rx - 2, 142, gold);
          g.d(rx, 144, 5, gold);
        } else {
          g.d(136, 120, 9, pink + '44');
          g.d(136, 120, 4, pink);
        }
      } else if (kind === 2) {
        if (!i) g.r(251, 72, 116, 55, blue + '88', 5, blue);
        g.r(
          j ? 103 : i ? 60 : 32,
          j ? 72 : i ? 58 : 54,
          j ? 123 : i ? 254 : 356,
          j ? 58 : i ? 88 : 96,
          blue + '22',
          5,
          mint,
          2,
        );
      } else if (kind === 5) {
        for (const y of j ? [64] : [64, 99]) g.r(72, y, 88, 33, null, 4, i ? gold : mint, 2);
      } else if (kind === 6 || kind === 7 || kind === 8) {
        if (kind !== 6 && (i || j)) g.r(62, 60, 250, 84, null, 6, mint, 2);
        if (kind === 8 && i) {
          g.r(x - 12, 69, 132, 64, lilac + '14', 7);
          g.ctx.setLineDash([5, 4]);
          g.r(x - 12, 69, 132, 64, null, 7, lilac, 1.5);
          g.ctx.setLineDash([]);
          g.txt('Overlay', x + 54, 92, lilac, 14);
          if (!j) g.arrow(x + 80, 118, 224, 118, mint);
        } else {
          g.box(
            x + 54,
            101,
            kind === 6 ? (i ? 'Tools' : 'Inspect') : kind === 7 ? 'Panel' : 'Overlay',
            lilac,
            132,
            64,
          );
          if (kind === 7) g.txt(i ? 'Floating' : 'Activating', x + 54, 83, muted, 11);
          if (kind !== 6 && !i && !j) g.r(x - 12, 69, 132, 64, null, 7, mint, 2);
        }
        if (kind !== 6) g.d(j ? 270 : x + 80, 118, 5, pink);
      } else if (kind === 9 && i) g.box(318, 77, j ? 'Pause' : 'Start', mint, 115, 41);
      footer(g, b.split('|')[i] + ' · ' + d.split('|')[j], muted);
      return label + ' · ' + result + '.';
    },
    (px, py, i, j) => (px < 210 ? [1 - i, j] : [i, 1 - j]),
  );
}
add(
  'SwiftUI',
  'Make a view appear when a piece of app state changes',
  'SwiftUI builds Apple interfaces from descriptions of the current app state. Change that state and the affected controls update automatically.',
  'Conditionally display the Save button and bind its tint to state.',
  windowDemo('State → view', 0, 'Does visibility follow state without a manual redraw command?'),
);
add(
  'AppKit',
  'Handle a button press or window resize in a Mac desktop app',
  'AppKit provides macOS windows, views and an event responder system.',
  'Distinguish control actions from geometry changes in a sample window.',
  windowDemo('View events', 1, 'Is a resize handled independently of the button action?'),
);
path(
  'Rust FFI',
  'Call a Rust routine from a native app safely',
  'A foreign function interface defines how values and ownership cross a language boundary.',
  'Trace ownership for a borrowed input and an owned result with an explicit release.',
  'Value|Borrowed|Owned',
  'Caller holds buffer|Read in Rust|Return control|Owner releases',
  'Rust allocates|Return handle|Caller reads|Call paired release',
  'Is each allocation released exactly once by its owner?',
);
add(
  'ScreenCaptureKit',
  'Choose which Mac windows to share in a recording',
  'ScreenCaptureKit filters shareable content for screenshots or streams.',
  'Select app or window scope and preview the requested capture bounds.',
  windowDemo('Capture scope', 2, 'Does a crop stay inside the authorized content?'),
);
add(
  'SCStream',
  'Set a screen stream rate and estimate queued memory',
  'An SCStream delivers a sequence of samples from selected screen content. The app chooses which windows to include and how often to receive frames.',
  'Estimate full queue memory for 4 MB frames and average frame spacing.',
  compare(
    'Capture queue',
    [R('Queue depth', 1, 8, 3), R('FPS', 1, 60, 30)],
    (n, f) => [
      [
        ['One frame', 4],
        ['Full queue', 4 * n],
      ],
      round(1000 / f) + ' ms frame interval',
      ' MB',
    ],
    'Is frame rate distinguished from queue capacity?',
  ),
);
option(
  'SCScreenshotManager',
  'Grab one Mac screenshot without running a continuous stream',
  'SCScreenshotManager captures a still image of selected macOS screen content, such as a window or a cropped region.',
  'Request a single still from selected content only with capture permission.',
  'Selection|Window|Display',
  'Permission|Granted|Denied',
  'One window still|No window capture|One display still|No display capture',
  'Is the operation limited to one image?',
);
add(
  'Core Graphics',
  'Draw a filled or outlined shape into a graphics context',
  'Core Graphics supplies two-dimensional paths, drawing state and rasterization.',
  'Create the selected path and either fill or stroke it.',
  windowDemo('Drawing context', 3, 'Does stroking keep the interior empty?'),
);
add(
  'Core Image',
  'Build a filter chain for a cropped picture',
  'Core Image chains image filters such as color inversion and cropping, then renders the requested result when the app needs it.',
  'Preview a color transformation and select the output extent before rendering.',
  windowDemo('Filter extent', 4, 'Does the output respect the selected bounds?'),
);
option(
  'Core ML',
  'Select where an on-device prediction may run on a Mac',
  'Core ML runs machine learning models on Apple devices and can distribute supported calculations across the CPU, GPU and Neural Engine.',
  'Restrict or allow accelerator use while retaining a supported CPU path.',
  'Policy|CPU only|All',
  'Operation|Supported|CPU required',
  'Use CPU|CPU required|Accelerator eligible|Use CPU fallback',
  'Does allowing all devices guarantee a specific device?',
);
add(
  'Vision Framework',
  'Locate text and rectangles in a Mac image',
  'Vision processes images with requests that produce structured observations.',
  'Choose a request type and filter observations by the region of interest.',
  windowDemo('Vision request', 5, 'Does the region limit which observations return?'),
);
function dispatch(label) {
  return compare(
    label,
    [R('Elements', 64, 1024, 512, '', 64), R('Group size', 32, 256, 96, '', 32)],
    (n, g) => {
      const slots = Math.ceil(n / g) * g;
      return [
        [
          ['Elements', n],
          ['Thread slots', slots],
        ],
        slots / g + ' groups · ' + (slots - n) + ' extra slots',
      ];
    },
    'Are out-of-range threads guarded in the last group?',
  );
}
add(
  'Metal',
  'Divide a graphics compute job into thread groups',
  'Metal is Apple’s programming interface for the graphics processor. Apps use it to draw scenes and run parallel calculations.',
  'Round up a one-dimensional compute grid to full groups and bound the final group.',
  dispatch('Compute pass'),
);
option(
  'Metal Performance Shaders (MPS)',
  'Choose a hardware optimized image or matrix operation',
  'Metal Performance Shaders provides ready-made GPU operations for image processing and machine learning so developers can reuse optimized calculations.',
  'Match a sample data type and operation to an appropriate kernel family.',
  'Data|Image|Matrix',
  'Need|Transform|Reduce',
  'Image blur|Image statistics|Matrix multiply|Row reduction',
  'Does the operation match the input representation?',
);
option(
  'Apple Neural Engine (ANE)',
  'Know when a Mac neural accelerator might help',
  'The Apple Neural Engine is a specialized processor for supported machine learning operations. It can run parts of a model without occupying the main processor.',
  'Report eligibility separately from observed scheduling.',
  'Hardware|Available|Absent',
  'Graph|Supported|Unsupported',
  'Eligible · profile to verify|Use another device|No ANE installed|No compatible path',
  'Is eligibility distinguished from actual placement?',
);
path(
  'AVAudioEngine',
  'Route sound through effects and a mixer on Apple platforms',
  'An audio engine connects audio nodes through a processing graph.',
  'Trace a sample source through optional processing to output.',
  'Route|Dry|Wet',
  'Player|Bypass|Mixer|Output',
  'Player|Reverb|Mixer|Output',
  'Can the dry signal reach the mixer without reverb?',
);
add(
  'AudioToolbox',
  'Calculate how much audio fits in a playback buffer',
  'AudioToolbox exposes lower-level audio services and buffer-oriented interfaces.',
  'Determine interleaved 16-bit PCM byte counts for the selected frame count.',
  compare(
    'PCM buffer',
    [R('Frames', 128, 2048, 512, '', 128), R('Channels', 1, 4, 2)],
    (n, k) => [
      [
        ['Mono', n * 2],
        ['Selected', n * k * 2],
      ],
      round(n / 48) + ' ms at 48 kHz',
      ' B',
    ],
    'Are frames and per-channel samples distinguished?',
  ),
);
add(
  'Accelerate Framework',
  'Apply one math operation to a whole array on a Mac',
  'Accelerate exposes optimized numerical routines including vector operations.',
  'Compute the sum of squares of a constant vector and compare its norm.',
  compare(
    'Vector of equal entries',
    [R('Length', 1, 16, 4), R('Entry', 1, 5, 3)],
    (n, x) => [
      [
        ['Sum squares', n * x * x],
        ['Norm', Math.sqrt(n) * x],
      ],
      n + ' entries of ' + x,
    ],
    'Is the norm the square root of the sum of squares?',
  ),
);
path(
  'IOSurface',
  'Share image memory between two processes without a pixel copy',
  'IOSurface is a shared image buffer on Apple platforms. Multiple processes can access the same pixels without copying an entire frame between them.',
  'Model producer and consumer ownership with synchronization before reading.',
  'Producer|Finished|Writing',
  'Acquire surface|Write frame|Signal ready|Read shared frame',
  'Acquire surface|Write frame|No signal yet|Wait before read',
  'Can the consumer read a partial frame?',
);
add(
  'CVPixelBuffer',
  'Account for row padding when storing pixels',
  'A CVPixelBuffer stores one image frame and describes its pixel layout so video, image and machine learning tools can read the same frame.',
  'Align a single BGRA row to a sample byte boundary before indexing.',
  compare(
    'BGRA stride',
    [R('Pixels', 1, 256, 113), R('Alignment', 16, 128, 64, 'B', 16)],
    (x, k) => {
      const stride = Math.ceil((4 * x) / k) * k;
      return [
        [
          ['Payload', x * 4],
          ['Stride', stride],
        ],
        stride - x * 4 + ' padding bytes',
        ' B',
      ];
    },
    'Is the actual row stride used when padding is present?',
  ),
);
option(
  'Global Event Monitors',
  'Observe app events without intercepting them',
  'An AppKit global monitor observes eligible events delivered to other applications.',
  'Choose a local or global monitor for the event source and preserve delivery.',
  'Source|Other app|Own app',
  'Event|Mouse|Key',
  'Global observation|Global if permitted|Use local monitor|Local key monitor',
  'Are own-app events handled locally?',
);
option(
  'Event Taps',
  'Understand which events a system listener can observe',
  'A Quartz event tap can observe a selected set of event types subject to authorization.',
  'Model a listen-only pointer event tap without collecting keystrokes.',
  'Type|Pointer|Keyboard',
  'Access|Permitted|Denied',
  'Observe pointer|Disable tap|Ignore key|No access',
  'Are out-of-scope events ignored?',
);
path(
  'NSWorkspace',
  'Find which Mac app became active',
  'NSWorkspace lets a macOS app see which applications are running and receive changes such as another app becoming active.',
  'Track the frontmost application through a sample activation change.',
  'Switch to|Mail|Notes',
  'Editor active|Mail activates|Read Mail identity',
  'Editor active|Notes activates|Read Notes identity',
  'Is the cached app refreshed on activation?',
);
add(
  'NSPanel',
  'Place a small tool window beside the main editor',
  'An NSPanel is a macOS window for supporting controls such as an inspector or tool palette that can sit beside the main document.',
  'Place an inspector or utility panel near the working document.',
  windowDemo('Auxiliary window', 6, 'Does the document remain visible behind the panel?'),
);
add(
  'Nonactivating Panels',
  'Open a helper window without switching the active app',
  'A nonactivating panel can receive interactions without activating its owning app.',
  'Compare simulated active applications when clicking an auxiliary panel.',
  windowDemo('Active application', 7, 'Can the editor stay active while its helper receives a click?'),
);
add(
  'Click-Through Overlays',
  'Show a guide above the app while clicks reach what is underneath',
  'A mouse-ignoring overlay lets pointer events reach the underlying window.',
  'Switch the overlay between interactive and pass-through behavior.',
  windowDemo('Pointer routing', 8, 'Does a click over a passive overlay reach the editor?'),
);
add(
  'Menu Bar Extras',
  'Put quick controls at the top of the Mac screen',
  'A menu bar extra exposes compact commands or a window from the system menu bar.',
  'Show a state-dependent command when the extra opens.',
  windowDemo('Menu bar', 9, 'Does the visible command reflect current status?'),
);
path(
  'XPC Services',
  'Move a narrow job into a separate Mac helper process',
  'XPC services let an Apple app send a job to a separate process and receive a result, keeping the helper’s work separate from the main application.',
  'Track an isolated request through reply or connection failure.',
  'Service|Available|Interrupted',
  'Connect|Send job|Receive reply|Update UI',
  'Connect|Send job|Connection lost|Report interruption',
  'Is interruption distinct from success?',
);
option(
  'Keychain Services',
  'Store an app secret without putting it in a settings file',
  'Keychain Services protects items with operating system access controls.',
  'Request only an authorized item reference and report status without displaying a secret.',
  'Item|Present|Missing',
  'Access|Allowed|Denied',
  'Use protected item|Access denied|No matching item|Stop without disclosure',
  'Can a denied lookup expose any secret?',
);
option(
  'Accessibility Permissions',
  'Explain why a Mac app cannot control another window',
  'macOS accessibility trust governs many cross-application accessibility operations.',
  'Check trust before a cross-app query and explain the minimum required access.',
  'Scope|Other app|Own UI',
  'Trust|Granted|Missing',
  'Request attributes|Explain required access|Use own state|Own state only',
  'Is trust requested only for a relevant operation?',
);
option(
  'TCC Permissions',
  'Keep screen and microphone permissions separate on macOS',
  'Transparency, Consent and Control manages consent for protected resources.',
  'Ask for the selected resource only when the feature needs it.',
  'Resource|Screen|Microphone',
  'Consent|Granted|Denied',
  'Allow screen feature|Disable capture|Allow voice feature|Disable voice input',
  'Does granting screen capture leave microphone access separate?',
);
