import {
  collection,
  R,
  P,
  fade,
  white,
  muted,
  mint,
  gold,
  blue,
  pink,
  lilac,
  ink,
  cos,
  sin,
  card,
  pill,
  meter,
  dashLine,
} from './kit.js';

const add = collection('web', 'Frontend architecture');

function dashRect(g, x, y, w, h, color, fill = null, r = 6, lw = 1.1, dash = [4, 3]) {
  if (fill) g.r(x, y, w, h, fill, r);
  const { ctx } = g;
  ctx.save();
  ctx.setLineDash(dash);
  g.r(x, y, w, h, null, r, color, lw);
  ctx.restore();
}

function miniArrow(g, x1, y1, x2, y2, color, w = 1.5, head = 5) {
  g.p(
    [
      [x1, y1],
      [x2, y2],
    ],
    color,
    w,
  );
  const a = Math.atan2(y2 - y1, x2 - x1);
  g.p(
    [
      [x2, y2],
      [x2 - head * cos(a + 0.5), y2 - head * sin(a + 0.5)],
      [x2 - head * cos(a - 0.5), y2 - head * sin(a - 0.5)],
    ],
    color,
    0,
  );
}

function dashArrow(g, x1, y1, x2, y2, color, w = 1.2, head = 5.5) {
  dashLine(g, x1, y1, x2, y2, color, w, [3, 3]);
  const a = Math.atan2(y2 - y1, x2 - x1);
  g.p(
    [
      [x2, y2],
      [x2 - head * cos(a + 0.5), y2 - head * sin(a + 0.5)],
      [x2 - head * cos(a - 0.5), y2 - head * sin(a - 0.5)],
    ],
    color,
    0,
  );
}

function quadArrow(g, x0, y0, cx, cy, x1, y1, color, w = 1.8, head = 6.5) {
  g.plot(
    (t) => {
      const u = 1 - t;
      return [u * u * x0 + 2 * u * t * cx + t * t * x1, u * u * y0 + 2 * u * t * cy + t * t * y1];
    },
    color,
    w,
    36,
  );
  const a = Math.atan2(y1 - cy, x1 - cx);
  g.p(
    [
      [x1, y1],
      [x1 - head * cos(a + 0.5), y1 - head * sin(a + 0.5)],
      [x1 - head * cos(a - 0.5), y1 - head * sin(a - 0.5)],
    ],
    color,
    0,
  );
}

add(
  'Controlled vs Uncontrolled|controlled input|uncontrolled input|form state',
  'Choose whether component state or the DOM owns an input value',
  'Compare controlled form inputs with uncontrolled DOM refs',
  'A controlled input stores its current value in component state and updates through onChange on every keystroke, while an uncontrolled input keeps its value inside the DOM node and is read on demand through a ref.',
  'Does the UI need to react to every keystroke or only on submit? Use controlled inputs for live validation and formatting, or uncontrolled refs to avoid re-renders on simple forms.',
  [P('Pattern', 'Controlled (state)|Uncontrolled (ref)', 0), P('Event', 'Typing "a"|Submit form', 0)],
  (g, rawPattern, rawEvent) => {
    const ctrl = Math.round(rawPattern) === 0;
    const submit = Math.round(rawEvent) === 1;
    const tone = ctrl ? mint : blue;

    card(g, 10, 8, 400, 140, fade(muted, 0.35), '#11192b', 9);
    g.txt(
      ctrl ? 'Controlled · component owns value' : 'Uncontrolled · DOM owns value',
      22,
      24,
      white,
      10,
      'left',
      240,
    );
    pill(
      g,
      280,
      15,
      118,
      18,
      ctrl ? 'Re-render: every key' : submit ? '0 re-renders · read ref' : '0 re-renders',
      tone,
      ink,
      8,
    );

    // User node
    card(g, 18, 60, 54, 38, fade(gold, 0.7), fade(gold, 0.14), 7);
    g.txt('User', 45, 72, white, 9, 'center', 44);
    g.txt(submit ? 'click Go' : 'types "a"', 45, 86, gold, 7.2, 'center', 46, 'monospace');
    miniArrow(g, 74, 79, 88, 79, gold, 1.5, 5);

    // <input> node
    card(g, 90, 56, 74, 46, fade(tone, 0.8), '#152036', 7);
    g.txt('<input>', 127, 66, tone, 8, 'center', 64, 'monospace');
    g.r(97, 74, 60, 20, '#0b1020', 4, fade(tone, 0.55), 0.9);
    g.txt(submit ? '"ada"' : '"a|"', 127, 84, white, 8.2, 'center', 50, 'monospace');

    // Component State node
    card(
      g,
      222,
      41,
      84,
      33,
      ctrl ? fade(mint, 0.85) : fade(muted, 0.25),
      ctrl ? fade(mint, 0.16) : '#131b2e',
      7,
    );
    g.txt('State', 264, 51, ctrl ? white : muted, 8.5, 'center', 72);
    g.txt(
      ctrl ? (submit ? 'val = "ada"' : 'val = "a"') : 'unused',
      264,
      64,
      ctrl ? mint : muted,
      7.3,
      'center',
      72,
      'monospace',
    );

    // DOM Ref node
    card(
      g,
      222,
      84,
      84,
      33,
      !ctrl ? fade(blue, submit ? 0.9 : 0.6) : fade(muted, 0.25),
      !ctrl ? fade(blue, submit ? 0.18 : 0.1) : '#131b2e',
      7,
    );
    g.txt('DOM Ref', 264, 94, !ctrl ? white : muted, 8.5, 'center', 72);
    g.txt(
      !ctrl ? (submit ? 'read "ada"' : 'stays local') : 'not read',
      264,
      107,
      !ctrl ? blue : muted,
      7.3,
      'center',
      72,
      'monospace',
    );

    // Routing arrows between <input> and State / DOM Ref
    if (ctrl) {
      miniArrow(g, 166, 65, 220, 52, mint, 1.6, 5.5);
      g.txt('onChange', 193, 45, mint, 7.2, 'center', 50, 'monospace');
      miniArrow(g, 220, 65, 166, 77, mint, 1.5, 5.5);
      g.txt('value', 193, 84, mint, 7.2, 'center', 44, 'monospace');
      dashArrow(g, 166, 94, 220, 100, fade(muted, 0.28), 1, 4.5);
    } else {
      dashArrow(g, 166, 66, 220, 57, fade(muted, 0.28), 1, 4.5);
      if (submit) {
        miniArrow(g, 166, 91, 220, 100, blue, 1.6, 5.5);
        g.txt('ref.current', 193, 109, blue, 7, 'center', 52, 'monospace');
      } else {
        dashArrow(g, 166, 91, 220, 100, fade(blue, 0.55), 1.2, 5);
        g.txt('in DOM only', 193, 109, blue, 7, 'center', 52, 'monospace');
      }
    }

    // Validation node
    const valActive = ctrl || submit;
    card(
      g,
      324,
      56,
      76,
      46,
      valActive ? fade(tone, 0.85) : fade(muted, 0.3),
      valActive ? fade(tone, 0.14) : '#131b2e',
      7,
    );
    g.txt('Validation', 362, 69, valActive ? white : muted, 8.5, 'center', 64);
    g.txt(
      ctrl ? (submit ? 'ready · send' : 'live check ✓') : submit ? 'checked ✓' : 'waiting…',
      362,
      86,
      valActive ? tone : muted,
      7.6,
      'center',
      66,
    );

    // State/Ref -> Validation arrows
    if (ctrl) {
      miniArrow(g, 308, 57, 322, 71, mint, 1.6, 5);
      dashArrow(g, 308, 100, 322, 87, fade(muted, 0.25), 1, 4);
    } else {
      dashArrow(g, 308, 57, 322, 71, fade(muted, 0.25), 1, 4);
      if (submit) miniArrow(g, 308, 100, 322, 87, blue, 1.6, 5);
      else dashArrow(g, 308, 100, 322, 87, fade(muted, 0.35), 1.1, 4.5);
    }

    // Bottom takeaway pills
    pill(
      g,
      18,
      123,
      186,
      18,
      ctrl ? 'Source of truth: component state' : 'Source of truth: DOM node',
      fade(tone, 0.14),
      tone,
      7.8,
      fade(tone, 0.45),
    );
    pill(
      g,
      212,
      123,
      188,
      18,
      ctrl
        ? submit
          ? 'Submit reads state directly'
          : 'Live feedback on every keystroke'
        : submit
          ? 'Reads ref.current.value once'
          : 'Typing stays inside the DOM',
      fade(tone, 0.14),
      tone,
      7.8,
      fade(tone, 0.45),
    );

    if (ctrl) {
      return submit
        ? 'Controlled · submit sends already-validated state'
        : 'Controlled · typing "a" updates state + validation';
    }
    return submit
      ? 'Uncontrolled · submit reads ref.current.value once'
      : 'Uncontrolled · DOM holds "a" with zero re-renders';
  },
  {
    actions: [
      ['Switch pattern', (a, b) => [1 - Math.round(a), b]],
      ['Toggle event', (a, b) => [a, 1 - Math.round(b)]],
    ],
    links: 'single-source-of-truth inline-validation form-submission',
  },
);

