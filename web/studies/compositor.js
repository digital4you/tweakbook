import { series, percent, px, R, gold, blue } from './series.js';
const blend = series(
  'render',
  'Blend modes',
  'What happens where the upper layer crosses the brightest and darkest bands?',
);
for (const [mode, definition, action] of [
  ['Multiply', 'Channel products darken overlapping paint.', 'Use white as neutral and tint the shadows.'],
  [
    'Screen',
    'Multiplying inverted channels and inverting again brightens the overlap.',
    'Composite a light pass over the base with black as neutral.',
  ],
  [
    'Overlay',
    'A dark base multiplies while a light base screens.',
    'Strengthen local contrast while retaining the base pattern.',
  ],
  [
    'Darken',
    'Each output channel takes the smaller input.',
    'Keep only channel values that darken the backdrop.',
  ],
  [
    'Lighten',
    'Each output channel takes the larger input.',
    'Compare channels independently to reveal lighter strokes.',
  ],
  [
    'Color dodge',
    'A bright source raises base values sharply toward white.',
    'Build a highlight slowly and inspect clipped colors.',
  ],
  [
    'Color burn',
    'The source deepens darker tones through an inverted division.',
    'Darken the overlap and inspect where detail collapses.',
  ],
  [
    'Hard light',
    'The upper layer selects between multiply and screen.',
    'Vary the source across middle gray to reveal the changeover.',
  ],
  [
    'Soft light',
    'A gentler source-dependent curve changes the base contrast.',
    'Model soft illumination while preserving fine tonal detail.',
  ],
  [
    'Difference',
    'Absolute channel differences reveal where layers disagree.',
    'Align layers and look for black where pixels match.',
  ],
  [
    'Exclusion',
    'A sum minus twice the product produces a softer inversion.',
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
    'New paint covers existing pixels according to opacity.',
    'Lay the warm disc over the blue plate.',
  ],
  [
    'destination-over',
    'Destination over',
    'The new layer sits behind existing pixels.',
    'Preserve foreground coverage when filling the background.',
  ],
  [
    'source-in',
    'Source in',
    'The destination alpha masks the incoming layer.',
    'Clip the disc to the existing plate.',
  ],
  [
    'destination-in',
    'Destination in',
    'Incoming alpha masks what is already drawn.',
    'Keep only the plate inside the disc.',
  ],
  [
    'source-out',
    'Source out',
    'Incoming pixels survive outside existing coverage.',
    'Exclude the plate from the disc.',
  ],
  [
    'destination-out',
    'Destination out',
    'Source coverage erases the destination.',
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
    'The destination is restricted to the new source footprint.',
    'Preserve plate color inside the new disc and show the uncovered disc.',
  ],
  [
    'xor',
    'Exclusive compositing',
    'Opaque overlap cancels while single coverage remains.',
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
    'A new drawing operation replaces the previous surface.',
    'Replace the buffer with the source and clear unaffected pixels.',
  ],
  [
    'clear',
    'Scissor rectangle',
    'A rectangular boundary limits which pixels can be changed.',
    'Limit drawing to a moving rectangular window.',
  ],
]) {
  comp(title, rule, goal, [px('Disc center X', 110, 320, 242), px('Disc radius', 38, 81, 66)], (g, x, r) => {
    const ctx = g.ctx;
    ctx.clearRect(0, 0, 420, 190);
    if (op === 'clear') {
      ctx.beginPath();
      ctx.rect(x - r, 24, 2 * r, 140);
      ctx.clip();
    }
    g.r(79, 31, 172, 128, g.grad(100, 25, 219, 149, blue, '#3259db'), 16);
    if (op !== 'clear') ctx.globalCompositeOperation = op;
    g.d(x, 95, r, g.grad(x, 95 - r, x, 95 + r, gold, '#e14b6b'));
    ctx.globalCompositeOperation = 'destination-over';
    for (let j = 0; j < 10; j++)
      for (let i = 0; i < 21; i++) g.r(i * 20, j * 20, 20, 20, (i + j) % 2 ? '#172039' : '#212b43');
    return 'Blue is the existing destination. Orange is the new source. Checks indicate transparency.';
  });
}
