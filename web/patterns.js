const tau = 2 * Math.PI;
export function patternArt({
  ctx,
  c,
  rect,
  path,
  dot,
  rand,
  label,
  gradient,
  many,
  value,
  detail,
  contrast = 1,
  offset = 3,
  phase = 0,
}) {
  const k = (value ?? 100) / 100,
    id = c.id;
  const bg = '#101827',
    peach = '#ff9366',
    pale = '#f9e0b0',
    teal = '#75e5cb';
  rect(0, 0, 420, 190, bg);
  ctx.save();
  ctx.translate(210, 95);
  ctx.scale(k, k);
  ctx.translate(-210, -95);
  function cube(x, y, w, h) {
    path(
      [
        [x - w, y],
        [x, y + w * 0.5],
        [x, y + w * 0.5 + h],
        [x - w, y + h],
      ],
      '#7871d8',
    );
    path(
      [
        [x + w, y],
        [x, y + w * 0.5],
        [x, y + w * 0.5 + h],
        [x + w, y + h],
      ],
      '#3e387f',
    );
    path(
      [
        [x - w, y],
        [x, y - w * 0.5],
        [x + w, y],
        [x, y + w * 0.5],
      ],
      '#b6b4ff',
    );
  }
  if (id === 'isometric-lattice' || id === 'voxel-art') {
    for (let j = -18; j <= 18; j++)
      for (let i = -25; i <= 25; i++) {
        const x = 210 + i * 18;
        if ((j + i) % 2 !== 0) continue;
        const y = 104 + 9 * j;
        if (id === 'voxel-art' && Math.abs(i) + Math.abs(j) > 8) continue;
        const h =
          id === 'voxel-art'
            ? 10 + Math.floor(Math.max(0, 4 - (i * i + j * j) * 0.12)) * (detail ?? 16)
            : 16 + rand() * (detail ?? 39);
        cube(x, y - h, 18, h);
      }
  } else if (id === 'truchet-tiles') {
    ctx.lineWidth = detail ?? 14;
    for (let i = -7; i < 18; i++)
      for (let j = -6; j < 11; j++) {
        ctx.save();
        ctx.translate(i * 41 + 3, j * 41 + 11);
        if (rand() > 0.5) ctx.rotate(Math.PI / 2);
        ctx.strokeStyle = rand() < 0.45 ? peach : pale;
        ctx.beginPath();
        ctx.arc(-20.5, -20.5, 20.5, 0, tau / 4);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(20.5, 20.5, 20.5, Math.PI, tau * 0.75);
        ctx.stroke();
        ctx.restore();
      }
  } else if (id === 'op-art' || id === 'marbling' || id === 'topographic-contours') {
    if (id === 'topographic-contours') {
      for (let i = 1; i < 48; i++) {
        path(
          many(201, (j) => {
            const a = (j * tau) / 200,
              r = i * 7 + Math.sin(a * (detail ?? 4) + i * 0.2) * i * 0.5 + 7 * Math.cos(a * 2);
            return [210 + 1.7 * r * Math.cos(a), 90 + r * Math.sin(a)];
          }),
          teal,
          i % 5 === 0 ? 2 : 0.7,
        );
      }
    } else
      for (let i = -40; i < 72; i++) {
        path(
          many(161, (j) => {
            let x = j * 5 - 190;
            return [
              x,
              i * 8 + (detail ?? 34) * Math.sin(x * 0.027 + i * 0.18) + 11 * Math.cos(x * 0.043 - i * 0.24),
            ];
          }),
          id === 'op-art' ? pale : [peach, '#f5c5ff', '#7556c7'][Math.abs(i % 3)],
          id === 'op-art' ? 4 : 5 + 4 * Math.cos(i * 0.42),
        );
      }
  } else if (id === 'radial-repetition' || id === 'kaleidoscopic-symmetry') {
    ctx.translate(210, 95);
    const n = detail ?? (id === 'radial-repetition' ? 42 : 15);
    for (let j = 5; j > 0; j--)
      for (let i = 0; i < n; i++) {
        ctx.rotate(tau / n);
        const r = j * 26;
        path(
          [
            [0, 6],
            [r * 0.125, r * 0.72],
            [0, r],
            [-r * (id === 'kaleidoscopic-symmetry' ? 0.125 : 0.08), r * 0.72],
          ],
          ['', teal, bg, pale, peach, '#8c4571'][j],
        );
        dot(0, r * 0.94, 1.2, bg);
      }
  } else if (id === 'voronoi-pattern') {
    const seeds = many(detail ?? 64, () => [rand() * 580 - 80, rand() * 340 - 75, rand()]);
    for (let x = -100; x < 530; x += 3)
      for (let y = -66; y < 260; y += 3) {
        let first = Infinity,
          second = Infinity,
          a;
        for (const [xx, yy, v] of seeds) {
          const d = (xx - x) ** 2 + (yy - y) ** 2;
          if (d < first) {
            second = first;
            first = d;
            a = v;
          } else second = Math.min(second, d);
        }
        if (second - first > 130) rect(x, y, 3.2, 3.2, [peach, teal, pale, '#7586bb'][Math.floor(a * 4)]);
      }
  } else if (id === 'seamless-repeat') {
    for (let i = -7; i < 15; i++)
      for (let j = -4; j < 9; j++) {
        ctx.save();
        ctx.translate(i * 50 + (j % 2) * 25, 45 * j);
        ctx.rotate((i % 2) * 0.65);
        for (let a = 0; a < (detail ?? 6); a++) {
          ctx.rotate(tau / (detail ?? 6));
          dot(0, 10, 3, j % 2 ? peach : teal, 8);
        }
        dot(0, 0, 4, pale);
        ctx.restore();
      }
  } else {
    // A lit torus lets different mark-making techniques be compared on the same volume.
    const print = c.art === 'print',
      size = detail ?? (print ? 4 : 6);
    const paper = id === 'cyanotype' ? '#143fa3' : print ? '#f5dfb9' : bg;
    const ink = id === 'cyanotype' ? '#faf2d8' : '#211c38';
    rect(-200, -110, 820, 410, paper);
    const angle = phase * tau + 0.34;
    const lightX = Math.sin(angle),
      lightY = Math.cos(angle);
    // Keep the original dither grid aligned as the light moves across the surface.
    const startX = -154 + size * Math.floor(152 / size);
    const startY = -88 + size * Math.floor(88 / size);
    let error = 0;
    for (let y = startY; y < 198; y += size)
      for (let x = startX; x < 428; x += size) {
        const X = (x - 210) / 105,
          Y = (y - 95) / 68;
        const u = 0.9 * X - 0.46 * Y,
          v = 0.46 * X + 0.9 * Y,
          r = Math.hypot(u, v);
        const z = Math.sqrt(0.4 ** 2 - (r - 0.85) ** 2);
        let a = Number.isNaN(z)
          ? 0
          : 0.48 + 0.37 * (z * 1.95 - (((lightX * u + lightY * v) * (r - 0.85)) / r) * 2);
        if (id === 'glyph-field') a = 0.45 + 0.4 * Math.sin(x * 0.04 + Math.cos(y * 0.07 + angle) - angle);
        if (!a) continue;
        a = Math.max(0.08, Math.min(1, (a - 0.54) * contrast + 0.54));
        const tone = 'hsl(' + (150 + y * 0.34) + ' 83% ' + a * 72 + '%)';
        switch (id) {
          case 'braille-graphics':
          case 'ascii-art':
          case 'block-characters':
          case 'glyph-field': {
            const ramp =
              { 'braille-graphics': '⠁⠃⠇⠏⠟⠿⡿⣿', 'block-characters': '░▒▓█', 'glyph-field': '✳×○/·+◆' }[id] ||
              '.:-=+*#%@';
            label(ramp[Math.floor(a * (ramp.length - 0.01))], x, y, tone, size * 1.32, 'center', 'monospace');
            break;
          }
          case 'led-matrix':
            dot(x, y, size * 0.41, tone);
            break;
          case 'hexagonal-mosaic':
            path(
              many(6, (i) => [
                x * 0.87 + 26 + size * 0.54 * Math.cos((i * tau) / 6),
                y + size * 0.54 * Math.sin((i * tau) / 6) + ((x + 154) % (size * 2) === 0 ? 0 : size / 2),
              ]),
              tone,
            );
            break;
          case 'pixel-art':
            rect(x, y, size, size, 'hsl(185 68% ' + Math.round(a * 5) * 14 + '%)');
            break;
          case 'pixel-sorting':
            rect(x, y, rand() * 35 + 5, size, tone);
            break;
          case 'ordered-dithering':
            if (
              a >
              [
                [0, 0.5],
                [0.75, 0.25],
              ][((x + 154) / size) % 2][((y + 88) / size) % 2]
            )
              rect(x, y, size, size, ink);
            break;
          case 'error-diffusion': {
            const fill = a + error > 0.5;
            if (fill) rect(x, y, size, size, ink);
            error = (error + a - Number(fill)) * 0.98;
            break;
          }
          case 'duotone':
            rect(
              x,
              y,
              size,
              size,
              'rgb(' + (40 + 210 * a) + ' ' + (20 + 137 * a) + ' ' + (101 - 40 * a) + ')',
            );
            break;
          case 'risograph':
            dot(x + offset, y - 2, a * size * 0.75, '#fa3264bf');
            dot(x - offset, y + 2, size * 0.75 * (1 - a * 0.7), '#3568bfca');
            break;
          case 'engraving':
            path(
              [
                [x, y],
                [x - (6 * v) / r, y + (5 * u) / r],
              ],
              ink,
              a * 2.4,
            );
            break;
          case 'crosshatching':
            path(
              [
                [x, y],
                [x + 4, y + 4],
              ],
              ink,
              a * 1.5,
            );
            if (a > 0.65)
              path(
                [
                  [x + 4, y],
                  [x, y + 4],
                ],
                ink,
                1,
              );
            break;
          case 'screen-print':
            rect(x, y, size, size, a > 0.83 ? peach : a > 0.62 ? '#36958f' : ink);
            break;
          default:
            dot(x, y, a * size * 0.66, ink);
        }
      }
  }
  ctx.restore();
}
