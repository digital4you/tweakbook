import { labs, clamp, seq } from '../labs/core.js';
export { clamp, seq };
export const each = (n, fn) => seq(n, fn).join('');
export function teach(ids, interact) {
  for (const id of ids.split(' ')) {
    const lab = labs.get(id);
    if (!lab || lab.interact) throw Error('Invalid live example ' + id);
    lab.interact = interact;
  }
}
export function topic(name, interact) {
  for (const [id, lab] of labs) if (lab.study?.topic === name) teach(id, interact);
}
export const btn = (key, label, attrs = '') =>
  '<button type="button" data-act="' + key + '" ' + attrs + '>' + label + '</button>';
export const primary = (key, label) => btn(key, label, 'class="go"');
export const group = (labels, value, role = 'group') =>
  '<div class="row" role="' +
  role +
  '">' +
  labels.map((label, i) => btn(i, label, 'aria-pressed="' + (i === value) + '"')).join('') +
  '</div>';
export const range = (name, min, max, val, step = 1) =>
  '<input type="range" aria-label="' +
  name +
  '" min="' +
  min +
  '" max="' +
  max +
  '" step="' +
  step +
  '" value="' +
  val +
  '">';
export function drag(el, start, move, end) {
  let origin;
  el.onpointerdown = (e) => {
    if (!e.isPrimary || e.button !== 0) return;
    origin = { x: e.clientX, y: e.clientY, id: e.pointerId };
    try {
      el.setPointerCapture(e.pointerId);
    } catch {}
    start?.(e);
  };
  el.onpointermove = (e) => {
    if (origin?.id === e.pointerId) move(e, e.clientX - origin.x, e.clientY - origin.y);
  };
  el.onlostpointercapture =
    el.onpointercancel =
    el.onpointerup =
      (e) => {
        if (origin?.id !== e.pointerId) return;
        origin = null;
        end?.(e, e.type !== 'pointerup');
      };
}
export function arrows(el, fn) {
  el.onkeydown = (e) => {
    const d = { ArrowLeft: -1, ArrowRight: 1, ArrowDown: 1, ArrowUp: -1 }[e.key];
    if (d) {
      e.preventDefault();
      fn(d, e);
    }
  };
}
