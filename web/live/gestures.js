import { teach, btn, primary, each, clamp, drag, arrows } from './kit.js';

teach('touch-target', ({ view, one, act, say, set, icon }, size, offset) => {
  view(
    'Aim just outside the bookmark or try the preset tap.',
    '<div class="field target">' +
      btn(
        'star',
        icon('Bookmark', 19),
        'aria-label="Save" style="width:' + size + 'px;height:' + size + 'px"',
      ) +
      '<i></i></div>' +
      btn('try', 'Tap ' + offset + ' px from center'),
  );
  const field = one('.field'),
    mark = one('i');
  function test(x, y) {
    const hit = Math.max(Math.abs(x), Math.abs(y)) <= size / 2;
    mark.style.cssText =
      'left:calc(50% + ' + x + 'px);top:calc(50% + ' + y + 'px);background:' + (hit ? '#63ebbd' : '#ff879c');
    field.querySelector('button').setAttribute('aria-pressed', String(hit));
    set(1, Math.hypot(x, y));
    say(
      (hit ? 'Hit' : 'Miss') +
        ' · ' +
        Math.round(Math.hypot(x, y)) +
        ' px from the center. The active square is ' +
        size +
        ' px wide.',
    );
  }
  field.onclick = (e) => {
    const r = field.getBoundingClientRect();
    if (!e.detail) test(0, 0);
    else test(e.clientX - r.left - r.width / 2, e.clientY - r.top - r.height / 2);
  };
  act((k) => {
    if (k === 'try') test(offset, 0);
  });
});

teach('fittss-law', ({ view, one, act, say }, w, d) => {
  view(
    'Press Start, then hit the opposite target as quickly as you can.',
    '<div class="field race">' +
      primary('start', 'Start') +
      btn('goal', '●', 'aria-label="Target"') +
      '</div><p>Ready for your first attempt</p>',
  );
  const start = one('[data-act=start]'),
    goal = one('[data-act=goal]');
  goal.style.width = w + 'px';
  goal.style.minWidth = '0';
  goal.style.padding = '0';
  goal.style.left = 'min(calc(40px + ' + d + 'px),calc(100% - ' + (w / 2 + 4) + 'px))';
  let time, misses;
  one('.field').onclick = (e) => {
    if (time && e.target !== goal && e.target !== start) one('p').textContent = ++misses + ' missed attempts';
  };
  act((k) => {
    if (k === 'start') {
      time = performance.now();
      misses = 0;
      goal.classList.add('cursor');
      one('p').textContent = 'Go for the dot.';
    } else if (time) {
      const result = Math.round(performance.now() - time);
      time = null;
      goal.classList.remove('cursor');
      one('p').textContent = result + ' ms · ' + misses + ' misses';
      say(
        'You moved ' +
          Math.round(goal.offsetLeft - start.offsetLeft) +
          ' px to a ' +
          w +
          ' px target. Try a different width.',
      );
    } else say('Press Start first.');
  });
});

teach('hicks-law', ({ view, one, act, say }, n, g) => {
  let target = 0,
    t;
  view(
    'Start a round and find the named destination.',
    '<div class="spread">' + primary('start', 'Start round') + '<b></b></div><div class="stack"></div>',
  );
  const places = [
    'Oslo',
    'Lisbon',
    'Paris',
    'Rome',
    'Vienna',
    'Bern',
    'Basel',
    'Prague',
    'Madrid',
    'Berlin',
    'Zurich',
    'Dublin',
  ].slice(0, n);
  one('.stack').innerHTML = each(
    Math.min(n, g),
    (i) =>
      '<div class="sheet row">' + places.map((s, j) => (j % g === i ? btn(j, s) : '')).join('') + '</div>',
  );
  function start() {
    target = (target + Math.ceil(n * 0.53)) % n;
    one('b').textContent = 'Find ' + places[target];
    t = performance.now();
  }
  act((k) => {
    if (k === 'start') start();
    else if (!t) say('Start a round to get a destination.');
    else if (+k === target) {
      one('b').textContent = Math.round(performance.now() - t) + ' ms';
      t = 0;
      say('Found ' + places[target] + ' among ' + n + ' destinations. Try another group size.');
    } else say('Look for ' + places[target] + '.');
  });
});

