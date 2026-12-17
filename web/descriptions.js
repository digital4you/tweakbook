const starters = ['layout-shift', 'depth-of-field', 'coyote-time', 'source-grounding'];

// When a discipline or topic is active, offer examples that can actually be found there.
export function examples(items) {
  const concepts = items.filter((c) => c.area && c.description);
  const chosen = starters.map((id) => concepts.find((c) => c.id === id)).filter(Boolean);
  for (const item of concepts) {
    if (chosen.length === 4) break;
    if (!chosen.includes(item)) chosen.push(item);
  }
  return chosen;
}

export function describeMenu(input, choices, icon, onChoose) {
  const panel = document.querySelector('#examples');
  const list = panel.querySelector('[role=listbox]');
  let active = -1;
  function close() {
    panel.hidden = true;
    input.setAttribute('aria-expanded', 'false');
    input.removeAttribute('aria-activedescendant');
    active = -1;
  }
  function open() {
    if (input.value || !panel.hidden) return;
    const items = choices();
    if (!items.length) return;
    list.replaceChildren();
    for (const c of items) {
      const option = document.createElement('div');
      option.id = 'example-' + c.id;
      option.setAttribute('role', 'option');
      option.setAttribute('aria-selected', 'false');
      option.innerHTML = icon('Search', 15) + '<span></span>' + icon('ChevronRight', 16);
      option.querySelector('span').textContent = c.description;
      option.onclick = () => {
        close();
        onChoose(c);
      };
      list.append(option);
    }
    panel.hidden = false;
    input.setAttribute('aria-expanded', 'true');
  }
  input.addEventListener('focus', open);
  input.addEventListener('click', open);
  input.addEventListener('input', () => (input.value ? close() : open()));
  input.addEventListener('blur', close);
  list.onmousedown = (e) => e.preventDefault();
  document.addEventListener('pointerdown', (e) => {
    if (!panel.contains(e.target) && e.target !== input) close();
  });
  input.addEventListener('keydown', (e) => {
    if (e.isComposing || input.value) return;
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      open();
      if (panel.hidden) return;
      const n = list.children.length;
      active =
        active < 0
          ? e.key === 'ArrowDown'
            ? 0
            : n - 1
          : (active + (e.key === 'ArrowDown' ? 1 : -1) + n) % n;
      for (const [i, el] of [...list.children].entries()) el.setAttribute('aria-selected', i === active);
      const selected = list.children[active];
      input.setAttribute('aria-activedescendant', selected.id);
      selected.scrollIntoView({ block: 'nearest' });
    } else if (!panel.hidden && e.key === 'Enter' && active >= 0) list.children[active].click();
    else if (!panel.hidden && e.key === 'Escape') close();
    else return;
    e.preventDefault();
    e.stopPropagation();
  });
  return close;
}
