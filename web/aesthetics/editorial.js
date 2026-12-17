import {
  collection,
  R,
  P,
  pct,
  seq,
  clamp,
  mix,
  tau,
  sin,
  cos,
  abs,
  sqrt,
  pow,
  fade,
  shade,
  white,
  muted,
  mint,
  gold,
  blue,
  pink,
  clip,
} from './kit.js';

const add = collection('aesthetics', 'Art & editorial styles');

const SX = 12;
const SY = 8;
const SW = 396;
const SH = 138;

function idx(v, len) {
  return clamp(Math.round(v), 0, len - 1);
}

function specimen(g, bg, border, r, drawFn) {
  g.r(SX, SY, SW, SH, bg, r);
  clip(g, SX, SY, SW, SH, drawFn, r);
  g.r(SX, SY, SW, SH, null, r, border, 1.1);
}

function typed(g, str, x, y, color, size, align = 'left', maxW = 360, font = 'DM', weight = 700, style = '') {
  const { ctx } = g;
  ctx.save();
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.font = (style ? style + ' ' : '') + weight + ' ' + size + 'px ' + font;
  ctx.fillText(String(str), x, y, maxW);
  ctx.restore();
}

function tracked(g, str, cx, y, color, size, gap, font = 'DM', weight = 700) {
  const { ctx } = g;
  const chars = [...String(str)];
  ctx.save();
  ctx.fillStyle = color;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = weight + ' ' + size + 'px ' + font;
  const widths = chars.map((ch) => ctx.measureText(ch).width);
  const total = widths.reduce((sum, w) => sum + w, 0) + gap * Math.max(0, chars.length - 1);
  let x = cx - total / 2;
  chars.forEach((ch, i) => {
    ctx.fillText(ch, x + widths[i] / 2, y);
    x += widths[i] + gap;
  });
  ctx.restore();
}

function lerpHex(a, b, t) {
  const k = clamp(t);
  return shade(
    mix(parseInt(a.slice(1, 3), 16), parseInt(b.slice(1, 3), 16), k),
    mix(parseInt(a.slice(3, 5), 16), parseInt(b.slice(3, 5), 16), k),
    mix(parseInt(a.slice(5, 7), 16), parseInt(b.slice(5, 7), 16), k),
  );
}

function hLine(g, x1, x2, y, color, lw = 1) {
  g.p(
    [
      [x1, y],
      [x2, y],
    ],
    color,
    lw,
  );
}

function vLine(g, x, y1, y2, color, lw = 1) {
  g.p(
    [
      [x, y1],
      [x, y2],
    ],
    color,
    lw,
  );
}

