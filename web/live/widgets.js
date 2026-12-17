import { teach, btn, primary, group, each, clamp, range, arrows, drag } from './kit.js';
const labels = ['Files', 'Activity', 'People'];
const details = ['Brief.md · 4 KB', 'Draft updated 2 min ago', 'Mira and Felix'];

teach('radio-group listbox tab-list', ({ id, view, one, all, set, say, act }, focus, current) => {
  const radio = id === 'radio-group',
    tab = id === 'tab-list',
    role = radio ? 'radio' : tab ? 'tab' : 'option';
  view(
    tab
      ? 'Select a tab or move with the arrow keys.'
      : 'Use the arrow keys to move, then press Space to select.',
    '<div class="' +
      (tab ? 'row' : 'stack') +
      '" role="' +
      (radio ? 'radiogroup' : tab ? 'tablist' : 'listbox') +
      '" aria-label="Workspace">' +
      labels
        .map((s, i) =>
          btn(i, s, 'id="pick-' + i + '" role="' + role + '" ' + (tab ? 'aria-controls="workspace"' : '')),
        )
        .join('') +
      '</div><div class="sheet" id="workspace" ' +
      (tab ? 'role="tabpanel" tabindex="0"' : '') +
      '></div>',
  );
  const items = all('button');
  function show() {
    items.forEach((el, i) => {
      el.tabIndex = i === focus ? 0 : -1;
      el.setAttribute(radio ? 'aria-checked' : 'aria-selected', String(i === current));
      el.classList.toggle('cursor', i === focus);
    });
    one('.sheet').textContent = details[current];
    if (tab) one('.sheet').setAttribute('aria-labelledby', 'pick-' + current);
    say(labels[focus] + ' has the keyboard cursor. ' + labels[current] + ' is selected.');
  }
  function go(i, select) {
    focus = i;
    set(0, i);
    if (select) {
      current = i;
      set(1, i);
    }
    show();
    items[i].focus();
  }
  act((k) => go(+k, true));
  items.forEach((el) => arrows(el, (d) => go((focus + d + 3) % 3, radio || tab)));
  show();
});

teach('mixed-checkbox', ({ view, one, all, set, say }, count, outline) => {
  view(
    'Select individual folders or toggle all three at once.',
    '<label class="line-item"><input type="checkbox"> All folders</label>' +
      labels
        .map(
          (s, i) => '<label><input type="checkbox" ' + (i < count ? 'checked' : '') + '> ' + s + '</label>',
        )
        .join(''),
  );
  const [parent, ...children] = all('input');
  function sync() {
    const n = children.filter((x) => x.checked).length;
    parent.checked = n === 3;
    parent.indeterminate = n > 0 && n < 3;
    set(0, n);
    say(
      n +
        ' selected. The parent is ' +
        (parent.indeterminate ? 'mixed' : parent.checked ? 'checked' : 'unchecked') +
        '.',
    );
  }
  one('label').classList.toggle('cursor', !!outline);
  parent.onfocus = () => {
    set(1, 1);
    one('label').classList.add('cursor');
  };
  parent.onblur = () => {
    set(1, 0);
    one('label').classList.remove('cursor');
  };
  parent.onchange = () => {
    children.forEach((el) => (el.checked = parent.checked));
    sync();
  };
  children.forEach((el) => (el.onchange = sync));
  sync();
});

teach('switch-control toggle-button', ({ id, view, act, set, one, say, fields }, on, b) => {
  const toggle = id === 'toggle-button',
    name = toggle ? fields[1].options[b] : 'Sync drafts';
  view(
    toggle
      ? 'Toggle the command and check its pressed state.'
      : b === 2
        ? 'Change Interaction below to enable the switch.'
        : 'Click the switch or press Space.',
    btn(
      'toggle',
      name + '<span aria-hidden="true"></span>',
      toggle ? '' : 'role="switch" ' + (b === 2 ? 'disabled' : b === 1 ? 'class="cursor"' : ''),
    ) + '<p></p>',
  );
  function sync() {
    one('button').setAttribute(toggle ? 'aria-pressed' : 'aria-checked', String(!!on));
    one('span').textContent = toggle ? (on ? '✓' : '○') : '';
    const state = toggle
      ? (on ? ['Muted', 'Pinned', 'Locked'] : ['Audible', 'Unpinned', 'Unlocked'])[b]
      : on
        ? 'Drafts sync across devices.'
        : 'Drafts stay on this device.';
    one('p').textContent = state;
    say(name + ' is ' + (on ? 'on.' : 'off.') + (!toggle && b === 2 ? ' The control is disabled.' : ''));
  }
  act(() => {
    on = 1 - on;
    set(0, on);
    sync();
  });
  sync();
});

