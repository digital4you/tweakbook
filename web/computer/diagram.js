import { clamp, render } from '../labs/core.js';
import { drag } from '../live/kit.js';

// Detailed illustrations share a 420-unit coordinate system. Keep pointer
// coordinates on the actual drawing. Only the small navigator pans the view.
export const diagramControls = `
  <div class="diagram-tools" hidden>
    <button type="button" class="diagram-prev" aria-label="View left"></button>
    <div class="diagram-map">
      <canvas width="420" height="155" aria-hidden="true"></canvas>
      <span></span>
      <input type="range" aria-label="Pan across diagram" min="0" max="100" step="1">
    </div>
    <button type="button" class="diagram-next" aria-label="View right"></button>
    <button type="button" class="diagram-zoom"></button>
  </div>
  <div class="diagram-key"></div>`;

export function diagram(u, model, canvas) {
  const { one, local, icon, esc, c, values } = u;
  const viewport = canvas.parentElement;
  const tools = one('.diagram-tools');
  const map = tools.querySelector('canvas');
  const thumb = one('.diagram-map span');
  const pan = one('.diagram-map input');
  const prev = one('.diagram-prev');
  const next = one('.diagram-next');
  const zoom = one('.diagram-zoom');
  const key = one('.diagram-key');
  const color = window.tweakbook.disciplines[c.area][2];
  const state = (local.diagram ??= { position: 0 });
  let lastWidth = 0;
  prev.innerHTML = next.innerHTML = icon('ChevronRight', 18);

  function move(position) {
    const range = canvas.clientWidth - viewport.clientWidth;
    state.position = clamp(position);
    viewport.scrollLeft = Math.round(range * state.position);
    thumb.style.width = (100 * viewport.clientWidth) / canvas.clientWidth + '%';
    thumb.style.left = (100 * viewport.scrollLeft) / canvas.clientWidth + '%';
    pan.value = Math.round(state.position * 100);
    prev.disabled = !viewport.scrollLeft;
    next.disabled = viewport.scrollLeft >= range;
  }

  function draw() {
    lastWidth = viewport.clientWidth;
    const compact = model.compact && lastWidth < 500;
    const expanded = state.expanded ?? (model.dense && !compact && lastWidth < 420);
    const width = expanded ? Math.max(840, lastWidth * 1.65) : lastWidth;
    // Collection footers repeat the live HTML result. Leave that space
    // to the wrapping text below the graphic.
    const height = model.collection ? 155 : 190;
    const scale = Math.max(2.5, Math.ceil((width / 420) * 2));
    if (canvas.width !== scale * 420 || canvas.height !== scale * height) {
      canvas.width = scale * 420;
      canvas.height = scale * height;
    }
    canvas.style.width = expanded ? width + 'px' : '100%';
    let rows = [];
    const result = render(canvas, c, color, values, 0.6, {
      compact: compact && !expanded,
      labelSize: Math.max(20, Math.ceil((12.5 * 420) / Math.max(210, lastWidth))),
      legend: (...entries) => {
        rows = entries;
      },
      hideFooter: model.collection,
    });
    key.innerHTML = rows
      .map(
        ([label, value, tone]) =>
          '<div><span style="--tone:' +
          tone +
          '">' +
          esc(label) +
          '</span><b>' +
          esc(String(value)) +
          '</b></div>',
      )
      .join('');
    tools.hidden = !expanded && !model.dense && lastWidth >= 420;
    tools.classList.toggle('overview', !expanded);
    zoom.innerHTML = expanded ? icon('ZoomOut', 16) + 'Fit view' : icon('ZoomIn', 16) + 'Zoom in';
    zoom.setAttribute('aria-label', expanded ? 'Fit entire diagram' : 'Zoom in on diagram');
    zoom.title = zoom.getAttribute('aria-label');
    if (expanded && lastWidth) {
      if (map.height !== height) map.height = height;
      map.getContext('2d').drawImage(canvas, 0, 0, 420, height);
      move(state.position);
    } else viewport.scrollLeft = 0;
    return result;
  }

  pan.oninput = () => move(pan.valueAsNumber / 100);
  const center = (e) => {
    const rect = map.getBoundingClientRect();
    const fraction = viewport.clientWidth / canvas.clientWidth;
    move(((e.clientX - rect.left) / rect.width - fraction / 2) / (1 - fraction));
  };
  drag(pan, center, center);
  const step = () => (viewport.clientWidth * 0.78) / (canvas.clientWidth - viewport.clientWidth);
  prev.onclick = () => move(state.position - step());
  next.onclick = () => move(state.position + step());
  zoom.onclick = () => {
    state.expanded = tools.classList.contains('overview');
    draw();
  };

  const observer = new ResizeObserver(() => {
    if (viewport.isConnected && viewport.clientWidth && lastWidth !== viewport.clientWidth) draw();
  });
  observer.observe(viewport);
  return { draw, dispose: () => observer.disconnect() };
}