add(
  'Prop Drilling|passing props through layers|drilling props',
  'Avoid threading unused props through many intermediate components',
  'Replace deep prop drilling with context or composition',
  'Prop drilling passes data down through every intermediate component between an ancestor and a distant descendant, coupling unrelated layers to props they never read. Context or composition delivers the value straight to the consumer.',
  'How many middle layers relay a prop they do not use? Keep shallow 1–2 level props explicit, and switch to context or slot composition when deep trees grow coupled.',
  [R('Tree depth', 3, 5, 4, 'levels'), P('Delivery', 'Prop drilling|Context / composition', 0)],
  (g, rawDepth, rawMode) => {
    const depth = Math.max(3, Math.min(5, Math.round(rawDepth)));
    const ctxMode = Math.round(rawMode) === 1;
    const midCount = depth - 2;
    const namesByDepth = {
      3: ['App', 'Page', 'Button'],
      4: ['App', 'Shell', 'Page', 'Button'],
      5: ['App', 'Shell', 'Page', 'Panel', 'Button'],
    };
    const nodes = namesByDepth[depth];
    const nodeH = 18;
    const gap = depth === 5 ? 8 : depth === 4 ? 14 : 26;
    const totalH = depth * nodeH + (depth - 1) * gap;
    const startY = 78 - totalH / 2;
    const centers = nodes.map((_, i) => startY + i * (nodeH + gap) + nodeH / 2);

    card(g, 10, 8, 400, 140, fade(muted, 0.35), '#11192b', 9);

    // Component chain
    nodes.forEach((name, i) => {
      const y = startY + i * (nodeH + gap);
      const isRoot = i === 0;
      const isLeaf = i === depth - 1;
      const stroke = isRoot
        ? ctxMode
          ? mint
          : gold
        : isLeaf
          ? mint
          : ctxMode
            ? fade(muted, 0.3)
            : pink;
      const fill = isRoot
        ? fade(ctxMode ? mint : gold, 0.16)
        : isLeaf
          ? fade(mint, 0.18)
          : ctxMode
            ? '#141d31'
            : fade(pink, 0.16);
      card(g, 22, y, 174, nodeH, stroke, fill, 5);
      g.txt(
        '<' + name + '>',
        30,
        y + nodeH / 2,
        isRoot || isLeaf || !ctxMode ? white : muted,
        8,
        'left',
        56,
        'monospace',
      );
      const role = isRoot
        ? ctxMode
          ? 'provides user'
          : 'owns user'
        : isLeaf
          ? 'uses user ✓'
          : ctxMode
            ? 'decoupled'
            : 'passes user=… unused';
      const roleCol = isRoot
        ? ctxMode
          ? mint
          : gold
        : isLeaf
          ? mint
          : ctxMode
            ? muted
            : pink;
      g.txt(role, 188, y + nodeH / 2, roleCol, 7.2, 'right', 100);

      if (i < depth - 1) {
        const yTop = y + nodeH + 1;
        const yBot = y + nodeH + gap - 1;
        if (ctxMode) {
          dashLine(g, 109, yTop, 109, yBot, fade(muted, 0.35), 1, [2, 2]);
        } else {
          miniArrow(g, 109, yTop, 109, yBot, pink, 1.5, 4);
        }
      }
    });

    // Side delivery arc or coupling bracket
    if (ctxMode) {
      quadArrow(g, 198, centers[0], 266, 78, 198, centers[depth - 1], mint, 2, 6.5);
      pill(g, 206, 70, 50, 16, 'Context', '#11192b', mint, 7.5, mint);
    } else {
      const topMid = centers[1] - 4;
      const botMid = centers[depth - 2] + 4;
      g.p(
        [
          [202, topMid],
          [209, topMid],
          [209, botMid],
          [202, botMid],
        ],
        fade(pink, 0.75),
        1.2,
      );
      const midY = (topMid + botMid) / 2;
      pill(g, 213, midY - 8, 48, 16, midCount + ' unused', fade(pink, 0.16), pink, 7.4, fade(pink, 0.5));
    }

    // Right summary card
    card(g, 268, 18, 132, 120, fade(ctxMode ? mint : pink, 0.5), '#0e1526', 8);
    g.txt(ctxMode ? 'Direct delivery' : 'Prop drilling', 278, 32, white, 9.5, 'left', 112);

    const rows = [
      ['Hops', ctxMode ? '1 jump' : depth - 1 + ' hops'],
      ['Coupled', ctxMode ? '0 extra' : midCount + ' extra'],
      ['Re-renders', ctxMode ? '2 nodes' : depth + ' nodes'],
    ];
    rows.forEach(([label, val], idx) => {
      const ry = 54 + idx * 18;
      g.txt(label, 278, ry, muted, 8.2, 'left', 58);
      g.txt(val, 390, ry, ctxMode ? mint : pink, 8.2, 'right', 54, 'monospace');
    });

    pill(
      g,
      278,
      108,
      112,
      20,
      ctxMode ? 'Middle stays clean ✓' : 'Tightly coupled API',
      ctxMode ? mint : pink,
      ink,
      7.8,
    );

    const noun = midCount === 1 ? 'node' : 'nodes';
    return ctxMode
      ? `${depth} levels · arc skips ${midCount} unused middle ${noun}`
      : `${depth} levels · ${midCount} unused middle ${noun} pass user`;
  },
  {
    actions: [
      ['Toggle delivery', (a, b) => [a, 1 - Math.round(b)]],
      ['Cycle depth', (a, b) => [Math.round(a) >= 5 ? 3 : Math.round(a) + 1, b]],
    ],
    links: 'compound-components single-source-of-truth css-custom-properties',
  },
);