function hash2(x, y) {
  let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function superellipse(cx, cy, a, b, n, steps = 144, start = 0, span = tau) {
  const p = 2 / n;
  return seq(steps + 1, (i) => {
    const t = start + (span * i) / steps;
    const ct = cos(t);
    const st = sin(t);
    return [cx + a * Math.sign(ct) * pow(abs(ct), p), cy + b * Math.sign(st) * pow(abs(st), p)];
  });
}

// 1. Swiss Typographic Style
add(
  'Swiss Typographic Style|International Typographic Style|Swiss grid',
  'Organize poster hierarchy with strict columns, grotesk type, and stark signal accents',
  'Swiss typographic style international grid poster layout',
  'Swiss Typographic Style (International Typographic Style) anchors asymmetric layouts to an explicit mathematical column grid. It pairs objective flush-left sans-serif typography, tight hairline rules, generous negative space, and crisp geometric blocks of signal color.',
  'Does every headline, accent block, and caption lock to a shared column grid? Reveal the underlying columns, switch between 3, 4, and 6 divisions, and align text flush-left with crisp hairline rules.',
  [P('Show grid', 'Off|On', 1), P('Columns', '3|4|6', 1)],
  (g, rawGrid, rawCols) => {
    const showGrid = idx(rawGrid, 2) === 1;
    const colIdx = idx(rawCols, 3);
    const cols = [3, 4, 6][colIdx];
    const paper = '#f4f1ea';
    const red = '#d92b2b';
    const black = '#171615';
    const sub = '#545049';

    const x0 = 34;
    const x1 = 386;
    const uw = x1 - x0;
    const gt = 8;
    const colW = (uw - gt * (cols - 1)) / cols;
    const colX = (i) => x0 + i * (colW + gt);

    specimen(g, paper, '#cfc9bc', 8, () => {
      if (showGrid) {
        for (let i = 0; i < cols; i++) {
          const cx = colX(i);
          g.r(cx, SY, colW, SH, fade(red, 0.085));
          vLine(g, cx, SY, SY + SH, fade(red, 0.28), 0.7);
          vLine(g, cx + colW, SY, SY + SH, fade(red, 0.28), 0.7);
        }
        hLine(g, SX, SX + SW, 27, fade(red, 0.28), 0.7);
        hLine(g, SX, SX + SW, 96, fade(red, 0.28), 0.7);
        hLine(g, SX, SX + SW, 134, fade(red, 0.2), 0.6);
      }

      // Top metadata rule
      typed(g, 'KUNSTHALLE ZURICH', x0, 20, black, 6.8, 'left', 160, 'DM', 700);
      typed(g, '1958 · ' + cols + ' COLUMNS', x1, 20, red, 6.8, 'right', 130, 'DM', 700);
      hLine(g, x0, x1, 27, black, 1);

      // Left-aligned bold asymmetric headline locked to the grid
      const titleW = cols === 3 ? colW * 2 + gt - 4 : cols === 4 ? colW * 2 + gt - 4 : colW * 3 + gt * 2 - 4;
      typed(g, 'NEUE', x0, 47, black, 23, 'left', titleW, 'DM', 800);
      typed(g, 'GRAFIK', x0, 69, black, 23, 'left', titleW, 'DM', 800);
      g.r(x0, 81, cols === 6 ? colW * 2 + gt : colW, 2.2, red);
      typed(g, 'Objective order · Flush-left', x0, 89, sub, 6.8, 'left', titleW, 'DM', 600);

      // Right geometric accent modules snapped directly to the active column count
      if (cols === 3) {
        const gx = colX(2);
        g.r(gx, 34, colW, 56, red);
        g.d(gx + colW * 0.34, 62, 19, paper);
        g.r(gx + colW * 0.62, 34, colW * 0.38, 22, black);
      } else if (cols === 4) {
        const g2 = colX(2);
        const g3 = colX(3);
        g.d(g2 + colW / 2, 62, colW * 0.34, red);
        g.r(g3, 34, colW, 34, black);
        g.r(g3, 72, colW, 18, red);
        g.d(g3 + 14, 48, 5, paper);
      } else {
        const g3 = colX(3);
        const g4 = colX(4);
        const g5 = colX(5);
        g.r(g3, 34, colW, 56, red);
        g.r(g4, 34, colW, 24, black);
        g.d(g4 + colW / 2, 74, colW * 0.31, red);
        g.r(g5, 50, colW, 40, black);
        g.d(g5 + colW / 2, 41, 6, red);
      }

      // Bottom tight hairline caption columns
      hLine(g, x0, x1, 96, black, 0.9);
      const captions =
        cols === 3
          ? [
              ['01 / GRID', 'Strict 3-part ratio'],
              ['02 / TYPE', 'Grotesk hierarchy'],
              ['03 / FORM', 'Asymmetric poise'],
            ]
          : cols === 4
            ? [
                ['01 GRID', '4 equal tracks'],
                ['02 AXIS', 'Left flush edge'],
                ['03 COLOR', 'Signal red ink'],
                ['04 SPACE', 'Open paper'],
              ]
            : [
                ['01', 'GRID'],
                ['02', 'GUTTER'],
                ['03', 'AXIS'],
                ['04', 'SCALE'],
                ['05', 'RULE'],
                ['06', 'TYPE'],
              ];

      captions.forEach(([head, body], i) => {
        const cx = colX(i);
        g.r(cx, 99.5, cols === 6 ? colW * 0.45 : 18, 1.5, i === 0 ? red : black);
        typed(g, head, cx, 111, black, cols === 6 ? 6.4 : 6.8, 'left', colW - 2, 'DM', 800);
        typed(g, body, cx, 122, sub, cols === 6 ? 5.9 : 6.3, 'left', colW - 2, 'DM', 600);
        hLine(g, cx, cx + colW, 132, fade(black, 0.25), 0.7);
      });
    });

    return (showGrid ? 'Grid shown' : 'Grid hidden') + ' · ' + cols + '-column asymmetric Swiss layout';
  },
);

// 2. Bauhaus Style
add(
  'Bauhaus Style|Primary geometric|Form follows function',
  'Compose balanced tension with pure primary triangles, squares, circles, and black rules',
  'Bauhaus geometric primary shapes form follows function style',
  'Bauhaus design strips decoration down to elemental geometry and the three primary colors—red, cobalt blue, and cadmium yellow—anchored by crisp black structural rules on warm cream paper. Visual balance comes from asymmetric counter-weight rather than symmetry.',
  'Are the primary shapes holding dynamic balance without decorative clutter? Shift the horizontal balance and compare classic vs muted primaries on cream paper.',
  [R('Balance', -40, 40, 0, '%', 5), P('Palette', 'Classic|Muted', 0)],
  (g, rawBal, rawPal) => {
    const balPct = clamp(Math.round(rawBal), -40, 40);
    const bal = balPct / 40;
    const isMuted = idx(rawPal, 2) === 1;

    const pal = isMuted
      ? {
          paper: '#ebe3d4',
          border: '#c5baa5',
          red: '#b65246',
          blue: '#3f628e',
          yellow: '#c9a64c',
          black: '#282522',
          sub: '#5e564c',
        }
      : {
          paper: '#f2eadc',
          border: '#cec2ab',
          red: '#d93829',
          blue: '#1e4fa3',
          yellow: '#f2c12e',
          black: '#171615',
          sub: '#4d463c',
        };

    specimen(g, pal.paper, pal.border, 8, () => {
      // Subtle framing structural lines
      const axisX = 248 + bal * 26;
      const axisY = 82 - bal * 5;
      hLine(g, 118, 392, axisY, pal.black, 1.4);
      vLine(g, axisX, 18, 128, pal.black, 1.4);
      g.p(
        [
          [126, 118 + bal * 8],
          [382, 34 - bal * 8],
        ],
        fade(pal.black, 0.25),
        1,
      );

      // Left typographic stamp (kept clear of shapes)
      typed(g, 'BAUHAUS', 26, 30, pal.black, 13.5, 'left', 86, 'DM', 800);
      typed(g, '1919 · DESSAU', 26, 44, pal.sub, 6.4, 'left', 86, 'DM', 700);
      g.r(26, 52, 42, 2.2, pal.red);
      g.r(26, 57, 26, 2.2, pal.blue);
      g.r(26, 62, 16, 2.2, pal.yellow);

      typed(g, 'FORM', 26, 102, pal.black, 7.6, 'left', 80, 'DM', 800);
      typed(g, 'FOLLOWS', 26, 113, pal.sub, 7.2, 'left', 80, 'DM', 700);
      typed(g, 'FUNCTION', 26, 124, pal.red, 7.6, 'left', 80, 'DM', 800);
      vLine(g, 108, 22, 132, fade(pal.black, 0.35), 0.9);

      // 1. Cadmium yellow triangle
      const tx = 168 + bal * 20;
      const th = 62 - bal * 8;
      const tb = 34;
      const ty = 114;
      g.p(
        [
          [tx, ty - th],
          [tx - tb, ty],
          [tx + tb, ty],
        ],
        pal.yellow,
        0,
      );
      g.p(
        [
          [tx, ty - th],
          [tx - tb, ty],
          [tx + tb, ty],
          [tx, ty - th],
        ],
        pal.black,
        1.1,
      );

      // 2. Cobalt blue square
      const sqSize = 54 + bal * 4;
      const sx = 236 - bal * 18 - sqSize / 2;
      const sy = 80 - sqSize / 2;
      g.r(sx, sy, sqSize, sqSize, pal.blue);
      g.r(sx, sy, sqSize, sqSize, null, 0, pal.black, 1.1);
      g.r(sx + 8, sy + 8, 12, 12, pal.paper);

      // 3. Primary red circle
      const cx = 322 + bal * 22;
      const cy = 68;
      const cr = 30 + bal * 5;
      g.d(cx, cy, cr, pal.red);
      const { ctx } = g;
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, cr, 0, tau);
      ctx.strokeStyle = pal.black;
      ctx.lineWidth = 1.1;
      ctx.stroke();
      ctx.restore();

      // Structural black pivot & accent blocks
      g.r(axisX - 5, axisY - 5, 10, 10, pal.black);
      g.d(tx, ty - 14, 5.5, pal.black);
      g.r(cx - 10, cy + cr - 4, 24, 6, pal.black);

      // Top-right concise balance readout
      const balStr = (balPct > 0 ? '+' : '') + balPct + '%';
      typed(g, 'SHIFT ' + balStr, 392, 22, pal.sub, 6.4, 'right', 72, 'monospace', 700);

      // Bottom counter-balance bar
      const barY = 132;
      hLine(g, 130, 378, barY, fade(pal.black, 0.3), 1);
      g.p(
        [
          [254, barY - 1],
          [249, barY + 5],
          [259, barY + 5],
        ],
        pal.black,
        0,
      );
      g.d(254 + bal * 72, barY, 3.6, pal.red);
    });

    const dir = balPct === 0 ? 'Centered' : balPct > 0 ? 'Right +' + balPct + '%' : 'Left ' + balPct + '%';
    return (isMuted ? 'Muted' : 'Classic') + ' primaries · ' + dir + ' balance';
  },
);

