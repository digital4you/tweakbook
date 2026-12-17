import { series, percent, px, R, gold, blue, white } from './series.js';
const blend = series(
  'render',
  'Blend modes',
  'What happens where the upper layer crosses the brightest and darkest bands?',
);
for (const [mode, definition, action] of [
  ['Multiply', 'Multiply blending multiplies the brightness of matching color channels, darkening overlaps like layers of ink. White leaves the base unchanged.', 'Use white as neutral and tint the shadows.'],
  [
    'Screen',
    'Multiplying inverted channels and inverting again brightens the overlap.',
    'Composite a light pass over the base with black as neutral.',
  ],
  [
    'Overlay',
    'Overlay blending darkens dark parts of the base and brightens light parts according to the top layer, increasing contrast.',
    'Strengthen local contrast while retaining the base pattern.',
  ],
  [
    'Darken',
    'Darken blending keeps the lower value in each color channel from two layers, letting darker details show through.',
    'Keep only channel values that darken the backdrop.',
  ],
  [
    'Lighten',
    'Lighten blending keeps the brighter value of each color channel from two layers. The result can combine colors from both.',
    'Compare channels independently to reveal lighter strokes.',
  ],
  [
    'Color dodge',
    'Color dodge uses bright areas of the upper layer to brighten the layer below, pushing highlights toward white.',
    'Build a highlight slowly and inspect clipped colors.',
  ],
  [
    'Color burn',
    'The source deepens darker tones through an inverted division.',
    'Darken the overlap and inspect where detail collapses.',
  ],
  [
    'Hard light',
    'Hard light uses the brightness of the top layer to decide whether to darken or lighten the base, producing a strong contrast effect.',
    'Vary the source across middle gray to reveal the changeover.',
  ],
  [
    'Soft light',
    'A gentler source-dependent curve changes the base contrast.',
    'Model soft illumination while preserving fine tonal detail.',
  ],
  [
    'Difference',
    'Difference blending displays the absolute difference between matching color channels. Identical pixels become black, making misalignment easy to spot.',
    'Align layers and look for black where pixels match.',
  ],
  [
    'Exclusion',
    'Exclusion blending reverses colors under a white layer and leaves them unchanged under black, with gentler midtone contrast than difference blending.',
    'Compare a midtone overlap against pure white inversion.',
  ],
  [
    'Luminosity',
    'The source supplies luminosity while the backdrop contributes hue and saturation.',
    'Transfer a brightness pattern while retaining base colors.',
  ],
]) {
  const op = mode.toLowerCase().replaceAll(' ', '-');
  blend(
    mode + ' blending',
    definition,
    action,
    [percent('Layer opacity', 82), R('Source hue', 0, 359, 28, '°')],
    (g, a, h) => {
      for (let j = 0; j < 8; j++)
        g.r(26 + 46 * j, 20, 46, 149, 'hsl(' + (225 - j * 8) + ' 55% ' + (10 + 11 * j) + '%)');
      g.ctx.globalCompositeOperation = op;
      g.ctx.globalAlpha = a / 100;
      const color = (l) => 'hsl(' + h + ' 94% ' + l + '%)';
      g.d(210, 94, 151, g.grad(0, 28, 0, 158, color(19), color(55), color(92)), 65);
      return 'The ellipse is composited at ' + a + '% over eight reference tones. ' + action;
    },
  );
}
const comp = series(
  'render',
  'Alpha compositing',
  'Can you predict which part survives when the two shapes separate?',
);
for (const [op, title, rule, goal] of [
  [
    'source-over',
    'Source over',
    'Source-over draws the new layer on top. Opaque pixels hide the old image, while translucent pixels let some of it show through.',
    'Lay the warm disc over the blue plate.',
  ],
  [
    'destination-over',
    'Destination over',
    'Destination-over places the new layer behind the existing image, filling transparent areas without covering opaque foreground pixels.',
    'Preserve foreground coverage when filling the background.',
  ],
  [
    'source-in',
    'Source in',
    'Source-in keeps the new drawing only where the existing layer has opacity. It can fill the shape of text with a photograph.',
    'Clip the disc to the existing plate.',
  ],
  [
    'destination-in',
    'Destination in',
    'Destination-in uses the new shape as a mask for the existing image. Only the covered part of the existing image remains visible.',
    'Keep only the plate inside the disc.',
  ],
  [
    'source-out',
    'Source out',
    'Source-out keeps the new image where the existing layer is transparent, cutting out the part that overlaps opaque content.',
    'Exclude the plate from the disc.',
  ],
  [
    'destination-out',
    'Destination out',
    'Destination-out uses a new shape as an eraser. Opaque parts of the shape remove existing pixels and translucent parts erase them partially.',
    'Cut a circular hole from the plate.',
  ],
  [
    'source-atop',
    'Source atop',
    'New color appears inside the destination without extending its coverage.',
    'Recolor only the overlap on the plate.',
  ],
  [
    'destination-atop',
    'Destination atop',
    'Destination-atop keeps the existing image in front within the new layer’s footprint and shows the new image through its transparent areas.',
    'Preserve plate color inside the new disc and show the uncovered disc.',
  ],
  [
    'xor',
    'Exclusive compositing',
    'Exclusive compositing keeps the parts covered by only one of two opaque shapes and removes their shared area.',
    'Punch out the intersection and retain both outer regions.',
  ],
  [
    'lighter',
    'Additive compositing',
    'Premultiplied color contributions accumulate up to the channel limit.',
    'Add the light contributions and inspect saturated pixels.',
  ],
  [
    'copy',
    'Copy compositing',
    'Copy compositing replaces the existing drawing with the new source, clearing earlier pixels even where the source is transparent.',
    'Replace the buffer with the source and clear unaffected pixels.',
  ],
  [
    'clear',
    'Scissor rectangle',
    'A scissor rectangle limits drawing to a rectangular region. Pixels outside it stay unchanged even when a shape extends past the boundary.',
    'Limit drawing to a moving rectangular window.',
  ],
]) {
  const scissor = op === 'clear';
  comp(
    title,
    rule,
    goal,
    scissor
      ? [px('Scissor center X', 110, 310, 210), px('Scissor width', 48, 200, 128)]
      : [px('Disc center X', 110, 320, 242), px('Disc radius', 38, 81, 66)],
    (g, x, r) => {
      const ctx = g.ctx;
      const checks = () => {
        for (let j = 0; j < 10; j++)
          for (let i = 0; i < 21; i++) g.r(i * 20, j * 20, 20, 20, (i + j) % 2 ? '#172039' : '#212b43');
      };
      ctx.clearRect(0, 0, 420, 190);
      if (scissor) {
        checks();
        g.r(79, 31, 172, 128, g.grad(100, 25, 219, 149, blue, '#3259db'), 16);
        const sx = x - r / 2,
          sy = 42,
          sh = 106;
        ctx.save();
        ctx.beginPath();
        ctx.rect(sx, sy, r, sh);
        ctx.clip();
        g.d(242, 95, 66, g.grad(242, 29, 242, 161, gold, '#e14b6b'));
        ctx.restore();
        g.p(
          [
            [sx, sy],
            [sx + r, sy],
            [sx + r, sy + sh],
            [sx, sy + sh],
            [sx, sy],
          ],
          white,
          1.5,
          [5, 4],
        );
        return 'Only pixels inside the dashed scissor rectangle are updated; the blue plate and checks outside stay unchanged while the orange disc is clipped.';
      }
      g.r(79, 31, 172, 128, g.grad(100, 25, 219, 149, blue, '#3259db'), 16);
      ctx.globalCompositeOperation = op;
      g.d(x, 95, r, g.grad(x, 95 - r, x, 95 + r, gold, '#e14b6b'));
      ctx.globalCompositeOperation = 'destination-over';
      checks();
      return 'Blue is the existing destination. Orange is the new source. Checks indicate transparency.';
    },
  );
}
