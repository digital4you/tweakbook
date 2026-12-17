export function dropdown(root, label, symbol, icon, onSelect, searchable = false) {
  const id = root.id + '-list';
  root.innerHTML = `<button class="select" aria-haspopup="listbox" aria-expanded="false" aria-controls="${id}">${icon(symbol, 16)}<span></span>${icon('ChevronDown', 15)}</button>
  <div class="choices-panel" hidden>
    ${searchable ? `<label class="topic-query">${icon('Search', 16)}<input role="combobox" aria-expanded="true" aria-controls="${id}" aria-autocomplete="list" aria-label="Search topics" placeholder="Search topics…" autocomplete="off"></label>` : ''}
    <div class="options-list" id="${id}" role="listbox" aria-label="${label}"></div>
    <p hidden role="status">No matching topics</p>
  </div>`;
  const trigger = root.querySelector('button'),
    panel = root.querySelector('.choices-panel'),
    list = root.querySelector('.options-list'),
    input = root.querySelector('input');
  const focus = input || list;
  if (!input) list.tabIndex = -1;
  let entries = [],
    shown = [],
    current,
    active = -1;
  function close(restore = false) {
    if (panel.hidden) return;
    panel.hidden = true;
    trigger.setAttribute('aria-expanded', 'false');
    focus.removeAttribute('aria-activedescendant');
    if (restore) trigger.focus({ preventScroll: true });
  }
  function highlight(index) {
    list.children[active]?.classList.remove('active');
    active = index;
    const node = list.children[index];
    if (!node) return focus.removeAttribute('aria-activedescendant');
    node.classList.add('active');
    focus.setAttribute('aria-activedescendant', node.id);
    if (node.offsetTop < list.scrollTop) list.scrollTop = node.offsetTop;
    else if (node.offsetTop + node.offsetHeight > list.scrollTop + list.clientHeight)
      list.scrollTop = node.offsetTop + node.offsetHeight - list.clientHeight;
  }
  function filter() {
    const term = input?.value.trim().toLowerCase() || '';
    shown = entries.filter((e) => e.name.toLowerCase().includes(term));
    list.replaceChildren();
    shown.forEach(({ name, value, count }, i) => {
      const option = document.createElement('div');
      option.id = id + '-' + i;
      option.setAttribute('role', 'option');
      option.setAttribute('aria-selected', value === current);
      option.innerHTML = `<span></span>${count != null ? '<small>' + count + '</small>' : ''}${icon('Check', 15)}`;
      option.firstElementChild.textContent = name;
      option.onclick = () => choose(i);
      list.append(option);
    });
    list.scrollTop = 0;
    root.querySelector('p').hidden = !!shown.length;
    highlight(
      shown.length
        ? Math.max(
            0,
            shown.findIndex((e) => e.value === current),
          )
        : -1,
    );
  }
  function choose(i) {
    if (!shown[i]) return;
    close(true);
    onSelect(shown[i].value);
  }
  function open() {
    document.querySelectorAll('.dropdown .select[aria-expanded="true"]').forEach((el) => el.click());
    if (input) input.value = '';
    panel.hidden = false;
    trigger.setAttribute('aria-expanded', 'true');
    filter();
    focus.focus({ preventScroll: true });
  }
  trigger.onclick = () => (panel.hidden ? open() : close());
  if (input) input.oninput = filter;
  list.onmousedown = (e) => e.preventDefault();
  root.onkeydown = (e) => {
    if (e.isComposing) return;
    const { key } = e;
    if (panel.hidden) {
      if (key === 'ArrowDown' || key === 'ArrowUp') {
        e.preventDefault();
        open();
      }
      return;
    }
    if (key === 'Tab') return close();
    if (key === 'Escape') close(true);
    else if (key === 'Enter' || (!input && key === ' ')) choose(active);
    else if (key === 'ArrowDown' || key === 'ArrowUp') {
      if (shown.length) highlight((active + shown.length + (key === 'ArrowDown' ? 1 : -1)) % shown.length);
    } else if (!input && ['Home', 'End'].includes(key)) highlight(key === 'Home' ? 0 : shown.length - 1);
    else return;
    e.preventDefault();
    e.stopPropagation();
  };
  for (const event of ['pointerdown', 'focusin'])
    document.addEventListener(event, (e) => {
      if (!root.contains(e.target)) close();
    });
  window.addEventListener('popstate', () => close());
  return (choices, value) => {
    entries = choices;
    current = value;
    const name = entries.find((entry) => entry.value === value)?.name;
    trigger.querySelector('span').textContent = name;
    trigger.setAttribute('aria-label', label + ', ' + name);
    trigger.title = name;
    if (!panel.hidden) filter();
  };
}
