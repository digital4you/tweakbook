import {
  section,
  experiment as demo,
  cases,
  R,
  P,
  white,
  muted,
  mint,
  gold,
  blue,
  lilac,
  banner,
  footer,
  clamp,
} from './lesson.js';
const add = section('desktop', 'Accessibility & Semantic Understanding');
const nodes = ['Toolbar', 'Save', 'Pin', 'Title'];
const roles = ['group', 'button', 'checkbox', 'textbox'];
function inspect(name, variants, detail, check) {
  const fields = [P('Node', nodes.join('|'), 2), P(name, variants)];
  return demo(
    fields,
    check,
    'Select a node to inspect its representation. Compare both settings.',
    (g, i, b) => {
      banner(g, 'Document / Editor', fields[1].options[b]);
      const value = detail(i, b);
      const status = name + ' · ' + fields[1].options[b] + ' · ' + nodes[i] + ' → ' + value + '.';
      if (variants === 'Element|Parent') {
        const tags = [
          '<div class="toolbar">',
          '  <button>Save</button>',
          '  <input type="checkbox">',
          '  <input type="text">',
        ];
        tags.forEach((s, k) => {
          if (k === i) g.r(15, 38 + k * 30, 241, 26, blue + '33', 4);
          g.txt(s, 28, 51 + k * 30, k === i ? mint : white, 14, 'left', 222, 'monospace');
        });
        g.box(332, 98, value, gold, 128);
        g.arrow(247, 51 + i * 30, 266, 98, gold);
        return status;
      }
      if (!['Property', 'Direction'].includes(name)) {
        const focus = name === 'Keyboard focus' ? (b ? 1 : 3) : i;
        g.r(18, 38, 171, 117, '#232e48', 8, focus === 0 ? gold : muted);
        g.txt('Toolbar', 103, 51, muted, 12);
        g.box(103, 80, 'Save', focus === 1 ? gold : blue, 130, 25);
        g.r(39, 101, 16, 16, focus === 2 ? gold + '33' : null, 3, focus === 2 ? gold : muted);
        if (name === 'Pin state' && b) g.txt('✓', 47, 109, mint);
        g.txt('Pin', 68, 110, white, 14, 'left');
        g.r(37, 128, 132, 22, '#12172b', 3, focus === 3 ? gold : muted);
        g.txt('Title', 47, 139, white, 13, 'left');
        if (focus === 3) g.r(84, 132, 2, 14, mint);
        g.arrow(192, 50 + 30 * i, 226, 96, lilac);
        if (name === 'Compare' && b) {
          g.box(311, 66, ['Tab', 'Enter', 'Space', 'A…Z'][i], white, 81, 36);
          g.txt(value, 311, 115, mint, 17);
        } else {
          g.txt(nodes[i], 311, 57, white, 19);
          g.txt(name, 311, 85, muted);
          g.box(311, 122, value, mint, 173);
        }
        return status;
      }
      g.p(
        [
          [52, 61],
          [52, 140],
          [81, 140],
        ],
        muted,
      );
      nodes.forEach((s, j) => {
        const y = 50 + j * 30;
        if (j)
          g.p(
            [
              [52, y],
              [79, y],
            ],
            muted,
          );
        g.box(j ? 131 : 86, y, s, i === j ? gold : j ? blue : lilac, 106, 25);
      });
      g.txt(nodes[i], 300, 64, white, 19);
      g.txt(name, 300, 89, muted);
      g.box(300, 123, value, mint, 196);
      return status;
    },
    (x, y) => [clamp(Math.round((y - 50) / 30), 0, 3)],
    [
      ['Parent', () => [0]],
      ['Next node', (i) => [(i + 1) % 4]],
    ],
  );
}
add(
  'Accessibility Tree (AX Tree)',
  'See the simplified structure a screen reader can explore',
  'An accessibility tree exposes meaningful roles, names, states and relationships.',
  'Inspect the editor group and its children, preserving names and current states.',
  inspect(
    'Property',
    'Role|Name',
    (i, b) => (b ? nodes[i] : roles[i]),
    'Can each actionable child be identified without its visual location?',
  ),
);
add(
  'Accessibility APIs',
  'Read the name and state of controls through the operating system',
  'Accessibility interfaces expose semantic information and supported actions across applications.',
  'Query a selected node for attributes or actions and handle unavailable data.',
  inspect(
    'Request',
    'Attribute|Action',
    (i, b) => (b ? ['Inspect', 'Press', 'Toggle', 'Edit'][i] : roles[i]),
    'Does the action match the selected role?',
  ),
);
add(
  'AXUIElement',
  'Inspect a macOS control by its accessibility reference',
  'An AXUIElement is a macOS reference to an accessible control. An app with access can ask for the control’s role, name or supported actions.',
  'Read the selected object’s role and available title, handling absent attributes.',
  inspect(
    'Attribute',
    'AXRole|AXTitle',
    (i, b) => (b ? nodes[i] : ['AXGroup', 'AXButton', 'AXCheckBox', 'AXTextField'][i]),
    'Can a missing title be distinguished from a failed read?',
  ),
);
add(
  'AXObserver',
  'React when a macOS control changes without polling',
  'An AXObserver listens for selected macOS accessibility changes so an app can update when a control changes instead of repeatedly checking it.',
  'Subscribe to a supported event on the intended element and refresh affected state.',
  cases(
    'Notification delivery',
    'Registration|None|Value changed',
    'Event|Focus moved|Value changed',
    'No listener|No listener|Other event|Refresh value',
    'Which matching event reaches the observer?',
  ),
);
add(
  'Windows UI Automation (UIA)',
  'Find which operation a Windows control supports',
  'Windows UI Automation lets software inspect and operate accessible controls. A control’s supported patterns tell the caller whether it can be pressed, toggled or edited.',
  'Choose a pattern by supported behavior and verify the operation is available.',
  inspect(
    'Query',
    'Control type|Example pattern',
    (i, b) => (b ? ['None', 'Invoke', 'Toggle', 'Value'][i] : ['Group', 'Button', 'CheckBox', 'Edit'][i]),
    'Can the chosen control actually provide the requested pattern?',
  ),
);
add(
  'Linux AT-SPI',
  'Inspect a Linux desktop control through assistive technology',
  'AT-SPI is a Linux desktop accessibility interface. It gives assistive tools a way to inspect control names, request actions and receive change events.',
  'Identify the object role and query a matching supported interface.',
  inspect(
    'Inspection',
    'Role|Interface',
    (i, b) => (b ? ['Accessible', 'Action', 'Action', 'EditableText'][i] : roles[i]),
    'Is the selected interface appropriate for that object?',
  ),
);
add(
  'Document Object Model (DOM)',
  'Explore the tree of elements that make up a web page',
  'The Document Object Model is the browser’s tree of page elements. A script can find a node, inspect its parent or change the content it displays.',
  'Locate a child inside its parent and compare element tags with rendered labels.',
  inspect(
    'Query',
    'Element|Parent',
    (i, b) => (b ? (i ? 'div.toolbar' : 'main') : ['div', 'button', 'input', 'input'][i]),
    'Can two inputs have different purposes?',
  ),
);
add(
  'Shadow DOM',
  'Understand why a page query cannot find a component’s inner button',
  'The shadow DOM keeps a component’s internal elements in a separate tree. A page-wide search can miss a button inside that tree.',
  'Compare a document query with a query scoped to an available open shadow root.',
  cases(
    'Find a nested button',
    'Root|Open|Closed',
    'Scope|Document|Host.shadowRoot',
    'No match|Button found|No match|Root unavailable',
    'Which query has access to this open component tree?',
  ),
);
add(
  'Chrome DevTools Protocol (CDP)',
  'Inspect a browser page through a debugging client',
  'The Chrome DevTools Protocol lets a debugging client inspect and control a browser. It groups commands by task, such as reading page elements or tracing network activity.',
  'On a local test fixture, compare a DOM tree with its accessible representation.',
  cases(
    'Local page inspector',
    'Domain|DOM|Accessibility',
    'Node|Wrapper|Button',
    'DIV|BUTTON|May be ignored|Named button',
    'Why can the two trees contain different nodes?',
  ),
);
add(
  'Accessibility Object Model',
  'Understand how web controls expose roles and relationships',
  'The Accessibility Object Model describes how scripts can work with the names, roles and relationships that a web page exposes to assistive technology.',
  'Compare an element’s label and role with the intended accessible representation.',
  inspect(
    'Semantics',
    'Role|Label',
    (i, b) => (b ? nodes[i] : roles[i]),
    'Which semantic information remains if visual styling is removed?',
  ),
);
add(
  'ARIA Roles',
  'Tell a screen reader what a custom widget does',
  'A role describes the kind of component. Keyboard behavior still needs an implementation.',
  'Prefer a native control where available and provide behavior consistent with the role.',
  inspect(
    'Compare',
    'Role|Keyboard behavior',
    (i, b) => (b ? ['Group children', 'Enter activates', 'Space toggles', 'Type to edit'][i] : roles[i]),
    'Would the keyboard interaction agree with the announced role?',
  ),
  'radio-group mixed-checkbox',
);
add(
  'Semantic Locators',
  'Find a button by what it does rather than where it is',
  'A semantic locator matches a control by role and accessible name.',
  'Match role and name together and require a unique result.',
  cases(
    'Find Save',
    'Role|Button|Textbox',
    'Name|Save|Title',
    'Save button|No match|No match|Title field',
    'Does a changed name prevent selecting the wrong control?',
  ),
);
add(
  'Element Role, Name and State',
  'Hear which control this is and whether it is checked',
  'The role identifies the widget, the name identifies its purpose and state describes its current value.',
  'Announce the control type, accessible name and current state together.',
  inspect(
    'Pin state',
    'Off|On',
    (i, b) => (i === 2 ? (b ? 'Checked' : 'Unchecked') : ['Group', 'Enabled', '', 'Editable'][i]),
    'Does changing the checkbox preserve its role and name?',
  ),
  'accessible-names mixed-checkbox',
);
function tree(mode) {
  const batch = mode === 3,
    labels = ['Nodes retained', 'Serialized nodes', 'Refresh work', 'Query round trips'];
  return demo(
    [
      R('Tree size', 4, 20, 12, 'nodes'),
      R(['Decorative nodes', 'Fields per node', 'Changed nodes', 'Batch size'][mode], 1, 4, 3),
    ],
    'What is preserved, and how much work does the selected strategy save?',
    'Drag to change the tree size. Inspect the highlighted work.',
    (g, n, b) => {
      const count = [n - b, n, b, Math.ceil(n / b)][mode];
      banner(g, labels[mode], mode === 1 ? n * b + ' fields' : count);
      for (let i = 0; i < n; i++) {
        const x = 30 + (i % 10) * 40,
          y = 80 + Math.floor(i / 10) * 50;
        const col = batch
          ? [blue, gold, lilac, mint][Math.floor(i / b) % 4]
          : mode === 1
            ? blue
            : i < count
              ? mint
              : '#475274';
        g.p(
          [
            [210, 44],
            [x, y],
          ],
          col + '66',
        );
        g.r(x - 14, y - 10, 28, 22, col, 5);
        g.txt(i + 1, x, y + 1, '#151b30', 12);
      }
      g.box(210, 43, 'Root', lilac, 80, 22);
      const msg = [
        b + ' decorative ' + (b === 1 ? 'leaf' : 'leaves') + ' omitted',
        b + ' ' + (b === 1 ? 'attribute' : 'attributes') + ' per record',
        n - b + ' unchanged ' + (n - b === 1 ? 'node' : 'nodes') + ' reused',
        b + ' ' + (b === 1 ? 'node' : 'nodes') + ' per request',
      ][mode];
      footer(g, msg);
      return labels[mode] + ' · ' + (mode === 1 ? n * b + ' fields' : count) + '. ' + msg + '.';
    },
    (x) => [4 + (x / 420) * 16],
    [
      ['Small tree', [6]],
      ['Large tree', [20]],
    ],
  );
}
add(
  'Accessibility Tree Pruning',
  'Remove decorative nodes without losing useful controls',
  'Pruning reduces traversal by skipping redundant branches or leaves.',
  'Remove decorative leaves and preserve actionable nodes, labels and relationships.',
  tree(0),
);
add(
  'Accessibility Tree Serialization',
  'Turn an accessible window into compact records',
  'Serialization preserves selected fields and links between nodes in a portable form.',
  'Serialize stable IDs, roles, names and parent references with a documented field budget.',
  tree(1),
);
add(
  'Incremental Tree Updates',
  'Refresh only the part of the interface that changed',
  'A tree patch updates affected nodes against a known revision.',
  'Track changed IDs, retain unchanged nodes and reject a patch for an outdated revision.',
  tree(2),
);
add(
  'Batched Accessibility Queries',
  'Read several controls in fewer trips to another app',
  'Grouping supported reads can reduce cross-process round trips.',
  'Measure calls needed for a fixed number of nodes at several batch sizes.',
  tree(3),
);
add(
  'Focused Element Detection',
  'Find out which field will receive the next keystroke',
  'The focused element owns keyboard input within the active interface.',
  'Read the focused control immediately before editing and stop if focus has moved.',
  inspect(
    'Keyboard focus',
    'Title|Save',
    (i, b) => (i === (b ? 1 : 3) ? 'Receives input' : 'Not focused'),
    'Can you identify the current input owner?',
  ),
  'visible-focus focus-management',
);
add(
  'Selected Text Extraction',
  'Read only the highlighted words',
  'A selection range identifies part of the current text value.',
  'Read a bounded selection and keep the surrounding text out of the result.',
  demo(
    [R('Start', 0, 14, 4), R('Length', 1, 8, 5)],
    'Does the selection stop at the end of the text?',
    'Drag to reposition the highlight. Change the length with the slider.',
    (g, a, b) => {
      const text = 'The quick foxes',
        out = text.slice(a, a + b);
      banner(g, 'Selected range', a + ' to ' + (a + out.length));
      [...text].forEach((c, i) => {
        const x = 42 + i * 24;
        if (i >= a && i < a + b) g.r(x - 12, 66, 24, 46, '#5542ab');
        g.txt(c, x, 89, white, 22);
      });
      footer(g, '“' + out + '” · ' + out.length + ' characters');
      return 'Only “' + out + '” is returned. The end position is exclusive.';
    },
    (x) => [(x - 42) / 24],
  ),
);
add(
  'Element Hierarchy Traversal',
  'Move from a child control to its parent or siblings',
  'Parent and child links let a query navigate a nested interface.',
  'Walk the hierarchy in a specified order and stop at its boundary.',
  inspect(
    'Direction',
    'Parent|Next sibling',
    (i, b) => (b ? (i && i < 3 ? nodes[i + 1] : 'No sibling') : i ? 'Toolbar' : 'Editor'),
    'What happens at the last sibling?',
  ),
);
add(
  'Window Enumeration',
  'List open windows and filter hidden ones',
  'Enumeration returns a snapshot of windows that match the visibility and ownership filters.',
  'Separate visible windows from hidden ones and group records by owner.',
  cases(
    'Window list',
    'Owners|Editor|All apps',
    'Filter|Visible|Include hidden',
    'Draft|Draft + Notes|Draft + Mail|Draft + Notes + Mail',
    'How many windows remain when hidden windows are excluded?',
  ),
);
add(
  'Cross-Application Context',
  'Carry just the selected detail from one app into another',
  'A context record preserves origin when information passes between applications.',
  'Preview the smallest relevant selection and confirm the receiving app.',
  cases(
    'Shared selection',
    'Source|Calendar|Notes',
    'Destination|Draft|Reminder',
    'Draft gets date|Reminder gets date|Draft gets excerpt|Reminder gets excerpt',
    'Can the recipient tell where the selection came from?',
  ),
);
add(
  'Electron Accessibility Activation',
  'Expose an Electron interface to assistive tools',
  'Electron can expose Chromium accessibility support automatically or through an application setting.',
  'Compare assistive technology detection and an explicit accessibility opt-in.',
  cases(
    'Accessibility support',
    'Assistive technology|Absent|Detected',
    'App preference|Automatic|Enable',
    'Not requested|Enabled by app|Auto enabled|Enabled',
    'When is support requested by the application?',
  ),
);
add(
  'Hybrid Visual-Semantic Grounding',
  'Confirm a target using both its screenshot and its role',
  'Combining visual location and semantic identity can expose disagreement between two observations.',
  'Compare the proposed target with a fresh role and name before accepting it.',
  cases(
    'Match two observations',
    'Visual target|Save|Share',
    'Semantic target|Save|Share',
    'Save agrees|Recheck target|Recheck target|Share agrees',
    'Does disagreement trigger another observation?',
  ),
);