// 3. Art Deco
add(
  'Art Deco|Geometric luxury|Sunburst 1920s',
  'Pair deep jewel backdrops with champagne gold sunbursts and stepped symmetry',
  'Art Deco 1920s geometric luxury sunburst gold frame style',
  'Art Deco celebrates 1920s glamour through crisp bilateral symmetry, stepped architectural corners, radiating sunburst rays, and metallic champagne gold on deep obsidian or emerald grounds. Wide-tracked geometric lettering anchors the center like a brass marquee.',
  'Does the frame radiate symmetrical energy toward a bold centered plaque? Adjust the sunburst ray count and compare obsidian against emerald backdrops.',
  [R('Rays', 8, 20, 14, '', 2), P('Backdrop', 'Obsidian|Emerald', 0)],
  (g, rawRays, rawBg) => {
    const rays = clamp(Math.round(rawRays), 8, 20);
    const emerald = idx(rawBg, 2) === 1;

    const pal = emerald
      ? { top: '#133d35', bot: '#091f1b', deep: '#081b17', border: '#8f773d' }
      : { top: '#192033', bot: '#0c101a', deep: '#0b0e17', border: '#8f773d' };
    const goldHex = '#e6c26b';
    const goldHi = '#f7e1a3';
    const goldDim = fade(goldHex, 0.45);

    const bgGrad = g.grad(SX, SY, SX, SY + SH, pal.top, pal.bot);
    specimen(g, bgGrad, pal.border, 8, () => {
      const cx = 210;
      const oy = 126;

      // Subtle radiant glow behind sunburst center
      g.glow(cx, 78, 128, fade(goldHex, 0.16));

      // Symmetrical radiating sunburst fan wedges and hairlines
      const span = Math.PI + 0.24;
      const startA = -Math.PI - 0.12;
      const stepA = span / rays;
      for (let i = 0; i < rays; i++) {
        const a0 = startA + i * stepA;
        const a1 = a0 + stepA;
        const aMid = (a0 + a1) / 2;
        const rad = 225;
        if (i % 2 === 0) {
          g.p(
            [
              [cx, oy],
              [cx + cos(a0) * rad, oy + sin(a0) * rad],
              [cx + cos(a1) * rad, oy + sin(a1) * rad],
            ],
            fade(goldHex, 0.12),
            0,
          );
        }
        g.p(
          [
            [cx, oy],
            [cx + cos(a0) * rad, oy + sin(a0) * rad],
          ],
          fade(goldHex, 0.42),
          0.75,
        );
        g.p(
          [
            [cx + cos(aMid) * 44, oy + sin(aMid) * 44],
            [cx + cos(aMid) * rad, oy + sin(aMid) * rad],
          ],
          fade(goldHex, 0.18),
          0.5,
        );
      }
      g.p(
        [
          [cx, oy],
          [cx + cos(startA + span) * 225, oy + sin(startA + span) * 225],
        ],
        fade(goldHex, 0.42),
        0.75,
      );

      // Concentric Art Deco thin gold arcs
      const { ctx } = g;
      [64, 96, 130].forEach((rad, i) => {
        ctx.save();
        ctx.beginPath();
        ctx.arc(cx, oy, rad, -Math.PI, 0);
        ctx.strokeStyle = fade(goldHex, i === 1 ? 0.48 : 0.24);
        ctx.lineWidth = i === 1 ? 0.9 : 0.65;
        ctx.stroke();
        ctx.restore();
      });

      // Outer stepped double frame
      const fx = 20;
      const fy = 16;
      const fw = 380;
      const fh = 122;
      g.r(fx, fy, fw, fh, null, 0, goldHex, 1.1);
      g.r(fx + 5, fy + 5, fw - 10, fh - 10, null, 0, goldDim, 0.75);

      // 4 stepped corner architectural notches
      const corners = [
        [fx, fy, 1, 1],
        [fx + fw, fy, -1, 1],
        [fx, fy + fh, 1, -1],
        [fx + fw, fy + fh, -1, -1],
      ];
      corners.forEach(([px, py, dx, dy]) => {
        g.r(dx > 0 ? px - 2 : px - 16, dy > 0 ? py - 2 : py - 16, 18, 18, pal.deep);
        g.p(
          [
            [px + dx * 16, py],
            [px + dx * 16, py + dy * 8],
            [px + dx * 8, py + dy * 8],
            [px + dx * 8, py + dy * 16],
            [px, py + dy * 16],
          ],
          goldHex,
          1.2,
        );
        g.p(
          [
            [px + dx * 21, py + dy * 5],
            [px + dx * 21, py + dy * 13],
            [px + dx * 13, py + dy * 13],
            [px + dx * 13, py + dy * 21],
            [px + dx * 5, py + dy * 21],
          ],
          goldDim,
          0.75,
        );
        g.d(px + dx * 3.5, py + dy * 3.5, 1.8, goldHi);
      });

      // Top & bottom center geometric finials
      [fy + 2.5, fy + fh - 2.5].forEach((my) => {
        g.r(cx - 26, my - 2, 52, 4, pal.deep);
        hLine(g, cx - 22, cx + 22, my, goldHex, 0.9);
        g.p(
          [
            [cx, my - 4.2],
            [cx + 6, my],
            [cx, my + 4.2],
            [cx - 6, my],
          ],
          goldHi,
          0,
        );
      });

      // Centered chamfered octagonal badge
      const bx = 122;
      const by = 48;
      const bw = 176;
      const bh = 58;
      const ch = 10;
      const oct = (x, y, w, h, c) => [
        [x + c, y],
        [x + w - c, y],
        [x + w, y + c],
        [x + w, y + h - c],
        [x + w - c, y + h],
        [x + c, y + h],
        [x, y + h - c],
        [x, y + c],
        [x + c, y],
      ];
      g.p(oct(bx, by, bw, bh, ch), pal.deep, 0);
      g.p(oct(bx, by, bw, bh, ch), goldHex, 1.35);
      g.p(oct(bx + 4, by + 4, bw - 8, bh - 8, ch - 2), goldDim, 0.75);

      // Flanking horizontal speed lines + diamonds
      [-1, 1].forEach((dir) => {
        const sx = cx + dir * 94;
        const ex = cx + dir * 138;
        hLine(g, sx, ex, 77, goldHex, 1);
        hLine(g, sx + dir * 8, ex - dir * 6, 72, goldDim, 0.7);
        hLine(g, sx + dir * 8, ex - dir * 6, 82, goldDim, 0.7);
        const dx = cx + dir * 145;
        g.p(
          [
            [dx, 73],
            [dx + 4, 77],
            [dx, 81],
            [dx - 4, 77],
          ],
          goldHi,
          0,
        );
      });

      // Badge typography
      hLine(g, cx - 52, cx + 52, 60, goldDim, 0.7);
      tracked(g, 'ART DECO', cx, 75, goldHi, 15, 4.8, 'Georgia, serif', 700);
      tracked(g, 'PARIS · 1925', cx, 92, goldHex, 6.4, 2.8, 'DM', 700);
    });

    return (emerald ? 'Emerald' : 'Obsidian') + ' & gold · ' + rays + ' radiating sunburst rays';
  },
);