add(
  'Compound Components|implicit state|slot pattern|headless UI',
  'Compose related UI sub-parts sharing implicit parent state',
  'Replace bloated monolithic props with compound component slots',
  'Compound components split one complex widget into cooperative child parts that share state through an implicit parent context, letting callers arrange, wrap, and omit slots without exploding the root prop list.',
  'Is one component accumulating props for every layout tweak? Break it into compound slots sharing context so callers control structure while the parent manages state.',
  [P('API style', 'Monolithic props|Compound slots', 1), R('Custom features', 2, 6, 4)],
  (g, rawStyle, rawFeatures) => {
    const compound = Math.round(rawStyle) === 1;
    const features = Math.max(2, Math.min(6, Math.round(rawFeatures)));
    const propCount = features * 3;
    const tone = compound ? mint : pink;

    card(g, 10, 8, 400, 140, fade(muted, 0.35), '#11192b', 9);
    g.txt(
      compound ? 'Compound · composable slots' : 'Monolithic · prop explosion',
      22,
      24,
      white,
      10,
      'left',
      245,
    );
    pill(
      g,
      284,
      15,
      114,
      18,
      compound ? features + ' clean sub-parts' : propCount + ' tangled props',
      tone,
      ink,
      8,
    );

    // Code panel
    card(
      g,
      20,
      40,
      236,
      98,
      fade(tone, 0.6),
      compound ? '#0f1c2b' : '#1b1322',
      7,
    );

    if (compound) {
      const lines = [
        ['<Tabs value="a">', mint],
        ['  <Tabs.List>', blue],
        [features >= 3 ? '    <Tabs.Trigger><Icon/></>' : '    <Tabs.Trigger />', white],
        [features >= 4 ? '    <Tabs.Trigger><Badge/></>' : '    <Tabs.Trigger />', features >= 4 ? gold : white],
        [features >= 5 ? '  </Tabs.List> <Divider/>' : '  </Tabs.List>', features >= 5 ? lilac : blue],
        [features >= 6 ? '  <Tabs.Panel><Footer/></>' : '  <Tabs.Panel />', white],
        ['</Tabs>', mint],
      ];
      lines.forEach(([code, col], i) => {
        g.txt(code, 30, 51 + i * 12.6, col, 7.6, 'left', 216, 'monospace');
      });
    } else {
      const allProps = [
        'items={data}',
        'active={idx}',
        'onChange={fn}',
        'icons={list}',
        'iconPos="l"',
        'iconSize="s"',
        'badges={map}',
        'badgePos="r"',
        'badgeTone="g"',
        'divider={1}',
        'divGap={8}',
        'header={el}',
        'footer={el}',
        'sticky={1}',
        'align="end"',
        'lazy={true}',
        'keepAlive',
        'empty={el}',
      ];
      g.txt('<Tabs', 30, 51, pink, 7.8, 'left', 80, 'monospace');
      const visible = Math.min(propCount, 10);
      for (let i = 0; i < visible; i++) {
        const col = i < 5 ? 0 : 1;
        const row = i % 5;
        const isOverflow = i === 9 && propCount > 10;
        const text = isOverflow ? `+${propCount - 9} more props…` : allProps[i];
        g.txt(
          text,
          col === 0 ? 40 : 144,
          64 + row * 12.5,
          isOverflow ? gold : white,
          7.3,
          'left',
          100,
          'monospace',
        );
      }
      g.txt('/>', 30, 127, pink, 7.8, 'left', 40, 'monospace');
    }

    // Right API & structure panel
    card(g, 266, 40, 134, 98, fade(muted, 0.35), '#0e1526', 7);
    g.txt('Root props', 276, 53, muted, 8, 'left', 68);
    g.txt(compound ? '1 (value)' : String(propCount), 390, 53, tone, 8.5, 'right', 48, 'monospace');
    meter(g, 276, 63, 114, 7, compound ? 0.1 : propCount / 18, tone);

    pill(
      g,
      276,
      78,
      114,
      19,
      compound ? 'Shared TabsContext' : 'Fixed internal tree',
      fade(tone, 0.16),
      tone,
      7.6,
      fade(tone, 0.5),
    );

    if (compound) {
      g.r(276, 105, 34, 15, fade(blue, 0.2), 3, fade(blue, 0.6), 0.9);
      g.txt('List', 293, 112.5, blue, 6.8, 'center', 28);
      g.txt('⇄', 318, 112.5, mint, 8, 'center', 14);
      g.r(326, 105, 30, 15, fade(lilac, 0.2), 3, fade(lilac, 0.6), 0.9);
      g.txt('Slot', 341, 112.5, lilac, 6.8, 'center', 24);
      g.r(360, 105, 30, 15, fade(mint, 0.2), 3, fade(mint, 0.6), 0.9);
      g.txt('Pane', 375, 112.5, mint, 6.8, 'center', 24);
      g.txt('Flexible child order ✓', 333, 129, mint, 7.2, 'center', 114);
    } else {
      g.r(276, 105, 114, 15, fade(pink, 0.12), 3, fade(pink, 0.4), 0.9);
      g.txt('Locked markup', 333, 112.5, muted, 7, 'center', 100);
      g.txt('New prop per variant', 333, 129, pink, 7.2, 'center', 114);
    }

    return compound
      ? `Compound · ${features} features via slots + shared context`
      : `Monolithic · ${features} features need ${propCount} root props`;
  },
  {
    actions: [
      ['Switch API style', (a, b) => [1 - Math.round(a), b]],
      ['Cycle features', (a, b) => [a, Math.round(b) >= 6 ? 2 : Math.round(b) + 1]],
    ],
    links: 'prop-drilling component-variants composition-over-inheritance',
  },
);

