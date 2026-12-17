import { teach, btn, each, drag, arrows, primary } from './kit.js';

const copy =
  'The night train leaves at seven. Watch the sun set over the lake before the line climbs into the mountains. Bring a warm coat for the walk home.';
teach(
  'line-length leading line-clamping type-scale font-pairing variable-fonts alignment tracking hanging-punctuation',
  ({ id, view, one, fields, local, say, act }, a, b) => {
    const title = ['type-scale', 'font-pairing', 'alignment'].includes(id);
    const short = ['variable-fonts', 'tracking'].includes(id);
    const clamp = id === 'line-clamping';
    view(
      'Edit the text and adjust its settings to check the layout.',
      '<div class="sheet proof">' +
        (title ? '<h4></h4>' : '') +
        '<p></p></div>' +
        (clamp ? btn('expand', 'Read more') : '') +
        '<label>Sample text<textarea rows="2" maxlength="360"></textarea></label>',
    );
    const page = one('.proof'),
      heading = one('h4'),
      p = one('p'),
      input = one('textarea');
    input.value = local.text ?? (short ? 'Alpine' : copy);
    if (title)
      heading.textContent =
        id === 'alignment' && b ? 'Through the mountains on the last train' : 'Night train';
    const font = (i, v) => (fields[i].options[v] === 'Monospace' ? 'monospace' : fields[i].options[v]);
    switch (id) {
      case 'line-length':
        page.style.width = a + 'px';
        p.style.fontSize = b + 'px';
        break;
      case 'leading':
        p.style.lineHeight = a + 'px';
        p.style.fontSize = b + 'px';
        break;
      case 'line-clamping':
        page.style.width = b + 'px';
        p.style.cssText =
          'display:-webkit-box;overflow:hidden;-webkit-box-orient:vertical;-webkit-line-clamp:' + a;
        break;
      case 'type-scale':
        heading.style.fontSize = a * b * b + 'px';
        p.style.fontSize = a + 'px';
        break;
      case 'font-pairing':
        heading.style.fontFamily = font(0, a);
        p.style.fontFamily = font(1, b);
        break;
      case 'variable-fonts':
        p.style.fontWeight = a;
        p.style.fontSize = b + 'px';
        break;
      case 'alignment':
        page.style.textAlign = ['left', 'center', 'right'][a];
        break;
      case 'tracking':
        p.style.letterSpacing = a + 'px';
        p.style.fontSize = b + 'px';
        break;
      case 'hanging-punctuation':
        page.style.paddingLeft = '24px';
        p.style.textIndent = -a + 'px';
        p.style.fontSize = b + 'px';
        break;
    }
    function show() {
      local.text = input.value;
      p.textContent = id === 'hanging-punctuation' ? '“' + local.text + '”' : local.text;
      say(
        local.text.length +
          ' characters in ' +
          page.clientWidth +
          ' px. Only the layout settings go into the prompt.',
      );
    }
    if (clamp)
      act((k, button) => {
        const expanded = button.textContent === 'Read more';
        p.style.webkitLineClamp = expanded ? 'unset' : a;
        button.textContent = expanded ? 'Show less' : 'Read more';
        button.setAttribute('aria-expanded', String(expanded));
      });
    input.oninput = show;
    show();
  },
);

