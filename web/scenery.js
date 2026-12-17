import { stage } from './labs/core.js';

export function pine({ r, p }, x, y, height, color) {
  r(x - height * 0.019, y - height * 0.6, height * 0.038, height * 0.61, color);
  for (let i = 0; i < 6; i++) {
    const base = y - height * (0.69 - 0.108 * i),
      w = height * (0.053 + 0.019 * i);
    p(
      [
        [x - w, base],
        [x - w * 0.7, base - height * 0.04],
        [x - w * 0.8, base - height * 0.04],
        [x, base - height * 0.31],
        [x + w * 0.8, base - height * 0.05],
        [x + w * 0.62, base - height * 0.05],
        [x + w, base],
      ],
      color,
      0,
    );
  }
}
function ledge({ r, rand }, x, y, w) {
  r(x, y, w, 190 - y, '#1a1724');
  const brick = ['#48333b', '#59383b', '#785042', '#945342', '#34273b'];
  for (let j = 0; j < 7; j++)
    for (let i = 0; i < w / 15; i++) {
      const k = Math.max(x, x + i * 15 - (j % 2) * 6);
      r(
        k,
        y + 3 + j * 12,
        Math.min(14, x + w - k),
        11,
        brick[Math.min(4, Math.floor(rand() * 4 + j * 0.65))],
      );
      if (rand() < 0.5) r(k + 1, y + 4 + j * 12, 6, 2, '#fed39522');
    }
  r(x, y, w, 10, '#47854f');
  for (let i = 0; i < w; i += 4) {
    const h = 2 + Math.floor(rand() * 3) * 2;
    r(x + i, y - h + 2, 4, h + 4, rand() < 0.35 ? '#b4e364' : '#7fc65d');
    r(x + i, y + 5, 4, Math.floor(rand() * 5) * 3, '#41714b');
    if (rand() < 0.05) r(x + i, y - h - 1, 3, 3, '#ffdb62');
  }
}
function platformScene(g) {
  const { r, grad, rand } = g;
  r(0, 0, 420, 190, grad(0, 0, 0, 190, '#111d41', '#465283', '#d59384', '#c5a5a4'));
  for (let i = 0; i < 95; i++) r(rand() * 420, rand() * 92, 1.75, 1.75, '#fff3c6b0');
  for (const [x, y] of [
    [25, 43],
    [206, 33],
    [308, 62],
  ])
    for (let j = 0; j < 7; j++)
      r(x + rand() * 60, y + Math.floor(rand() * 4) * 4, 8 + rand() * 30, 4, '#ffc0bc29');
  for (const [base, height, fill, step] of [
    [98, 26, '#56537d', 4],
    [119, 23, '#393f6a', 3],
    [154, 20, '#19233c', 3],
  ]) {
    let y = base;
    for (let x = 0; x < 420; x += step) {
      const target = base + height * (0.6 * Math.sin(x / 37 + 1) + 0.36 * Math.cos(x / 14 + 3));
      y += (rand() - 0.5) * 4 + (target - y) * 0.27;
      r(x, Math.floor(y), step + 1, 191 - y, fill);
    }
    if (base === 119)
      for (let x = -20; x < 440; x += 7)
        pine(g, x, 171, 31 + rand() * 43 + 20 * Math.cos(x * 0.04), '#272f51');
  }
  for (let i = 0; i < 12; i++) pine(g, i * 16 + 139, 204, 40 + rand() * 50, '#142039');
  ledge(g, -4, 115, 148);
  ledge(g, 316, 108, 108);
}
let backdrop;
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
  ' kok          ',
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
export function platformer(g) {
  if (!backdrop) {
    backdrop = document.createElement('canvas');
    backdrop.width = 1260;
    backdrop.height = 570;
    platformScene(stage(backdrop, '#ffb56e', 322));
  }
  g.ctx.drawImage(backdrop, 0, 0, 420, 190);
  return (x, y) => {
    g.ctx.save();
    g.ctx.translate(x - 20, y - 42);
    g.ctx.rotate(-0.055);
    sprite.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (colors[row[i]]) g.r(i * 2.8, j * 2.8, 3, 3, colors[row[i]]);
    });
    g.ctx.restore();
  };
}