// 4. Memphis Design
const CONFETTI = [
  [30, 68, '#ff5e7e', 0],
  [104, 70, '#2b59ff', 1],
  [124, 34, '#ffe14d', 2],
  [292, 54, '#a855f7', 0],
  [304, 86, '#14b8a6', 3],
  [382, 30, '#ff5e7e', 2],
  [386, 88, '#2b59ff', 0],
  [210, 22, '#ff5e7e', 3],
  [248, 126, '#ffe14d', 0],
  [280, 118, '#a855f7', 1],
  [378, 126, '#ffe14d', 3],
  [114, 110, '#14b8a6', 2],
  [136, 128, '#2b59ff', 0],
  [44, 122, '#ffe14d', 1],
  [162, 24, '#14b8a6', 0],
  [298, 28, '#ffe14d', 2],
  [316, 108, '#ff5e7e', 0],
  [84, 58, '#a855f7', 3],
  [390, 64, '#14b8a6', 1],
  [28, 100, '#2b59ff', 3],
  [264, 32, '#2b59ff', 1],
  [222, 128, '#ff5e7e', 2],
];

add(
  'Memphis Design|80s geometric|Squiggles and confetti',
  'Mix pastel grounds, offset black shadows, bold primitives, stripes, and squiggles',
  'Memphis design 80s geometric squiggles confetti pastel style',
  'Born in 1981 Milan, Memphis Design rejects sober minimalism in favor of playful chaos: pastel backdrops, clashing yellow, coral, and cobalt shapes, crisp offset black shadows, diagonal stripes, zig-zag squiggles, and scattered confetti.',
  'How dense should the squiggles and confetti be before the headline gets noisy? Tune the energy level and swap between peach, mint, and cream backdrops.',
  [pct('Energy', 60), P('Backdrop', 'Peach|Mint|Cream', 0)],
  (g, rawEnergy, rawBg) => {
    const energyPct = clamp(Math.round(rawEnergy), 0, 100);
    const energy = energyPct / 100;
    const bgIdx = idx(rawBg, 3);
    const bgs = [
      { name: 'Peach', fill: '#f9d8d6', border: '#cf9793' },
      { name: 'Mint', fill: '#c7f0e8', border: '#84c2b6' },
      { name: 'Cream', fill: '#fbf2d4', border: '#cfc28f' },
    ][bgIdx];

    const yellow = '#ffe14d';
    const coral = '#ff5e7e';
    const cobalt = '#2b59ff';
    const teal = '#14b8a6';
    const black = '#16161a';

    specimen(g, bgs.fill, bgs.border, 8, () => {
      // Diagonal-striped pill (top-left)
      const px = 32;
      const py = 22;
      const pw = 80;
      const ph = 24;
      g.r(px + 4, py + 4, pw, ph, black, 12);
      g.r(px, py, pw, ph, '#ffffff', 12);
      clip(
        g,
        px,
        py,
        pw,
        ph,
        () => {
          for (let x = px - ph; x < px + pw + ph; x += 8) {
            g.p(
              [
                [x, py + ph],
                [x + ph, py],
              ],
              black,
              2.6,
            );
          }
        },
        12,
      );
      g.r(px, py, pw, ph, null, 12, black, 1.5);

      // Bold cobalt triangle with offset black shadow (bottom-left)
      const triPts = (ox, oy) => {
        const cx = 64 + ox;
        const cy = 92 + oy;
        const ang = -0.25 - energy * 0.28;
        const r = 24 + energy * 4;
        return [0, 1, 2].map((k) => {
          const a = ang + (k * tau) / 3;
          return [cx + cos(a) * r, cy + sin(a) * r];
        });
      };
      g.p(triPts(4.5, 4.5), black, 0);
      const tMain = triPts(0, 0);
      g.p(tMain, cobalt, 0);
      g.p([...tMain, tMain[0]], black, 1.5);

      // Bold yellow circle with offset shadow (top-right)
      const yx = 346;
      const yy = 52;
      const yr = 22 + energy * 3;
      g.d(yx + 4.5, yy + 4.5, yr, black);
      g.d(yx, yy, yr, yellow);
      g.r(yx - yr, yy - yr, yr * 2, yr * 2, null, yr, black, 1.5);
      if (energy >= 0.2) {
        [
          [-8, -7],
          [6, -9],
          [0, 2],
          [-9, 8],
          [9, 6],
        ].forEach(([dx, dy]) => g.d(yx + dx, yy + dy, 2, black));
      }

      // Coral half-circle arch (bottom-right)
      const ax = 340;
      const ay = 114;
      const ar = 20;
      const { ctx } = g;
      ctx.save();
      ctx.beginPath();
      ctx.arc(ax + 4, ay + 4, ar, Math.PI, 0);
      ctx.closePath();
      ctx.fillStyle = black;
      ctx.fill();
      ctx.beginPath();
      ctx.arc(ax, ay, ar, Math.PI, 0);
      ctx.closePath();
      ctx.fillStyle = coral;
      ctx.fill();
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = black;
      ctx.stroke();
      ctx.restore();

      // Zig-zag squiggle lines (scale amplitude & frequency with energy)
      const zigzag = (x1, x2, cy, color, lw) => {
        const peaks = 4 + Math.round(energy * 6);
        const amp = 2.5 + energy * 6;
        const pts = seq(peaks + 1, (i) => [
          mix(x1, x2, i / peaks),
          cy + (i % 2 === 0 ? -amp : amp),
        ]);
        g.p(pts, color, lw);
      };
      zigzag(54, 198, 128, coral, 2.4);
      zigzag(234, 304, 24, teal, 2.2);

      // Deterministic confetti pieces
      const count = 4 + Math.round(energy * (CONFETTI.length - 4));
      for (let i = 0; i < count; i++) {
        const [cx, cy, col, kind] = CONFETTI[i];
        if (kind === 0) {
          g.d(cx, cy, 3.1, col);
        } else if (kind === 1) {
          g.r(cx - 3.2, cy - 3.2, 6.4, 6.4, null, 3.2, black, 1.3);
        } else if (kind === 2) {
          g.p(
            [
              [cx, cy - 3.6],
              [cx - 3.5, cy + 3],
              [cx + 3.5, cy + 3],
            ],
            col,
            0,
          );
        } else {
          hLine(g, cx - 3.2, cx + 3.2, cy, black, 1.5);
          vLine(g, cx, cy - 3.2, cy + 3.2, black, 1.5);
        }
      }

      // Center crisp hero specimen card
      const cx = 142;
      const cy = 42;
      const cw = 136;
      const ch = 66;
      g.r(cx + 5, cy + 5, cw, ch, black, 4);
      g.r(cx, cy, cw, ch, '#ffffff', 4, black, 1.6);
      clip(g, cx, cy, cw, ch, () => g.r(cx, cy, cw, 11, coral), 4);
      hLine(g, cx, cx + cw, cy + 11, black, 1.2);
      g.r(cx, cy, cw, ch, null, 4, black, 1.6);
      typed(g, 'MEMPHIS', 210, 74, black, 18.5, 'center', 120, 'DM', 900);
      tracked(g, 'MILANO 1981', 210, 94, cobalt, 6.6, 2.2, 'DM', 800);
    });

    return bgs.name + ' backdrop · ' + energyPct + '% squiggle & confetti energy';
  },
);