teach('combobox', ({ view, one, set, say, act }, a, b) => {
  view(
    'Type “ma” or “me”, then use ↑, ↓ and Enter.',
    '<label>Destination<input role="combobox" aria-controls="destinations" aria-autocomplete="list" autocomplete="off" value="' +
      ['M', 'Ma', 'Me'][a] +
      '"></label><div id="destinations" role="listbox" aria-label="Destinations"></div>',
  );
  const text = one('input'),
    list = one('[role=listbox]');
  let choices, index;
  function hide() {
    list.hidden = true;
    text.setAttribute('aria-expanded', 'false');
    text.removeAttribute('aria-activedescendant');
  }
  function show() {
    choices = ['Map', 'Mail', 'Menu'].filter((s) => s.toLowerCase().startsWith(text.value.toLowerCase()));
    index = b ? choices.length - 1 : 0;
    list.hidden = false;
    text.setAttribute('aria-expanded', 'true');
    paint();
  }
  function paint() {
    list.innerHTML =
      choices
        .map((s, i) =>
          btn(
            i,
            s,
            'id="suggest-' + i + '" role="option" tabindex="-1" aria-selected="' + (index === i) + '"',
          ),
        )
        .join('') || '<small>No matches</small>';
    if (choices[index]) text.setAttribute('aria-activedescendant', 'suggest-' + index);
    else text.removeAttribute('aria-activedescendant');
    say(choices.length + ' suggestions for the current prefix.');
  }
  function choose(i) {
    if (choices[i]) {
      text.value = choices[i];
      text.focus();
      hide();
      say('Destination set to ' + choices[i] + '.');
    }
  }
  list.onmousedown = (e) => e.preventDefault();
  act((k) => choose(+k));
  text.onfocus = show;
  text.onclick = show;
  text.onblur = hide;
  text.oninput = () => {
    set(0, text.value.toLowerCase().startsWith('ma') ? 1 : text.value.toLowerCase().startsWith('me') ? 2 : 0);
    show();
  };
  text.onkeydown = (e) => {
    if (!['ArrowDown', 'ArrowUp', 'Enter', 'Escape'].includes(e.key)) return;
    if (e.key === 'Escape' && list.hidden) return;
    e.stopPropagation();
    e.preventDefault();
    if (e.key === 'Escape') hide();
    else if (e.key === 'Enter') choose(index);
    else if (list.hidden) show();
    else if (choices.length) {
      index = (index + (e.key === 'ArrowUp' ? -1 : 1) + choices.length) % choices.length;
      b = Number(index === choices.length - 1);
      set(1, b);
      paint();
    }
  };
  show();
});

