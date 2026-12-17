import {
  lab,
  range as R,
  pick as P,
  seq,
  clamp,
  tau,
  white,
  muted,
  mint,
  gold,
  blue,
  pink,
  lilac,
  ink,
  palette,
} from './core.js';
function windowUI({ r, d, txt }, name) {
  r(43, 14, 334, 162, ink, 9, '#57678d');
  for (let i = 0; i < 3; i++) d(61 + i * 11, 31, 3, palette[i]);
  txt(name, 211, 32, muted, 13, 'center', 210);
  r(44, 47, 332, 1, '#37435a');
}
lab(
  'progressive-disclosure',
  [
    P('Initial panel', 'Collapsed|Expanded', 1),
    R('Advanced controls', 1, 4, 2),
    R('Active settings', 0, 1, 1),
  ],
  (g, a, b, c) => {
    const { r, d, txt } = g;
    windowUI(g, 'Export image');
    txt('Advanced   ' + (c ? '· 1 active' : ''), 67, 68, white, 15, 'left');
    txt(a ? '−' : '+', 343, 68, lilac, 21);
    if (a)
      for (let i = 0; i < b; i++) {
        let y = 91 + i * 21;
        txt(['Metadata', 'Interlace', 'Watermark', 'Sharpen'][i], 68, y, muted, 13, 'left');
        r(311, y - 6, 29, 13, i === 0 && c ? mint : '#586580', 7);
        d(i === 0 && c ? 333 : 318, y, 5, ink);
      }
    else txt('Export PNG', 210, 116, mint, 16);
    return a
      ? b + ' additional settings are visible.'
      : 'The summary keeps active options discoverable while the controls are hidden.';
  },
);
lab(
  'optimistic-ui',
  [
    R('Server delay', 100, 1600, 900, 'ms', 50),
    P('Server response', 'Confirm|Reject', 1),
    P('Update', 'Optimistic|Wait'),
  ],
  (g, a, b, c, t) => {
    windowUI(g, c ? 'Wait for confirmation' : 'Optimistic save');
    const done = t * 1900 >= a,
      liked = done ? !b : !c;
    g.txt(liked ? '♥   42' : '♡   41', 210, 94, liked ? pink : white, 30);
    g.txt(
      done ? (b ? (c ? 'Save failed · unchanged' : 'Save failed · reverted') : 'Saved') : 'Pending…',
      210,
      139,
      done && b ? pink : mint,
    );
    g.txt(c ? 'Pending count  ·  41' : 'Pending count  ·  42', 211, 61, muted, 12);
    g.r(55, 159, 309 * clamp((t * 1900) / a), 3, blue);
    return (
      'The server answers after ' +
      a +
      ' ms. ' +
      (c
        ? 'The count waits for confirmation.'
        : b
          ? 'The failed edit rolls back.'
          : 'The count changes immediately.')
    );
  },
  2800,
);
for (const id of ['perceived-latency', 'skeleton-loading', 'reduced-motion'])
  lab(
    id,
    [
      R('Load time', 200, 2000, 1400, 'ms', 100),
      P('Loading feedback', 'Blank|Static skeleton|Moving skeleton', id === 'reduced-motion' ? 1 : 2),
    ],
    (g, a, b, t) => {
      windowUI(g, 'Library');
      const loaded = t * 2300 > a;
      if (b || loaded)
        seq(3, (i) => {
          let y = 59 + i * 36;
          g.r(67, y, 29, 28, loaded ? palette[i] : '#40475e', 5);
          if (loaded)
            g.txt(['Nora’s picks', 'Reading list', 'Recently added'][i], 116, y + 14, white, 14, 'left');
          else
            g.r(
              114,
              y + 6,
              175 - i * 23,
              13,
              b === 2 ? 'hsl(223 18% ' + (36 + 11 * Math.sin(t * tau * 3 + i)) + '%)' : '#47506a',
              4,
            );
        });
      return (
        'Loading still takes ' +
        a +
        ' ms. ' +
        (b ? 'Space is reserved for all three results.' : 'The screen is empty until data arrives.')
      );
    },
    3100,
  );
