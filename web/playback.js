import { labs, render, fmt } from './labs/index.js';

// Animate the parameter that exposes the mechanism. Leave the other controls fixed.
const second = new Set(
  (
    'visual-hierarchy type-scale closure baseline-grid color-temperature analogous-colors ' +
    'value-grouping chroma-hierarchy design-tokens simultaneous-contrast semantic-color ' +
    'perceptual-color-scales 60-30-10-balance content-stress-testing ' +
    'finite-state-machine binary-search big-o-notation sliding-window two-pointers lazy-evaluation ' +
    'dynamic-programming memoization amortized-analysis boundary-value-analysis property-based-testing ' +
    'camera-dead-zone camera-look-ahead stagger core-loop fog-of-war ' +
    'idempotency cache-stampede n-1-queries publish-subscribe ' +
    'sharding exponential-backoff circuit-breaker bulkhead-isolation load-shedding dead-letter-queue ' +
    'liveness linearizability eventual-consistency read-your-writes consistent-hashing token-bucket ' +
    'small-multiples median interquartile-range uncertainty-band journey-mapping service-blueprint time-to-value ' +
    'frustum-culling occlusion-culling mipmapping virtual-texturing dynamic-resolution ' +
    'frame-within-a-frame layered-depth look-room dutch-angle establishing-shot 180-degree-rule j-cut l-cut ' +
    'screen-space-ambient-occlusion texture-atlas trim-sheet light-probes budget-indicator'
  ).split(' '),
);
const sequential = new Set([
  'Event',
  'Probe',
  'Inspect step',
  'Visible steps',
  'Current step',
  'Tab position',
  'Focus',
  'Scenario',
  'Hits',
  'Visit number',
]);
const stepped = new Set([
  'procedural-generation',
  'hash-table',
  'histogram',
  'lightmaps',
  'blue-noise',
  'meshlets',
  'kitbashing',
  'voronoi-pattern',
  'film-grain',
  'procedural-scattering',
]);

function demoAxis(c, fields) {
  if (['zero-baseline', 'logarithmic-scale', 'race-condition', 'cancellation', 'jitter'].includes(c.id))
    return 2;
  if (
    c.area === 'styles' ||
    second.has(c.id) ||
    ['Focus', 'Inspect step', 'Visible steps'].includes(fields[1]?.name)
  )
    return 1;
  return 0;
}

function comparison(c, values, fields) {
  const i = demoAxis(c, fields),
    field = fields[i],
    target = values[i];
  const { min, max, step, options, name } = field;
  const steps = Math.round((max - min) / step);
  const quantize = (n) => Math.min(max, Number((min + Math.round((n - min) / step) * step).toFixed(5)));
  const discrete = options || sequential.has(name) || steps <= 6 || stepped.has(c.id);
  const start = target - min >= (max - min) * 0.48 ? min : max;
  // Long holds keep text legible. Ordered examples go through their actual steps.
  if (discrete) {
    const stops = options || steps <= 6 ? steps + 1 : Math.min(6, steps + 1);
    const sequence = Array.from({ length: stops }, (_, j) => quantize(min + (j * (max - min)) / (stops - 1)));
    if (!sequence.includes(target)) sequence[sequence.length - 1] = target;
    const ms = c.area === 'writing' ? 4100 : options ? 2400 : 1250;
    const offset = sequence.indexOf(target);
    return {
      i,
      field,
      duration: ms * sequence.length,
      discrete: true,
      value: (t) => sequence[(offset + Math.floor(t * sequence.length)) % sequence.length],
    };
  }
  // Move out from the configured value and return to it at the loop boundary.
  const end = quantize(target + (start - target) * 0.87);
  return {
    i,
    field,
    duration: 6700,
    value: (t) => quantize(target + (end - target) * (0.5 - 0.5 * Math.cos(2 * Math.PI * t))),
  };
}

