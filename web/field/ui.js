import { labs, slug, range as R, white, blue, pink, mint } from '../labs/core.js';
function demo(title, description, definition, apply, check, fields, draw, interact, connections) {
  labs.set(slug(title), {
    study: {
      area: 'ux',
      topic: 'Interface feedback',
      title,
      description,
      definition,
      apply,
      check,
      connections,
    },
    fields,
    draw,
    interact,
  });
}
const duration = R('Duration', 100, 800, 350, 'ms', 25);
function press(u, a, t) {
  const ripple = u.id === 'ripple-effect';
  u.view(
    'Press the button at different points to try its feedback.',
    '<button class="go click-sample" data-act="tap">' + (ripple ? 'Continue' : 'Try again') + '</button>',
  );
  let animation;
  u.act((_, el, e) => {
    animation?.cancel();
    el.querySelector('i')?.remove();
    const r = el.getBoundingClientRect();
    const x = e.detail ? e.clientX - r.left : r.width / 2,
      y = e.detail ? e.clientY - r.top : r.height / 2;
    if (u.reduced()) {
      u.say('Pressed · motion is reduced');
      return;
    }
    if (ripple) {
      const dot = document.createElement('i');
      dot.style.cssText =
        'position:absolute;border-radius:50%;pointer-events:none;width:' +
        a * 2 +
        'px;height:' +
        a * 2 +
        'px;background:#fff;left:' +
        (x - a) +
        'px;top:' +
        (y - a) +
        'px';
      el.append(dot);
      animation = dot.animate(
        [
          { transform: 'scale(0)', opacity: 0.6 },
          { transform: 'scale(1)', opacity: 0 },
        ],
        { duration: t, fill: 'forwards' },
      );
    } else
      animation = el.animate(
        [0, -1, 1, -0.65, 0.65, 0].map((k) => ({ transform: 'translateX(' + a * k + 'px)' })),
        { duration: t },
      );
    u.say(ripple ? 'Ripple began ' + Math.round(x) + ' px from the left' : 'Moved ' + a + ' px to each side');
  });
  return () => animation?.cancel();
}
demo(
  'Button wiggle',
  'shake a button briefly to flag a rejected action',
  'A button wiggle shifts a control from side to side and returns it to its starting point, drawing attention to a failed action.',
  'Pair a short horizontal shake with an error message and omit the shake with reduced motion.',
  'Does the message work without movement?',
  [R('Travel', 2, 24, 9, 'px'), duration],
  (g, a, t) => {
    for (const d of [-1, 1]) g.r(133 + d * a, 64, 154, 56, null, 12, pink);
    g.box(210, 92, 'Try again', pink, 154, 56);
    g.txt(t + ' ms', 210, 145, white);
  },
  press,
  ['microinteractions', 'ripple-effect'],
);
demo(
  'Ripple effect',
  'radiate a soft circle from the exact tap location',
  'A ripple is an expanding, fading circle that starts at the point of contact, confirming where a tap or click landed.',
  'Clip a fading circular wave to the pressed control and honor reduced motion.',
  'Does it originate at the tap?',
  [R('Radius', 15, 185, 94, 'px'), duration],
  (g, a, t) => {
    g.r(96, 56, 228, 74, '#3d4177', 14);
    g.ctx.save();
    g.ctx.clip();
    g.d(156, 98, a * 0.6, blue + '99');
    g.d(156, 98, 6, white);
    g.ctx.restore();
    g.txt('Continue', 220, 93);
    g.txt(t + ' ms', 210, 149);
  },
  press,
  ['microinteractions'],
);
const blur = R('Backdrop blur', 0, 32, 14, 'px'),
  tint = R('Tint opacity', 5, 95, 40, '%');
