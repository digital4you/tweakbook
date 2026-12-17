import '../labs/index.js';
import { labs, fmt, clamp } from '../labs/core.js';
import './widgets.js';
import './gestures.js';
import './flows.js';
import './access.js';
import './tools.js';
import './explore.js';
import './language.js';
import './design.js';
import './paths.js';

export const interactive = (c) => Boolean(labs.get(c.id)?.interact);

// Only the numeric example settings go into prompts and storage. Typed text,
// pending actions and other temporary state belong to this open example.
export function mountExample(dialog, c, icon, esc, settings, save, prompt) {
  const { fields, interact } = labs.get(c.id);
  const root = dialog.querySelector('.sample'),
    params = dialog.querySelector('.params');
  const one = (selector) => root.querySelector(selector);
  const all = (selector) => [...root.querySelectorAll(selector)];
  const reading = dialog.querySelector('#reading');
  const say = (s) => (reading.textContent = s);
  const timers = new Set();
  let cleanup,
    values,
    local = {},
    revision = 0;
  function dispose() {
    revision++;
    for (const id of timers) clearTimeout(id);
    timers.clear();
    cleanup?.();
    cleanup = null;
    root.onclick =
      root.onkeydown =
      root.oninput =
      root.onchange =
      root.onpointerdown =
      root.onpointermove =
      root.onpointerup =
      root.onscroll =
        null;
  }
  function after(ms, fn) {
    const id = setTimeout(() => {
      timers.delete(id);
      if (dialog.open && root.isConnected) fn();
    }, ms);
    timers.add(id);
    return id;
  }
  params.classList.add('example-controls');
  params.innerHTML = fields
    .map((f, i) =>
      f.options
        ? '<div role="group" aria-label="' +
          esc(f.name) +
          '"><span>' +
          esc(f.name) +
          '</span><div class="agent-choices">' +
          f.options
            .map(
              (s, j) => '<button type="button" data-index="' + i + '" data-option="' + j + '">' + esc(s) + '</button>',
            )
            .join('') +
          '</div></div>'
        : '<label><span>' +
          esc(f.name) +
          '</span><output></output><input type="range" min="' +
          f.min +
          '" max="' +
          f.max +
          '" step="' +
          f.step +
          '" aria-label="' +
          esc(f.name) +
          '" data-index="' +
          i +
          '"></label>',
    )
    .join('');
  function sync() {
    for (const el of params.querySelectorAll('[data-index]')) {
      const i = +el.dataset.index,
        v = values[i];
      if (el.matches('button')) el.setAttribute('aria-pressed', String(v === +el.dataset.option));
      else {
        if (c.id === 'progressive-disclosure' && i === 2) el.max = values[1];
        if (c.id === 'progress-bar' && i === 0) el.max = values[1];
        el.value = v;
        el.previousElementSibling.textContent = fmt(fields[i], v);
        el.setAttribute('aria-valuetext', fmt(fields[i], v));
      }
    }
    dialog.querySelector('.snippet p').textContent = prompt();
  }
  function set(i, value) {
    const f = fields[i];
    const next = clamp(+(f.min + Math.round((value - f.min) / f.step) * f.step).toFixed(5), f.min, f.max);
    if (next === values[i] || !Number.isFinite(next)) return;
    values[i] = next;
    if (c.id === 'progress-bar') values[0] = Math.min(values[0], values[1]);
    if (c.id === 'progressive-disclosure') values[2] = Math.min(values[2], values[1]);
    save([...values]);
    sync();
  }
  function view(tip, html, outcome = '') {
    dialog.querySelector('.try-tip').innerHTML = icon('MousePointer2', 16) + '<span>' + esc(tip) + '</span>';
    root.innerHTML = html;
    say(outcome || fields.map((f, i) => f.name + ' · ' + fmt(f, values[i])).join('   /   '));
  }
  function act(fn) {
    root.onclick = (e) => {
      const button = e.target.closest('[data-act]');
      if (button && root.contains(button)) fn(button.dataset.act, button, e);
    };
  }
  function start() {
    const focus = root.contains(document.activeElement) ? document.activeElement.dataset.act : null;
    dispose();
    // Closing a dialog or rebuilding its contents can queue a final toggle,
    // scroll or focus event. A retired view must never change the active one.
    const mounted = revision;
    const current =
      (fn) =>
      (...args) => {
        if (mounted === revision && dialog.open && root.isConnected) return fn(...args);
      };
    values = [...settings()];
    if (c.id === 'progress-bar') values[0] = Math.min(values[0], values[1]);
    if (c.id === 'progressive-disclosure') values[2] = Math.min(values[2], values[1]);
    sync();
    cleanup = interact(
      {
        id: c.id,
        c,
        root,
        view: current(view),
        one,
        all,
        say: current(say),
        set: current(set),
        values,
        local,
        act,
        after,
        esc,
        icon,
        fields,
        reduced: () => document.body.classList.contains('reduce'),
      },
      ...values,
    );
    if (focus != null) one('[data-act="' + CSS.escape(focus) + '"]')?.focus({ preventScroll: true });
  }
  params.onclick = (e) => {
    const btn = e.target.closest('[data-option]');
    if (btn) {
      const i = +btn.dataset.index,
        v = +btn.dataset.option;
      if (v === values[i]) return;
      set(i, v);
      start();
    }
  };
  params.oninput = (e) => {
    set(+e.target.dataset.index, +e.target.value);
    start();
  };
  dialog.querySelector('.reset').onclick = () => {
    local = {};
    save();
    start();
  };
  start();
  return dispose;
}