function waveform(canvas, draw, closeUp) {
  const base = document.createElement('canvas');
  base.width = canvas.width;
  base.height = canvas.height;
  const message = draw(base);
  const ctx = canvas.getContext('2d'),
    scale = canvas.width / 420;
  return (t) => {
    ctx.drawImage(base, 0, 0);
    ctx.save();
    ctx.scale(scale, scale);
    const x = 26 + t * 370,
      top = closeUp ? 85 : 10;
    ctx.fillStyle = '#1018297d';
    ctx.fillRect(x, top, 396 - x, 158 - top);
    ctx.fillStyle = '#fff4cf';
    ctx.fillRect(x - 1, top + 3, 1.6, 152 - top);
    ctx.beginPath();
    ctx.arc(x, top + 3, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    return message;
  };
}

export function player(canvas, c, color, values) {
  if (c.area === 'agent' || labs.get(c.id).interact) {
    const still = c.area === 'agent' ? 1 : c.id === 'progressive-disclosure' ? 0 : 0.6;
    return { manual: true, still, draw: () => render(canvas, c, color, values, still) };
  }
  const { duration, seconds, fields, closeUp } = labs.get(c.id);
  const demo = duration || seconds ? null : comparison(c, values, fields);
  const trace = seconds && waveform(canvas, (base) => render(base, c, color, values), closeUp);
  const active = values.slice();
  let message, caption, previous, transition;
  function draw(t, now) {
    if (trace) message = trace(t);
    else if (!demo) message = render(canvas, c, color, active, t);
    else {
      const value = demo.value(t);
      if (previous !== value) {
        if (now && demo.discrete && previous !== undefined) {
          const before = document.createElement('canvas');
          before.width = canvas.width;
          before.height = canvas.height;
          before.getContext('2d').drawImage(canvas, 0, 0);
          transition = { before, at: now };
        }
        previous = active[demo.i] = value;
        message = render(canvas, c, color, active);
        caption = demo.field.name + ' · ' + fmt(demo.field, value);
        if (transition) {
          const after = document.createElement('canvas');
          after.width = canvas.width;
          after.height = canvas.height;
          after.getContext('2d').drawImage(canvas, 0, 0);
          transition.after = after;
        }
      }
      if (transition) {
        const ctx = canvas.getContext('2d');
        const amount = now ? Math.min(1, (now - transition.at) / 220) : 1;
        ctx.drawImage(transition.after, 0, 0);
        ctx.globalAlpha = 1 - amount;
        ctx.drawImage(transition.before, 0, 0);
        ctx.globalAlpha = 1;
        if (amount === 1) transition = null;
      }
    }
    return { message, caption, match: !demo || active[demo.i] === values[demo.i], values: active };
  }
  const heavy = ['graphics', 'styles', 'photo'].includes(c.area);
  const interval = heavy && !demo?.discrete ? (demo ? 110 : 70) : 0;
  return {
    draw,
    duration: duration || demo?.duration || Math.max(2200, seconds * 1000),
    demo,
    still: duration ? 0.6 : 0,
    interval,
  };
}

// One clock drives the visible cards. Offscreen canvases release their backing
// buffers, and no thumbnail animation runs beneath an open dialog.
export function gallery(create, blocked) {
  const visible = new Map();
  // Only the playhead survives filtering. No canvas buffers for hidden results.
  const positions = new Map();
  let enabled = false,
    frame = 0,
    last = 0;
  function refresh() {
    if (enabled && [...visible.values()].some((entry) => !entry.manual) && !blocked() && !document.hidden) {
      if (!frame) frame = requestAnimationFrame(tick);
      return;
    }
    cancelAnimationFrame(frame);
    frame = 0;
    last = 0;
  }
  function tick(now) {
    if (!enabled || !visible.size || blocked() || document.hidden) {
      frame = 0;
      return;
    }
    if (!last) last = now;
    if (now - last >= 1000 / 26) {
      const delta = Math.min(now - last, 120);
      last = now;
      for (const [canvas, entry] of visible) {
        if (entry.manual) continue;
        const id = canvas.dataset.scene;
        entry.time = (entry.time + delta / entry.duration) % 1;
        if (now >= entry.next) {
          entry.draw(entry.time, now);
          // Expensive scenes can skip a tick. Resume the last displayed frame.
          positions.set(id, entry.time);
          entry.next = now + entry.interval;
        }
      }
    }
    frame = requestAnimationFrame(tick);
  }
  function load(canvas, reset = false) {
    if (!canvas.isConnected) return;
    const width = canvas.clientWidth;
    if (!width) return;
    canvas.width = width <= 160 ? 336 : Math.min(840, Math.ceil((width * 1.75) / 42) * 42);
    canvas.height = (canvas.width * 19) / 42;
    const entry = create(canvas);
    visible.set(canvas, entry);
    const order = canvas.closest('article').dataset.order;
    const phase = (Number(order) * 0.137) % 1;
    const t = reset
      ? entry.still
      : (positions.get(canvas.dataset.scene) ??
        (!enabled
          ? entry.still
          : entry.demo?.discrete
            ? phase * 0.19
            : entry.demo
              ? phase * 0.28
              : (phase + 0.36) % 1));
    entry.next = performance.now() + phase * entry.interval;
    entry.time = t;
    positions.set(canvas.dataset.scene, t);
    entry.draw(t);
  }
  const observer = new IntersectionObserver(
    (entries) => {
      for (const { target, isIntersecting } of entries) {
        if (isIntersecting) load(target);
        else if (visible.delete(target)) {
          target.width = target.height = 1;
        }
      }
      refresh();
    },
    { rootMargin: '-60px 0px 0px' },
  );
  document.addEventListener('visibilitychange', refresh);
  document.fonts.ready.then(() => {
    for (const canvas of visible.keys()) load(canvas);
    refresh();
  });
  return {
    observe: (canvas) => observer.observe(canvas),
    forget(canvas) {
      observer.unobserve(canvas);
      if (visible.delete(canvas)) refresh();
    },
    update(canvas) {
      if (visible.has(canvas)) load(canvas, true);
    },
    autoplay(value) {
      enabled = value;
      // Resolve any crossfade so a paused card never shows two labels at once.
      if (!enabled)
        for (const [canvas, entry] of visible) {
          if (entry.demo?.discrete) entry.draw(positions.get(canvas.dataset.scene));
        }
      refresh();
    },
    refresh,
  };
}
