import { teach, btn, primary } from './kit.js';
teach(
  'keyboard-navigation visible-focus accessible-names focus-management modal-dialog',
  ({ id, view, one, all, icon, act, set, say, root }, position, treatment, closed) => {
    const modal = id === 'modal-dialog' || id === 'focus-management',
      names = id === 'accessible-names';
    const commands = names
      ? ['Save report', 'Copy link', 'Add to collection', 'Remove report']
      : ['Rename', 'Duplicate', 'Archive', 'Done'];
    view(
      modal
        ? 'Open the dialog, Tab between controls and use Escape to cancel.'
        : names
          ? 'Focus each icon to inspect its accessible name.'
          : 'Focus a control and move with Tab or Shift+Tab.',
      '<div class="spread"><b>April report</b>' +
        primary('open', modal ? 'Edit title' : 'Show actions') +
        '</div>' +
        (modal
          ? '<div class="mini-backdrop" ' +
            (closed ? 'hidden' : '') +
            '><div class="mini" role="dialog" aria-modal="true" aria-label="Edit report title"><b>Edit report title</b><form><label>Title<input type="text" maxlength="36" value="April report"></label><div class="row">' +
            btn('clear', 'Clear') +
            btn('cancel', 'Cancel') +
            '<button type="submit" class="go">Save</button>' +
            '</div></form><p class="status" role="status"></p></div></div>'
          : '<div class="row strip" ' +
            (closed ? 'hidden' : '') +
            '>' +
            commands
              .map((name, i) =>
                btn(
                  i,
                  names ? icon(['Bookmark', 'Copy', 'Plus', 'X'][i]) : name,
                  'aria-label="' + name + '"',
                ),
              )
              .join('') +
            '</div>') +
        '<p class="outside-status"></p>',
    );
    const trigger = one('[data-act=open]'),
      backdrop = one('.mini-backdrop'),
      popup = one('.mini'),
      bar = one('.strip'),
      innerStatus = one('.status'),
      outerStatus = one('.outside-status');
    const items = all(modal ? '.mini input,.mini button' : '.strip button');
    let title = 'April report';
    root.classList.toggle('hide-focus', treatment === 2);
    function highlight() {
      items.forEach((item, i) => {
        item.classList.toggle('cursor', position === i + 1 && treatment === 0);
        item.classList.toggle('fill', position === i + 1 && treatment === 1);
      });
      const text =
        (names ? 'Accessible name · ' : 'Tab stop ' + position + ' of 4 · ') +
        (modal ? ['Title', 'Clear', 'Cancel', 'Save'][position - 1] : commands[position - 1]);
      if (modal) innerStatus.textContent = text;
      else outerStatus.textContent = text;
    }
    items.forEach(
      (item, i) =>
        (item.onfocus = () => {
          position = i + 1;
          set(0, position);
          highlight();
        }),
    );
    function visibility() {
      if (!modal) {
        bar.hidden = !!closed;
        trigger.textContent = closed ? 'Show actions' : 'Hide actions';
        trigger.setAttribute('aria-expanded', String(!closed));
        if (closed) outerStatus.textContent = 'Actions closed.';
        else highlight();
      } else {
        backdrop.hidden = !!closed;
        trigger.setAttribute('aria-expanded', String(!closed));
        outerStatus.hidden = !closed;
        if (closed) outerStatus.textContent = 'Dialog closed.';
        else highlight();
      }
      set(2, closed);
    }
    function closeModal() {
      closed = 1;
      visibility();
      trigger.focus({ preventScroll: true });
      say('Focus returned to Edit title. ' + title + ' is the saved title.');
    }
    visibility();
    if (modal) {
      one('.mini form').onsubmit = (e) => {
        e.preventDefault();
        title = one('input').value.trim() || 'Untitled';
        one('b').textContent = title;
        closeModal();
      };
      popup.onkeydown = (e) => {
        if (e.key === 'Escape') {
          e.preventDefault();
          e.stopPropagation();
          closeModal();
        } else if (e.key === 'Tab') {
          const first = items[0],
            last = items.at(-1);
          if (e.shiftKey && document.activeElement === first) {
            e.preventDefault();
            last.focus();
          } else if (!e.shiftKey && document.activeElement === last) {
            e.preventDefault();
            first.focus();
          }
        }
      };
      say('The editor focuses ' + ['Title', 'Clear', 'Cancel', 'Save'][position - 1] + ' when opened.');
    }
    act((k, el) => {
      if (k === 'open') {
        if (modal) {
          closed = 0;
          one('input').value = title;
          visibility();
          items[position - 1].focus();
        } else {
          closed = 1 - closed;
          visibility();
          if (!closed) items[position - 1].focus();
        }
      } else if (k === 'clear') {
        one('input').value = '';
        one('input').focus();
      } else if (k === 'cancel') {
        closeModal();
      } else {
        el.focus();
        say(el.getAttribute('aria-label') + ' activated from tab stop ' + position + '.');
        if (!names && k === '3') {
          closed = 1;
          visibility();
          trigger.focus();
        }
      }
    });
    return () => {
      root.classList.remove('hide-focus');
    };
  },
);
teach('alternative-text', ({ view, one, act, say }, decor, hints) => {
  const alt = decor ? '' : 'Weekly visits rose from 20 to 40 to 80.';
  view(
    'Hide the image and read the remaining text.',
    '<b>' +
      (decor ? 'Illustrated newsletter' : 'Weekly visits') +
      '</b><div class="illustration" ' +
      (decor ? 'aria-hidden="true"' : 'role="img" aria-label="' + alt + '"') +
      '>' +
      (decor
        ? '<div class="landscape scene-1"></div>'
        : '<div class="columns">' +
          [20, 40, 80].map((n) => '<i style="height:' + n + '%">' + n + '</i>').join('') +
          '</div>') +
      '</div><p>' +
      (decor ? 'Your weekly roundup is ready.' : 'Traffic grew each week.') +
      '</p>' +
      btn('hide', 'Hide image'),
  );
  act((k, el) => {
    const hidden = (one('.illustration').hidden = !one('.illustration').hidden);
    el.textContent = hidden ? 'Show image' : 'Hide image';
    one('p').textContent =
      (decor ? 'Your weekly roundup is ready.' : 'Traffic grew each week.') +
      (hidden && hints && alt ? ' ' + alt : '');
    say(
      !hidden
        ? 'The image is visible again.'
        : decor
          ? 'Decorative imagery adds no information.'
          : hints
            ? 'The text alternative carries the numerical trend.'
            : 'Without a description, the exact values are lost.',
    );
  });
});
teach('text-contrast', ({ view, one, act, set, say }, a, b) => {
  view(
    'Swap the colors or try a high-contrast pair.',
    '<div class="contrast">Quiet streets<br><small>Notes from a Sunday walk</small></div><div class="row">' +
      btn('swap', 'Swap colors') +
      btn('strong', 'High contrast') +
      '</div>',
  );
  function shade(l) {
    const k = l / 100;
    const v = Math.round(255 * (k < 0.0031308 ? 12.92 * k : 1.055 * k ** (1 / 2.4) - 0.055));
    return 'rgb(' + v + ' ' + v + ' ' + v + ')';
  }
  function paint() {
    one('.contrast').style.cssText = 'background:' + shade(b) + ';color:' + shade(a);
    set(0, a);
    set(1, b);
    say(
      'Contrast ratio ' +
        ((Math.max(a, b) + 5) / (Math.min(a, b) + 5)).toFixed(2) +
        ' to 1. Try reading the smaller line.',
    );
  }
  act((k) => {
    [a, b] = k === 'swap' ? [b, a] : [100, 0];
    paint();
  });
  paint();
});
teach('reflow', ({ view, one, act, set, say }, a, b) => {
  view(
    'Magnify the text, then narrow the reading pane.',
    '<div class="sheet article"><b>Travel notes</b><p>Follow the river to the bridge, then turn left.</p></div><div class="row">' +
      btn('narrow', 'Change width') +
      btn('zoom', 'Change zoom') +
      '</div>',
  );
  function paint() {
    const el = one('.article');
    el.style.cssText = 'width:' + a + 'px;max-width:100%;font-size:' + b * 0.14 + 'px';
    set(0, a);
    set(1, b);
    say(
      Math.round(el.getBoundingClientRect().width) +
        ' px wide · ' +
        b +
        '% text size. The text wraps to fit.',
    );
  }
  act((k) => {
    if (k === 'zoom') b = b === 200 ? 100 : 200;
    else a = a === 120 ? 370 : 120;
    paint();
  });
  paint();
});
teach('redundant-encoding', ({ view, one, act, set, say, local }, failure, hints) => {
  view(
    'Remove color, then compare the two outcomes.',
    '<div class="sheet signal"></div><div class="row">' +
      btn('color', 'Grayscale') +
      btn('toggle', 'Change result') +
      '</div>',
  );
  let gray = !!local.gray;
  function paint() {
    const signal = one('.signal');
    signal.innerHTML =
      '<i style="background:' +
      (failure ? '#ec6b72' : '#6baa85') +
      '"></i>' +
      (hints ? (failure ? '× Save failed' : '✓ Saved') : 'Save status');
    signal.style.filter = gray ? 'grayscale(1)' : 'none';
    one('[data-act=color]').setAttribute('aria-pressed', String(gray));
    set(0, failure);
    say(
      hints
        ? 'Text and shape identify the result even in grayscale.'
        : 'Can you recognize the result using the dot alone?',
    );
  }
  act((k) => {
    if (k === 'color') gray = local.gray = !gray;
    else failure = 1 - failure;
    paint();
  });
  paint();
});