// 5. Japandi
add(
  'Japandi|Japanese Scandinavian|Warm minimal',
  'Blend warm linen, natural oak, slender hairlines, and generous breathing room',
  'Japandi Japanese Scandinavian warm minimal linen aesthetic',
  'Japandi fuses Japanese wabi-sabi restraint with Scandinavian warmth and function. Soft linen surfaces, muted oak or cedar accents, stone-toned cards, slender charcoal hairlines, and abundant negative space create calm, tactile clarity.',
  'Does the layout leave enough quiet linen around each element to feel unhurried? Adjust the warmth from pale oatmeal to sunlit cedar and compare balanced vs generous whitespace.',
  [pct('Warmth', 50), P('Whitespace', 'Balanced|Generous', 1)],
  (g, rawWarmth, rawSpace) => {
    const warmPct = clamp(Math.round(rawWarmth), 0, 100);
    const w = warmPct / 100;
    const generous = idx(rawSpace, 2) === 1;

    const linen = lerpHex('#e7e6e1', '#f3e3cc', w);
    const border = lerpHex('#c8c6be', '#d3be9f', w);
    const oak = lerpHex('#a19382', '#c88c55', w);
    const oakDark = lerpHex('#7d7061', '#9c6738', w);
    const stone = lerpHex('#dcdad3', '#e8d6be', w);
    const stoneEdge = lerpHex('#c6c3ba', '#d1b99a', w);
    const charcoal = lerpHex('#2b2b29', '#33271e', w);
    const sub = lerpHex('#66645e', '#755f4c', w);
    const vessel = lerpHex('#8f978b', '#9d8a72', w);

    specimen(g, linen, border, 8, () => {
      // Minimalist oak arch alcove
      const aw = generous ? 58 : 84;
      const ah = generous ? 66 : 90;
      const ax = generous ? 84 : 50;
      const ay = 77 - ah / 2;

      const { ctx } = g;
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(ax, ay, aw, ah, [aw / 2, aw / 2, 2, 2]);
      ctx.fillStyle = oak;
      ctx.fill();
      ctx.restore();

      // Inner quiet ceramic silhouette & single botanical stem
      const vx = ax + aw / 2;
      const vy = ay + ah;
      g.r(vx - 8, vy - 18, 16, 18, vessel, 5);
      g.r(vx - 4, vy - 23, 8, 6, vessel, 2);
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(vx, vy - 22);
      ctx.quadraticCurveTo(vx - 3, vy - 38, vx + 6, vy - (generous ? 46 : 56));
      ctx.strokeStyle = charcoal;
      ctx.lineWidth = 1.1;
      ctx.stroke();
      ctx.restore();
      g.d(vx + 5, vy - (generous ? 40 : 48), 3.6, fade(charcoal, 0.72), 1.8);
      if (!generous) g.d(vx - 3, vy - 38, 3.8, fade(oakDark, 0.8), 1.9);

      // Slender vertical charcoal hairline
      const lineX = generous ? 162 : 154;
      vLine(g, lineX, ay + 4, ay + ah - 4, fade(charcoal, 0.32), 0.75);

      // Quiet stone-toned rounded card
      const cw = generous ? 156 : 204;
      const ch = generous ? 64 : 88;
      const cx = generous ? 182 : 174;
      const cy = 77 - ch / 2;
      g.r(cx, cy, cw, ch, stone, 10, stoneEdge, 0.9);

      const midX = cx + cw / 2;
      if (generous) {
        tracked(g, 'MA · HYGGE', midX, cy + 16, sub, 5.8, 2.2, 'DM', 600);
        typed(g, 'Stillness', midX, cy + 33, charcoal, 15.5, 'center', cw - 20, 'Georgia, serif', 400);
        hLine(g, midX - 14, midX + 14, cy + 45, oakDark, 1.1);
        typed(g, 'Quiet light & grain', midX, cy + 54, sub, 6.4, 'center', cw - 20, 'DM', 500);
      } else {
        tracked(g, 'MA · HYGGE', midX, cy + 16, sub, 6.2, 2.2, 'DM', 600);
        typed(g, 'Stillness', midX, cy + 34, charcoal, 19, 'center', cw - 24, 'Georgia, serif', 400);
        hLine(g, midX - 20, midX + 20, cy + 47, oakDark, 1.2);
        typed(g, 'Natural grain, quiet light', midX, cy + 58, sub, 7.2, 'center', cw - 24, 'DM', 500);
        g.r(midX - 54, cy + 68, 48, 12, fade(oak, 0.28), 6);
        typed(g, 'OAK', midX - 30, cy + 74, charcoal, 5.8, 'center', 40, 'DM', 700);
        g.r(midX + 6, cy + 68, 48, 12, fade(charcoal, 0.09), 6);
        typed(g, 'LINEN', midX + 30, cy + 74, charcoal, 5.8, 'center', 40, 'DM', 700);
      }

      // Subtle corner hairlines & material stamp
      typed(g, 'WARMTH ' + warmPct + '%', 392, 134, fade(sub, 0.8), 5.8, 'right', 72, 'monospace', 600);
      g.d(28, 134, 3.2, oak);
      g.d(38, 134, 3.2, stoneEdge);
      g.d(48, 134, 3.2, charcoal);
    });

    return warmPct + '% linen warmth · ' + (generous ? 'Generous' : 'Balanced') + ' whitespace';
  },
);