add(
  'Error Boundaries|fallback UI|fault isolation',
  'Contain a crashing widget behind a scoped fallback UI',
  'Isolate UI rendering errors with scoped error boundaries',
  'An error boundary catches unexpected render errors inside its child subtree and displays a fallback interface instead of letting one broken component unmount the entire application.',
  'Will a failure inside one widget wipe out the whole screen? Wrap independent regions like charts or feeds in scoped error boundaries with a clear recovery action.',
  [P('Boundary', 'None (app crashes)|Scoped around widget', 1), P('Chart widget', 'Healthy|Throws error', 1)],
  (g, rawBoundary, rawThrows) => {
    const scoped = Math.round(rawBoundary) === 1;
    const throws = Math.round(rawThrows) === 1;
    const crashed = throws && !scoped;
    const frameTone = crashed ? pink : scoped && throws ? gold : mint;

    card(g, 14, 10, 392, 136, fade(frameTone, 0.65), crashed ? '#22111a' : '#11192b', 9);
    g.r(15, 11, 390, 19, crashed ? '#2e1622' : '#162036', 8);
    g.d(26, 20.5, 2.5, pink);
    g.d(35, 20.5, 2.5, gold);
    g.d(44, 20.5, 2.5, mint);
    g.txt('Dashboard App', 56, 20.5, white, 8.6, 'left', 120);

    pill(
      g,
      274,
      13,
      124,
      15,
      crashed
        ? 'Uncaught · app crashed'
        : throws
          ? 'Isolated · 2/3 alive'
          : scoped
            ? 'Healthy · boundary set'
            : 'Healthy · unprotected',
      crashed ? pink : scoped ? mint : gold,
      ink,
      7.4,
    );

    if (crashed) {
      card(g, 24, 36, 372, 102, fade(pink, 0.55), fade(pink, 0.12), 7);
      g.d(210, 62, 13, pink);
      g.txt('!', 210, 62.5, ink, 14, 'center', 16);
      g.txt('Uncaught error · blank screen', 210, 88, pink, 11.5, 'center', 340);
      g.txt('TypeError in <Chart> unmounted the entire tree', 210, 105, white, 8.6, 'center', 340);
      pill(g, 74, 116, 82, 15, 'Header: lost', fade(pink, 0.16), pink, 7.2);
      pill(g, 169, 116, 82, 15, 'Chart: threw', fade(pink, 0.25), pink, 7.2);
      pill(g, 264, 116, 82, 15, 'Feed: lost', fade(pink, 0.16), pink, 7.2);
      return 'No boundary · Chart error crashes the whole app';
    }

    // Header widget
    card(g, 22, 36, 376, 23, fade(mint, 0.55), fade(mint, 0.11), 6);
    g.txt('Header · Nav · Search · Account', 32, 47.5, white, 8.3, 'left', 240);
    pill(g, 344, 40.5, 46, 14, 'OK ✓', mint, ink, 7.3);

    // Chart widget (with optional dashed boundary)
    if (scoped) {
      dashRect(g, 22, 66, 214, 72, throws ? gold : blue, fade(throws ? gold : blue, 0.05), 7, 1.2);
      g.txt('<ErrorBoundary>', 30, 74.5, throws ? gold : blue, 7.1, 'left', 120, 'monospace');
    } else {
      card(g, 22, 66, 214, 72, fade(mint, 0.5), fade(mint, 0.09), 7);
    }

    if (throws) {
      card(g, 30, 82, 198, 49, fade(pink, 0.65), fade(pink, 0.14), 6);
      g.txt('Chart failed · fallback UI', 129, 96, pink, 9, 'center', 180);
      pill(g, 97, 108, 64, 17, '↻ Retry', gold, ink, 7.8);
    } else {
      const topY = scoped ? 82 : 73;
      const boxH = scoped ? 49 : 58;
      if (scoped) card(g, 30, topY, 198, boxH, fade(mint, 0.45), '#131d32', 5);
      g.txt('Revenue Chart', 38, topY + 10, white, 8.2, 'left', 120);
      pill(g, 184, topY + 4, 38, 13, 'OK ✓', mint, ink, 7);
      const bars = [14, 21, 17, 26, 22, 29];
      const baseY = topY + boxH - 6;
      const scale = scoped ? 0.85 : 1;
      bars.forEach((h, i) => {
        const bh = h * scale;
        g.r(42 + i * 28, baseY - bh, 18, bh, i % 2 === 0 ? blue : mint, 2.5);
      });
    }

    // Activity feed widget
    card(g, 246, 66, 152, 72, fade(mint, 0.55), fade(mint, 0.09), 7);
    g.txt('Activity feed', 256, 78, white, 8.4, 'left', 86);
    pill(g, 348, 71, 42, 14, 'OK ✓', mint, ink, 7.2);
    const items = ['Deploy #42 live', 'Order #814 paid', 'Sync complete'];
    items.forEach((text, i) => {
      const iy = 96 + i * 13.5;
      g.d(259, iy, 2.4, mint);
      g.txt(text, 267, iy, i === 0 ? white : muted, 7.6, 'left', 122);
    });

    if (throws) return 'Scoped boundary · Chart shows Retry, rest stays live';
    return scoped
      ? 'Scoped boundary · guards Chart before anything throws'
      : 'No boundary · any widget throw will unmount the app';
  },
  {
    actions: [
      ['Toggle boundary', (a, b) => [1 - Math.round(a), b]],
      ['Toggle chart error', (a, b) => [a, 1 - Math.round(b)]],
    ],
    links: 'bulkhead-isolation graceful-degradation progressive-enhancement',
  },
);