teach('hover-intent', ({ view, one, set, say, after, act, root }, delay, dwell) => {
  view(
    'Cross the menu quickly, then linger. Click or press Enter to open it.',
    '<div class="hover-space">' +
      btn('menu', 'Collections ▾', 'aria-expanded="false"') +
      '<div hidden class="sheet">Recent drafts · Favorites · Shared</div></div>' +
      btn('sample', 'Try a ' + dwell + ' ms hover'),
  );
  const trigger = one('[data-act=menu]');
  let pending, t;
  function open(v) {
    clearTimeout(pending);
    trigger.setAttribute('aria-expanded', String(v));
    one('.sheet').hidden = !v;
    say(v ? 'Collections opened. Choose a shorter delay to make it more sensitive.' : 'The menu is closed.');
  }
  trigger.onpointerenter = (e) => {
    if (e.pointerType !== 'touch') {
      t = performance.now();
      pending = after(delay, () => open(true));
    }
  };
  trigger.onpointerleave = () => {
    clearTimeout(pending);
    if (t) {
      const ms = performance.now() - t;
      set(1, ms);
      if (ms < delay) say('Crossed in ' + Math.round(ms) + ' ms. The menu stayed closed.');
      t = null;
    }
  };
  one('.hover-space').onpointerleave = (e) => {
    if (e.pointerType !== 'touch' && !one('.sheet').hidden) open(false);
  };
  act((k) => {
    if (k === 'menu') open(one('.sheet').hidden);
    else {
      open(false);
      say('Testing a ' + dwell + ' ms hover…');
      pending = after(Math.min(delay, dwell), () => {
        if (dwell >= delay) open(true);
        else say('Left before the ' + delay + ' ms threshold.');
      });
    }
  });
  root.onkeydown = (e) => {
    if (e.key === 'Escape' && !one('.sheet').hidden) {
      e.preventDefault();
      e.stopPropagation();
      open(false);
    }
  };
});

teach('drag-threshold', ({ view, one, say, set, act }, threshold, travel) => {
  view(
    'Drag the tile sideways. It stays put inside the dotted boundary.',
    '<div class="field travel"><div style="width:' +
      2 * threshold +
      'px"></div>' +
      btn('tile', '◆', 'aria-label="Drag tile"') +
      '</div>' +
      btn('sample', 'Try ' + travel + ' px of travel'),
  );
  const el = one('.travel button');
  let moved = false,
    d = 0;
  function check(x) {
    const limit = one('.travel').clientWidth / 2 - 23;
    d = clamp(x, -limit, limit);
    moved ||= Math.abs(d) >= threshold;
    el.style.transform = 'translateX(' + (moved ? d : 0) + 'px)';
    say(Math.round(Math.abs(d)) + ' px · ' + (moved ? 'Dragging' : 'Below the drag threshold') + '.');
  }
  drag(
    el,
    () => {
      moved = false;
      check(0);
    },
    (e, x) => check(x),
    (e, cancel) => {
      if (cancel) {
        moved = false;
        check(0);
      } else set(1, Math.abs(d));
    },
  );
  arrows(el, (dir) => {
    check(d + dir * 4);
    set(1, Math.abs(d));
  });
  act((k) => {
    if (k === 'sample') {
      moved = false;
      check(travel);
    }
  });
});

teach('long-press', ({ view, one, say, set, after, act }, threshold, duration) => {
  view(
    'Tap briefly, then hold until the extra actions appear.',
    '<div class="field">' +
      primary('hold', 'Hold for options') +
      '</div><div class="row">' +
      btn('show', 'More options') +
      btn('sample', 'Try ' + duration + ' ms') +
      '</div><div class="row" hidden>' +
      btn('Pin', 'Pin') +
      btn('Share', 'Share') +
      '</div>',
  );
  const hold = one('[data-act=hold]'),
    options = one('[data-act=Pin]').parentElement;
  let at, timer, sample;
  function reveal() {
    options.hidden = false;
    hold.textContent = 'Options open';
    say('The secondary actions are available.');
  }
  function start() {
    clearTimeout(timer);
    clearTimeout(sample);
    at = performance.now();
    options.hidden = true;
    hold.textContent = 'Keep holding…';
    timer = after(threshold, reveal);
  }
  function finish(cancel) {
    if (!at) return;
    const n = Math.round(performance.now() - at);
    at = 0;
    clearTimeout(timer);
    clearTimeout(sample);
    hold.textContent = 'Hold for options';
    if (cancel) {
      options.hidden = true;
      say('Movement cancelled the press.');
      return;
    }
    set(1, n);
    if (n >= threshold) reveal();
    else say('Tap · released after ' + n + ' ms, before the ' + threshold + ' ms threshold.');
  }
  drag(
    hold,
    start,
    (e, x, y) => {
      if (Math.hypot(x, y) > 12) finish(true);
    },
    (e, cancel) => finish(cancel),
  );
  hold.oncontextmenu = (e) => e.preventDefault();
  hold.onkeydown = (e) => {
    if (e.key === ' ' || e.key === 'Enter') {
      e.preventDefault();
      if (!e.repeat) start();
    }
  };
  hold.onkeyup = (e) => {
    if (e.key === ' ' || e.key === 'Enter') finish(false);
  };
  hold.onblur = () => {
    if (at) finish(true);
  };
  act((k) => {
    if (k === 'show') reveal();
    else if (k === 'sample') {
      start();
      sample = after(duration, () => finish(false));
    } else if (k !== 'hold') {
      options.hidden = true;
      hold.textContent = 'Hold for options';
      say(k + ' selected in this demo.');
    }
  });
});