// 6. Monochrome Editorial
add(
  'Monochrome Editorial|Magazine black and white|High-contrast print',
  'Create crisp magazine authority with pure black-and-white rules and oversized serif type',
  'Monochrome editorial magazine black and white high contrast serif',
  'Monochrome Editorial drops color entirely so scale, contrast, and hairline rules carry the page. Oversized serif headlines, tight issue metadata, clean column hairlines, and high-contrast duotone-gray photography evoke classic print magazines.',
  'How strongly do hairline rules anchor the spread against the serif headline? Flip between paper and noir themes and adjust the rule weight from crisp hairline to bold print bar.',
  [P('Theme', 'Paper|Noir', 0), R('Rule weight', 1, 3, 1, 'px', 0.5)],
  (g, rawTheme, rawRw) => {
    const noir = idx(rawTheme, 2) === 1;
    const rw = clamp(Math.round(rawRw * 2) / 2, 1, 3);

    const pal = noir
      ? {
          bg: '#101012',
          fg: '#f5f4f0',
          sub: '#a3a19b',
          border: '#343438',
          spine: '#000000',
          pDark: '#232325',
          pMid: '#76746f',
          pLight: '#dcdad3',
          pHi: '#f4f3ee',
        }
      : {
          bg: '#f8f7f4',
          fg: '#111112',
          sub: '#57554f',
          border: '#cfcdc6',
          spine: '#000000',
          pDark: '#1b1b1d',
          pMid: '#6b6a65',
          pLight: '#cfcdc6',
          pHi: '#efeee9',
        };

    specimen(g, pal.bg, pal.border, 8, () => {
      // Subtle open-spread spine shading
      g.r(203, SY, 14, SH, g.grad(203, SY, 217, SY, fade(pal.spine, 0), fade(pal.spine, 0.14), fade(pal.spine, 0)));
      vLine(g, 210, 27, 136, fade(pal.fg, 0.55), rw * 0.75);

      // Running header & full-width rule
      tracked(g, 'MONOLITH', 60, 20, pal.fg, 6.8, 2.2, 'DM', 700);
      g.r(152, 13.5, 44, 12, null, 0, pal.fg, Math.max(0.8, rw * 0.55));
      typed(g, 'ISSUE 14', 174, 19.5, pal.fg, 5.8, 'center', 40, 'DM', 700);

      typed(g, 'AUTUMN ESSAY', 224, 20, pal.sub, 6.2, 'left', 100, 'DM', 600);
      typed(g, '042', 394, 20, pal.fg, 6.8, 'right', 40, 'monospace', 700);
      hLine(g, 26, 394, 28, pal.fg, rw);

      // Left page: oversized editorial serif headline
      typed(g, 'Forms of', 26, 52, pal.fg, 22, 'left', 170, 'Georgia, serif', 700);
      typed(g, 'Shadow', 26, 76, pal.fg, 23, 'left', 170, 'Georgia, serif', 400, 'italic');
      hLine(g, 26, 196, 94, pal.fg, rw);

      // Two-column mini editorial body preview
      g.r(26, 102, 14, 16, pal.fg);
      typed(g, 'I', 33, 110, pal.bg, 11, 'center', 12, 'Georgia, serif', 700);
      typed(g, 'nk & paper', 44, 105, pal.fg, 6.2, 'left', 62, 'Georgia, serif', 400);
      typed(g, 'hold stark', 44, 114, pal.sub, 6.0, 'left', 62, 'Georgia, serif', 400);
      typed(g, 'quiet poise.', 26, 124, pal.sub, 6.0, 'left', 78, 'Georgia, serif', 400);

      vLine(g, 111, 102, 129, fade(pal.fg, 0.35), rw * 0.5);
      for (let i = 0; i < 4; i++) {
        hLine(g, 119, i === 3 ? 172 : 194, 105 + i * 7, fade(pal.sub, 0.5), 0.9);
      }
      hLine(g, 26, 196, 134, pal.fg, rw * 0.75);

      // Right page: duotone-gray high-contrast architectural photo block
      const px = 224;
      const py = 36;
      const pw = 170;
      const ph = 80;
      g.r(px, py, pw, ph, pal.pDark);
      clip(g, px, py, pw, ph, () => {
        // Sky / sunlit wall gradient
        g.r(px, py, pw, ph, g.grad(px, py, px + pw, py + ph, pal.pDark, pal.pMid));
        // Dramatic diagonal sunlight beam
        g.p(
          [
            [px + 54, py],
            [px + 132, py],
            [px + 72, py + ph],
            [px + 6, py + ph],
          ],
          pal.pLight,
          0,
        );
        // Sunlit oculus circle
        g.d(px + 132, py + 24, 13, pal.pHi);
        // Architectural stepped shadow planes
        g.r(px, py + 32, 34, 48, pal.pDark);
        g.r(px + 112, py + 44, 58, 36, pal.pDark);
        g.p(
          [
            [px + 112, py + 44],
            [px + 134, py + 28],
            [px + 134, py + 80],
            [px + 112, py + 80],
          ],
          pal.pMid,
          0,
        );
        // Subtle architectural vertical ribs
        for (let rx = px + 120; rx < px + 166; rx += 9) {
          vLine(g, rx, py + 48, py + 76, fade(pal.pHi, 0.2), 1);
        }
      });
      g.r(px, py, pw, ph, null, 0, pal.fg, rw);

      typed(g, 'FIG. 02 — CONCRETE LIGHT STUDY', px, 125, pal.sub, 5.7, 'left', 136, 'DM', 700);
      typed(g, rw + 'PX', 394, 125, pal.fg, 5.7, 'right', 32, 'monospace', 700);
      hLine(g, px, 394, 134, pal.fg, rw * 0.75);
    });

    return (noir ? 'Noir' : 'Paper') + ' spread · ' + rw + 'px editorial rules';
  },
);