add(
  'URL as State|query string state|deep linking|shareable filters',
  'Store view filters in URL search params so links survive reloads',
  'Persist and share UI filter state using URL query parameters',
  'Treating the URL as state stores active tabs, sorts, and filters in query parameters rather than memory alone, keeping browser back/forward navigation, page reloads, and shared links faithful to what the user sees.',
  'Should refreshing or pasting the link reproduce this exact view? Sync shareable filters and pagination into URL search params instead of keeping them only in local component state.',
  [P('State store', 'Local memory only|URL search params', 1), P('Action', 'Filter applied|Reload / share link', 1)],
  (g, rawStore, rawAction) => {
    const inUrl = Math.round(rawStore) === 1;
    const reloaded = Math.round(rawAction) === 1;
    const lost = reloaded && !inUrl;
    const tone = lost ? pink : inUrl ? mint : gold;

    card(g, 12, 10, 396, 136, fade(tone, 0.6), '#11192b', 9);

    // Browser address bar
    pill(
      g,
      22,
      22,
      20,
      20,
      '↻',
      reloaded ? fade(tone, 0.25) : '#182238',
      reloaded ? tone : muted,
      10,
      reloaded ? tone : null,
    );
    g.r(46, 22, 264, 20, '#0b1020', 5, fade(inUrl ? mint : muted, 0.5), 0.9);
    g.txt(
      inUrl ? 'shop.app/shop?tab=shoes&sort=price&page=2' : 'shop.app/shop',
      54,
      32,
      inUrl ? mint : muted,
      7.4,
      'left',
      248,
      'monospace',
    );
    pill(
      g,
      316,
      23,
      82,
      18,
      lost ? 'Filters lost!' : inUrl ? (reloaded ? 'Restored ✓' : 'Synced to URL') : 'In RAM only',
      tone,
      ink,
      7.6,
    );

    // Filter chips
    g.txt('Filters:', 22, 62, muted, 8.4, 'left', 44);
    const chips = lost
      ? ['tab=all', 'sort=default', 'page=1']
      : ['tab=shoes', 'sort=price', 'page=2'];
    chips.forEach((label, i) => {
      const cx = 70 + i * 110;
      if (lost) {
        dashRect(g, cx, 52, 102, 20, fade(pink, 0.65), fade(pink, 0.1), 10, 1);
        g.txt(label, cx + 51, 62, pink, 7.8, 'center', 88, 'monospace');
      } else {
        pill(g, cx, 52, 102, 20, label, fade(tone, 0.18), tone, 7.8, fade(tone, 0.65));
      }
    });

    // Results preview row
    const products = lost
      ? [
          ['Canvas Hat', '$24 · p.1'],
          ['Ceramic Mug', '$16 · p.1'],
          ['Day Tote', '$38 · p.1'],
        ]
      : [
          ['Runner Low', '$74 · p.2'],
          ['Trail Grip', '$82 · p.2'],
          ['Court Knit', '$95 · p.2'],
        ];
    products.forEach(([name, meta], i) => {
      const px = 22 + i * 128;
      card(g, px, 82, 120, 34, fade(lost ? muted : tone, 0.35), '#151f34', 6);
      g.txt(name, px + 10, 93, lost ? muted : white, 8.2, 'left', 100);
      g.txt(meta, px + 10, 106, lost ? pink : tone, 7.4, 'left', 100, 'monospace');
    });

    // Bottom status row
    g.txt(
      lost
        ? 'useState() cleared on reload · defaults shown'
        : !inUrl
          ? 'useState() holds filters · URL stays /shop'
          : reloaded
            ? 'Parsed query string · every chip restored'
            : 'Query string mirrors every active filter',
      22,
      132,
      tone,
      7.9,
      'left',
      284,
    );
    pill(
      g,
      316,
      124,
      82,
      16,
      inUrl ? 'Shareable ✓' : 'Not shareable',
      fade(inUrl ? mint : pink, 0.16),
      inUrl ? mint : pink,
      7.3,
      fade(inUrl ? mint : pink, 0.45),
    );

    if (lost) return 'Local memory · reload wipes filters back to defaults';
    if (!inUrl) return 'Local memory · works now, but URL stays /shop';
    return reloaded
      ? 'URL state · reload & shared link restore all 3 chips'
      : 'URL state · 3 filters encoded in query string';
  },
  {
    actions: [
      ['Switch store', (a, b) => [1 - Math.round(a), b]],
      ['Reload / share', (a, b) => [a, 1 - Math.round(b)]],
    ],
    links: 'filter-controls faceted-navigation web-storage',
  },
);

