import { fmt } from '../labs/core.js';
import { series, R, P, seq, white, muted, ink, lilac, blue, mint, gold, pink } from './series.js';
const lab = series(
  'ux',
  'Widget behavior',
  'Can you distinguish the current value from the position of keyboard focus?',
);
const tabs = ['Files', 'Activity', 'People'];
const item = (g, x, y, s, on = false, w = 108) => {
  g.r(x, y, w, 34, on ? '#353254' : ink, 7, on ? lilac : '#47536b', 1.5);
  g.txt(s, x + w / 2, y + 17, on ? white : muted, 14, 'center', w - 12);
};
const position = P('Focus', 'Files|Activity|People', 1);
const open = P('Panel', 'Closed|Open', 1);
const count = R('Value', 1, 9, 4);
const selected = P('Selected', 'Files|Activity|People', 2);
const rows = (g, a, mark) =>
  tabs.forEach((s, i) => {
    g.r(83, 28 + i * 46, 254, 41, i === a ? '#313652' : ink, 7, i === a ? lilac : null);
    g.txt(s, 141, 49 + i * 46, white, 15, 'left');
    mark(108, 49 + i * 46, i);
  });
for (const [name, def, act, fields, draw] of [
  [
    'Radio group',
    'A group of mutually exclusive choices retains one selected value.',
    'Use one filled circle and a separate focus outline.',
    [position, selected],
    (g, a, b) =>
      rows(g, a, (x, y, i) => {
        g.d(x, y, 10, muted);
        g.d(x, y, 8, ink);
        if (i === b) g.d(x, y, 5, mint);
      }),
  ],
  [
    'Mixed checkbox',
    'A mixed checkbox shows that some of its child options are selected. It lets users recognize a partial selection before changing the entire group.',
    'Distinguish none, some and all, including a horizontal mark for a mixed set.',
    [R('Checked', 0, 3, 2), P('Parent focus', 'Off|On', 1)],
    (g, a, b) => {
      item(g, 66, 20, ['None', 'Some', 'Some', 'All'][a] + ' selected', b, 288);
      seq(4, (i) => {
        const x = i ? 105 : 85,
          y = 37 + 36 * i;
        g.r(x, y - 9, 18, 18, (i ? i <= a : a) ? mint : ink, 4, muted);
        if (i) g.txt(tabs[i - 1], 135, y, white, 14, 'left');
        if (i ? i <= a : a) g.txt(!i && a < 3 ? '−' : '✓', x + 9, y, ink, 16);
      });
    },
  ],
  [
    'Switch control',
    'A switch turns a setting on or off immediately. Its position shows the current state without requiring a separate save action.',
    'Label the setting consistently and let both text and thumb position indicate state.',
    [P('Setting', 'Off|On', 1), P('Interaction', 'Rest|Focus|Disabled', 1)],
    (g, a, b) => {
      g.r(44, 60, 332, 70, ink, 12, b === 1 ? lilac : '#364560', 2);
      g.txt('Sync drafts', 64, 95, b === 2 ? muted : white, 18, 'left');
      g.txt(a ? 'On' : 'Off', 249, 95, muted);
      g.r(284, 76, 71, 38, b === 2 ? muted : a ? mint : '#48526b', 20);
      g.d(304 + a * 31, 95, 14, ink);
    },
  ],
  [
    'Tab list',
    'Tabs swap a single panel within a shared region.',
    'Keep the active tab attached to its panel when focus moves.',
    [position, selected],
    (g, a, b) => {
      tabs.forEach((s, i) => item(g, 44 + 112 * i, 30, s, a === i));
      g.r(44 + 112 * b, 69, 108, 3, mint, 2);
      g.r(44, 78, 332, 78, ink, 8);
      g.txt(['brief.md', 'Draft updated', 'Mira and Felix'][b], 210, 117, white, 18);
    },
  ],
  [
    'Listbox',
    'A listbox supports selection among named options.',
    'Separate a selection mark from the keyboard cursor.',
    [position, selected],
    (g, a, b) =>
      rows(g, a, (x, y, i) => {
        if (i === b) g.txt('✓', x, y, mint, 18);
        g.txt([6, 11, 3][i], 305, y, muted);
      }),
  ],
  [
    'Combobox',
    'A text field can offer a filtered collection of suggestions.',
    'Filter suggestions as the query changes and keep the active choice visible.',
    [P('Query', 'M|Ma|Me'), P('Highlight', 'First|Last', 1)],
    (g, a, b) => {
      const s = ['M', 'Ma', 'Me'][a],
        opts = ['Map', 'Mail', 'Menu'].filter((x) => x.startsWith(s));
      item(g, 78, 14, s + ' ▏', true, 264);
      opts.forEach((o, i) => item(g, 78, 55 + i * 37, o, i === (b ? opts.length - 1 : 0), 264));
      g.txt('⌄', 317, 28, lilac);
    },
  ],
  [
    'Menu button',
    'A menu button opens a list of commands. Choosing one performs an action and returns the user to the surrounding task.',
    'Anchor the command list below the trigger and mark the current command.',
    [open, P('Command', 'Rename|Move|Archive', 1)],
    (g, a, b) => {
      item(g, 126, 16, 'Actions  ' + (a ? '⌃' : '⌄'), a, 168);
      if (a) ['Rename', 'Move', 'Archive'].forEach((s, i) => item(g, 126, 56 + i * 37, s, b === i, 168));
    },
  ],
  [
    'Tooltip',
    'A tooltip is a short explanation that appears when a control receives focus or the pointer rests over it. It can clarify an unfamiliar icon.',
    'Keep the description outside the trigger and position a pointer toward it.',
    [P('Side', 'Top|Right|Bottom|Left'), P('Label', 'Copy|Pin|Save', 1)],
    (g, a, b) => {
      item(g, 177, 78, ['▧', '◆', '☆'][b], true, 66);
      const x = 210 + [0, 111, 0, -111][a],
        y = 95 + [-56, 0, 56, 0][a];
      g.r(x - 53, y - 16, 106, 32, lilac, 6);
      g.txt(['Copy link', 'Pin note', 'Save file'][b], x, y, ink, 14);
      const u = Math.sign(x - 210),
        v = Math.sign(y - 95),
        X = x - u * 52,
        Y = y - v * 15;
      g.p(
        [
          [X - 7 * v, Y - 7 * u],
          [X + 7 * v, Y + 7 * u],
          [X - 9 * u, Y - 9 * v],
        ],
        lilac,
        0,
      );
    },
  ],
  [
    'Spinbutton',
    'Increment controls change a numeric value by a fixed step.',
    'Preview the next value and show the increment next to the field.',
    [count, R('Step', 1, 4, 2)],
    (g, a, b) => {
      g.txt('Quantity', 210, 37, muted);
      item(g, 81, 69, '−', false, 57);
      item(g, 145, 69, a, true, 130);
      item(g, 282, 69, '+', false, 57);
      g.txt('Next value  ' + (a + b), 210, 139, mint, 15);
    },
  ],
  [
    'Multi-thumb slider',
    'A multi-thumb slider lets users move separate handles on one track to set the lower and upper bounds of a range.',
    'Show both values and preserve handle order.',
    [R('Minimum', 0, 48, 25), R('Maximum', 52, 100, 73)],
    (g, a, b) => {
      g.r(46, 92, 328, 6, '#394b66', 3);
      g.r(46 + a * 3.28, 92, (b - a) * 3.28, 6, mint, 3);
      [a, b].forEach((v, i) => {
        g.d(46 + v * 3.28, 95, 11, white);
        g.txt(v, 46 + v * 3.28, 60 + i * 70, white, 17);
      });
    },
  ],
  [
    'Tree view',
    'Hierarchical items expand in place to reveal descendants.',
    'Indent child items and indicate which parent owns each row.',
    [P('Branch', 'Closed|Open', 1), P('Folder', 'Projects|Photos')],
    (g, a, b) => {
      item(g, 50, 18, (a ? '⌄  ' : '›  ') + (b ? 'Photos' : 'Projects'), true, 180);
      if (a)
        (b ? ['Spring.jpg', 'Summer.jpg'] : ['Brief.md', 'Tasks.md']).forEach((s, i) => {
          g.p(
            [
              [78, 52],
              [78, 76 + i * 32],
              [106, 76 + i * 32],
            ],
            muted,
            1,
          );
          g.txt(s, 116, 76 + i * 32, white, 13, 'left');
        });
      g.txt('›   Archive', 84, a ? 146 : 83, muted, 15, 'left');
    },
  ],
  [
    'Data grid navigation',
    'A grid lets a keyboard cursor move by row and column.',
    'Mark the active cell and announce its row and column.',
    [R('Column', 1, 5, 3), R('Row', 1, 4, 2)],
    (g, a, b) => {
      seq(4, (j) =>
        seq(5, (i) =>
          item(
            g,
            47 + 66 * i,
            19 + j * 39,
            String.fromCharCode(65 + i) + (j + 1),
            i + 1 === a && j + 1 === b,
            61,
          ),
        ),
      );
    },
  ],
  [
    'Carousel',
    'A carousel shows a few items at a time and lets the user move forward or backward through the collection in the same space.',
    'Expose position and keep manual navigation visible.',
    [R('Slide', 1, 5, 2), P('Preview', 'Full|Peek', 1)],
    (g, a, b) => {
      seq(5, (i) => {
        const x = 210 + (1 + i - a) * (b ? 248 : 416);
        g.r(x - (b ? 118 : 200), 25, b ? 236 : 400, 114, [blue, lilac, mint, pink, gold][i], 12);
        if (i === a - 1) g.txt(['Morning', 'Noon', 'Afternoon', 'Dusk', 'Night'][i], x, 83, ink, 20);
        g.d(174 + i * 18, 163, i === a - 1 ? 5 : 3, i === a - 1 ? white : muted);
      });
    },
  ],
  [
    'Toolbar',
    'Related commands can share one keyboard navigation group.',
    'Show a movable focus indicator independent of active formatting.',
    [P('Command', 'Bold|Italic|Underline'), P('Style', 'Regular|Bold|Italic|Underline', 1)],
    (g, a, b) => {
      ['B', 'I', 'U'].forEach((s, i) => item(g, 112 + i * 67, 41, s, i === a, 61));
      g.ctx.font = (b === 1 ? 'bold ' : b === 2 ? 'italic ' : '') + '26px DM';
      g.ctx.fillStyle = white;
      g.ctx.fillText('Field notes', 210, 122);
      if (b === 3) g.r(143, 140, 134, 2, white);
    },
  ],
  [
    'Window splitter',
    'A movable separator redistributes space between adjacent regions.',
    'Track panel sizes while retaining a minimum for both sides.',
    [R('Split', 22, 78, 36, '%'), P('Direction', 'Horizontal|Vertical')],
    (g, a, b) => {
      const u = b ? 340 : a * 3.32,
        v = b ? a * 1.32 : 140;
      g.r(40, 25, u, v, blue, 6);
      g.r(
        40 + (b ? 0 : u) + (!b ? 8 : 0),
        25 + (b ? v + 8 : 0),
        b ? 340 : 332 - u,
        b ? 132 - v : 140,
        lilac,
        6,
      );
      g.txt(a + '%', 40 + u / 2, 25 + v / 2, ink);
    },
  ],
  [
    'Toggle button',
    'A persistent pressed state records a command that can be reversed.',
    'Keep the label stable and show a pressed indicator.',
    [P('Pressed', 'No|Yes', 1), P('Command', 'Mute|Pin|Lock', 2)],
    (g, a, b) => {
      item(g, 117, 59, (a ? '✓  ' : '') + ['Mute', 'Pin', 'Lock'][b], a, 186);
      g.txt(
        (a ? ['Muted', 'Pinned', 'Locked'] : ['Audible', 'Unpinned', 'Unlocked'])[b],
        210,
        123,
        a ? mint : muted,
        17,
      );
    },
  ],
  [
    'Alert banner',
    'An alert announces a significant event without requiring focus.',
    'Pair a short message with an icon and preserve the current editing surface.',
    [P('Event', 'Saved|Offline|Failed', 1), P('Placement', 'Above|Below')],
    (g, a, b) => {
      const y = b ? 34 : 88;
      g.r(46, y, 328, 70, ink, 8, lilac);
      g.txt('My draft ▏', 67, y + 35, white, 16, 'left');
      g.r(46, b ? 115 : 27, 328, 48, [mint, gold, pink][a], 8);
      g.txt(['✓  Draft saved', '!  You are offline', '×  Upload failed'][a], 210, b ? 139 : 51, ink, 15);
    },
  ],
  [
    'Progress bar',
    'A known total allows a task to report a completion fraction.',
    'Keep the completed and total units visible beside the bar.',
    [R('Completed', 0, 20, 7), R('Total', 10, 20, 12)],
    (g, a, b) => {
      const done = Math.min(a, b);
      g.txt(done + ' of ' + b + ' files', 44, 59, white, 18, 'left');
      g.txt(Math.round((done / b) * 100) + '%', 376, 59, mint, 18, 'right');
      g.r(44, 93, 332, 18, '#334461', 9);
      g.r(44, 93, (332 * done) / b, 18, mint, 9);
    },
  ],
  [
    'Meter control',
    'A meter shows where a current measurement falls within a range, such as storage used compared with available space.',
    'Mark the warning threshold and show a number alongside the scale.',
    [R('Usage', 0, 100, 68, '%'), R('Warning', 10, 90, 75, '%')],
    (g, a, b) => {
      seq(32, (i) =>
        g.r(50 + i * 10, 78, 7, 33, i < a * 0.32 ? (i >= b * 0.32 ? gold : mint) : '#35415e', 2),
      );
      g.txt('Storage  ' + a + '%', 210, 42, white, 17);
      const x = 50 + 3.2 * b;
      g.txt('▲', x, 124, gold, 12);
      g.txt(b + '%', x, 140, gold, 13);
    },
  ],
  [
    'Pagination',
    'Pagination divides a collection into numbered pages so users can jump between smaller groups of results and return to a known position.',
    'Show a current page and the inclusive range of visible results.',
    [R('Page', 1, 5, 2), R('Page size', 5, 30, 10, 'items', 5)],
    (g, a, b) => {
      seq(5, (i) => item(g, 63 + 60 * i, 63, i + 1, a === i + 1, 52));
      g.txt('Results ' + ((a - 1) * b + 1) + ' to ' + a * b + ' of ' + 5 * b, 210, 130, white, 16);
    },
  ],
  [
    'Skip link',
    'A keyboard shortcut at the start of a page bypasses repeated navigation.',
    'Reveal the link on focus and move focus to the main landmark on activation.',
    [P('Focus', 'Link|Main'), R('Navigation items', 2, 6, 4)],
    (g, a, b) => {
      item(g, 32, 19, 'Skip to content', !a, 153);
      seq(b, (i) => g.r(34 + (354 * i) / b, 69, 344 / b, 11, muted, 3));
      item(g, 32, 105, 'Main content', a, 356);
    },
  ],
  [
    'Disclosure navigation',
    'A navigation item can expand a group of links without changing pages.',
    'Keep the parent visible and preserve sibling order.',
    [open, position],
    (g, a, b) => {
      tabs.forEach((t, i) => item(g, 44 + 112 * i, 26, t + (i === b ? ' ⌄' : ''), i === b));
      if (a)
        g.wrap(
          ['Recent files   /   Folders', 'Updates   /   History', 'Team   /   Guests'][b],
          65,
          110,
          311,
          white,
          18,
        );
    },
  ],
  [
    'Keyboard shortcut hint',
    'Visible key names teach a faster route to a command.',
    'Match the displayed modifiers to the operating system.',
    [P('Action', 'Search|Save|Print'), P('Platform', 'Mac|Windows')],
    (g, a, b) => {
      g.r(46, 61, 328, 68, ink, 9, '#405370');
      g.txt(['Search', 'Save', 'Print'][a], 68, 95, white, 17, 'left');
      item(g, 218, 78, b ? 'Ctrl' : '⌘', true, 74);
      item(g, 300, 78, ['F', 'S', 'P'][a], true, 48);
    },
  ],
  [
    'Password visibility',
    'A reveal toggle lets someone check an entry before submission.',
    'Keep the input value unchanged while switching its visual masking.',
    [P('Display', 'Masked|Revealed'), R('Length', 4, 12, 8)],
    (g, a, b) => {
      item(g, 44, 78, a ? 'sample-value'.slice(0, b) : '•'.repeat(b), true, 226);
      item(g, 278, 78, a ? 'Hide' : 'Show', false, 94);
    },
  ],
]) {
  lab(name, def, act, fields, (g, a, b) => {
    draw(g, a, b);
    const values = [name === 'Progress bar' ? Math.min(a, b) : a, b];
    return fields.map((f, i) => f.name + ' = ' + fmt(f, values[i])).join(' · ') + '. ' + act;
  });
}
