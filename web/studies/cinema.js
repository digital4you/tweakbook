import { series, P, R, seq, tau } from './series.js';
const { sin, cos, PI } = Math;
// Local origin is the eye. The figure measures 126 units from crown to heel.
function traveller(g, x, y, s, facing = 1, coat = '#ed7757', walk = 0) {
  const c = g.ctx;
  c.save();
  c.translate(x, y);
  c.scale(s * facing, s);
  const night = '#201f3c',
    shadow = '#3a2841',
    skin = '#ffb586';
  for (const i of [-1, 1]) {
    const foot = i * (6 + walk * 10);
    g.p(
      [
        [i * 5, 57],
        [i * 5, 81],
        [foot, 106],
      ],
      i === 1 ? night : shadow,
      9,
    );
    g.r(foot - 5, 103, 15, 7, night, 2);
  }
  g.r(-19, 14, 24, 36, shadow, 8);
  g.r(-5, 4, 10, 14, skin);
  g.p(
    [
      [-11, 13],
      [8, 11],
      [15, 25],
      [12, 60],
      [-16, 60],
      [-13, 23],
    ],
    coat,
    0,
  );
  g.p(
    [
      [-5, 23],
      [-8 + walk * 8, 40],
      [walk * 13 - 4, 56],
    ],
    '#b74c50',
    8,
  );
  g.d(walk * 13 - 4, 56, 3.8, skin);
  g.d(-1, -1, 10, skin, 13);
  g.p(
    [
      [7, -3],
      [12, 3],
      [7, 3],
    ],
    skin,
    0,
  );
  g.d(-5, -5, 9, night, 11);
  g.r(-6, -14, 16, 8, night, 4);
  g.d(-3, 2, 2.8, skin, 3.6);
  g.d(5, 0.1, 0.95, night, 1.3);
  g.p(
    [
      [3, -3],
      [7, -3],
    ],
    shadow,
    0.85,
  );
  g.p(
    [
      [5, 6],
      [8, 5.5],
    ],
    shadow,
    0.6,
  );
  g.r(-12, 10, 23, 5, '#ffcb72', 2);
  c.restore();
}
function scene(
  g,
  {
    x = 180,
    y = 52,
    size = 1,
    dx = 0,
    dy = 0,
    zoom = 1,
    parallax = 0,
    lift = 0,
    angle = 0,
    peers = 0,
    near = 0,
    walk = 0,
    dusk = 0,
    mask = false,
  },
) {
  const c = g.ctx;
  g.r(
    0,
    0,
    420,
    190,
    g.grad(0, 0, 0, 185, ...(dusk ? ['#24215c', '#ba679c', '#ffb787'] : ['#465fa1', '#f3a393', '#ffdc9e'])),
  );
  c.save();
  c.translate(210, 95);
  c.rotate(angle);
  c.save();
  c.scale(zoom, zoom);
  c.translate(-210, -95);
  const horizon = 125 + dy;
  g.glow(302 + dx, horizon - 57, 82, '#ff9e6660');
  g.d(302 + dx, horizon - 57, 26, '#fff0b2');
  for (let i = 0; i < 3; i++) {
    const offset = dx + parallax * (0.2 + i * 0.35);
    const base = horizon - 13 + i * 14 + lift * (0.3 + i * 0.26);
    const points = seq(61, (j) => {
      const X = j * 21 - 420,
        u = X - offset;
      return [X, base + 17 * sin(u / 43 + i) + 8 * cos(u / 17 + i * 5) - 4.5 - 4.5 * sin(u / 7.3 + i * 2.1)];
    });
    g.p([[-420, 540], ...points, [850, 540]], ['#925883', '#58396e', '#322c55'][i], 0);
  }
  g.p(
    [
      [-460, horizon + 40 + lift],
      [900, horizon + 8 + lift],
      [900, 540],
      [-460, 540],
    ],
    '#251f42',
    0,
  );
  c.restore();
  c.translate(-210, -95);
  if (peers > 0) traveller(g, x + 100 * size, y + 4 * size, size * 0.96, -1, '#4babc4');
  if (peers > 1) traveller(g, x - 88 * size, y - 8 * size, size * 1.08, 1, '#9382c5');
  traveller(g, x, y, size, 1, '#f37b57', walk);
  if (near) traveller(g, near, 78, 4, -1, '#282744');
  if (mask) g.r(dx + parallax * 2.2 + 260, -310, 137, 880, '#191932', 16);
  c.restore();
}
const shot = series(
  'photo',
  'Shot composition',
  'What information about the surroundings survives the crop?',
);
for (const [title, def, apply, y, s, x, peers = 0, shoulder = false] of [
  [
    'Extreme wide shot',
    'An extreme wide shot gives most of the frame to the setting. A tiny figure in a large landscape makes distance and scale easy to judge.',
    'Make the landscape dominant while keeping the traveler visible.',
    136,
    0.25,
    125,
  ],
  [
    'Wide shot',
    'A complete figure shares the frame with meaningful surroundings.',
    'Leave enough space to show where the subject can move.',
    85,
    0.69,
    147,
  ],
  [
    'Full shot',
    'A full shot frames a subject from head to toe so the viewer can read posture, clothing and movement together.',
    'Keep the feet and crown just inside the frame.',
    36,
    1.32,
    200,
  ],
  [
    'Cowboy shot',
    'A cowboy shot frames a person from around mid-thigh up, keeping their hands and face visible in the same composition.',
    'Frame the hands in relation to the waist and retain headroom.',
    44,
    1.99,
    185,
  ],
  [
    'Medium shot',
    'A medium shot usually frames a person from the waist up, showing facial expression and hand gestures together.',
    'Place the bottom edge near the waist.',
    52,
    2.45,
    162,
  ],
  [
    'Medium close-up',
    'A medium close-up frames a person from the chest up so the face dominates while posture and a little setting remain visible.',
    'Keep the shoulders visible beneath the face.',
    62,
    3.6,
    194,
  ],
  [
    'Close-up',
    'A face fills much of the frame to emphasize a reaction.',
    'Let expression dominate while retaining the contour of the head.',
    101,
    6,
    188,
  ],
  [
    'Extreme close-up',
    'A tight crop isolates a single expressive detail.',
    'Place the eyes near the center and crop beyond the face.',
    100,
    19,
    109,
  ],
  [
    'Two shot',
    'Two subjects in one frame reveal a spatial relationship.',
    'Keep both faces legible and preserve the space between them.',
    52,
    1.56,
    131,
    1,
  ],
  [
    'Three shot',
    'Three participants form a group with a readable center.',
    'Keep silhouettes separated and show who occupies the center.',
    47,
    1.41,
    196,
    2,
  ],
  [
    'Over-the-shoulder shot',
    'An over-the-shoulder shot frames one person past another person’s shoulder, establishing who is listening and where each person stands.',
    'Place a partial listener at the edge and preserve a clear view of the speaker.',
    61,
    3.28,
    155,
    0,
    true,
  ],
  [
    'Dirty single',
    'A sliver of another person places an isolated subject within a conversation.',
    'Let the other participant barely intrude at the edge of the frame.',
    80,
    4.5,
    180,
    0,
    true,
  ],
]) {
  shot(
    title,
    def,
    apply,
    [R('Horizontal shift', -34, 34, 0, 'px'), R('Headroom shift', -10, 10, 0, 'px')],
    (g, a, b) => {
      scene(g, {
        x: x + a,
        y: y + b,
        size: s,
        peers,
        near: shoulder ? (title === 'Dirty single' ? 450 : 360) : 0,
      });
      return 'Eye position at ' + Math.round(x + a + 5 * s) + ', ' + Math.round(y + b + 0.1 * s) + '. ' + apply;
    },
  );
}
const movement = series('photo', 'Camera movement', 'Which layer moves fastest near the edge of the frame?');
for (const [title, def, apply, motion] of [
  [
    'Camera pan',
    'A pan turns the camera left or right from a fixed position. It follows a subject or reveals a new part of the scene.',
    'Simulate a short pan with one shared horizontal offset.',
    (u) => ({ x: 250 - 145 * u, dx: 70 - 145 * u }),
  ],
  [
    'Camera tilt',
    'A tilt pivots the camera up or down from one position, revealing height or directing attention from one level to another.',
    'Follow a vertical subject with a uniform shift across depth layers.',
    (u) => ({ y: 111 - 125 * u, dy: 59 - 125 * u }),
  ],
  [
    'Truck shot',
    'Moving the camera sideways creates depth-dependent parallax.',
    'Move the nearest objects faster than the hills.',
    (u) => ({ x: 260 - 178 * u, parallax: 60 - 125 * u, mask: true }),
  ],
  [
    'Pedestal shot',
    'Raising the camera changes vertical relationships at different distances.',
    'Move foreground objects farther down the frame than the horizon.',
    (u) => ({ y: 20 + 67 * u, lift: -20 + 38 * u }),
  ],
  [
    'Dolly in',
    'Approaching a subject increases its apparent size faster than the background.',
    'Push toward the face and preserve a slower background enlargement.',
    (u) => ({ size: 1 / (1 - 0.77 * u), zoom: 1 + 0.24 * u, y: 43 + 34 * u }),
  ],
  [
    'Dolly out',
    'A dolly out moves the camera away from the subject, making it smaller in the frame and revealing more of its surroundings.',
    'Pull back until the whole figure fits inside the landscape.',
    (u) => ({ size: 3.8 / (1 + 4 * u), zoom: 1.35 - 0.35 * u, y: 70 - 18 * u }),
  ],
  [
    'Zoom shot',
    'An optical zoom enlarges near and far image features by the same factor.',
    'Keep perspective fixed and scale the composition around the center.',
    (u) => ({
      zoom: 1 + 1.6 * u,
      size: 1 + 1.6 * u,
      x: 210 - 25 * (1 + 1.6 * u),
      y: 95 - 19 * (1 + 1.6 * u),
    }),
  ],
  [
    'Dolly zoom',
    'An opposing change in focal length holds subject size while the background shifts.',
    'Lock the face in place and expand the background around it.',
    (u) => ({ size: 2.3, x: 208, y: 57, zoom: 1 + 0.96 * u }),
  ],
  [
    'Tracking shot',
    'A camera moving with a subject can keep it in nearly the same position.',
    'Track the walker and let scenery flow behind them.',
    (u) => ({ x: 179, y: 49 + 3 * cos(12 * PI * u), parallax: 130 - 300 * u, walk: sin(6 * PI * u) }),
  ],
  [
    'Whip pan',
    'A whip pan turns the camera so quickly that the image blurs between subjects, creating a sudden shift of attention or hiding an edit.',
    'Hold the endpoints and concentrate the pan in the middle.',
    (u) => {
      const d = 155 * Math.tanh(8 * (0.5 - u));
      return { x: 202 + d, dx: d };
    },
  ],
  [
    'Camera roll',
    'Rotation about the lens axis changes the orientation of the horizon.',
    'Keep the frame center fixed as the world turns.',
    (u) => ({ angle: (u - 0.5) * 1.1, x: 210 }),
  ],
  [
    'Foreground reveal',
    'An obstruction can conceal a subject until the camera moves past it.',
    'Slide a near object away from the subject with strong parallax.',
    (u) => ({ x: 154 + 40 * u, parallax: -65 + 146 * u, mask: true }),
  ],
]) {
  movement(
    title,
    def,
    apply,
    [R('Travel', 25, 100, 85, '%'), P('Direction', 'Forward|Reverse')],
    (g, a, b, t) => {
      const u = (((1 - cos(t * tau)) / 2) * a) / 100;
      scene(g, { ...motion(b ? 1 - u : u), dusk: 1 });
      return (b ? 'Reverse' : 'Forward') + ' sweep over ' + a + '% of the path. ' + apply;
    },
    5200,
  );
}