add(
  'CORS Preflight|Cross-Origin Resource Sharing|OPTIONS preflight|CORS error',
  'See when browsers send an OPTIONS check before a cross-origin request',
  'Diagnose CORS preflight OPTIONS checks and Access-Control headers',
  'Cross-Origin Resource Sharing (CORS) enforces browser permission checks when one origin calls another. Requests with custom headers or JSON bodies trigger an OPTIONS preflight first, and missing Access-Control-Allow-Origin headers block access.',
  'Why did a cross-origin request trigger OPTIONS or fail in the browser? Return matching Access-Control-Allow-Origin and allowed headers/methods from the API server.',
  [P('Request', 'Simple GET|JSON POST + Auth', 1), P('ACAO header', 'Missing / mismatch|Matches origin', 0)],
  (g, rawReq, rawAllow) => {
    const preflight = Math.round(rawReq) === 1;
    const allowed = Math.round(rawAllow) === 1;

    card(g, 10, 8, 400, 140, fade(muted, 0.35), '#11192b', 9);

    // Endpoints
    card(g, 18, 16, 94, 28, blue, '#16233a', 6);
    g.txt('app.example', 65, 26, white, 8.2, 'center', 84, 'monospace');
    g.txt('Browser origin', 65, 37, blue, 6.9, 'center', 84);
    dashLine(g, 65, 46, 65, 136, fade(blue, 0.4), 1, [3, 3]);

    card(g, 308, 16, 94, 28, lilac, '#1d1c36', 6);
    g.txt('api.other', 355, 26, white, 8.2, 'center', 84, 'monospace');
    g.txt('Cross-origin API', 355, 37, lilac, 6.9, 'center', 84);
    dashLine(g, 355, 46, 355, 136, fade(lilac, 0.4), 1, [3, 3]);

    pill(
      g,
      132,
      19,
      156,
      19,
      allowed
        ? preflight
          ? '2 round trips · 200 OK'
          : '1 round trip · 200 OK'
        : 'Blocked by CORS',
      allowed ? mint : pink,
      ink,
      8,
    );

    if (preflight) {
      // 1. OPTIONS request
      g.txt('1. OPTIONS preflight (Auth, JSON)', 210, 54, gold, 7.3, 'center', 258, 'monospace');
      miniArrow(g, 70, 62, 350, 62, gold, 1.6, 5.5);

      // OPTIONS response
      g.txt(
        allowed ? 'ACAO: https://app.example ✓' : 'ACAO header missing ✗',
        allowed ? 210 : 230,
        76,
        allowed ? mint : pink,
        7.3,
        'center',
        215,
        'monospace',
      );
      if (allowed) {
        miniArrow(g, 350, 84, 70, 84, mint, 1.6, 5.5);
        g.txt('2. POST /orders (Bearer token)', 210, 100, mint, 7.3, 'center', 258, 'monospace');
        miniArrow(g, 70, 108, 350, 108, mint, 1.6, 5.5);
        g.txt('200 OK · JSON delivered', 210, 122, mint, 7.3, 'center', 258, 'monospace');
        miniArrow(g, 350, 130, 70, 130, mint, 1.6, 5.5);
      } else {
        miniArrow(g, 350, 84, 124, 84, pink, 1.6, 5.5);
        g.r(114, 71, 6, 26, pink, 2);
        g.txt('GATE', 96, 84, pink, 6.4, 'center', 26, 'monospace');
        pill(g, 114, 101, 192, 18, '2. POST aborted by browser', fade(pink, 0.16), pink, 7.6, pink);
        g.txt('Blocked by CORS · response hidden', 210, 131, pink, 7.8, 'center', 240);
      }
    } else {
      // Simple GET
      g.txt('1. GET /public (no preflight)', 210, 62, blue, 7.6, 'center', 258, 'monospace');
      miniArrow(g, 70, 71, 350, 71, blue, 1.7, 6);

      g.txt(
        allowed ? '200 OK + ACAO: app.example ✓' : '200 OK (ACAO missing!)',
        allowed ? 210 : 230,
        90,
        allowed ? mint : pink,
        7.5,
        'center',
        215,
        'monospace',
      );
      if (allowed) {
        miniArrow(g, 350, 99, 70, 99, mint, 1.7, 6);
        pill(
          g,
          104,
          117,
          212,
          20,
          '200 OK · JS reads response',
          fade(mint, 0.16),
          mint,
          8,
          fade(mint, 0.55),
        );
      } else {
        miniArrow(g, 350, 99, 124, 99, pink, 1.7, 6);
        g.r(114, 85, 6, 28, pink, 2);
        g.txt('GATE', 96, 99, pink, 6.4, 'center', 26, 'monospace');
        pill(
          g,
          98,
          118,
          224,
          20,
          'Blocked by CORS · response hidden',
          fade(pink, 0.16),
          pink,
          7.8,
          pink,
        );
      }
    }

    if (preflight) {
      return allowed
        ? 'Preflight · OPTIONS approved, then POST gets 200 OK'
        : 'Preflight · OPTIONS failed, POST blocked by CORS';
    }
    return allowed
      ? 'Simple GET · 1 round trip, ACAO allows 200 OK'
      : 'Simple GET · browser hides response without ACAO';
  },
  {
    actions: [
      ['Switch request', (a, b) => [1 - Math.round(a), b]],
      ['Toggle ACAO', (a, b) => [a, 1 - Math.round(b)]],
    ],
    links: 'content-security-policy domain-allowlisting',
  },
);

