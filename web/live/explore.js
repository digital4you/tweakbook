import { teach, topic, btn, primary, drag, clamp } from './kit.js';
import { render } from '../labs/core.js';

const art = '<canvas width="1260" height="570" role="img" aria-describedby="reading"></canvas>';
function picture({ c, one, values, say }) {
  const el = one('canvas');
  el.setAttribute('aria-label', c.title);
  return (t = 0.5, quiet = false) => {
    const msg = render(el, c, window.tweakbook.disciplines[c.area][2], values, t);
    if (!quiet) say(msg);
    return msg;
  };
}
function plane(u, tip, point) {
  const { view, one, values, set } = u;
  view(tip, art);
  const canvas = one('canvas'),
    draw = picture(u);
  canvas.className = 'moveable';
  let start;
  function place(e, dx = 0, dy = 0) {
    const r = canvas.getBoundingClientRect();
    const [a, b] = point(
      ((e.clientX - r.left) * 420) / r.width,
      ((e.clientY - r.top) * 190) / r.height,
      (dx * 420) / r.width,
      (dy * 190) / r.height,
      ...start,
    );
    set(0, a);
    set(1, b);
    draw();
  }
  drag(
    canvas,
    (e) => {
      start = [...values];
      place(e);
    },
    place,
  );
  draw();
}
topic('Shot composition', (u) =>
  plane(u, 'Drag the subject to adjust framing and headroom.', (x, y, dx, dy, a, b) => [a + dx, b + dy]),
);
topic('Alpha compositing', (u) =>
  plane(
    u,
    u.id === 'scissor-rectangle'
      ? 'Drag sideways to move the scissor window. Drag up to widen it.'
      : 'Drag sideways to move the disc. Drag up to enlarge it.',
    (x, y, dx, dy, a, b) => [x, b - dy],
  ),
);
topic('Tactical movement', (u) =>
  plane(
    u,
    'Drag across the board to move the gold tile. Move vertically to change range.',
    (x, y, dx, dy, a) => [a - dy * (u.fields[0].unit === '°' ? 0.5 : 1 / 18), 1 + (x - 100) / 17],
  ),
);
teach('rule-of-thirds leading-lines vanishing-point', (u) =>
  plane(u, 'Place the subject and horizon by dragging in the photograph.', (x, y) => [x / 4.2, y / 1.9]),
);
teach('look-room frame-within-a-frame layered-depth dutch-angle establishing-shot', (u) => {
  const f = u.fields[1],
    scale = f.options ? 1 / 40 : (f.max - f.min) / 150;
  return plane(
    u,
    'Drag sideways to place the subject and vertically to adjust ' + f.name.toLowerCase() + '.',
    (x, y, dx, dy, a, b) => [a + dx / 4.2, b - dy * scale],
  );
});
teach('inverse-kinematics', (u) =>
  plane(u, 'Move the target to bend the arm. Try dragging out of reach.', (x, y) => [
    (x - 120) / 1.7,
    (155 - y) / 0.78,
  ]),
);
teach('assumption-mapping', (u) =>
  plane(u, 'Place the assumption by evidence and impact.', (x, y) => [(x - 70) / 3.1, (156 - y) / 1.4]),
);
teach('fog-of-war', (u) =>
  plane(u, 'Drag the scout across the map. Pull up to widen the field of view.', (x, y, dx, dy, a) => [
    a - dy / 21,
    1 + (x - 40) / 24,
  ]),
);
teach('checkpoint-placement', (u) =>
  plane(u, 'Click the course to reposition the checkpoint.', (x, y, dx, dy, a, b) => [(x - 25) / 3.7, b]),
);
teach('scene-graph declarative-3d', (u) =>
  plane(u, 'Drag sideways to rotate the group and vertically to change its scale.', (x, y, dx, dy, a, b) => [
    a - dy,
    b + dx * 0.7,
  ]),
);
function stepper(index, action) {
  return (u) => {
    const { view, one, act, set, fields, values } = u;
    const f = fields[index];
    view(
      'Step through the example and inspect each change.',
      art +
        '<div class="row">' +
        btn('prev', 'Previous') +
        primary('next', action) +
        btn('start', 'Start over') +
        '</div>',
    );
    const draw = picture(u);
    function show() {
      const prev = one('[data-act=prev]'),
        next = one('[data-act=next]');
      prev.disabled = values[index] === f.min;
      next.disabled = values[index] === f.max;
      if (document.activeElement === prev && prev.disabled) next.focus({ preventScroll: true });
      if (document.activeElement === next && next.disabled) prev.focus({ preventScroll: true });
      draw();
    }
    act((k) => {
      set(index, k === 'start' ? f.min : values[index] + (k === 'prev' ? -f.step : f.step));
      show();
    });
    show();
  };
}
topic('Sorting algorithms', stepper(0, 'Next pass'));
topic('Request distribution', stepper(0, 'Send request'));
topic('Resource mechanics', stepper(1, 'Advance'));
teach('binary-search', stepper(1, 'Probe'));
teach('breadth-first-search depth-first-search', stepper(0, 'Visit next'));
teach('parallax-scrolling scroll-linked-motion', (u) => {
  const { id, view, one, all, act, say, local, reduced } = u;
  view(
    reduced()
      ? 'Compare three still frames with Start, Halfway and End.'
      : 'Scroll inside the scene, or use the three jump points.',
    '<div class="scroll-demo" tabindex="0" aria-label="Scrollable scene"><div>' +
      art +
      '</div></div><div class="row">' +
      btn(0, 'Start', 'aria-pressed="false"') +
      btn(1, 'Halfway', 'aria-pressed="false"') +
      btn(2, 'End', 'aria-pressed="false"') +
      '</div>',
  );
  const scroller = one('.scroll-demo'),
    draw = picture(u);
  const distance = () => Math.max(1, scroller.scrollHeight - scroller.clientHeight);
  let lastPct = -1;
  function paint(t, force = false) {
    local.scroll = t;
    const msg = draw(id === 'parallax-scrolling' ? Math.acos(1 - 2 * t) / (2 * Math.PI) : t, true);
    all('.row button').forEach((el, i) =>
      el.setAttribute('aria-pressed', String(Math.abs(t - i / 2) < 0.03)),
    );
    const pct = Math.round(100 * t);
    if (force || pct !== lastPct) {
      lastPct = pct;
      say(msg + ' Scroll position ' + pct + '%.');
    }
  }
  function jump(t) {
    scroller.scrollTop = Math.round(distance() * t);
    paint(t, true);
  }
  scroller.onscroll = () => {
    if (!reduced()) paint(clamp(scroller.scrollTop / distance()));
  };
  act((k) => jump(k / 2));
  jump(local.scroll ?? 0.45);
  return () => {
    scroller.onscroll = null;
  };
});
teach('magnetic-hover', ({ view, one, say, act, reduced }, pull, radius) => {
  view(
    'Move over the button or drag a finger around its edges.',
    '<div class="field magnet">' + btn('open', '<span>Explore</span>') + '</div>',
  );
  const area = one('.field'),
    el = one('span');
  let lastMsg = '';
  area.onpointermove = (e) => {
    const r = area.getBoundingClientRect(),
      x = e.clientX - r.left - r.width / 2,
      y = e.clientY - r.top - r.height / 2,
      d = Math.hypot(x, y),
      k = (clamp(1 - d / radius) * pull) / 55;
    el.style.transform = reduced() ? 'none' : 'translate(' + x * k + 'px,' + y * k + 'px)';
    const msg = reduced()
      ? 'Reduced motion keeps the label fixed.'
      : d < radius
        ? 'Inside the influence radius. Only the label moves.'
        : 'Outside the influence radius.';
    if (msg !== lastMsg) {
      lastMsg = msg;
      say(msg);
    }
  };
  area.onpointerleave = () => {
    el.style.transform = 'none';
    lastMsg = '';
  };
  area.onpointerup = (e) => {
    if (e.pointerType !== 'mouse') el.style.transform = 'none';
  };
  act(() => say('The button kept its hit area in place.'));
});
teach('interactive-canvas', ({ view, one, say }, zoom, angle) => {
  view(
    'Select the overlapping circles. Which one receives the click?',
    '<div class="field overlap"><div style="transform:rotate(' +
      angle +
      'deg) scale(' +
      zoom / 100 +
      ')">' +
      btn('green', 'A') +
      btn('purple', 'B') +
      '</div></div>',
  );
  one('.field').onclick = (e) => {
    const k = e.target.closest('button')?.dataset.act;
    say(
      k
        ? 'Hit ' + (k === 'purple' ? 'B, the upper circle.' : 'A, the lower circle.')
        : 'Missed both circles.',
    );
    one('.field')
      .querySelectorAll('button')
      .forEach((el) => el.classList.toggle('cursor', el.dataset.act === k));
  };
});
teach('origin-aware-animation', ({ view, one, all, act, set, say, reduced }, a, b) => {
  view(
    'Choose an origin and watch the same menu open from that point.',
    '<div class="row">' +
      ['Left', 'Middle', 'Right'].map((s, i) => btn(i, s, 'aria-pressed="' + (a === i) + '"')).join('') +
      '</div><div class="sheet">Rename<br>Duplicate<br>Move to folder</div>',
  );
  act((k, el) => {
    set(0, +k);
    all('button').forEach((x) => x.setAttribute('aria-pressed', String(x === el)));
    const panel = one('.sheet'),
      pr = panel.getBoundingClientRect(),
      br = el.getBoundingClientRect();
    panel.style.transformOrigin =
      (pr.width ? Math.round(br.left + br.width / 2 - pr.left) + 'px' : [10, 50, 90][k] + '%') + ' 0';
    if (!reduced()) {
      panel.getAnimations().forEach((anim) => anim.cancel());
      panel.animate(
        [
          { transform: 'scale(.15)', opacity: 0.1 },
          { transform: 'none', opacity: 1 },
        ],
        { duration: b, easing: 'ease-out' },
      );
    }
    say('Origin · ' + el.textContent + '. The final menu stays put.');
  });
});