lab(
  'fittss-law',
  [R('Target width', 12, 105, 44, 'px'), R('Travel distance', 70, 290, 192, 'px')],
  ({ d, r, arrow }, w, s) => {
    d(48, 95, 6, gold);
    r(48 + s - w / 2, 95 - w / 2, w, w, mint, 7);
    arrow(56, 95, 44 + s - w / 2, 95, gold);
    return (
      'Index of difficulty ≈ ' +
      Math.log2(1 + s / w).toFixed(2) +
      ' bits. More distance or a smaller target increases it.'
    );
  },
);
lab('hicks-law', [R('Choices', 2, 12, 8), R('Groups', 1, 3, 2)], ({ box }, n, k) => {
  let rows = Math.min(n, k);
  seq(n, (i) => {
    const j = i % rows,
      len = Math.ceil((n - j) / rows),
      w = 374 / len;
    box(
      23 + (Math.floor(i / rows) + 0.5) * w,
      95 + (j - (rows - 1) / 2) * 51,
      String(i + 1),
      palette[j],
      w - 6,
      37,
    );
  });
  return (
    n +
    ' alternatives appear in ' +
    rows +
    ' groups. At most ' +
    Math.ceil(n / rows) +
    ' remain after choosing a group.'
  );
});
for (const id of [
  'keyboard-navigation',
  'focus-management',
  'visible-focus',
  'modal-dialog',
  'accessible-names',
])
  lab(
    id,
    [
      R('Tab position', 1, 4, 2),
      P('Focus treatment', 'Outline|Fill|Hidden'),
      P('Dialog state', 'Open|Closed'),
    ],
    (g, a, b, c) => {
      windowUI(g, c ? 'Project list' : 'Rename project');
      const labels = c ? ['New', 'Search', 'Sort', 'Rename'] : ['Name', 'Help', 'Cancel', 'Save'];
      labels.forEach((s, i) => {
        const x = 76 + (i % 2) * 144,
          y = 61 + Math.floor(i / 2) * 52,
          f = i === a - 1 && b < 2;
        g.r(x, y, 121, 40, f && b ? lilac : '#27314a', 7, f && !b ? mint : null, 3);
        g.txt(s, x + 60, y + 20, f && b ? ink : white);
      });
      return (
        (b === 2 ? 'Focus has no visible indicator. ' : '') +
        'Focused control — ' +
        labels[a - 1] +
        '. ' +
        (c ? 'Focus belongs to the page.' : 'Tab should stay in the dialog.')
      );
    },
  );
