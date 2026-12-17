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
      const x = centers[i];
      if (label === 'Coordinates') {
        g.r(14, 51, 392, 80, '#ecddc7', 6);
        tiles.forEach((s, k) => {
          g.txt(symbols[k], centers[k], 72, '#674926', 17);
          g.txt(s, centers[k], 103, ink, 20, 'center', 65);
        });
        g.r(x - 33, 87, 66, 31, null, 1, '#972340', 2);
        g.r(x + (b ? 33 : -33) - 2, 75, 4, 59, pink);
      } else if (label === 'Clue' || label === 'Context') {
        if (label === 'Context') {
          g.r(20, 40, 380, 103, '#242e46', 8, muted);
          g.txt(b ? 'Documents / Files' : 'File     Edit     Insert     Format', 37, 55, white, 13, 'left');
        }
        centers.forEach((u, k) => {
          g.d(u, 98, k === i ? 34 : 23, k === i ? lilac + '44' : ink);
          if (k === 1) {
            g.d(u - 4, 94, 12, blue);
            g.d(u - 4, 94, 9, ink);
            g.p(
              [
                [u + 5, 103],
                [u + 14, 112],
              ],
              blue,
              4,
            );
          } else if (k === 2) {
            g.r(u - 12, 82, 24, 32, white, 2);
            for (const y of [90, 97, 104]) g.r(u - 8, y, 16, 2, ink);
          } else if (k === 3) g.arrow(u - 11, 110, u + 12, 86, gold);
          else {
            g.arrow(u, 83, u, 106, mint);
            g.r(u - 11, 110, 22, 3, mint);
          }
        });
        if (label === 'Clue') g.box(x, 48, b ? tiles[i] : '?', gold, 85, 23);
      } else if (label === 'Grouping') {
        for (const [k, u] of centers.entries()) {
          g.r(u - 43, 54, 86, 78, i === k ? blue + '66' : ink, 5);
          g.txt(tiles[k], u, 96, white);
          if (b && k) g.arrow(u - 72, 64, u - 26, 64, gold);
          if (b) g.txt(k + 1, u, 119, mint);
        }
        if (!b) for (const u of [15, 211]) g.r(u, 46, 192, 95, null, 7, gold, 2);
      } else if (label === 'Interaction' || label === 'Evidence') {
        tiles.forEach((s, k) => {
          const u = centers[k],
            on = label === 'Interaction' ? (b ? k === 1 : k !== 2) : k === i;
          if (k === 1) {
            g.r(u - 45, 78, 90, 36, ink, 5, on ? mint : muted);
            g.txt('Search', u - 5, 97, white);
            if (on) g.r(u + 25, 87, 2, 19, mint);
          } else if (k === 2) g.txt(s, u, 97, white, 19);
          else g.box(u, 97, s, on ? mint : muted, 77);
          if (on) g.txt(label === 'Evidence' && b ? roles[k] : '✓', u, 56, mint);
        });
        g.arrow(x + 14, 140, x, 116, gold);
      } else if (label === 'Question' || label === 'Sample output') {
        tiles.forEach((s, k) => {
          const u = centers[k];
          g.box(u, 65, s, i === k ? gold : muted, 79, 33);
          if (label === 'Sample output')
            g.txt(
              k + 1 + ' · ' + (b ? ['Press', 'Edit', 'Read', 'Press'][k] : roles[k]),
              u,
              119,
              k === i ? mint : muted,
              13,
            );
        });
        if (label === 'Question') {
          g.p(
            [
              [x, 85],
              [x, 97],
              [210, 107],
            ],
            blue,
          );
          g.box(210, 124, result, mint, 234, 31);
        } else g.arrow(x, 83, x, 106, gold);
      } else {
        panel(g, i, 100, mode);
        if (label === 'Instruction') g.arrow(209, 145, x, 99, gold);
        if (label === 'Reference' || label === 'Anchor') {
          const origin = centers[label === 'Reference' ? 2 : b + 1];
          g.d(origin, 52, 4, gold);
          if (x !== origin) g.arrow(origin, 52, x, 52, gold);
        }
        if (label === 'Report')
          centers.forEach((u, k) => g.txt(b ? roles[k] : u - 39 + '…' + (u + 39), u, 51, white, 12));
      }
      if (label !== 'Question') footer(g, result);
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
  'GUI grounding turns an instruction such as “save this file” into the location of the matching control on a screen.',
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
  'Visual grounding connects a phrase such as “left of Draft” to the region of an image it describes.',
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
  'UI element detection finds the edges of controls in a screenshot so an app can report where each button, label or field sits.',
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
  'Semantic segmentation assigns a category to each pixel, revealing the exact shapes of regions such as headings and clickable controls.',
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
  'Optical character recognition turns the visible letters in an image into text you can search, copy or edit.',
  'Compare the recognition score to a review threshold and preserve uncertain readings for correction.',
  demo(
    [P('Word', tiles.join('|')), pct('Minimum confidence', 85)],
    'Are uncertain letters flagged rather than silently accepted?',
    'Select a sample word. Drag horizontally to change the acceptance threshold.',
    (g, i, t) => {
      const conf = [98, 82, 91, 76][i],
        word = ['Save', 'Searcn', 'Draft', '5hare'][i],
        tx = 24 + (372 * t) / 100;
      banner(g, 'Sample OCR', conf + '% confidence');
      g.r(23, 42, 143, 74, '#e4edff', 10);
      g.txt(tiles[i], 95, 79, ink, 26);
      g.arrow(177, 79, 224, 79);
      g.box(305, 79, word, conf >= t ? mint : gold, 135, 56);
      g.txt(t + '% min', clamp(tx, 52, 368), 125, pink, 11);
      g.r(24, 137, 372, 10, '#293552', 5);
      g.r(24, 137, (372 * conf) / 100, 10, conf >= t ? mint : gold, 5);
      g.r(tx - 1, 132, 2, 20, pink);
      footer(g, (conf >= t ? 'Accepted' : 'Send for review') + ' · ' + t + '% min');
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
    (x) => [null, (x - 24) / 3.72],
    [['Next crop', (i) => [(i + 1) % 4]]],
  ),
);
add(
  'Scene Text Detection',
  'Locate words before trying to read them',
  'Scene text detection finds the regions of an image that contain writing. Those regions can then be cropped and read.',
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
  'Icon recognition identifies a symbol by its shape. A circle with a short diagonal handle suggests a magnifying glass and often means Search.',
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
  'OmniParser identifies visible interface elements in a screenshot and assigns descriptions to them so an agent can select a target by its meaning.',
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
  'Set-of-mark prompting puts numbered labels over possible targets in an image so a model can identify one by number.',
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
  'A vision language model reads an image alongside a written request so it can answer questions about the objects and text it sees.',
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
  'Spatial reasoning locates an object using its relationship to a landmark, such as the button immediately to the right of a search field.',
  'Use a visible landmark and describe the target relative to it.',
  inspect(
    '',
    'Anchor',
    'Search|Draft',
    (i, b) => {
      const d = Math.abs(i - b - 1);
      return d ? d + (d === 1 ? ' place ' : ' places ') + (i < b + 1 ? 'left' : 'right') : 'At the anchor';
    },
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
      R('Offset', 0, 180, 52, 'px', 2),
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
      ['Separate', [180]],
    ],
  );
}
add(
  'Intersection over Union (IoU)',
  'Measure how much two boxes overlap',
  'Intersection over union measures how closely two boxes overlap. Divide their shared area by the total area they cover to get a score from zero to one.',
  'Report intersection, union and their ratio in a shared coordinate space.',
  overlap('iou'),
);
add(
  'Non-Maximum Suppression (NMS)',
  'Remove duplicate detections around the same object',
  'Non-maximum suppression removes duplicate object detections. It keeps the strongest box and discards weaker boxes that overlap it too much.',
  'Compare same-class detections by confidence and suppress duplicates above the chosen IoU.',
  overlap('nms'),
);
add(
  'Bounding Box Detection',
  'Draw the smallest rectangle around an object',
  'A bounding box is a rectangle around an object. Its position, width and height tell another system where to crop or look for the object.',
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
    (x, y) => [x, Math.abs(y - 94) > 10 ? Math.abs(y - 94) * 2 : null],
  ),
);
add(
  'Object Detection (YOLO)',
  'Find several objects and label them in one pass',
  'Object detection finds items in an image and labels each one. A YOLO detector predicts both the surrounding boxes and the confidence in each label in one pass.',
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
        ['Downsample factor', 'Pyramid level', 'Crop width', 'Tiles across', 'Refinement', 'Merge factor'][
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
        step = mode === 'crop' ? 12 : size,
        w = mode === 'crop' || mode === 'tiles' ? size : Math.min(120, size * 1.6);
      panel(g, choose(x), 92, '');
      const col = clamp(Math.floor((x - 12) / step), 0, n - 1),
        a = mode === 'tiles' ? 12 + col * step : clamp(x - w / 2, 12, 408 - w);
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
        n + ' scale' + (n === 1 ? '' : 's') + ' inspected',
        Math.round(a) + ' to ' + Math.round(a + w) + ' px',
        n + ' column' + (n === 1 ? '' : 's') + ' · inspect tile ' + (1 + col),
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
  'Native-resolution grounding locates controls using the original screenshot pixels so tiny icons remain distinct and coordinates stay accurate.',
  'Compare native pixels with a downsampled input and map the point back to its original coordinates.',
  sampling('native'),
);
add(
  'Multi-Scale Detection',
  'Find small icons and large panels together',
  'Multi-scale detection examines an image at several sizes so it can find small details and large objects in the same scene.',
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
        if (mode === 'screen') {
          g.r(24, 42, 372, 19, '#425072', 5);
          for (let i = 0; i < 3; i++) g.d(36 + i * 10, 51, 3, white);
          g.r(a, 69, 48, 52, '#283647');
          g.r(a, 69, delta, 52, pink);
          g.r(b + 48 - delta, 69, delta, 52, mint);
        } else {
          // Absolute frame subtraction leaves unchanged pixels black.
          g.r(24, 42, 372, 103, '#05070d', 10);
          g.r(a, 69, delta, 52, white);
          g.r(b + 48 - delta, 69, delta, 52, white);
        }
        for (let i = 0; i <= n; i++) g.d(a + 24 + (i * d) / n, 134, 3, i === 0 || i === n ? gold : blue);
        banner(g, 'Changed area', delta * 104 + ' px²');
        footer(
          g,
          mode === 'screen'
            ? 'Pink removed · mint added · ' + n + ' frames apart'
            : 'White pixels changed · ' + n + ' frames apart · ' + v + ' px/frame',
        );
      } else {
        for (let i = 0; i < n; i++) g.d(a + 24 + (i * d) / n, 96, 22, blue + '44');
        g.d(b + 24, 96, 22, mint);
        if (mode === 'flow') {
          if (d) for (const y of [82, 96, 110]) g.arrow(a + 24, y, b + 24, y, gold);
        } else {
          g.txt('A', b + 24, 96, ink);
          g.txt('B', 331, 96, ink);
        }
        banner(g, mode === 'flow' ? 'Horizontal flow' : 'Track A', v + ' px/frame');
        footer(g, mode === 'flow' ? 'Right box stays still' : 'A keeps its label across ' + n + ' frames');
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
  'Optical flow estimates how image points move between frames. Arrows show the direction and speed of apparent movement.',
  'Draw displacement vectors on moving regions and keep stationary regions near zero.',
  frames('flow'),
  'motion-vectors',
);
add(
  'Temporal Object Tracking',
  'Keep the same label on a moving object across frames',
  'Object tracking connects the same object across successive frames so it keeps its identity as it moves.',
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
      g.r(204, 44, 10, 100, '#384762', 4);
      g.r(204, 144 - (100 * n) / 64, 10, (100 * n) / 64, n <= t ? mint : pink, 3);
      g.r(193, 143 - (100 * t) / 64, 32, 2, gold);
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