function navbar(u, a, b) {
  const glass = u.id === 'glassmorphism',
    floating = u.id === 'floating-navigation';
  u.view(
    'Scroll the example or choose a section. Watch the content pass beneath the navigation.',
    navSample({ glass, floating, ...(glass ? { blur: a, tint: b } : { offset: a, height: b }) }),
  );
  return wireNav(u.root);
}
export function navSample({
  glass = false,
  floating = false,
  blur = 14,
  tint = 50,
  offset = 10,
  height = 52,
} = {}) {
  return (
    '<div class="mini-page" tabindex="0" aria-label="Scrollable navigation example" style="--offset:' +
    offset +
    'px;--inset:' +
    (floating || glass ? 6 : 0) +
    '%;--nav-height:' +
    height +
    'px;--blur:' +
    (glass ? blur : 0) +
    'px;--tint:' +
    (glass ? tint : 100) +
    '%"><div class="mini-bar"><button>Coast</button><button>Forest</button><button>Dusk</button></div>' +
    ['Coast', 'Forest', 'Dusk']
      .map((s, i) => '<div class="mini-scene scene' + i + '"><strong>' + s + '</strong></div>')
      .join('') +
    '</div>'
  );
}
export function wireNav(root, follow, spring) {
  const page = root.querySelector('.mini-page'),
    bar = page.querySelector('.mini-bar');
  const scenes = page.querySelectorAll('.mini-scene');
  bar.querySelectorAll('button').forEach(
    (button, i) =>
      (button.onclick = () => {
        page.scrollTop = i ? scenes[i].offsetTop - bar.offsetHeight - 22 : 0;
      }),
  );
  let bounce;
  if (follow) {
    let small = false;
    page.onscroll = () => {
      const [start, length] = follow;
      const progress = (page.scrollTop * 100) / (page.scrollHeight - page.clientHeight);
      const next = progress > start;
      const shrink = Math.min(1, Math.max(0, (progress - start) / Math.max(length, 1)));
      bar.style.transform = 'scale(' + (1 - 0.22 * shrink) + ')';
      if (next === small) return;
      small = next;
      bar.classList.toggle('compact', small);
      bounce?.cancel();
      if (!small && spring && !document.body.classList.contains('reduce')) {
        const [frequency, damping] = spring;
        const overshoot = (1 - damping) * 0.093;
        bounce = bar.animate(
          [0.94, 1 + overshoot, 1 - overshoot * 0.45, 1].map((k) => ({ transform: 'scale(' + k + ')' })),
          { duration: 1100 / frequency },
        );
      }
    };
  }
  return () => bounce?.cancel();
}
function tile(g, margin, offset, h, tint = 100, blur = 0) {
  const bg = g.grad(46, 14, 374, 164, '#7758cc', '#e18dae', '#477bb9'),
    x = 46 + margin,
    y = 16 + offset,
    w = 328 - margin * 2,
    rad = margin ? 16 : 3;
  g.r(46, 14, 328, 158, bg, 10);
  g.d(279, 78, 53, mint);
  g.ctx.save();
  g.r(x, y, w, h, null, rad);
  g.ctx.clip();
  if (blur > 0) {
    g.r(x, y, w, h, bg);
    g.ctx.filter = 'blur(' + blur + 'px)';
    g.r(46, 14, 328, 158, bg, 10);
    g.d(279, 78, 53, mint);
    g.ctx.filter = 'none';
  }
  g.r(x, y, w, h, 'rgba(20,23,49,' + tint / 100 + ')');
  g.ctx.restore();
  g.r(x, y, w, h, null, rad, white + '98');
  for (let i = 0; i < 3; i++) g.txt(['Coast', 'Forest', 'Dusk'][i], 120 + 90 * i, y + h / 2, white);
}
demo(
  'Glassmorphism',
  'blur the content behind a translucent panel',
  'Glassmorphism uses a translucent fill, backdrop blur and a fine edge to make a panel look like frosted glass over moving content.',
  'Blur the backdrop and use a translucent tint with enough contrast to read every link.',
  'Can you read the links over every background?',
  [blur, tint],
  (g, a, b) => tile(g, 26, 43, 66, b, a),
  navbar,
  ['floating-navigation', 'text-contrast'],
);
const size = R('Bar height', 38, 76, 54, 'px'),
  offset = R('Top inset', 0, 38, 14, 'px');
demo(
  'Sticky navigation',
  'keep links at the top when I scroll down',
  'Sticky navigation stays in the document flow until it reaches a scroll threshold, then stays pinned within its container.',
  'Pin navigation at the chosen inset while its section is visible. Leave room for anchor targets.',
  'Can you reach each section without covering the heading?',
  [offset, size],
  (g, a, b) => tile(g, 0, a, b),
  navbar,
  ['scroll-linked-motion', 'floating-navigation'],
);
demo(
  'Floating navigation',
  'float a menu above the page with space on both sides',
  'Floating navigation separates the menu from the edges of the page so content remains visible around the controls as it moves underneath.',
  'Inset the navigation from the sides and keep it above scrolling content.',
  'Are links easy to reach without obscuring content?',
  [offset, size],
  (g, a, b) => tile(g, 30, a, b),
  navbar,
  ['scroll-linked-motion'],
);