// 7. Grainy Gradient
add(
  'Grainy Gradient|Noisy gradient|Textured color wash',
  'Soften smooth multi-stop gradients with fine deterministic film grain texture',
  'Grainy gradient noisy textured color wash risograph effect',
  'A Grainy Gradient layers fine monochromatic stipple over a vivid multi-stop gradient wash. The texture eliminates digital banding, adds tactile risograph or analog film warmth, and keeps bold color fields feeling grounded.',
  'How much film grain breaks up smoothness without muddying the color transition? Dial grain from silky zero to dense stipple and switch between sunset, ocean, and citrus washes.',
  [pct('Grain amount', 45), P('Palette', 'Sunset|Ocean|Citrus', 0)],
  (g, rawGrain, rawPal) => {
    const grainPct = clamp(Math.round(rawGrain), 0, 100);
    const grain = grainPct / 100;
    const palIdx = idx(rawPal, 3);
    const pal = [
      {
        name: 'Sunset',
        stops: ['#2c1347', '#c23669', '#ff7752', '#ffd166'],
        glowA: '#ff4d8d',
        glowB: '#ffe28a',
        border: '#a65c72',
      },
      {
        name: 'Ocean',
        stops: ['#0a1936', '#1658d6', '#12b3c7', '#7cf7d0'],
        glowA: '#38bdf8',
        glowB: '#64ecc7',
        border: '#448ca6',
      },
      {
        name: 'Citrus',
        stops: ['#17382b', '#389e6c', '#c2e548', '#fff078'],
        glowA: '#a3e635',
        glowB: '#fde047',
        border: '#7fa14f',
      },
    ][palIdx];

    const gradFill = g.grad(SX, SY, SX + SW, SY + SH, ...pal.stops);
    specimen(g, gradFill, pal.border, 8, () => {
      // Soft overlapping mesh color orbs
      g.glow(120, 44, 145, fade(pal.glowA, 0.42));
      g.glow(316, 104, 140, fade(pal.glowB, 0.45));
      g.glow(226, 28, 92, fade(pal.stops[1], 0.35));

      // Deterministic integer-hash film grain (batched into 2 paths)
      if (grain > 0) {
        const { ctx } = g;
        const step = 3;
        const cols = Math.ceil(SW / step);
        const rows = Math.ceil(SH / step);
        const threshold = grain * 0.44;
        const alpha = 0.08 + grain * 0.34;
        const dot = 1.5;

        ctx.save();
        ctx.beginPath();
        for (let gy = 0; gy < rows; gy++) {
          for (let gx = 0; gx < cols; gx++) {
            const h = hash2(gx, gy);
            if (h < threshold) {
              const jx = (hash2(gx + 97, gy + 31) - 0.5) * 2;
              const jy = (hash2(gx + 17, gy + 113) - 0.5) * 2;
              ctx.rect(SX + gx * step + jx, SY + gy * step + jy, dot, dot);
            }
          }
        }
        ctx.fillStyle = fade('#ffffff', alpha);
        ctx.fill();

        ctx.beginPath();
        for (let gy = 0; gy < rows; gy++) {
          for (let gx = 0; gx < cols; gx++) {
            const h = hash2(gx, gy);
            if (h > 1 - threshold) {
              const jx = (hash2(gx + 53, gy + 71) - 0.5) * 2;
              const jy = (hash2(gx + 131, gy + 19) - 0.5) * 2;
              ctx.rect(SX + gx * step + jx, SY + gy * step + jy, dot, dot);
            }
          }
        }
        ctx.fillStyle = fade('#0a0b12', alpha);
        ctx.fill();
        ctx.restore();
      }

      // Subtle translucent specimen metadata pills (high contrast over any stop)
      g.r(24, 20, 62, 16, fade('#0d101a', 0.52), 8);
      pal.stops.forEach((c, i) => g.d(35 + i * 13, 28, 3.8, c));

      g.r(24, 116, 112, 18, fade('#0d101a', 0.58), 9);
      typed(g, pal.name.toUpperCase() + ' WASH', 80, 125, white, 7.0, 'center', 98, 'DM', 700);

      g.r(316, 116, 80, 18, fade('#0d101a', 0.58), 9);
      typed(g, 'GRAIN ' + grainPct + '%', 356, 125, white, 7.0, 'center', 68, 'monospace', 700);
    });

    const tail = grainPct === 0 ? 'Smooth (0% grain)' : grainPct + '% film grain';
    return pal.name + ' gradient · ' + tail;
  },
);