teach('menu-button disclosure-navigation', ({ id, view, one, all, act, set, say, root }, open, current) => {
  const menu = id === 'menu-button',
    commands = ['Rename', 'Move', 'Archive'];
  view(
    menu
      ? 'Open Actions, then pick a command. Escape closes the menu.'
      : 'Open a section and choose a destination.',
    '<div class="row">' +
      (menu
        ? btn('toggle', 'Actions ▾', 'aria-haspopup="menu"')
        : labels.map((s, i) => btn(i, s + ' ▾')).join('')) +
      '</div><div class="stack" id="subnav" ' +
      (menu ? 'role="menu" aria-label="Actions"' : '') +
      '></div><p></p>',
  );
  const box = one('#subnav'),
    triggers = all('.row button');
  function show() {
    triggers.forEach((t, i) => {
      t.setAttribute('aria-expanded', String(!!open && (menu || i === current)));
      t.setAttribute('aria-controls', 'subnav');
    });
    box.hidden = !open;
    box.innerHTML = (
      menu
        ? commands
        : [
            ['Recent', 'Folders'],
            ['Updates', 'History'],
            ['Team', 'Guests'],
          ][current]
    )
      .map((s, i) =>
        btn('child' + i, s, menu ? 'role="menuitem" tabindex="' + (i === current ? 0 : -1) + '"' : ''),
      )
      .join('');
    set(0, open);
    set(1, current);
    say(open ? 'Select an item to close this panel.' : 'The hidden items are outside the tab order.');
  }
  function target(i) {
    current = i;
    set(1, i);
    show();
    one('[data-act=child' + i + ']').focus();
  }
  act((k, el) => {
    if (k.startsWith('child')) {
      if (menu) current = +k.at(-1);
      one('p').textContent = menu
        ? ['Editing the file name.', 'Choose a destination folder.', 'Draft moved to Archive.'][current]
        : 'Opened ' + el.textContent + '.';
      open = 0;
      show();
      triggers[menu ? 0 : current].focus();
    } else {
      open = Number(!open || (!menu && current !== +k));
      if (!menu) current = +k;
      show();
      if (menu && open) target(current);
    }
  });
  root.onkeydown = (e) => {
    if (open && e.key === 'Escape') {
      e.preventDefault();
      e.stopPropagation();
      open = 0;
      show();
      triggers[menu ? 0 : current].focus();
    }
    if (menu && ['ArrowUp', 'ArrowDown'].includes(e.key)) {
      e.preventDefault();
      open = 1;
      target((current + (e.key === 'ArrowDown' ? 1 : 2)) % 3);
    }
  };
  show();
});

teach('tooltip', ({ view, one, say, icon }, side, label) => {
  const name = ['Copy link', 'Pin note', 'Save file'][label];
  view(
    'Hover, focus or tap the icon. Press Escape to dismiss.',
    '<div class="bubble-space">' +
      btn(
        'hint',
        icon(['Copy', 'Bookmark', 'Layers'][label], 22),
        'aria-label="' + name + '" aria-describedby="tip"',
      ) +
      '<span id="tip" role="tooltip" class="side-' +
      side +
      '" hidden>' +
      name +
      '</span></div>',
  );
  const el = one('button'),
    tip = one('#tip');
  function show() {
    tip.hidden = false;
    say(name + ' is available from the focused button.');
  }
  el.onfocus = el.onmouseenter = el.onclick = show;
  el.onmouseleave = () => {
    if (document.activeElement !== el) tip.hidden = true;
  };
  el.onblur = () => (tip.hidden = true);
  el.onkeydown = (e) => {
    if (e.key === 'Escape' && !tip.hidden) {
      e.preventDefault();
      e.stopPropagation();
      tip.hidden = true;
    }
  };
});

teach('spinbutton', ({ view, one, act, set, say }, a, b) => {
  view(
    'Change the quantity with the buttons or ↑ and ↓.',
    '<label>Quantity<input type="number" min="1" max="9" value="' +
      a +
      '"></label><div class="row">' +
      btn('minus', '− ' + b) +
      btn('plus', '+ ' + b) +
      '</div>',
  );
  const input = one('input');
  function change(v) {
    a = clamp(Math.round(v), 1, 9);
    input.value = a;
    set(0, a);
    say('Quantity ' + a + ' · next increment ' + Math.min(9, a + b) + '.');
  }
  input.onchange = () => change(+input.value);
  input.onkeydown = (e) => {
    if (['ArrowUp', 'ArrowDown'].includes(e.key)) {
      e.preventDefault();
      change(a + (e.key === 'ArrowUp' ? b : -b));
    }
  };
  act((k) => change(a + (k === 'plus' ? b : -b)));
  change(a);
});

