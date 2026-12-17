import { patternArt } from './patterns.js';
import { example } from './examples.js';

const tau = Math.PI * 2;
const mix = (a, b, t) => a + (b - a) * t;
const palette = ['#88aaff', '#52ebce', '#bd96ff', '#f687ab', '#ffb66d'];

// Every scene uses the same logical drawing surface. Detail views render at higher resolution.
export function illustrate(canvas, c, color, value, jump) {
  const ctx = canvas.getContext('2d');
  const width = canvas.width;
  ctx.setTransform(width / 420, 0, 0, width / 420, 0, 0);
  const { art, id } = c;
  let seed = Array.from(id).reduce((v, s) => (v * 31 + s.charCodeAt(0)) >>> 0, 13);
  const variant = seed % 8;
  const rand = () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296;
  const gradient = (x1, y1, x2, y2, ...colors) => {
    const g = ctx.createLinearGradient(x1, y1, x2, y2);
    colors.forEach((a, i) => g.addColorStop(i / (colors.length - 1), a));
    return g;
  };
  function rect(x, y, w, h, f, r = 0, edge = null, weight = 1) {
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, r);
    if (f) {
      ctx.fillStyle = f;
      ctx.fill();
    }
    if (edge) {
      ctx.lineWidth = weight;
      ctx.strokeStyle = edge;
      ctx.stroke();
    }
  }
  function dot(x, y, r, f, h = r) {
    ctx.beginPath();
    ctx.ellipse(x, y, r, h, 0, 0, tau);
    ctx.fillStyle = f;
    ctx.fill();
  }
  function glow(x, y, r, f) {
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, f);
    g.addColorStop(1, f.slice(0, 7) + '00');
    dot(x, y, r, g);
  }
  function path(points, f, width = 0, dash = []) {
    ctx.beginPath();
    points.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
    if (!width) {
      ctx.fillStyle = f;
      ctx.fill();
      return;
    }
    ctx.setLineDash(dash);
    ctx.lineWidth = width;
    ctx.strokeStyle = f;
    ctx.stroke();
    ctx.setLineDash([]);
  }
  function label(text, x, y, f = '#e9eafe', size = 14, align = 'center', family = 'DM') {
    ctx.fillStyle = f;
    ctx.textAlign = align;
    ctx.font = '600 ' + size + 'px ' + family;
    ctx.fillText(text, x, y);
  }
  const many = (n, fn) => Array.from({ length: n }, (_, i) => fn(i));
  const curve = (n, fn, f, w, dash) =>
    path(
      many(n + 1, (i) => fn(i / n)),
      f,
      w,
      dash,
    );
  const base = (ink = color) => {
    rect(0, 0, 420, 190, '#11151f');
    glow(210, 95, 250, ink + '29');
    for (let i = 0; i < 420; i += 20) rect(i + 9.5, 0, 1, 190, '#d1dfff0b');
    for (let i = 0; i < 190; i += 20) rect(0, i + 4.5, 420, 1, '#d1dfff0b');
  };
  function pine(x, y, h, fill) {
    rect(x - h * 0.023, y - h * 0.68, h * 0.046, h * 0.69, fill);
    for (let j = 0; j < 7; j++) {
      let b = y - h * (0.69 - 0.1 * j),
        w = h * (0.052 + 0.017 * j);
      path(
        [
          [x - w, b],
          [x - w * 0.65, b - h * 0.04],
          [x - w * 0.83, b - h * 0.04],
          [x, b - h * 0.31],
          [x + w * 0.8, b - h * 0.05],
          [x + w * 0.55, b - h * 0.05],
          [x + w, b],
        ],
        fill,
      );
    }
  }
  function ridge(height, amplitude, ink, block = 1) {
    let y = height;
    for (let x = 0; x < 425; x += block) {
      const target =
        height + amplitude * (0.6 * Math.sin(x / 37 + variant) + 0.36 * Math.cos(x / 14 + variant * 3));
      y += (rand() - 0.5) * Math.sqrt(block) * 2 + (target - y) * block * 0.078;
      rect(x, Math.floor(y), block + 1, 190 - y + 1, ink);
    }
  }
  function ledge(x, y, w) {
    rect(x, y, w, 190 - y, '#1a1724');
    for (let j = 0; j < 6; j++)
      for (let i = 0; i < w / 15; i++) {
        const k = x + i * 15 - (j % 2) * 6;
        const fill = ['#48333b', '#59383b', '#785042', '#945342', '#34273b'][
          Math.min(4, Math.floor(rand() * 4 + j * 0.65))
        ];
        rect(Math.max(x, k), y + 3 + j * 12, Math.min(14, x + w - Math.max(x, k)), 11, fill);
        if (rand() < 0.5) rect(Math.max(x, k) + 1, y + 4 + j * 12, 6, 2, '#fed39522');
      }
    rect(x, y, w, 10, '#47854f');
    for (let i = 0; i < w; i += 4) {
      const h = 2 + Math.floor(rand() * 3) * 2;
      rect(x + i, y - h + 2, 4, h + 4, rand() < 0.35 ? '#b4e364' : '#7fc65d');
      rect(x + i, y + 5, 4, Math.floor(rand() * 5) * 3, '#41714b');
      if (rand() < 0.05) rect(x + i, y - h - 1, 3, 3, '#ffdb62');
    }
  }
  function jumper(x, y) {
    const sprite = [
      '    kkkkkk    ',
      '   kooyyyok   ',
      '  kooyyyyook  ',
      '  koooowwwwk  ',
      '  krrkwkkwkk  ',
      '   krkwwwwwk  ',
      'rr  kkkkkkk   ',
      '  rssrrrsk  kk',
      '   kbbybbkkkwk',
      '  kwkbbbbkwkk ',
      '  kkkgggggkk  ',
      '   kbbbkkbbk  ',
      '  kbbbk  kok  ',
      ' kkokk   kkk  ',
      ' kok         ',
    ];
    const colors = {
      k: '#17192a',
      o: '#ff992a',
      r: '#ef4928',
      s: '#ff782b',
      y: '#ffe46e',
      w: '#fff4d2',
      b: '#5094d8',
      g: '#493644',
    };
    ctx.save();
    ctx.translate(x - 21, y - 46);
    ctx.rotate(-0.075);
    sprite.forEach((row, j) =>
      [...row].forEach((p, i) => {
        if (colors[p]) rect(i * 3, j * 3, 3.3, 3.3, colors[p]);
      }),
    );
    ctx.restore();
  }
  if (example(id, { ctx, base, label, rect, dot, path, glow, many, curve, gradient, rand, color, value }))
    return;
  if (art === 'jump') {
    rect(0, 0, 420, 190, gradient(0, 0, 0, 190, '#111d41', '#465283', '#d59384', '#c5a5a4'));
    for (let i = 0; i < 95; i++) {
      let x = rand() * 420,
        y = rand() * 92;
      rect(x, y, 1.8, 1.8, '#fff3c6a0');
    }
    for (let i = 0; i < 3; i++) {
      const x = [25, 206, 308][i],
        y = [43, 33, 62][i];
      for (let j = 0; j < 7; j++)
        rect(x + rand() * 60, y + Math.floor(rand() * 4) * 4, 8 + rand() * 30, 4, '#ffc0bc29');
    }
    ridge(104, 26, '#56537d', 4);
    ridge(123, 24, '#393f6a', 3);
    for (let x = -20; x < 440; x += 7) pine(x, 171, 31 + rand() * 43 + 20 * Math.cos(x * 0.04), '#272f51');
    ridge(160, 20, '#19233c', 3);
    for (let i = 0; i < 12; i++) pine(i * 16 + 139, 204, 40 + rand() * 50, '#142039');
    ledge(-4, 115, 148);
    ledge(316, 108, 108);
    if (jump) {
      jump({ jumper });
      return;
    }
    const end = 144 + (value ?? 100) * 0.62;
    const x = id === 'coyote-time' ? end - 6 : 180 + variant * 6;
    path(
      [
        [144, 114],
        [x, 114],
      ],
      '#ffca76',
      2,
      [4, 4],
    );
    curve(
      70,
      (t) => [mix(x, 341, t), 113 - 12 * t - (220 + variant * 8) * t * (1 - t)],
      '#fff2cb',
      2.2,
      [5, 5],
    );
    dot(341, 101, 4, '#ffdc89');
    jumper(x, 111);
    if (id === 'coyote-time') {
      path(
        [
          [144, 125],
          [144, 135],
          [end, 135],
          [end, 125],
        ],
        '#ffc479',
        1.8,
      );
      label((value ?? 100) + ' ms', (144 + end) / 2, 154, '#ffdfa5', 15);
    }
    return;
  }
  if (['landscape', 'sky', 'forest'].includes(art)) {
    const photo = art === 'landscape',
      sunX = photo ? 280 : 80 + variant * 31;
    rect(
      0,
      0,
      420,
      190,
      gradient(
        0,
        0,
        0,
        147,
        ...(photo
          ? ['#3e386f', '#cc6677', '#ffb16b', '#ffd39a']
          : ['#234875', '#6292c3', '#9bd2e3', '#ffe7b7']),
      ),
    );
    glow(sunX, 64, 85, '#ff9d4dda');
    dot(sunX, 64, 19, '#fff7ce');
    for (let i = 0; i < 40; i++) rect(rand() * 420, 20 + rand() * 65, rand() * 72, rand() * 2, '#fff4b435');
    ridge(92, 26, photo ? '#b85b66' : '#5d90af');
    ridge(107, 19, photo ? '#813f62' : '#426c92');
    ridge(120, 20, photo ? '#492c54' : '#285075');
    rect(
      0,
      127,
      420,
      63,
      gradient(0, 127, 0, 190, photo ? '#ffae74' : '#ccecec', photo ? '#99466a' : '#457989', '#242d53'),
    );
    for (let i = 0; i < 430; i++)
      rect(rand() * 420, 127 + rand() * 63, rand() * 35, 0.4 + rand(), '#fffaf437');
    for (let y = 127; y < 190; y += 2) rect(sunX - rand() * 17, y, rand() * 28, 1.3, '#ffe49aaf');
    for (let j = 0; j < 2; j++)
      for (let i = 0; i < 196; i++) {
        const x = j ? 420 - i * 0.67 : i;
        const bottom = 147 + Math.sin(i / 30) * 4 + i * 0.2;
        const h = (j ? 73 : 83) * (1 - i / 215) ** 1.5;
        rect(x, bottom, 1.5, 80, '#12132c');
        if (i % 5 === 0) pine(x, bottom + 4, 7 + h * (rand() + 0.35), '#151731');
      }
    for (let x = 0; x < 100; x += 8) pine(x, 201, 45 + rand() * 86, '#0c1024');
    for (let x = 330; x < 425; x += 8) pine(x, 205, 33 + rand() * 73, '#0c1024');
    if (id === 'rule-of-thirds' && value !== 0) {
      for (let i = 1; i <= 2; i++) {
        rect(140 * i, 0, 1, 190, '#fffbdabd');
        rect(0, (190 * i) / 3, 420, 1, '#fffbdabd');
        for (let j = 1; j <= 2; j++) dot(140 * i, (190 * j) / 3, 3, '#fffde9');
      }
    }
    if (art === 'forest') for (let i = 0; i < 18; i++) pine(i * 26, 202, 56 + rand() * 110, '#112839');
    return;
  }
  if (['glyphs', 'print', 'pattern'].includes(art))
    return patternArt({ ctx, c, rect, path, dot, rand, label, gradient, many, value, variant });
  if (['panels', 'components', 'decision', 'focus'].includes(art)) {
    base('#9a6dff');
    glow(209, 90, 176, '#8654ef5c');
    ctx.save();
    ctx.translate(210, 95);
    ctx.rotate(-0.095);
    for (let i = 2; i >= 0; i--) {
      ctx.save();
      ctx.translate(24 - i * 33, 13 - i * 14);
      ctx.shadowColor = '#100a31a0';
      ctx.shadowBlur = 15;
      ctx.shadowOffsetY = 6;
      rect(
        -95,
        -55,
        190,
        110,
        gradient(
          -85,
          -55,
          74,
          52,
          ...[
            ['#9268e1', '#493286'],
            ['#6346af', '#2c215c'],
            ['#49347b', '#231c48'],
          ][i],
        ),
        12,
        ['#d3baff', '#aa91ff', '#8262df'][i],
        1.6,
      );
      ctx.shadowColor = 'transparent';
      if (i) {
        for (let j = 0; j < 3; j++) dot(-80 + j * 10, -42, 2.5, '#dec9ffa0');
      } else {
        label(
          art === 'decision' ? 'Review changes' : id === 'progressive-disclosure' ? 'Advanced' : c.topic,
          -77,
          -27,
          '#fffaff',
          14,
          'left',
        );
        path(
          [
            [65, -33],
            [71, value === 0 ? -27 : -39],
            [77, -33],
          ],
          '#ffffff',
          2,
        );
        if (value === 0) {
          label('Show options', -77, 17, '#e5d5ff', 14, 'left');
          ctx.restore();
          continue;
        }
        rect(-79, -15, 158, 1, '#e4d5ff59');
        for (let j = 0; j < 2; j++) {
          let y = j * 24;
          rect(-76, y, 46 + 6 * j, 5, '#e5d5ff', 3);
          if (art === 'decision') {
            rect(14, y - 4, 62, 13, j ? '#ccbbfa' : '#9ef4d9', 5);
          } else {
            rect(-6, y, 81, 5, '#2a1d54', 4);
            const k = (j ? 22 : 57) + (variant - 4) * 2;
            rect(-6, y, k, 5, '#cab2ff', 4);
            dot(k - 6, y + 2, 7, '#fffaff');
          }
        }
      }
      ctx.restore();
    }
    const cursor = [
      [79, 23],
      [115, 46],
      [98, 49],
      [105, 67],
      [96, 71],
      [88, 53],
      [76, 65],
      [79, 23],
    ];
    path(cursor, '#f7f6ff');
    path(cursor, '#332262', 2);
    ctx.restore();
    return;
  }
  if (art === 'pulse') {
    base('#43e4c6');
    const delay = value ?? 300;
    const scale = delay * 0.25;
    const events =
      id === 'debouncing' ? [72, 95, 116, 148, 176, 206] : [70, 118, 151, 178, 225 + variant * 5];
    const out = events.filter((t, i) => !events[i + 1] || events[i + 1] - t > scale).map((t) => t + scale);
    const x = out.at(-1);
    rect(events.at(-1), 31, scale, 125, '#56dcc41c');
    for (const t of [x, events.at(-1)])
      path(
        [
          [t, 26],
          [t, 163],
        ],
        '#77ffe68c',
        1.2,
        [3, 4],
      );
    const series = (pulses, y, shade, caption) => {
      label(caption, 32, y - 38, shade, 13, 'left', 'monospace');
      const line = [[32, y]];
      for (const x of pulses) line.push([x - 5, y], [x - 5, y - 30], [x + 5, y - 30], [x + 5, y]);
      line.push([385, y]);
      ctx.shadowColor = shade;
      ctx.shadowBlur = 8;
      path(line, shade, 2.45);
      ctx.shadowBlur = 0;
      for (const x of pulses) rect(x - 4, y - 29, 8, 29, shade + '38');
    };
    series(events, 76, '#7bc8ff', 'Input');
    series(out, 153, '#52ebc6', 'Output');
    label(delay + ' ms', (events.at(-1) + x) / 2, 103, '#8af7dc', 13, 'center', 'monospace');
    return;
  }
  if (art === 'agents' || id === 'scene-graph') {
    base(color);
    const bot = art === 'agents',
      n = 3 + (bot ? 0 : variant % 2);
    const nodes = many(n, (i) => [mix(94, 326, i / (n - 1)), 134]);
    if (id === 'trace-waterfall' || art === 'sequence') {
      many(5, (i) => {
        const x = [49, 97, 130, 130, 256][i],
          w = [312, 194, 95, 125, 64][i];
        const f = palette[(i + variant) % 5];
        rect(x, 25 + i * 31, w, 14, f + '46', 4, f);
        rect(x, 25 + i * 31, 5, 14, f, 3);
        if (i)
          path(
            [
              [x - 8, 10 + i * 31],
              [x - 8, 32 + i * 31],
              [x, 32 + i * 31],
            ],
            '#a7a8d2',
            1.2,
          );
      });
      return;
    }
    for (const [x, y] of nodes) {
      curve(42, (t) => [mix(210, x, t * t * (3 - 2 * t)), mix(65, y - 19, t)], color, 2);
      dot(x, y - 21, 4, color);
    }
    function node(x, y, f, r) {
      glow(x, y, 70, f + '36');
      rect(x - r, y - r, r * 2, r * 2, gradient(x, y - r, x, y + r, f + '68', '#151c32'), 12, f, 1.35);
      if (bot) {
        rect(x - 13, y - 8, 26, 18, null, 5, '#eefaff', 2);
        for (const i of [-1, 1]) {
          rect(x + i * 5 - 1.25, y - 2, 2.5, 6, 'white', 1);
          rect(x + i * 16 - 1, y - 3, 2, 7, 'white', 2);
        }
        rect(x - 1, y - 13, 2, 5, 'white');
        dot(x, y - 14, 2.5, 'white');
      } else {
        for (let i = 0; i < 3; i++) rect(x - 11, y - 8 + i * 7, 22 - 4 * i, 3.4, f, 2);
      }
      dot(x + r - 1, y + r - 3, 7, '#142237');
      dot(x + r - 1, y + r - 3, 5, '#78edbd');
    }
    node(210, 47, color, 28);
    nodes.forEach(([x, y], i) => node(x, y, palette[(i + variant) % 5], 24));
    return;
  }
  if (art === 'bounce') {
    base('#ff7f62');
    rect(22, 158, 376, 1, '#ffbc9188');
    const b = value ?? 100;
    let x = 32,
      w = 154,
      h = b + 8;
    for (let i = 0; i < 3; i++) {
      const y = (t) => 142 - 4 * t * (1 - t) * h;
      curve(50, (t) => [x + w * t, y(t)], '#ffbf94', 1.5, [4, 4]);
      for (let j = 0; j < 4; j++) {
        const t = j / 4,
          xx = x + w * t,
          yy = y(t);
        ctx.save();
        ctx.translate(xx, yy);
        if (j === 1 || j === 3) ctx.rotate(j === 1 ? 0.48 : -0.48);
        const wide = j === 0 ? 21 : j === 2 ? 15 : 12,
          high = j === 0 ? 9 : j === 2 ? 15 : 20;
        const g = ctx.createRadialGradient(-5, -7, 1, 0, 0, 20);
        g.addColorStop(0, '#fff4a5');
        g.addColorStop(0.32, '#ffbb60');
        g.addColorStop(0.75, '#ff6348');
        g.addColorStop(1, '#bb285c');
        ctx.globalAlpha = j === 1 || j === 3 ? 0.36 : 1;
        dot(0, j === 0 ? 6 : 0, wide, g, high);
        ctx.restore();
      }
      x += w;
      w *= 0.76;
      h *= 0.56;
    }
    dot(392, 150, 12, '#ff995c', 8);
    return;
  }
  if (['sphere', 'reflection', 'lights', 'shadow', 'lens', 'orb', 'rays'].includes(art)) {
    base(color);
    const hue = variant * 22 + 138;
    const ink = 'hsl(' + hue + ' 90% 77%)';
    const radius = 73;
    const light = ctx.createRadialGradient(190, 72, 4, 210, 93, radius);
    ['#1d284a', '#14182d', '#26345d', ink, '#ede6ff'].forEach((v, i) =>
      light.addColorStop([0, 0.67, 0.86, 0.985, 1][i], v),
    );
    glow(202, 94, 135, color + '45');
    dot(210, 171, 95, '#05091499', 10);
    dot(210, 92, radius, light);
    ctx.save();
    ctx.beginPath();
    ctx.arc(210, 92, 72, 0, tau);
    ctx.clip();
    glow(236, 130, 56, '#fb7bb787');
    glow(166, 52, 49, '#83bcffae');
    ctx.rotate(-0.35);
    dot(162, 101, 26, '#fafcffcd', 5);
    dot(160, 110, 16, '#fff7', 2);
    ctx.restore();
    if (art === 'orb') {
      for (let i = 0; i < 19; i++)
        curve(
          120,
          (t) => [
            210 + Math.cos(t * tau) * 63,
            90 + Math.sin(t * tau) * (36 + 12 * Math.sin(t * tau * 4 + i / 8)) + i - 10,
          ],
          color + '6f',
          1.3,
        );
    } else {
      for (const s of [-1, 1]) {
        path(
          [
            [210 + s * 165, 67],
            [210 + s * 70, 67],
            [210 + s * 121, 22],
          ],
          ink,
          1.25,
          [4, 4],
        );
        dot(210 + s * 70, 67, 3.2, '#fff');
      }
    }
    return;
  }
  if (['waveform', 'curve', 'waves', 'equalizer'].includes(art)) {
    base(color);
    if (id === 'adsr-envelope') {
      const pts = [
        [35, 150],
        [93, 30],
        [156, 93],
        [284, 93],
        [383, 150],
      ];
      path(pts, gradient(0, 36, 0, 151, color + '77', color + '0c'));
      path(pts, color, 3);
      ['A', 'D', 'S', 'R'].forEach((l, i) => {
        const [x, y] = pts[i + 1];
        dot(x, y, 4, color);
        path(
          [
            [x, y],
            [x, 152],
          ],
          color + '99',
          1,
          [3, 3],
        );
        label(l, (x + pts[i][0]) / 2, 170, color, 13);
      });
    } else if (art === 'curve') {
      const d = (value ?? 45) / 10;
      rect(35, 147, 350, 1, '#ffffff35');
      rect(35, 55, 350, 1, '#ffffff35');
      const spring = (t) => Math.exp(-t * d) * Math.cos(t * (12 + variant * 1.5));
      const ease = (t) => (id === 'easing-curve' || id === 'tweening' ? 1 - t * t * (3 - 2 * t) : spring(t));
      curve(200, (t) => [35 + t * 350, 55 + 92 * ease(t)], color, 2.5);
      for (let i = 0; i < 17; i++) dot(35 + (i * 350) / 16, 55 + 92 * ease(i / 16), 4, '#fff');
    } else if (art === 'equalizer') {
      many(60, (i) => {
        const h = 8 + rand() * 50 * Math.abs(Math.sin(i * 0.16));
        rect(32 + 6 * i, 95 - h, 4, h * 2, gradient(0, 38, 0, 145, color, '#9d77ff'), 2);
      });
    } else
      for (let i = 0; i < 26; i++)
        curve(
          155,
          (t) => [
            t * 420,
            80 +
              i * 1.5 +
              Math.sin(t * (11 + variant) + i * 0.1) * 44 * Math.sin(t * Math.PI) +
              9 * Math.cos(t * 20 - i * 0.2),
          ],
          i % 5 === 0 ? '#faf9ffa0' : color + '74',
          1.1,
        );
    return;
  }
  if (['type', 'story', 'composition', 'palette', 'terminal'].includes(art)) {
    base(color);
    if (art === 'palette') {
      const hue = variant * 37;
      for (let i = 0; i < 7; i++) {
        ctx.save();
        ctx.translate(205, 142);
        ctx.rotate((i - 3) * 0.36);
        rect(-24, -120, 48, 136, 'hsl(' + (hue + i * 29) + ' 78% 68%)', 5, '#fff9');
        dot(0, 0, 5, '#27263c');
        ctx.restore();
      }
    } else if (art === 'terminal') {
      rect(62, 26, 296, 139, '#0e1420', 10, color + '99');
      for (let i = 0; i < 3; i++) dot(78 + i * 10, 40, 3, palette[i]);
      for (let i = 0; i < 5; i++) {
        label(i === 0 ? '>' : '·', 82, 72 + 18 * i, color, 16);
        let x = i === 0 || i === 4 ? 100 : 123;
        for (let j = 0; j < 3; j++) {
          let w = 12 + rand() * 48;
          rect(x, 64 + 18 * i, w, 6, palette[(i + j) % 5], 2);
          x += w + 6;
        }
      }
    } else if (art === 'composition') {
      rect(65, 24, 290, 142, '#222039', 7, '#aa96f48c');
      label('Aa', 83, 98, '#f3efff', 71, 'left');
      for (let i = 0; i < 4; i++) rect(88, 110 + i * 10, i === 3 ? 79 : 134, 4, '#bfc2e6a8', 3);
      rect(250, 45, 82, 97, '#7158d7', 4);
      dot(291, 91, 29, '#e9ca8c');
      path(
        [
          [267, 124],
          [323, 124],
          [312, 88],
        ],
        '#fa947e',
      );
    } else {
      for (let i = 0; i < 4; i++) rect(58, 46 + i * 33, 305, 1, color + '7a');
      label(art === 'type' ? 'Aa' : '“ ”', 210, 144, '#efecff', 143, 'center', 'Georgia');
      for (let i = 0; i < 2; i++) dot(81 + i * 260, 145, 4, color);
    }
    return;
  }
  if (art === 'particles') {
    base(color);
    for (let i = 0; i < 380; i++) {
      const a = rand() * tau,
        d = rand() ** 2 * 170,
        x = 210 + d * Math.cos(a),
        y = 100 + d * Math.sin(a) * 0.5;
      path(
        [
          [x, y],
          [x + Math.cos(a) * rand() * d * 0.32, y + Math.sin(a) * rand() * d * 0.11],
        ],
        i % 2 ? '#ffb95e' : color,
        rand() * 3,
      );
    }
    glow(210, 100, 62, '#ff9b2d');
    glow(210, 100, 26, '#fffbee');
    return;
  }
  if (art === 'rig') {
    base(color);
    for (let i = 0; i < 3; i++) {
      ctx.save();
      ctx.translate(96 + i * 114, 93);
      ctx.rotate(i * 0.18);
      const a = i * 12 + variant;
      const legs = [
          [0, 13],
          [-20 - a, -6 + a],
          [-32, 48],
        ],
        arms = [
          [0, -24],
          [31, -32 + a],
          [36, -54 + a],
        ];
      for (let side of [-1, 1]) {
        const chain = side === 1 ? legs : arms;
        const joints = (points) => {
          path(points, color, 6);
          points.forEach(([x, y]) => dot(x, y, 4, '#fff'));
        };
        joints(chain);
        joints(chain.map(([x, y], j) => [-x, j ? y + 10 : y]));
      }
      path(
        [
          [0, -30],
          [0, 13],
        ],
        '#e1e2ff',
        7,
      );
      dot(0, -44, 12, color);
      ctx.restore();
    }
    return;
  }
  if (['bars', 'scatter'].includes(art)) {
    base(color);
    const n = id === 'scatterplot' ? 1 : 3;
    for (let i = 0; i < n; i++) {
      const w = 350 / n,
        x = 35 + w * i;
      path(
        [
          [x, 35],
          [x, 145],
          [x + w - 15, 145],
        ],
        '#cbd2ef77',
        1,
      );
      if (n === 3)
        for (let j = 0; j < 7; j++) {
          let h = 17 + rand() * 59 + j * 4;
          rect(x + j * 13 + 6, 144 - h, 9, h, gradient(0, 46, 0, 145, palette[i], palette[i] + '44'), 2);
        }
      else
        for (let j = 0; j < 54; j++) {
          const t = rand();
          dot(x + 320 * t, 122 - 66 * t + rand() * 46 - 23, 2 + rand() * 3, palette[j % 3] + 'bd');
        }
    }
    return;
  }
  if (['target', 'cursor'].includes(art)) {
    base(color);
    for (let i = 0; i < 5; i++) dot(204, 96, 73 - i * 15, i === 4 ? color : color + '4d');
    path(
      [
        [213, 93],
        [274, 123],
        [246, 129],
        [254, 153],
        [239, 159],
        [230, 135],
        [209, 153],
      ],
      '#fff',
    );
    return;
  }
  base(color);
  for (let i = 0; i < 3; i++) {
    const x = 104 + i * 106,
      y = 97;
    const size = art === 'pixels' ? 4 + i * 4 : 0;
    if (size) {
      for (let j = 0; j < 80 / size; j++)
        rect(x - 40 + j * size, y + 38 - j * size, size, 8 + j * size, color);
    } else {
      const h = art === 'storage' ? 27 : 44;
      path(
        [
          [x - 43, y - h / 2],
          [x, y - h],
          [x + 43, y - h / 2],
          [x, y],
        ],
        palette[i],
      );
      path(
        [
          [x - 43, y - h / 2],
          [x, y],
          [x, y + h],
          [x - 43, y + h / 2],
        ],
        palette[i] + 'bc',
      );
      path(
        [
          [x + 43, y - h / 2],
          [x, y],
          [x, y + h],
          [x + 43, y + h / 2],
        ],
        palette[i] + '68',
      );
    }
  }
}