teach('scroll-snapping', ({ view, one, all, act, set, say }, a, b) => {
  view(
    'Swipe the strip, scroll horizontally or use the arrows.',
    '<div class="snap" tabindex="0" aria-label="Scenes" style="--align:' +
      (a ? 'center' : 'start') +
      '">' +
      each(
        4,
        (i) => '<div class="landscape scene-' + i + '">' + ['Oslo', 'Lisbon', 'Paris', 'Bern'][i] + '</div>',
      ) +
      '</div><div class="row">' +
      btn('prev', 'Previous') +
      btn('next', 'Next') +
      '</div>',
  );
  const box = one('.snap'),
    slides = all('.snap div');
  const left = (i) => slides[i].offsetLeft - (a ? (box.clientWidth - slides[i].offsetWidth) / 2 : 0);
  function go() {
    box.scrollLeft = left(b - 1);
    set(1, b);
    say(slides[b - 1].textContent + ' aligns with the ' + (a ? 'center.' : 'start edge.'));
  }
  box.onscrollend = () => {
    if (!box.clientWidth) return;
    const dist = slides.map((el, i) => Math.abs(left(i) - box.scrollLeft));
    b = dist.indexOf(Math.min(...dist)) + 1;
    go();
  };
  act((k) => {
    b = clamp(b + (k === 'next' ? 1 : -1), 1, 4);
    go();
  });
  go();
  return () => {
    box.onscrollend = null;
  };
});

teach('signifier direct-manipulation', ({ id, view, one, all, act, say }, a, b) => {
  const reorder = id === 'direct-manipulation' || a;
  const names = ['Project brief', 'Travel notes', 'Final review'];
  view(
    !reorder
      ? 'Choose a document to inspect it.'
      : id === 'direct-manipulation' && a
        ? 'Use the arrow keys to reorder the list.'
        : 'Drag a row or use its ↑ and ↓ buttons.',
    '<div class="stack sortable"></div><p></p>',
  );
  function paint(focus) {
    one('.sortable').innerHTML = names
      .map(
        (s, i) =>
          '<div class="spread">' +
          btn(i, (b && reorder ? '⠿  ' : '') + s + (b && !reorder ? '   ›' : ''), 'class="handle"') +
          (reorder
            ? '<div class="row">' +
              btn('u' + i, '↑', 'aria-label="Move ' + s + ' up" ' + (!i ? 'disabled' : '')) +
              btn('d' + i, '↓', 'aria-label="Move ' + s + ' down" ' + (i === 2 ? 'disabled' : '')) +
              '</div>'
            : '') +
          '</div>',
      )
      .join('');
    if (!reorder) return;
    const rows = all('.spread');
    all('.handle').forEach((el, i) => {
      let dest = i;
      drag(
        el,
        null,
        (e) => {
          const r = one('.sortable').getBoundingClientRect();
          dest = clamp(Math.floor(((e.clientY - r.top) / r.height) * 3), 0, 2);
          rows.forEach((x, j) => x.classList.toggle('cursor', j === dest));
          say('Drop at position ' + (dest + 1) + '.');
        },
        (e, cancel) => {
          rows.forEach((x) => x.classList.remove('cursor'));
          if (!cancel && dest !== i) move(i, dest);
        },
      );
      arrows(el, (d) => move(i, clamp(i + d, 0, 2)));
    });
    if (focus != null) all('.handle')[focus].focus({ preventScroll: true });
  }
  function move(i, j) {
    const [s] = names.splice(i, 1);
    names.splice(j, 0, s);
    paint(j);
    say(s + ' moved to position ' + (j + 1) + '.');
  }
  act((k) => {
    if (!reorder) one('p').textContent = names[k] + ' · updated today';
    else if (k.length === 2) move(+k[1], +k[1] + (k[0] === 'u' ? -1 : 1));
  });
  paint();
});

teach('layout-shift', ({ view, one, act, say }, height, reserve) => {
  const start = (height * reserve) / 100;
  view(
    'Load the image and see how far the action moves.',
    '<div class="shift"><div class="landscape" style="height:' +
      start +
      'px;visibility:hidden"></div>' +
      btn('target', 'Read story') +
      '</div>' +
      primary('load', 'Load image'),
  );
  let loaded = false;
  act((k, el) => {
    if (k === 'target') {
      say('Story opened at the current button position.');
      return;
    }
    loaded = !loaded;
    one('.landscape').style.cssText =
      'height:' + (loaded ? height : start) + 'px;visibility:' + (loaded ? 'visible' : 'hidden');
    el.textContent = loaded ? 'Unload image' : 'Load image';
    say(
      'The button ' +
        (loaded ? 'moved' : 'will move') +
        ' ' +
        Math.round(height - start) +
        ' px. Reserve 100% to keep it still.',
    );
  });
});