teach('multi-thumb-slider', ({ view, all, one, set, say }, a, b) => {
  view(
    'Move both price limits or focus a handle and use the arrows.',
    '<div class="spread"><strong></strong><strong></strong></div><div class="dual">' +
      range('Minimum price', 0, 100, a) +
      range('Maximum price', 0, 100, b) +
      '</div><div class="spread"><small>$0</small><small>$100</small></div>',
  );
  const inputs = all('input');
  function sync() {
    a = Math.min(+inputs[0].value, 48);
    b = Math.max(+inputs[1].value, 52);
    [a, b].forEach((v, i) => {
      inputs[i].value = v;
      set(i, v);
      all('strong')[i].textContent = '$' + v;
    });
    one('.dual').style.setProperty('--lo', a + '%');
    one('.dual').style.setProperty('--hi', b + '%');
    say('The selected interval spans $' + (b - a) + '.');
  }
  inputs.forEach((el) => (el.oninput = sync));
  sync();
});

teach('tree-view', ({ view, all, set, say }, a, b) => {
  view(
    'Expand a folder to inspect its files. Press Enter on a summary.',
    ['Projects', 'Photos']
      .map(
        (s, i) =>
          '<details ' +
          (a && i === b ? 'open' : '') +
          '><summary>' +
          s +
          '</summary>' +
          ['Brief.md · Tasks.md', 'Spring.jpg · Summer.jpg'][i] +
          '</details>',
      )
      .join(''),
  );
  const folders = all('details');
  folders.forEach(
    (el, i) =>
      (el.ontoggle = () => {
        if (el.open) {
          folders[1 - i].open = false;
          set(1, i);
          set(0, 1);
          say('Showing files in ' + el.querySelector('summary').textContent + '.');
        } else if (!folders[1 - i].open) {
          set(0, 0);
          say('Child items are hidden.');
        }
      }),
  );
});

teach('data-grid-navigation', ({ view, one, all, act, set, say, root }, a, b) => {
  view(
    'Click a cell, then move with the arrow keys.',
    '<div role="grid" aria-label="Seat selection">' +
      each(
        4,
        (y) =>
          '<div role="row">' +
          each(5, (x) => btn(y * 5 + x, String.fromCharCode(65 + x) + (y + 1), 'role="gridcell"')) +
          '</div>',
      ) +
      '</div>',
  );
  const cells = all('button');
  function choose(x, y, focus = true) {
    a = clamp(x, 1, 5);
    b = clamp(y, 1, 4);
    set(0, a);
    set(1, b);
    const cell = cells[(b - 1) * 5 + a - 1];
    cells.forEach((el) => {
      el.tabIndex = el === cell ? 0 : -1;
      el.setAttribute('aria-selected', String(el === cell));
    });
    if (focus) cell.focus();
    say('Seat ' + cell.textContent + ' · column ' + a + ', row ' + b + '.');
  }
  act((k) => choose((k % 5) + 1, Math.floor(k / 5) + 1));
  arrows(root, (d, e) =>
    e.key === 'ArrowLeft' || e.key === 'ArrowRight' ? choose(a + d, b) : choose(a, b + d),
  );
  choose(a, b, false);
});