lab(
  'text-contrast',
  [R('Text luminance', 0, 100, 82, '%'), R('Background luminance', 0, 100, 10, '%')],
  ({ r, txt }, a, b) => {
    const col = (v) => 'color(srgb-linear ' + [v / 100, v / 100, v / 100].join(' ') + ')';
    r(0, 0, 420, 190, col(b));
    txt('Read the fine print', 210, 80, col(a), 29);
    txt('Check this caption too.', 210, 121, col(a), 13);
    return (
      'Contrast ratio ' +
      ((Math.max(a, b) + 5) / (Math.min(a, b) + 5)).toFixed(2) +
      ' to 1 for these neutral shades.'
    );
  },
);
lab(
  'reflow',
  [R('Container width', 120, 370, 265, 'px'), R('Zoom', 100, 200, 125, '%', 5)],
  ({ r, txt }, a, b) => {
    const n = Math.max(1, Math.min(3, Math.floor(a / b))),
      w = a / n;
    seq(3, (i) => {
      const x = 210 - a / 2 + (i % n) * w,
        y = 94 + (Math.floor(i / n) - (Math.ceil(3 / n) - 1) / 2) * 49;
      r(x, y - 20, w - 4, 41, palette[i], 6);
      txt(['Home', 'Shop', 'Bag'][i], x + w / 2, y, ink, (13 * b) / 100);
    });
    return n + ' items fit per row at this zoom.';
  },
);
// Small task screens. Select a case, then change how the interface helps with it.
const screens = [
  [
    'information-scent',
    'Navigation',
    'Reports|Account',
    'View more|Options',
    'Download report|Edit profile',
    'Report archive|Account preferences',
  ],
  [
    'affordance',
    'Resize panel',
    'Pointer|Keyboard',
    'Thin edge|No handle',
    'Drag divider|Use left / right keys',
    'Resize by dragging|Resize with arrows',
  ],
  [
    'signifier',
    'Explore a row',
    'Open|Reorder',
    'Invoice 42|Invoice 42',
    'Invoice 42   ›|⠿   Invoice 42',
    'Open detail|Drag to move',
  ],
  [
    'natural-mapping',
    'Desk lamps',
    'Left|Right',
    'Switch B|Switch A',
    'Left lamp|Right lamp',
    'Left side on|Right side on',
  ],
  [
    'recognition-over-recall',
    'Destination',
    'Recent|Frequent',
    'Enter path|Enter ID',
    'Recent • Inbox|Frequent • Drafts',
    'Open Inbox|Open Drafts',
  ],
  [
    'forgiving-input',
    'Reference code',
    'Spaces|Dashes',
    '12 34 → Error|12-34 → Error',
    '12 34 → 1234|12-34 → 1234',
    'Confirm 1234|Save 1234',
  ],
  [
    'undo',
    'Inbox',
    'Archive|Remove',
    'Archived|Removed',
    'Archived · Undo|Removed · Restore',
    'Return to inbox|Recover item',
  ],
  [
    'error-prevention',
    'Travel dates',
    'End too early|Sold out',
    'Choose 3 May|Choose 7 May',
    'Start is 5 May|No rooms on 7 May',
    'Pick 5 May or later|Find next vacancy',
  ],
  [
    'inline-validation',
    'Email address',
    'Missing domain|Missing name',
    'alex@|@site.org',
    'alex@  · Add domain|@site.org  · Add name',
    'Try alex@site.org|Try name@site.org',
  ],
  [
    'empty-states',
    'Photo library',
    'First visit|No matches',
    '0 items|No results',
    'Add your first photo|No blue photos',
    'Choose file|Clear color filter',
  ],
  [
    'direct-manipulation',
    'Move a track',
    'Pointer|Keyboard',
    'Drag song|Song selected',
    'Drop after track 3|Move down one row',
    'Drop here|Press Enter',
  ],
  [
    'command-palette',
    'Quick actions',
    'Download|Find',
    'No matches|No matches',
    'Download → Export|Find → Search',
    'Export CSV|Search files',
  ],
  [
    'breadcrumbs',
    'File location',
    'Invoice|Logo',
    'April.pdf|Logo.svg',
    'Bills / April.pdf|Brand / Logo.svg',
    'Open Bills|Open Brand',
  ],
  [
    'contextual-help',
    'New project',
    'Slug|Alias',
    'Enter slug|Enter alias',
    'Use lowercase, e.g. oak|Choose a short name',
    'Use oak|Use Studio',
  ],
  [
    'peak-end-rule',
    'Order status',
    'Delivery|Pickup',
    'Done|Complete',
    'Arrives Monday|Ready by 4 pm',
    'Track order|Show pickup code',
  ],
  [
    'sensible-defaults',
    'Share link',
    'Internal|Public',
    'Choose access|Choose access',
    'Team can view|Anyone can view',
    'Keep team only|Review public access',
  ],
  [
    'alternative-text',
    'Image description',
    'Trend|Decoration',
    'image.png|border.png',
    'Visits doubled in May|Decorative image',
    'Read the trend|Skip in speech',
  ],
  [
    'live-regions',
    'Editor',
    'Save|Failure',
    'Quiet update|Red dot',
    'Saved at 12:04|File offline',
    'Announce once|Announce recovery',
  ],
  [
    'redundant-encoding',
    'Sync status',
    'Success|Failure',
    '●|●',
    '✓  Synced|×  Sync failed',
    'Open copy|Retry',
  ],
  [
    'onboarding-flow',
    'Welcome',
    'First session|Return',
    'Next|Start',
    'Step 1 of 3|Resume step 2 of 3',
    'Create project|Continue setup',
  ],
  [
    'file-upload',
    'Upload',
    'Sending|Interrupted',
    'Uploading|Failed',
    'report.pdf · 63%|Connection lost at 63%',
    'Cancel upload|Retry this file',
  ],
  [
    'filter-controls',
    'Catalog',
    'Active filter|No matches',
    '12 results|0 results',
    'Blue ×  · 12 results|Blue + XL · 0 results',
    'Remove Blue|Clear filters',
  ],
  [
    'form-submission',
    'Submit form',
    'Sending|Offline',
    'Submit|Error',
    'Saving…|Draft kept on device',
    'Please wait|Retry submission',
  ],
  [
    'settings-page',
    'Preferences',
    'Local|Shared',
    'Dark theme|Public access',
    'Only this device|Affects all teammates',
    'Save preference|Review change',
  ],
  [
    'accordion',
    'Shipping details',
    'Closed|Expanded',
    'Delivery|In 2–3 days',
    'Delivery   +|Delivery   −   2–3 days',
    'Expand details|Collapse details',
  ],
  [
    'notification-center',
    'Alerts',
    'New|Expired',
    'Update|Old alert',
    'New reply · 5 min|Item removed',
    'Open thread|Dismiss alert',
  ],
  [
    'pricing-comparison',
    'Plans',
    'Monthly|Annual',
    'Studio $10|Studio $8',
    'Studio $10 / month|Studio $96 / year',
    'Pay monthly|Pay $96 today',
  ],
  [
    'subscription-cancellation',
    'Leave plan',
    'Before|After',
    'Continue|Done',
    'Access until May 1|Plan ends May 1',
    'Confirm cancellation|View receipt',
  ],
  [
    'dashboard-review',
    'Daily visits',
    'Current|Stale',
    '1,245|1,012',
    '1,245 · today|1,012 · yesterday',
    'View sources|Refresh data',
  ],
  [
    'missing-page-recovery',
    'Page missing',
    'Direct link|From results',
    '404|404',
    'No such page|Result no longer here',
    'Go home|Back to results',
  ],
];
for (const [id, title, cases, plain, help, action] of screens)
  lab(id, [P('Scenario', cases), P('Guidance', 'Minimal|Contextual', 1)], (g, a, b) => {
    windowUI(g, title);
    const s = (b ? help : plain).split('|')[a],
      call = b ? action.split('|')[a] : 'Continue';
    const col = id === 'redundant-encoding' ? (a ? pink : mint) : b ? mint : muted;
    g.txt(s, 210, 84, col, 19, 'center', 292);
    g.r(106, 111, 208, 34, b ? blue : '#384057', 7);
    g.txt(call, 210, 128, b ? ink : white, 14);
    return (
      'In the ' +
      cases.split('|')[a].toLowerCase() +
      ' case, the user sees “' +
      s +
      '” and can choose “' +
      call +
      '”.'
    );
  });