add(
  'Content Security Policy|CSP|XSS mitigation|script nonce',
  'Block injected inline scripts with a strict script-src nonce header',
  'Restrict executable scripts using Content Security Policy nonces',
  'Content Security Policy (CSP) is an HTTP response header telling the browser which script sources and per-request nonces are trusted. Even if an attacker injects an inline script tag, the browser refuses to execute it.',
  'Would an injected inline script still execute on this page? Send a strict script-src policy using self and a fresh per-request nonce, removing unsafe-inline.',
  [P('CSP header', 'None (unrestricted)|script-src nonce-x9', 1), P('Incoming scripts', 'All 3 scripts|Inline XSS only', 0)],
  (g, rawCsp, rawXssOnly) => {
    const csp = Math.round(rawCsp) === 1;
    const xssOnly = Math.round(rawXssOnly) === 1;

    card(g, 10, 8, 400, 140, fade(muted, 0.35), '#11192b', 9);

    // Header strip
    g.r(20, 16, 380, 22, '#0b1020', 5, fade(csp ? mint : pink, 0.65), 1);
    g.txt(
      csp ? "CSP: script-src 'self' 'nonce-x9'" : 'CSP: (none · unrestricted)',
      28,
      27,
      csp ? mint : pink,
      7.7,
      'left',
      268,
      'monospace',
    );
    pill(g, 304, 19, 90, 16, csp ? 'XSS blocked ✓' : 'XSS executed!', csp ? mint : pink, ink, 7.6);

    // Policy gate line
    if (csp) {
      g.r(256, 44, 4, 86, fade(mint, 0.8), 2);
    } else {
      dashLine(g, 258, 44, 258, 130, fade(pink, 0.35), 1.2, [3, 3]);
    }

    const scripts = [
      {
        code: '<script src="/app.js"></script>',
        trusted: true,
        passLabel: csp ? "Runs ('self') ✓" : 'Runs (allowed)',
      },
      {
        code: '<script nonce="x9">init()</script>',
        trusted: true,
        passLabel: csp ? 'Runs (nonce) ✓' : 'Runs (allowed)',
      },
      {
        code: '<script>stealCookie()</script>',
        trusted: false,
        passLabel: 'XSS executed!',
      },
    ];

    scripts.forEach((item, i) => {
      const ry = 46 + i * 29;
      const cy = ry + 12;
      const active = !xssOnly || !item.trusted;
      const blocked = csp && !item.trusted && active;

      if (!active) {
        card(g, 20, ry, 204, 24, fade(muted, 0.2), '#121928', 5);
        g.txt(item.code, 28, cy, fade(muted, 0.4), 7.2, 'left', 188, 'monospace');
        dashLine(g, 228, cy, 286, cy, fade(muted, 0.2), 1, [2, 3]);
        pill(g, 292, ry + 2, 108, 20, 'Not injected', '#141c2d', fade(muted, 0.5), 7.4);
        return;
      }

      const boxTone = item.trusted ? mint : pink;
      card(g, 20, ry, 204, 24, fade(boxTone, 0.7), fade(boxTone, 0.1), 5);
      g.txt(item.code, 28, cy, item.trusted ? white : pink, 7.2, 'left', 188, 'monospace');

      if (blocked) {
        miniArrow(g, 228, cy, 253, cy, pink, 1.5, 4.8);
        pill(g, 292, ry + 2, 108, 20, 'Blocked by CSP', fade(mint, 0.18), mint, 7.6, mint);
      } else {
        const lineTone = item.trusted ? mint : pink;
        miniArrow(g, 228, cy, 287, cy, lineTone, 1.6, 5);
        pill(
          g,
          292,
          ry + 2,
          108,
          20,
          item.passLabel,
          item.trusted ? fade(mint, 0.16) : pink,
          item.trusted ? mint : ink,
          7.6,
          item.trusted ? fade(mint, 0.5) : null,
        );
      }
    });

    // Bottom annotations
    g.txt(
      xssOnly ? 'Testing 1 injected inline script' : '2 trusted + 1 injected inline script',
      20,
      139,
      muted,
      7.4,
      'left',
      200,
    );
    g.txt(csp ? 'CSP gate' : 'No gate', 258, 139, csp ? mint : pink, 7.2, 'center', 54);
    g.txt(csp ? '0 XSS ran' : 'Cookies exposed!', 400, 139, csp ? mint : pink, 7.4, 'right', 110);

    if (csp) {
      return xssOnly
        ? 'CSP active · inline XSS blocked (missing nonce-x9)'
        : 'CSP active · 2 trusted run, inline XSS blocked';
    }
    return xssOnly
      ? 'No CSP · injected stealCookie() executes immediately!'
      : 'No CSP · all 3 scripts run, including inline XSS!';
  },
  {
    actions: [
      ['Toggle CSP header', (a, b) => [1 - Math.round(a), b]],
      ['Toggle scripts', (a, b) => [a, 1 - Math.round(b)]],
    ],
    links: 'cors-preflight sandboxed-execution capability-based-security',
  },
);