teach('carousel pagination', ({ id, view, one, act, set, say }, a, b) => {
  const slides = id === 'carousel';
  view(
    slides
      ? 'Browse the scene collection using the arrows or swipe.'
      : 'Change pages and compare which records are in view.',
    '<div class="results"></div><div class="row">' +
      btn('prev', '‹', 'aria-label="Previous"') +
      '<b></b>' +
      btn('next', '›', 'aria-label="Next"') +
      '</div>',
  );
  const box = one('.results');
  function go(n) {
    a = clamp(n, 1, 5);
    set(0, a);
    box.innerHTML = slides
      ? '<div class="slides" style="--width:' +
        (b ? 72 : 100) +
        '%">' +
        each(
          5,
          (i) =>
            '<div class="landscape scene-' +
            i +
            '" style="transform:translateX(' +
            (1 - a) * 100 +
            '%)">' +
            ['Dawn', 'Morning', 'Noon', 'Sunset', 'Night'][i] +
            '</div>',
        ) +
        '</div>'
      : each(Math.min(4, b), (i) => '<p>Draft ' + ((a - 1) * b + i + 1) + '.md</p>') +
        '<small>… through draft ' +
        a * b +
        '</small>';
    one('b').textContent = a + ' / 5';
    one('[data-act=prev]').disabled = a === 1;
    one('[data-act=next]').disabled = a === 5;
    say(
      slides
        ? 'Scene ' + a + ' of five.'
        : 'Records ' + ((a - 1) * b + 1) + ' to ' + a * b + ' of ' + b * 5 + '.',
    );
  }
  act((k) => go(a + (k === 'next' ? 1 : -1)));
  if (slides) {
    let x;
    box.onpointerdown = (e) => {
      x = e.clientX;
      box.setPointerCapture(e.pointerId);
    };
    box.onpointerup = (e) => {
      if (Math.abs(x - e.clientX) > 28) go(a + Math.sign(x - e.clientX));
    };
  }
  go(a);
});

teach('toolbar', ({ view, all, one, act, set, say }, a, b) => {
  view(
    'Use ← and → within the toolbar. Activate a style to toggle it.',
    '<div role="toolbar" aria-label="Format text" class="row">' +
      ['Bold', 'Italic', 'Underline'].map((s, i) => btn(i, s)).join('') +
      '</div><div class="sheet excerpt">Notes from the field</div>',
  );
  const items = all('button');
  function show() {
    items.forEach((el, i) => {
      el.tabIndex = i === a ? 0 : -1;
      el.classList.toggle('cursor', i === a);
      el.setAttribute('aria-pressed', String(i + 1 === b));
    });
    one('.sheet').style.cssText = ['', 'font-weight:bold', 'font-style:italic', 'text-decoration:underline'][
      b
    ];
    say(
      ['Plain text', 'Bold', 'Italic', 'Underline'][b] +
        ' · ' +
        items[a].textContent +
        ' is the current command.',
    );
  }
  function focus(i) {
    a = i;
    set(0, i);
    show();
    items[i].focus();
  }
  items.forEach((el) => arrows(el, (d) => focus((a + d + 3) % 3)));
  act((k) => {
    b = b === +k + 1 ? 0 : +k + 1;
    set(1, b);
    focus(+k);
  });
  show();
});

teach('window-splitter affordance', ({ id, view, one, set, say }, a, b) => {
  const split = id === 'window-splitter',
    vertical = split && b;
  let v = split ? a : 42;
  view(
    split
      ? 'Drag the divider or use its arrow keys.'
      : a
        ? 'Focus the divider and resize with the arrow keys.'
        : 'Grab the divider to resize both panes.',
    '<div class="panes ' +
      (vertical ? 'vertical' : '') +
      '"><div></div><button role="separator" aria-orientation="' +
      (vertical ? 'horizontal' : 'vertical') +
      '" aria-label="Pane size" aria-valuemin="22" aria-valuemax="78">' +
      (b || split ? '⋮' : '') +
      '</button><div></div></div>',
  );
  const box = one('.panes'),
    bar = one('button');
  function size(n) {
    v = clamp(Math.round(n), 22, 78);
    if (split) set(0, v);
    box.style.setProperty('--size', v + '%');
    bar.setAttribute('aria-valuenow', v);
    box.firstChild.textContent = v + '%';
    box.lastChild.textContent = 100 - v + '%';
    say('The first pane occupies ' + v + '% of the available space.');
  }
  drag(bar, null, (e) => {
    const r = box.getBoundingClientRect();
    size(100 * (vertical ? (e.clientY - r.top) / r.height : (e.clientX - r.left) / r.width));
  });
  arrows(bar, (d) => size(v + 2 * d));
  size(v);
});

