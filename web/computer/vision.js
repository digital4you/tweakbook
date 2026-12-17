import {
  section,
  experiment as demo,
  R,
  P,
  pct,
  clamp,
  white,
  muted,
  blue,
  lilac,
  gold,
  mint,
  pink,
  ink,
  banner,
  footer,
  round,
} from './lesson.js';
const add = section('vision', 'Screen Perception & Computer Vision');
const tiles = ['Save', 'Search', 'Draft', 'Share'];
const symbols = ['↓', '⌕', '▤', '↗'];
const roles = ['Button', 'Field', 'Heading', 'Button'];
const centers = [62, 160, 258, 356];
function panel(g, i, s, mode, tag) {
  const { r, txt, box } = g;
  r(10, 36, 400, 112, '#181f37', 10, '#394460');
  for (let j = 0; j < 4; j++) {
    const x = centers[j],
      tone = [mint, blue, lilac, gold][j],
      chosen = j === i;
    const w = (78 * s) / 100,
      h = (58 * s) / 100;
    r(
      x - w / 2,
      97 - h / 2,
      w,
      h,
      mode === 'mask' ? tone + 'aa' : j === 2 ? '#202945' : '#304066',
      7,
      chosen ? tone : null,
      2,
    );
    txt(symbols[j], x, 87, white, (22 * s) / 100);
    if (mode !== 'icons') txt(tiles[j], x, 112, j === 2 ? muted : white, (13 * s) / 100);
    if (mode === 'marks') box(x, 50, j + 1, chosen ? tone : muted, 25, 20);
    if (mode === 'text' && chosen) r(x - w * 0.42, 103, w * 0.84, 18, null, 1, pink, 2);
    if (chosen && mode === 'box') r(x - w / 2 - 4, 93 - h / 2, w + 8, h + 8, null, 2, gold, 1.4);
    if (mode === 'grid') for (let k = -3; k <= 3; k++) r(x + k * 12, 40, 0.8, 103, '#aabaff33');
  }
  if (tag) footer(g, tag);
}
const choose = (x) => clamp(Math.floor((x - 13) / 98), 0, 3);
function inspect(mode, label, options, interpret, check) {
  const fields = [P('Screen region', tiles.join('|'), 1), P(label, options)];
  return demo(
    fields,
    check,
    'Pick a region in the sample window. Switch the interpretation below.',
    (g, i, b) => {
      const result = interpret(i, b);
      banner(g, fields[1].options[b], 'Region ' + (i + 1));
      panel(g, i, 100, mode, result);
      return tiles[i] + ' · ' + result + '.';
    },
    (x) => [choose(x)],
    [
      ['Previous region', (i) => [(i + 3) % 4]],
      ['Next region', (i) => [(i + 1) % 4]],
    ],
  );
}
const coords = (i) => '(' + centers[i] + ', 97)';
add(
  'GUI Grounding',
  'Find where to click from a written instruction',
  'Grounding maps a request to a specific visible control.',
  'Locate the requested action, return its center in screenshot pixels and confirm the control is actionable.',
  inspect(
    'box',
    'Instruction',
    'Save|Share',
    (i, b) =>
      i === b * 3 ? 'Target found at ' + coords(i) : 'Try the ' + (b ? 'Share' : 'Save') + ' button',
    'Does the point land inside the requested button?',
  ),
  'multimodal-grounding',
);
add(
  'Visual Grounding',
  'Find the part of a picture described in words',
  'A referring expression identifies a region in the image.',
  'Resolve relative position before marking a region and give its bounding coordinates.',
  inspect(
    'box',
    'Reference',
    'Left of Draft|Right of Draft',
    (i, b) => (i === 1 + 2 * b ? 'Matched region ' + coords(i) : 'Look beside Draft'),
    'Does the same description select one unambiguous region?',
  ),
  'multimodal-grounding',
);
add(
  'Screen Parsing',
  'Break a screenshot into labeled parts',
  'A screen parser combines locations and content into a structured inventory.',
  'Return region IDs with positions, text and likely roles.',
  inspect(
    'marks',
    'Output',
    'Content|Geometry',
    (i, b) => (b ? 'Center ' + coords(i) : roles[i] + ' · ' + tiles[i]),
    'Can each record be traced to one visible element?',
  ),
);
add(
  'UI Element Detection',
  'Draw boxes around individual widgets',
  'Element detection proposes bounds for visible interface components.',
  'Identify each control and report its rectangle separately from its label.',
  inspect(
    'box',
    'Report',
    'Bounds|Class',
    (i, b) => (b ? roles[i] : 'x ' + (centers[i] - 39) + ' to ' + (centers[i] + 39) + ' · y 68 to 126'),
    'Does the box include the control and exclude its neighbors?',
  ),
);
add(
  'Interactive Element Detection',
  'Tell which things on a screen can be clicked',
  'Interactive regions accept an action while static labels give context.',
  'Separate editable fields, actionable targets and decorative content.',
  inspect(
    'mask',
    'Interaction',
    'Activate|Edit text',
    (i, b) => ((b ? i === 1 : i !== 2) ? 'Supported by ' + roles[i] : 'No matching action'),
    'Would a heading be incorrectly marked as clickable?',
  ),
);
add(
  'Semantic Segmentation',
  'Color every pixel by what it belongs to',
  'Segmentation labels pixels by category rather than enclosing the entire object in a rectangle.',
  'Use one mask color per class and leave the background unassigned.',
  demo(
    [P('Class', 'Controls|Text block'), R('Mask opacity', 20, 100, 75, '%', 5)],
    'Do the two buttons share a class even when separated?',
    'Select a shape to highlight its class.',
    (g, a, b) => {
      panel(g, -1, 100, '');
      banner(g, 'Class mask', b + '%');
      g.ctx.globalAlpha = b / 100;
      centers.forEach((x, i) => {
        if ((i === 2) === !!a) g.r(x - 39, 68, 78, 58, a ? gold : mint, 7);
      });
      g.ctx.globalAlpha = 1;
      footer(g, a ? 'Heading pixels' : 'Interactive surfaces');
      return a
        ? 'One heading. Only its surface is highlighted.'
        : 'Three controls share the same class color.';
    },
    (x) => [Number(choose(x) === 2)],
  ),
);
add(
  'Optical Character Recognition (OCR)',
  'Read the words inside a screenshot',
  'OCR converts pixels in a text crop to a character sequence.',
  'Compare the recognition score to a review threshold and preserve uncertain readings for correction.',
  demo(
    [P('Word', tiles.join('|')), pct('Minimum confidence', 85)],
    'Are uncertain letters flagged rather than silently accepted?',
    'Select a sample word. Drag horizontally to change the acceptance threshold.',
    (g, i, t) => {
      const conf = [98, 82, 91, 76][i],
        word = ['Save', 'Searcn', 'Draft', '5hare'][i];
      banner(g, 'Sample OCR', conf + '% confidence');
      g.r(23, 52, 143, 83, '#e4edff', 10);
      g.txt(tiles[i], 95, 93, ink, 26);
      g.arrow(177, 94, 224, 94);
      g.box(305, 94, word, conf >= t ? mint : gold, 135, 58);
      footer(g, conf >= t ? 'Accepted' : 'Send for review');
      return (
        'Sample read “' +
        word +
        '” · ' +
        (conf >= t ? 'accepted' : 'review required') +
        '. Compare with the original “' +
        tiles[i] +
        '”.'
      );
    },
    (x) => [null, x / 4.2],
    [['Next crop', (i) => [(i + 1) % 4]]],
  ),
);
add(
  'Scene Text Detection',
  'Locate words before trying to read them',
  'Text detection returns regions that might contain writing.',
  'Outline each line tightly and keep location separate from transcription.',
  inspect(
    'text',
    'Coordinates',
    'Start|End',
    (i, b) => 'Text boundary x ≈ ' + (centers[i] + (b ? 33 : -33)),
    'Does the region exclude the neighboring icon?',
  ),
);
add(
  'Icon Recognition',
  'Identify a toolbar symbol without its label',
  'Recognition assigns a visual class to a small graphic.',
  'Compare the icon silhouette with labeled examples and retain ambiguity.',
  inspect(
    'icons',
    'Clue',
    'Shape|Likely meaning',
    (i, b) => (b ? tiles[i] : ['Down arrow', 'Magnifier', 'Document', 'Outward arrow'][i]),
    'Can the same shape mean something different in a new context?',
  ),
);
add(
  'Icon Captioning',
  'Describe what an unlabeled icon means',
  'Captioning turns the appearance and context of an icon into words.',
  'Give a concise action label and name uncertain interpretations.',
  inspect(
    'icons',
    'Context',
    'Document editor|File browser',
    (i, b) =>
      [
        ['Save draft', 'Search text', 'Draft contents', 'Share document'],
        ['Download file', 'Find files', 'Document preview', 'Open externally'],
      ][b][i],
    'Does the caption explain the likely action in this app?',
  ),
);
add(
  'OmniParser',
  'Turn a screen into a list of numbered actions',
  'OmniParser combines text detection and descriptions of screen elements to ground GUI actions.',
  'Combine detected text and icon descriptions into distinct numbered regions and flag interactive ones.',
  inspect(
    'marks',
    'Sample output',
    'Caption|Action',
    (i, b) => (b ? ['Press', 'Edit', 'Read only', 'Press'][i] : roles[i] + ' · ' + tiles[i]),
    'Can a caption be matched to its numbered box?',
  ),
);
add(
  'Set-of-Mark Prompting (SoM)',
  'Number objects so an AI can refer to one precisely',
  'Visible identifiers let a model name a target by mark.',
  'Give each object a unique mark and request the ID for the intended target.',
  inspect(
    'marks',
    'Request',
    'Find search|Share draft',
    (i, b) => (i === 1 + 2 * b ? 'Correct · ID ' + (i + 1) : 'ID ' + (i + 1) + ' points to ' + tiles[i]),
    'Does each mark identify only one object?',
  ),
  'multimodal-grounding',
);
add(
  'Vision Language Models (VLMs)',
  'Ask a question about what is visible in an image',
  'A vision language model connects visual features with text instructions.',
  'Answer using evidence inside the selected image region and state when it is insufficient.',
  inspect(
    '',
    'Question',
    'What text?|What action?',
    (i, b) =>
      b ? ['Save edits', 'Enter a query', 'No action', 'Share work'][i] : 'Visible text · ' + tiles[i],
    'Can you point to evidence for the answer?',
  ),
);
add(
  'Spatial Reasoning',
  'Work out which button is beside another one',
  'Spatial relations constrain a target by direction and distance.',
  'Use a visible landmark and describe the target relative to it.',
  inspect(
    '',
    'Anchor',
    'Search|Draft',
    (i, b) =>
      i === b + 1 ? 'At the anchor' : Math.abs(i - b - 1) + ' places ' + (i < b + 1 ? 'left' : 'right'),
    'Does reversing the anchor reverse the relation?',
  ),
);
add(
  'Layout Understanding',
  'Understand how nearby controls form groups',
  'Layout analysis uses position, alignment and grouping to infer structure.',
  'Separate related controls into groups and state a reading order.',
  inspect(
    '',
    'Grouping',
    'Pairs|Reading order',
    (i, b) =>
      b ? 'Read item ' + (i + 1) + ' of 4' : i < 2 ? 'Group A · file tools' : 'Group B · current draft',
    'Is the proposed grouping consistent across the row?',
  ),
);
add(
  'Affordance Detection',
  'Spot what I can do with an unfamiliar control',
  'An agent infers likely actions from a control’s visual and semantic cues.',
  'Infer a supported interaction and check it against role and state.',
  inspect(
    '',
    'Evidence',
    'Visual cue|Role check',
    (i, b) => (b ? roles[i] : ['Press to save', 'Type a query', 'Static title', 'Press to share'][i]),
    'Does the proposed action agree with the control role?',
  ),
  'affordance',
);
function overlap(mode) {
  const detect = mode === 'nms';
  return demo(
    [
      R('Offset', 0, 160, 52, 'px', 2),
      detect ? pct('Suppression threshold', 40) : R('Box width', 60, 180, 130, 'px', 5),
    ],
    'What happens when the rectangles stop overlapping?',
    'Drag the second box horizontally and compare the overlapping area.',
    (g, x, b) => {
      const w = detect ? 130 : b,
        offset = 32,
        inter = Math.max(0, w - x),
        score = inter / (2 * w - inter),
        suppress = score > b / 100;
      banner(g, detect ? 'Two detections' : 'Intersection / union', 'IoU ' + score.toFixed(2));
      g.r(offset, 52, w, 88, blue + '33', 2, blue, 2);
      g.r(offset + x, 52, w, 88, gold + '22', 2, detect && suppress ? muted : gold, 2);
      g.r(offset + x, 52, inter, 88, mint + '66');
      g.txt(detect ? '0.94' : 'A', offset + 13, 65, white, 12, 'left');
      g.txt(detect ? '0.78' : 'B', offset + x + w - 12, 126, white, 12, 'right');
      const msg = detect
        ? suppress
          ? 'Suppress lower score'
          : 'Keep both'
        : inter * 88 + ' / ' + (2 * w - inter) * 88 + ' px²';
      footer(g, msg);
      return 'IoU ' + score.toFixed(3) + ' · ' + msg + '.';
    },
    (x, y, a, b) => [x - 32 - (detect ? 130 : b) / 2],
    [
      ['Align', [0]],
      ['Separate', [160]],
    ],
  );
}
add(
  'Intersection over Union (IoU)',
  'Measure how much two boxes overlap',
  'IoU divides shared area by the area covered by either box.',
  'Report intersection, union and their ratio in a shared coordinate space.',
  overlap('iou'),
);
add(
  'Non-Maximum Suppression (NMS)',
  'Remove duplicate detections around the same object',
  'Greedy NMS keeps a high scoring detection and removes lower scoring neighbors above an overlap threshold.',
  'Compare same-class detections by confidence and suppress duplicates above the chosen IoU.',
  overlap('nms'),
);
add(
  'Bounding Box Detection',
  'Draw the smallest rectangle around an object',
  'Four edges describe the location and extent of an object.',
  'Record the top left corner, width and height in image pixels.',
  demo(
    [R('Center X', 90, 330, 160, 'px'), R('Diameter', 30, 106, 72, 'px', 2)],
    'Does the predicted box enclose every point of the circle?',
    'Drag the circle and move vertically to resize it.',
    (g, x, w) => {
      g.d(x, 94, w / 2, lilac);
      g.r(x - w / 2, 94 - w / 2, w, w, null, 1, mint, 2);
      banner(g, 'Top left', x - w / 2 + ', ' + (94 - w / 2));
      footer(g, w + ' × ' + w + ' px');
      return 'The right boundary is ' + (x + w / 2) + ' px. The lower edge is ' + (94 + w / 2) + ' px.';
    },
    (x, y) => [x, Math.abs(y - 94) * 2],
  ),
);
add(
  'Object Detection (YOLO)',
  'Find several objects and label them in one pass',
  'YOLO detectors predict object boxes and class scores together in a single pass.',
  'Filter a sample set of class predictions by confidence and inspect rejected boxes.',
  demo(
    [pct('Minimum confidence'), P('Filter', 'All|Fruit|Cups')],
    'What disappears first as confidence increases?',
    'Drag to filter the simulated predictions by score.',
    (g, t, c) => {
      let n = 0;
      [95, 81, 54, 71, 35].forEach((v, i) => {
        const x = 54 + 78 * i,
          fruit = i % 2 === 0;
        if (fruit) {
          g.d(x, 100, 22, pink);
          g.d(x + 6, 76, 9, mint, 4);
        } else {
          g.d(x + 17, 101, 14, blue);
          g.d(x + 17, 101, 9, ink);
          g.r(x - 17, 80, 36, 42, blue, 5);
        }
        if (v >= t && (!c || (c === 1) === fruit)) {
          g.r(x - 30, 66, 62, 66, null, 4, mint);
          g.txt(v + '%', x, 54, mint, 13);
          n++;
        }
      });
      banner(g, 'Simulated proposals', n + ' retained');
      footer(g, 'Minimum score ' + t + '%');
      return n + ' of five sample boxes meet the class and score filters.';
    },
    (x) => [x / 4.2],
  ),
);
function sampling(mode) {
  const options = ['native', 'pyramid', 'crop', 'tiles', 'refine', 'tokens'];
  const index = options.indexOf(mode);
  return demo(
    [
      R('Region center', 70, 350, 245, 'px', 5),
      R(
        ['Downsample factor', 'Pyramid level', 'Crop radius', 'Tiles across', 'Refinement', 'Merge factor'][
          index
        ],
        1,
        6,
        3,
      ),
    ],
    'How much detail remains inside the selected region?',
    'Drag across the screen to move the sample. Compare the analysis scale.',
    (g, x, n) => {
      const size = [12 * n, 54 / n, 36 * n, 396 / n, 75 / n, 12 * n][index],
        w = mode === 'crop' ? size : Math.min(120, size * 1.6);
      panel(g, choose(x), 92, '');
      const a = clamp(x - w / 2, 12, 408 - w),
        step = mode === 'crop' ? 12 : size;
      g.ctx.save();
      g.ctx.beginPath();
      g.ctx.rect(12, 38, 396, 108);
      g.ctx.clip();
      for (let i = 0; i < 396; i += step)
        for (let j = 0; j < 108; j += step) g.r(12 + i, 38 + j, step, step, '#151c38aa', 0, '#98b5fb55');
      g.r(a, 45, w, 93, mint + '33', 2, mint, 2);
      g.ctx.restore();
      const labels = [
        'Sample pitch',
        'Feature pitch',
        'Crop width',
        'Tile width',
        'Search window',
        'Patch width',
      ];
      const msg = [
        n + '× smaller input',
        n + ' scales inspected',
        Math.round(a) + ' to ' + Math.round(a + w) + ' px',
        n + ' columns · inspect tile ' + (1 + Math.floor((x - 12) / step)),
        'Refine around x ' + x,
        Math.ceil(396 / step) * Math.ceil(108 / step) + ' merged cells',
      ][index];
      banner(g, labels[index], round(index === 2 || index === 4 ? w : step) + ' px');
      footer(g, msg);
      return msg + '. The highlighted region follows the selected location.';
    },
    (x) => [x],
    [
      ['Previous scale', (x, n) => [x, n === 1 ? 6 : n - 1]],
      ['Next scale', (x, n) => [x, (n % 6) + 1]],
    ],
  );
}
add(
  'Native Resolution Grounding',
  'Keep tiny controls visible at the original resolution',
  'Resizing can discard details needed to locate a small target.',
  'Compare native pixels with a downsampled input and map the point back to its original coordinates.',
  sampling('native'),
);
add(
  'Multi-Scale Detection',
  'Find small icons and large panels together',
  'A detector can inspect features at several spatial scales.',
  'Compare coarse and fine feature grids and reconcile detections in one coordinate space.',
  sampling('pyramid'),
);
add(
  'Region of Interest (ROI)',
  'Analyze only one part of an image',
  'A region of interest narrows processing to selected bounds.',
  'Crop to the target while retaining the origin for global coordinate conversion.',
  sampling('crop'),
);
add(
  'Adaptive Image Tiling',
  'Divide a large screen into detailed crops',
  'Tiling allocates smaller views where fine details matter.',
  'Choose a tile density for the selected region and merge overlapping predictions.',
  sampling('tiles'),
);
add(
  'Coarse-to-Fine Grounding',
  'Find a rough location then zoom in on the exact control',
  'A first pass narrows the search and later passes refine the position.',
  'Mark a coarse candidate and shrink its search window while keeping the target inside.',
  sampling('refine'),
);
add(
  'Visual Token Compression',
  'Reduce how much of the model context an image uses',
  'Combining image patches reduces representation length at the cost of spatial resolution.',
  'Compare patch counts at multiple merge factors and retain detail near text.',
  sampling('tokens'),
);
function frames(mode) {
  return demo(
    [R('Travel', 0, 160, 70, 'px', 5), R('Frame gap', 1, 8, 3, 'frames')],
    'Which pixels changed and which object kept its identity?',
    'Drag to displace the object. Change the frame gap to compare motion.',
    (g, d, n) => {
      const a = 68,
        b = a + d,
        v = round(d / n);
      g.r(24, 42, 372, 103, '#132439', 10);
      g.r(302, 68, 58, 55, lilac, 7);
      if (mode === 'diff' || mode === 'screen') {
        const delta = Math.min(48, d);
        g.r(a, 69, 48, 52, '#283647', 4);
        g.r(a, 69, delta, 52, pink);
        g.r(b + 48 - delta, 69, delta, 52, mint);
        banner(g, 'Changed area', delta * 104 + ' px²');
        footer(
          g,
          mode === 'screen'
            ? 'Pink removed · mint added · ' + n + ' frames apart'
            : n + ' frames apart · ' + v + ' px/frame',
        );
      } else {
        for (let i = 0; i < n; i++) g.d(a + 24 + (i * d) / n, 96, 22, blue + '44');
        g.d(b + 24, 96, 22, mint);
        if (mode === 'flow') for (const y of [82, 96, 110]) g.arrow(a + 24, y, b + 24, y, gold);
        else {
          g.txt('A', b + 24, 96, ink);
          g.txt('B', 331, 96, ink);
        }
        banner(g, mode === 'flow' ? 'Horizontal flow' : 'Track A', v + ' px/frame');
        footer(g, mode === 'flow' ? 'B stays still' : 'A keeps its label across ' + n + ' frames');
      }
      return 'Across ' + n + ' frames the displacement is ' + d + ' px, averaging ' + v + ' px per frame.';
    },
    (x) => [x - 92],
    [
      ['Same position', [0]],
      ['Move object', [120]],
    ],
  );
}
add(
  'Screenshot Differencing',
  'Show where a window changed between captures',
  'Aligned captures expose areas that appeared or disappeared.',
  'Register the screenshots, mark additions and removals and ignore unchanged regions.',
  frames('screen'),
  'difference-blending',
);
add(
  'Frame Differencing',
  'Highlight pixels that changed since an earlier frame',
  'Subtracting aligned frames reveals changed regions without identifying the objects.',
  'Choose a frame gap and mark changed pixels on both sides of the moving object.',
  frames('diff'),
  'difference-blending',
);
add(
  'Optical Flow',
  'See which way the pixels are moving',
  'Optical flow estimates local image displacement between observations.',
  'Draw displacement vectors on moving regions and keep stationary regions near zero.',
  frames('flow'),
  'motion-vectors',
);
add(
  'Temporal Object Tracking',
  'Keep the same label on a moving object across frames',
  'Tracking associates observations with persistent object identities.',
  'Retain an object ID across motion and check that nearby stationary objects keep their labels.',
  frames('track'),
);
add(
  'Perceptual Hashing (pHash)',
  'Tell whether two pictures look almost the same',
  'A perceptual hash summarizes visual structure so similar images can have nearby bit patterns.',
  'Compare the Hamming distance between perceptual signatures against a chosen tolerance.',
  demo(
    [R('Changed bits', 0, 64, 7), R('Tolerance', 0, 32, 10)],
    'How many bit flips change the similarity decision?',
    'Drag across the example hashes to flip more bits.',
    (g, n, t) => {
      banner(g, 'Example 64-bit hashes', n + ' different bits');
      for (let i = 0; i < 64; i++)
        for (let j = 0; j < 2; j++) {
          const flipped = j && (i * 17) % 64 < n;
          g.r(
            74 + 192 * j + (i % 8) * 13,
            42 + Math.floor(i / 8) * 13,
            11,
            11,
            flipped ? pink : (i * 23) % 17 < 9 ? blue : '#394766',
            2,
          );
        }
      footer(g, n <= t ? 'Similar within tolerance' : 'Outside tolerance', n <= t ? mint : gold);
      return (
        'Hamming distance ' +
        n +
        ' against a maximum of ' +
        t +
        '. Pink marks differences between sample signatures.'
      );
    },
    (x) => [(x * 64) / 420],
  ),
);
