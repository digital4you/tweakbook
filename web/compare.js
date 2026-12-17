import { labs, fmt, render } from './labs/index.js';
import { navSample, wireNav } from './field/ui.js';

export function compare(root, result, { settings, save, selected, icon, esc, conceptLink }) {
  const { previews = [], combination = [], facets = [], active } = result;
  if (!previews.length) return;
  const group = combination.length > 1;
  const cards = group ? combination : previews;
  const section = document.createElement('section');
  const has = (id) => cards.some((c) => c.id === id);
  const value = (id) => settings(cards.find((c) => c.id === id));
  const navigation = group && (has('floating-navigation') || has('sticky-navigation'));
  const heading = group
    ? 'Try these together'
    : cards.length === 1
      ? 'A possible match'
      : 'Compare possibilities';
  section.className = 'compare';
  section.ariaLabel = heading;
  section.innerHTML =
    (facets.length
      ? '<div class="refine" role="group" aria-label="Refine this description">' +
        [...facets, 'Everything']
          .map(
            (f) =>
              '<button data-do="refine:' +
              f +
              '" aria-pressed="' +
              ((active || 'Everything') === f) +
              '">' +
              esc(f) +
              '</button>',
          )
          .join('') +
        '</div>'
      : '') +
    '<div class="compare-head"><h2>' +
    heading +
    '</h2>' +
    (group
      ? '<button class="primary" data-do="combine">' + icon('Plus', 16) + 'Add all to prompt</button>'
      : '') +
    '</div>' +
    (navigation
      ? '<div class="nav-combo"></div><small>Scroll inside the scene or choose a section to try the navigation.</small>'
      : '') +
    (group && !navigation
      ? '<label class="combined"><span>Combined preview</span><input aria-label="Scrub combined preview" type="range" min="0" max="100" value="60"></label>'
      : '') +
    '<div class="interpretations">' +
    cards
      .map((c) => {
        const f = labs.get(c.id).fields[0],
          v = settings(c)[0];
        return (
          '<div class="interpretation"><button class="try-scene" data-do="open:' +
          c.id +
          '" aria-label="Tweak ' +
          esc(c.title) +
          '"><canvas width="840" height="380"></canvas></button>' +
          '<div class="compare-body"><strong>' +
          conceptLink(c) +
          '</strong><p>' +
          esc(c.discovery.traits) +
          '</p>' +
          '<label><span>' +
          esc(f.name) +
          ' <output>' +
          esc(fmt(f, v)) +
          '</output></span><input type="range" aria-label="' +
          esc(c.title + ' · ' + f.name) +
          '" min="' +
          f.min +
          '" max="' +
          f.max +
          '" step="' +
          f.step +
          '" value="' +
          v +
          '"></label>' +
          '<div><button class="link" data-do="open:' +
          c.id +
          '">' +
          icon('SlidersHorizontal', 15) +
          'Tweak</button><button class="link" data-do="pick:' +
          c.id +
          '">' +
          (selected.has(c.id) ? icon('Layers', 15) + 'Builder' : icon('Plus', 15) + 'Add to prompt') +
          '</button></div></div></div>'
        );
      })
      .join('') +
    '</div>';
  root.append(section);
  const stage = section.querySelector('.nav-combo');
  let dispose;
  function scene() {
    if (!stage) return;
    dispose?.();
    const [blur, tint] = has('glassmorphism') ? value('glassmorphism') : [0, 100];
    const [offset, height] = value(has('floating-navigation') ? 'floating-navigation' : 'sticky-navigation');
    const scroll = stage.firstChild?.scrollTop || 0;
    stage.innerHTML = navSample({
      glass: has('glassmorphism'),
      floating: has('floating-navigation'),
      blur,
      tint,
      offset,
      height,
    });
    dispose = wireNav(
      stage,
      has('scroll-linked-motion') && value('scroll-linked-motion'),
      has('spring-motion') && value('spring-motion'),
    );
    stage.firstChild.scrollTop = scroll;
  }
  scene();
  const redraw = Array.from(section.querySelectorAll('.interpretation'), (el, i) => {
    const c = cards[i],
      { fields } = labs.get(c.id),
      f = fields[0];
    const input = el.querySelector('input'),
      out = el.querySelector('output');
    function draw(values, t = 0.6) {
      render(el.querySelector('canvas'), c, window.tweakbook.disciplines[c.area][2], values, t);
      out.textContent = fmt(f, values[0]);
      input.value = values[0];
      input.setAttribute('aria-valuetext', out.textContent);
    }
    draw(settings(c));
    input.oninput = () => {
      const values = [...settings(c)];
      values[0] = +input.value;
      if (c.id === 'progressive-disclosure') values[2] = 0;
      if (c.id === 'progress-bar') values[0] = Math.min(values[0], values[1]);
      save(c, values);
      draw(values);
      if (navigation) scene();
    };
    return (t) => {
      const values = [...settings(c)];
      if (!labs.get(c.id).duration) {
        values[0] = +(f.min + Math.round((t * (f.max - f.min)) / f.step) * f.step).toFixed(5);
        if (c.id === 'progressive-disclosure') values[2] = 0;
        if (c.id === 'progress-bar') values[0] = Math.min(values[0], values[1]);
        save(c, values);
      }
      draw(values, t);
    };
  });
  const scrub = section.querySelector('.combined input');
  if (scrub) scrub.oninput = () => redraw.forEach((fn) => fn(+scrub.value / 100));
  return () => dispose?.();
}