teach('alert-banner', ({ view, one, set, act, say, fields }, a, b) => {
  const alert = '<div class="notice" role="alert"></div>';
  view(
    'Keep editing the draft while sending a status update.',
    (b ? '' : alert) +
      '<label>Draft<input type="text" value="A day in the mountains"></label>' +
      (b ? alert : '') +
      group(fields[0].options, a),
  );
  function show() {
    one('.notice').textContent = ['✓ Draft saved', '! Offline · saved locally', '× Could not save'][a];
    say('The message appears ' + (b ? 'below' : 'above') + ' the draft. Your text stays in place.');
  }
  act((k, el) => {
    a = +k;
    set(0, a);
    el.parentNode.querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', String(x === el)));
    show();
  });
  show();
});

teach('progress-bar meter-control', ({ id, view, one, set, say, act }, v, b) => {
  const meter = id === 'meter-control';
  view(
    meter ? 'Add files and watch the storage warning.' : 'Process a file or undo the last one.',
    '<b></b>' +
      (meter
        ? '<meter aria-label="Storage" min="0" max="100" high="' + b + '" optimum="0"></meter>'
        : '<progress aria-label="Completed files" max="' + b + '"></progress>') +
      '<div class="row">' +
      btn('sub', meter ? 'Free 10%' : 'Undo') +
      primary('add', meter ? 'Add 10%' : 'Process file') +
      '</div>',
  );
  function show() {
    one('b').textContent = meter ? v + '% used' : v + ' of ' + b + ' files';
    one('meter,progress').value = v;
    one('[data-act=sub]').disabled = !v;
    one('[data-act=add]').disabled = v === (meter ? 100 : b);
    say(
      meter
        ? v >= b
          ? 'Storage warning.'
          : 'Below the warning threshold.'
        : v === b
          ? 'Transfer complete.'
          : Math.round((v / b) * 100) + '% complete.',
    );
  }
  act((k) => {
    v = clamp(v + (k === 'sub' ? -1 : 1) * (meter ? 10 : 1), 0, meter ? 100 : b);
    set(0, v);
    show();
  });
  show();
});

teach('skip-link', ({ view, one, act, set, say }, a, b) => {
  view(
    'Use Tab through the links or skip directly to the article.',
    btn('skip', 'Skip to article') +
      '<div class="row">' +
      each(b, (i) => btn(i, ['News', 'Travel', 'Food', 'Culture', 'Film', 'Books'][i])) +
      '</div><article tabindex="-1" class="sheet">A weekend in Basel</article>',
  );
  act((k, el) => {
    if (k === 'skip') {
      one('article').focus();
      set(0, 1);
      say('Moved past ' + b + ' navigation items.');
    } else {
      one('article').textContent = 'Latest in ' + el.textContent;
      set(0, 0);
    }
  });
  one('article').classList.toggle('cursor', !!a);
});

teach('keyboard-shortcut-hint', ({ view, one, act, say, root, fields }, a, b) => {
  const shortcut = (b ? 'Ctrl' : '⌘') + ' + ' + ['F', 'S', 'P'][a];
  view(
    'Focus the example, then try the displayed shortcut.',
    btn('run', fields[0].options[a] + ' <kbd>' + shortcut + '</kbd>') +
      '<div class="sheet">Field notes</div>',
  );
  function run() {
    one('.sheet').textContent = ['Find in notes', 'Notes saved', 'Print preview · 1 page'][a];
    say('The shortcut and button both run the same local action.');
  }
  act(run);
  root.onkeydown = (e) => {
    if ((b ? e.ctrlKey : e.metaKey) && e.key.toLowerCase() === 'fsp'[a]) {
      e.preventDefault();
      run();
    }
  };
});

teach('password-visibility', ({ view, one, set, act, say }, a, b) => {
  view(
    'Reveal the sample value. You do not need a real password.',
    '<label>Demo password<input type="password" readonly autocomplete="off" value="' +
      'sample-value'.slice(0, b) +
      '"></label>' +
      btn('show', 'Show'),
  );
  function show() {
    one('input').type = a ? 'text' : 'password';
    one('button').textContent = a ? 'Hide' : 'Show';
    say('The ' + b + ' characters are ' + (a ? 'visible' : 'masked') + '.');
  }
  act(() => {
    a = 1 - a;
    set(0, a);
    show();
  });
  show();
});