teach('component-variants content-stress-testing', ({ id, view, act, one, say, set, fields }, a, b) => {
  const variants = id === 'component-variants';
  view(
    variants ? 'Try a button. Compare its intent and size.' : 'Try a longer label in the same space.',
    '<div class="field action-test"></div><div class="row">' +
      btn('change', variants ? 'Next variant' : 'Next label') +
      '</div>',
  );
  function show() {
    const text = variants ? ['Publish', 'Cancel', 'Delete'][a] : fields[0].options[a];
    one('.field').innerHTML = btn('test', text, 'class="' + (variants && a === 1 ? '' : 'go') + '"');
    const button = one('[data-act=test]');
    if (variants) {
      button.style.padding = [5, 12, 18][b] + 'px ' + [12, 24, 42][b] + 'px';
      if (a === 2) {
        button.style.background = '#ff879c';
        button.style.color = '#171421';
      }
    } else button.style.width = b + 'px';
    say(
      variants
        ? fields[0].options[a] + ' · ' + fields[1].options[b]
        : button.offsetHeight > 44
          ? 'The label wraps. Try a wider button.'
          : 'The label fits on one line.',
    );
  }
  act((k, el) => {
    if (k === 'change') {
      a = (a + 1) % 3;
      set(0, a);
      show();
    } else say(el.textContent + ' selected in this preview.');
  });
  show();
});
teach('responsive-composition modular-grid gutters', ({ id, view, one, set, say, act, local }, a, b) => {
  const resize = id === 'responsive-composition';
  let width = resize ? a : (local.width ?? 334);
  view(
    'Drag the right edge to resize the layout, or use the arrow keys.',
    '<div class="resize-frame"><div class="tiles">' +
      each(8, (i) => '<i>' + (i + 1) + '</i>') +
      '</div>' +
      btn('edge', '⋮', 'aria-label="Resize layout"') +
      '</div>',
  );
  const el = one('.resize-frame');
  function paint() {
    const gap = resize ? 8 : id === 'gutters' ? a : b;
    el.style.width = width + 'px';
    const x = one('.tiles');
    const n = resize ? Math.max(1, Math.floor((x.clientWidth + gap) / (b + gap))) : id === 'gutters' ? b : a;
    x.style.gap = Math.min(gap, Math.max(0, (x.clientWidth - 12 * n) / Math.max(1, n - 1))) + 'px';
    x.style.gridTemplateColumns = 'repeat(' + n + ',minmax(0,1fr))';
    say(n + ' columns in ' + x.clientWidth + ' px of available width.');
  }
  function update(v) {
    width = local.width = Math.max(115, Math.min(Math.round(v), 380));
    if (resize) set(0, width);
    paint();
  }
  drag(one('button'), null, (e) => update(e.clientX - el.getBoundingClientRect().left));
  arrows(one('button'), (d) => update(width + d * 8));
  paint();
});
teach('atomic-design', ({ view, one, set, act, say, local }, a, b) => {
  view(
    'Assemble the input, icon and action into a search toolbar.',
    '<div class="row">' +
      btn('less', 'Take apart') +
      primary('add', 'Assemble') +
      '</div><div class="row assembly"></div>',
  );
  function show() {
    const row = one('.assembly');
    row.style.gap = b + 'px';
    row.innerHTML =
      (a === 0 ? '<span>⌕</span>' : '') +
      '<input type="search" aria-label="Search in sample" placeholder="' +
      (a ? '⌕  Search' : 'Search') +
      '">' +
      (a !== 1 ? btn('run', 'Find') : '');
    one('input').value = local.query ?? '';
    one('input').oninput = (e) => (local.query = e.target.value);
    one('[data-act=less]').disabled = a === 0;
    one('[data-act=add]').disabled = a === 2;
    say(['Separate pieces', 'Combined search field', 'Toolbar with an action'][a] + '.');
  }
  act((k) => {
    if (k === 'run') say('Search applied to the sample.');
    else {
      a += k === 'add' ? 1 : -1;
      set(0, a);
      show();
    }
  });
  show();
});
teach('design-tokens semantic-color', ({ id, view, one, set, act, say }, a, b) => {
  const theme = id === 'design-tokens';
  view(
    'Change the base hue, then try a different ' + (theme ? 'theme.' : 'status.'),
    '<div class="sheet theme-box"><b></b><p></p>' +
      btn('flip', theme ? 'Switch theme' : 'Next state') +
      '</div><div class="row">' +
      [24, 138, 208, 260, 330]
        .map((h) =>
          btn(h, '', 'aria-label="Use hue ' + h + '" style="background:hsl(' + h + ' 70% 60%);width:34px"'),
        )
        .join('') +
      '</div>',
  );
  function paint() {
    const box = one('.theme-box'),
      h = theme ? a : (a + [0, 60, 210][b]) % 360;
    box.style.background = 'hsl(' + h + ' 35% ' + (theme && b ? 93 : 17) + '%)';
    box.style.color = theme && b ? '#181822' : '#fdfcff';
    one('b').textContent = theme ? 'Studio workspace' : ['✓ Saved', '! Review required', '× Save failed'][b];
    one('p').textContent = 'Hue ' + h + '°';
    one('button').style.cssText = 'background:hsl(' + h + ' 72% 79%);color:#1a1b24';
    say(
      theme
        ? 'The panel and action use the same hue token.'
        : 'Text and symbol stay meaningful when the hue changes.',
    );
  }
  act((k) => {
    if (k === 'flip') {
      b = (b + 1) % (theme ? 2 : 3);
      set(1, b);
    } else {
      a = +k;
      set(0, a);
    }
    paint();
  });
  paint();
});
