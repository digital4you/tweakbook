// Positions in a 660-unit-wide view of each original sheet. Blank cells are skipped.
// The originals stay intact. Each window shows one illustration with its labels.
const grids = [
  [
    1,
    18,
    94,
    128.4,
    96,
    110,
    56,
    [
      '- gpu-particles modular-emitters',
      'flipbook-textures soft-particles fluid-simulation',
      'smoke-and-fire impact-effects screen-space-effects',
      'rigid-body-dynamics vehicle-suspension soft-body-dynamics',
      'structural-destruction fracture debris',
    ],
  ],
  [
    2,
    20,
    76,
    106.1,
    72.6,
    89,
    42,
    [
      'skeletal-animation control-rig inverse-kinematics full-body-ik',
      '- motion-matching - blend-space',
      '- root-motion motion-warping retargeting',
      'procedural-animation additive-animation ragdoll-physics -',
      '- blend-shapes - -',
      'cloth-simulation hair-grooming - secondary-motion',
    ],
  ],
  [
    5,
    15,
    81,
    162,
    71.2,
    143,
    45,
    [
      '- vertex-wind pivot-painting grass-interaction',
      '- - foliage-translucency -',
      'alpha-to-coverage - procedural-scattering biome-transitions',
      'ground-cover - terrain-blending -',
    ],
  ],
  [
    6,
    20,
    72,
    159.5,
    104.2,
    140,
    49,
    [
      'fft-ocean refraction foam',
      '- - -',
      'shoreline-waves depth-based-water-color ripples',
      'flow-maps underwater-fog wet-surfaces',
    ],
  ],
  [
    7,
    20,
    81,
    127.7,
    73,
    109,
    35,
    [
      '- rayleigh-scattering mie-scattering -',
      'height-fog - volumetric-fog -',
      'light-shafts - volumetric-clouds cloud-shadows',
      '- - - weather-transitions',
      '- - - heat-shimmer',
    ],
  ],
  [
    10,
    16,
    83,
    162,
    74,
    142,
    36,
    [
      'hardware-ray-tracing - bounding-volume-hierarchy -',
      '- - - -',
      'caustics path-tracing importance-sampling blue-noise',
      'denoising - - -',
    ],
  ],
  [
    11,
    17,
    83,
    162,
    73.8,
    69,
    35,
    [
      'screen-space-reflections - - hybrid-reflections',
      'reflection-probes - box-projection -',
      'planar-reflections ray-traced-reflections - -',
      '- - specular-anti-aliasing -',
    ],
  ],
  [
    12,
    14,
    87,
    108.2,
    73.4,
    91,
    38,
    [
      'shadow-mapping cascaded-shadow-maps - -',
      'percentage-closer-filtering contact-hardening contact-shadows -',
      '- - - -',
      'shadow-bias ambient-occlusion - -',
      'screen-space-ambient-occlusion - - -',
    ],
  ],
];
export const windows = {};
for (const [sheet, x0, y0, dx, dy, w, h, columns] of grids) {
  columns.forEach((col, i) =>
    col.split(' ').forEach((id, j) => {
      if (id !== '-') windows[id] = { sheet, x: x0 + dx * i, y: y0 + dy * j, w, h };
    }),
  );
}

export const illustrated = new Set(
  (
    'coyote-time progressive-disclosure debouncing rule-of-thirds agent-tree squash-and-stretch ' +
    'fresnel-effect visual-hierarchy spring-motion trace-waterfall adsr-envelope gerstner-waves small-multiples ' +
    'idempotency type-scale particle-systems scene-graph aerial-perspective complementary-colors few-shot-prompting ' +
    'approval-gate negative-space three-act-structure three-point-lighting level-of-detail frequency-masking ' +
    'asymmetrical-balance gestalt-proximity gestalt-similarity modular-grid closure leading tracking kerning ' +
    'color-temperature analogous-colors chroma-hierarchy value-grouping design-tokens visible-focus ' +
    'optimistic-ui perceived-latency tool-call-card agent-handoff change-preview task-timeline ' +
    'easing-curve path-animation staggered-motion animation-timeline ' +
    'border-beam liquid-metal voice-reactive-ring motion-vectors multisample-anti-aliasing ' +
    'scatterplot slope-chart histogram heatmap transient harmonic-series ' +
    'depth-of-field bokeh color-grading input-buffering variable-jump-height finite-state-machine ' +
    'exponential-backoff binary-search optimistic-concurrency'
  ).split(' '),
);
export const hasFigure = (c) => illustrated.has(c.id) || !!windows[c.id] || c.area === 'styles';