// 8. Squircle
add(
  'Squircle|Superellipse|Continuous corner curve',
  'Compare a smooth superellipse curve against a circular border-radius corner',
  'Squircle superellipse continuous corner curve vs border-radius',
  'A squircle is a superellipse defined by |x/a|ⁿ + |y/b|ⁿ = 1 (typically n ≈ 4–5). Unlike a standard CSS border-radius whose curvature snaps abruptly where straight edges meet a circular arc (G1), a squircle eases curvature continuously along the entire edge (G2).',
  'Where does the superellipse soften the corner transition compared to a circular radius? Sweep exponent n from 2 to 8 and inspect the zoomed corner overlay.',
  [R('Exponent n', 2, 8, 5, '', 0.5), P('Overlay', 'Compare|Squircle only', 0)],
  (g, rawN, rawOv) => {
    const n = clamp(Math.round(rawN * 2) / 2, 2, 8);
    const nStr = n % 1 ? n.toFixed(1) : String(n);
    const compare = idx(rawOv, 2) === 0;

    // Match 45-degree corner point so curvature shoulder difference is unmistakable
    const s = pow(0.5, 1 / n);
    const ru = clamp((1 - s) / (1 - 1 / sqrt(2)), 0.08, 1);

    specimen(g, '#0f1626', fade(blue, 0.35), 8, () => {
      // Subtle drafting grid
      for (let x = 24; x < 408; x += 18) vLine(g, x, SY, SY + SH, fade(blue, 0.055), 0.6);
      for (let y = 20; y < 146; y += 18) hLine(g, SX, SX + SW, y, fade(blue, 0.055), 0.6);

      typed(g, '|x/a|ⁿ + |y/b|ⁿ = 1', 24, 21, muted, 7.0, 'left', 130, 'monospace', 600);

      // Left main shape comparison
      const cx = 112;
      const cy = 82;
      const a = 48;
      const rc = a * ru;

      hLine(g, cx - 58, cx + 58, cy, fade(muted, 0.22), 0.7);
      vLine(g, cx, cy - 56, cy + 56, fade(muted, 0.22), 0.7);

      const pts = superellipse(cx, cy, a, a, n, 144);
      g.p(pts, fade(mint, 0.14), 0);

      if (compare) {
        const { ctx } = g;
        ctx.save();
        ctx.setLineDash([4, 3]);
        g.r(cx - a, cy - a, a * 2, a * 2, null, rc, pink, 1.55);
        ctx.restore();
      }
      g.p(pts, mint, 2.2);

      const mood = n === 2 ? 'Circle' : n < 4 ? 'Soft cushion' : n <= 5.5 ? 'Icon squircle' : 'Squared';
      typed(g, 'n = ' + nStr, cx, cy - 6, white, 12.5, 'center', 76, 'DM', 700);
      typed(g, mood, cx, cy + 10, mint, 7.0, 'center', 76, 'DM', 600);

      // Zoom reticle around top-right corner
      const rx = cx + 10;
      const ry = cy - a - 4;
      const { ctx } = g;
      ctx.save();
      ctx.setLineDash([3, 2]);
      g.r(rx, ry, 42, 42, fade(gold, 0.06), 3, fade(gold, 0.78), 1);
      ctx.restore();
      g.p(
        [
          [rx + 42, ry + 4],
          [214, 26],
        ],
        fade(gold, 0.35),
        0.8,
        [3, 3],
      );
      g.p(
        [
          [rx + 42, ry + 38],
          [214, 128],
        ],
        fade(gold, 0.35),
        0.8,
        [3, 3],
      );

      // Right zoomed corner callout
      const zx = 214;
      const zy = 20;
      const zw = 180;
      const zh = 114;
      g.r(zx, zy, zw, zh, '#131c31', 8, fade(gold, 0.65), 1.1);
      typed(
        g,
        compare ? 'CORNER ZOOM · G2 vs G1' : 'CORNER ZOOM · G2 CURVE',
        zx + 10,
        zy + 12,
        gold,
        6.8,
        'left',
        160,
        'DM',
        700,
      );

      // Clipped zoomed curve plot (top-right corner of unit square at (368, 48))
      const px = zx + 6;
      const py = zy + 20;
      const pw = zw - 12;
      const ph = 72;
      clip(
        g,
        px,
        py,
        pw,
        ph,
        () => {
          const ox = 368;
          const oy = 48;
          const sc = 118;
          const map = (u, v) => [ox - (1 - u) * sc, oy + (1 - v) * sc];

          // Reference bounding corner
          const [bx0, by0] = map(0, 1);
          const [bx1, by1] = map(1, 0.4);
          g.p(
            [
              [bx0, by0],
              [ox, oy],
              [bx1, by1],
            ],
            fade(muted, 0.3),
            0.8,
            [3, 3],
          );

          // Circular border-radius comparison
          if (compare) {
            const arcR = ru * sc;
            const acx = ox - arcR;
            const acy = oy + arcR;
            ctx.save();
            ctx.beginPath();
            ctx.moveTo(bx0, oy);
            ctx.lineTo(acx, oy);
            ctx.arc(acx, acy, arcR, -Math.PI / 2, 0);
            ctx.lineTo(ox, by1);
            ctx.setLineDash([5, 3]);
            ctx.strokeStyle = pink;
            ctx.lineWidth = 1.9;
            ctx.stroke();
            ctx.restore();

            // G1 tangent join marker
            if (acx >= px + 8 && acx <= ox - 6) {
              g.d(acx, oy, 3.2, pink);
              typed(g, 'G1 join', acx, oy + 11, pink, 6.2, 'center', 44, 'DM', 700);
            }
          }

          // Superellipse corner curve (top-right quadrant)
          const zPts = seq(81, (i) => {
            const t = (Math.PI / 2) * (i / 80);
            const u = pow(cos(t), 2 / n);
            const v = pow(sin(t), 2 / n);
            return map(u, v);
          });
          g.p(zPts, mint, 2.4);

          // Continuous shoulder dot at 45°
          const [dx, dy] = map(s, s);
          g.d(dx, dy, 3.2, mint);
          if (n > 2 && compare) {
            typed(g, '45° match', dx - 8, dy + 12, muted, 5.8, 'right', 48, 'DM', 600);
          }
        },
        4,
      );

      // Legend strip inside callout
      hLine(g, zx + 8, zx + zw - 8, zy + 96, fade(muted, 0.25), 0.7);
      hLine(g, zx + 12, zx + 24, zy + 105, mint, 2.2);
      typed(g, 'Squircle', zx + 28, zy + 105, mint, 6.8, 'left', 56, 'DM', 700);

      if (compare) {
        g.p(
          [
            [zx + 98, zy + 105],
            [zx + 112, zy + 105],
          ],
          pink,
          1.8,
          [3, 2],
        );
        typed(g, 'Radius', zx + 116, zy + 105, pink, 6.8, 'left', 56, 'DM', 700);
      } else {
        typed(g, 'r ≈ ' + Math.round(ru * 50) + '%', zx + zw - 12, zy + 105, muted, 6.6, 'right', 64, 'monospace', 600);
      }
    });

    const tail = compare ? 'Continuous curve vs circular radius' : 'Continuous superellipse corner';
    return 'n = ' + nStr + ' · ' + tail;
  },
);