add(
  'Progressive Enhancement|unobtrusive JS|HTML-first',
  'Layer CSS and JavaScript onto a working semantic HTML base',
  'Build resilient web forms with HTML-first progressive enhancement',
  'Progressive enhancement starts with semantic HTML that completes the core user task on its own, then layers CSS for presentation and JavaScript for richer interactivity so slow networks or script errors never break the basics.',
  'Can a visitor still finish the core task if JavaScript fails to load? Ship a working semantic HTML baseline first, then enhance it with CSS and client-side JavaScript.',
  [P('Architecture', 'JS-only SPA|HTML-first layers', 1), P('JavaScript', 'Loaded|Failed / slow', 1)],
  (g, rawArch, rawJs) => {
    const htmlFirst = Math.round(rawArch) === 1;
    const jsFailed = Math.round(rawJs) === 1;
    const broken = jsFailed && !htmlFirst;

    // Left stack card
    card(g, 12, 10, 246, 136, fade(muted, 0.35), '#11192b', 9);
    g.txt(
      htmlFirst ? 'HTML-first layered stack' : 'JS-only SPA (single point)',
      22,
      24,
      white,
      9.4,
      'left',
      226,
    );

    const layers = [
      {
        y: 38,
        title: htmlFirst ? '3. JS · live polish' : '3. JS · renders all UI',
        ok: !jsFailed,
        tone: jsFailed ? pink : gold,
        badge: jsFailed ? 'Failed ✗' : 'Active ✓',
        solidBadge: true,
        dashed: jsFailed,
      },
      {
        y: 70,
        title: htmlFirst ? '2. CSS · layout & theme' : '2. CSS · waits for JS',
        ok: htmlFirst,
        tone: htmlFirst ? blue : muted,
        badge: htmlFirst ? 'Active ✓' : jsFailed ? 'Blocked' : 'After JS',
        solidBadge: htmlFirst,
        dashed: !htmlFirst && jsFailed,
      },
      {
        y: 102,
        title: htmlFirst ? '1. HTML · <form action=…>' : '1. HTML · <div id="root"/>',
        ok: htmlFirst,
        tone: htmlFirst ? mint : jsFailed ? pink : muted,
        badge: htmlFirst ? 'Core ✓' : 'Empty',
        solidBadge: htmlFirst,
        dashed: !htmlFirst && jsFailed,
      },
    ];

    layers.forEach((layer) => {
      if (layer.dashed) {
        dashRect(g, 22, layer.y, 226, 26, fade(layer.tone, 0.65), fade(layer.tone, 0.09), 6, 1.1);
      } else {
        card(g, 22, layer.y, 226, 26, fade(layer.tone, 0.7), fade(layer.tone, 0.14), 6);
      }
      g.txt(layer.title, 31, layer.y + 13, layer.ok || layer.dashed ? white : muted, 7.9, 'left', 148, 'monospace');
      pill(
        g,
        186,
        layer.y + 5,
        54,
        16,
        layer.badge,
        layer.solidBadge ? layer.tone : fade(layer.tone, 0.16),
        layer.solidBadge ? ink : layer.tone,
        7,
      );
    });

    g.txt(
      htmlFirst ? 'Each layer enhances the working base' : 'All UI waits on layer 3',
      135,
      137,
      muted,
      7.4,
      'center',
      224,
    );

    miniArrow(g, 262, 78, 281, 78, broken ? pink : htmlFirst ? mint : gold, 1.7, 5.5);

    // Right phone preview
    card(g, 286, 10, 118, 136, fade(broken ? pink : mint, 0.7), '#0b1020', 14);
    g.r(328, 15, 34, 3, '#2b3650', 1.5);
    g.r(294, 23, 102, 115, '#131c31', 8, fade(muted, 0.25), 0.8);

    if (broken) {
      g.d(345, 58, 12, fade(pink, 0.12));
      g.plot(
        (t) => [345 + 10 * cos(t * 4.4), 58 + 10 * sin(t * 4.4)],
        pink,
        2,
        24,
      );
      g.txt('Loading…', 345, 81, muted, 8.2, 'center', 86);
      g.txt('Empty #root', 345, 95, pink, 7.6, 'center', 86, 'monospace');
      pill(g, 302, 112, 86, 18, 'Task broken', pink, ink, 7.8);
    } else {
      g.txt('Sign up', 302, 35, white, 8.6, 'left', 44);
      if (!jsFailed) g.txt('enhanced', 388, 35, gold, 6.7, 'right', 42);
      else g.txt('native', 388, 35, mint, 6.7, 'right', 38);
      g.r(302, 46, 86, 17, '#0c1222', 4, fade(blue, 0.55), 0.9);
      g.txt('ada@web.dev', 307, 54.5, muted, 7.2, 'left', 76, 'monospace');
      g.r(302, 68, 86, 17, '#0c1222', 4, fade(blue, 0.55), 0.9);
      g.txt('••••••••', 307, 76.5, muted, 7.2, 'left', 76);
      pill(g, 302, 91, 86, 16, jsFailed ? 'Submit (POST)' : 'Submit (AJAX)', mint, ink, 7.3);
      pill(
        g,
        302,
        113,
        86,
        17,
        jsFailed ? 'Core task works' : 'Full experience',
        fade(mint, 0.18),
        mint,
        7.3,
        fade(mint, 0.55),
      );
    }

    if (broken) return 'JS-only SPA · failed JS leaves a blank, broken screen';
    if (!htmlFirst) return 'JS-only SPA · works once the full JS bundle executes';
    return jsFailed
      ? 'HTML-first · JS failed, core form still submits cleanly'
      : 'HTML-first · semantic form enhanced with CSS + JS';
  },
  {
    actions: [
      ['Switch architecture', (a, b) => [1 - Math.round(a), b]],
      ['Toggle JS load', (a, b) => [a, 1 - Math.round(b)]],
    ],
    links: 'graceful-degradation hydration web-rendering-modes',
  },
);
