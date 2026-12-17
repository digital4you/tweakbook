import { lab, range as R, seq } from './core.js';
import { patternArt } from '../patterns.js';
const motifs = {
  'voxel-art': ['Step height', 4, 24, 16, 'Stacking taller layers reveals the stepped silhouette.'],
  'isometric-lattice': [
    'Height variation',
    1,
    72,
    38,
    'The sloping grid axes stay parallel at every height.',
  ],
  'truchet-tiles': [
    'Line weight',
    2,
    31,
    14,
    'Each quarter circle meets a neighboring arc at the midpoint of an edge.',
  ],
  'topographic-contours': ['Lobes', 1, 11, 4, 'Closely spaced contours suggest steeper slopes.'],
  marbling: [
    'Wave amplitude',
    0,
    64,
    34,
    'A shared warp carries different pigment bands along the same flow.',
  ],
  'op-art': [
    'Wave amplitude',
    0,
    64,
    34,
    'Repeated light and dark edges seem to ripple where their spacing changes.',
  ],
  'kaleidoscopic-symmetry': [
    'Mirror sectors',
    3,
    28,
    12,
    'A symmetric wedge repeats around a common center.',
  ],
  'radial-repetition': [
    'Rays',
    5,
    64,
    35,
    'Every ray turns by one full revolution divided by the ray count.',
  ],
  'voronoi-pattern': [
    'Seed count',
    12,
    132,
    64,
    'Borders mark places where two seeds are about equally close.',
  ],
  'seamless-repeat': ['Petals', 2, 12, 6, 'Staggered rows let the flowers continue beyond the edge.'],
};
for (const [id, [name, min, max, start, note]] of Object.entries(motifs)) {
  lab(id, [R('Scale', 80, 180, 100, '%'), R(name, min, max, start)], (g, value, detail) => {
    paint(g, id, value, detail);
    return note;
  });
}
function paint(g, id, value, detail, print = false, contrast = 100, offset = 3, phase = 0) {
  patternArt({
    ctx: g.ctx,
    c: { id, art: print ? 'print' : 'grid' },
    rect: g.r,
    path: (pts, f, w = 0) => g.p(pts, f, w),
    dot: g.d,
    rand: g.rand,
    label: (s, x, y, f, n, align, font) => g.txt(s, x, y, f, n, align, 400, font),
    gradient: g.grad,
    many: seq,
    value,
    detail,
    contrast: contrast / 100,
    offset,
    phase,
  });
}
for (const [
  i,
  id,
] of 'ascii-art braille-graphics block-characters pixel-art led-matrix hexagonal-mosaic pixel-sorting glyph-field halftone ordered-dithering error-diffusion risograph crosshatching engraving cyanotype duotone screen-print'
  .split(' ')
  .entries()) {
  const print = i >= 8,
    fields = [R('Grid spacing', 3, 12, print ? 4 : 6, 'px'), R('Tonal contrast', 15, 210, 100, '%')];
  if (id === 'risograph') fields.push(R('Plate offset', 0, 12, 3, 'px'));
  lab(
    id,
    fields,
    (g, spacing, contrast, ...rest) => {
      const phase = rest.at(-2);
      paint(g, id, 100, spacing, print, contrast, id === 'risograph' ? rest[0] : 3, phase);
      return [
        'Character density encodes brightness. Increase grid spacing to inspect individual characters.',
        'A single cell carries up to eight dots. Fewer raised dots produce darker values.',
        'Shaded blocks switch between a small set of character densities.',
        'Each square snaps to one of a few lightness levels.',
        'Dark gaps separate neighboring points of light.',
        'Every other column shifts by half a cell.',
        'Long horizontal marks approximate the streaks produced by sorting pixel runs.',
        'Changes in the underlying wave select different symbols across the grid.',
        'Ink coverage varies with dot radius while spacing stays fixed.',
        'A repeating two-by-two threshold matrix selects which cells receive ink.',
        'Each binary decision passes most of its rounding error to the next sample.',
        'Where two translucent ink layers overlap, a third color appears.',
        'Darker regions add strokes in the second direction.',
        'The strokes turn with the curved surface.',
        'Pale marks build the silhouette against a deep blue ground.',
        'Every value mixes the same two inks in different proportions.',
        'Three fixed inks separate the continuous shading into distinct shapes.',
      ][i];
    },
    8200,
  );
}
