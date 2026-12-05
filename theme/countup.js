// Business Text afterRender (append to any panel that shows big numbers):
// numbers in .num / .pc that changed since the last refresh count up/down over 900 ms and flash green/red.
// Previous values are remembered per panel + element index in window.__gxn.
{ const sec = context.element && context.element.closest('section'); if (sec && context.element.querySelector('.gx-bare-marker')) sec.classList.add('gx-bare'); }
(() => {
const root = context.element; if (!root) return;
const S = window.__gxn || (window.__gxn = {});
const host = root.closest('[data-viz-panel-key]') || root.closest('[data-panelid]');
const pk = (host && (host.getAttribute('data-viz-panel-key') || host.getAttribute('data-panelid'))) || '';
const RX = /^(\s*)([+\-−]?)([\d,]*\.?\d+)([KMB%]?)(.*)$/s;      // prefix, sign, number, unit, suffix
const ease = (x) => 1 - Math.pow(1 - x, 3);
root.querySelectorAll('.num, .pc').forEach((el, i) => {
  const node = [...el.childNodes].find((n) => n.nodeType === 3 && n.nodeValue.trim());
  if (!node) return;
  const m = node.nodeValue.match(RX); if (!m) return;
  const dec = (m[3].split('.')[1] || '').length, comma = m[3].includes(',');
  const neg = m[2] === '-' || m[2] === '−';
  const val = parseFloat(m[3].replace(/,/g, '')) * (neg ? -1 : 1);
  const key = pk + '|' + i, prev = S[key];
  S[key] = { v: val, u: m[4] + '|' + m[5] };
  if (!prev || prev.u !== S[key].u || prev.v === val || !isFinite(prev.v)) return;   // first render or unit changed
  const fmt = (x) => { const [a, b] = Math.abs(x).toFixed(dec).split('.');
    return m[1] + (x < 0 ? (m[2] || '-') : (m[2] === '+' ? '+' : '')) + (comma ? a.replace(/\B(?=(\d{3})+(?!\d))/g, ',') : a) + (b ? '.' + b : '') + m[4] + m[5]; };
  el.classList.remove('gx-up', 'gx-dn'); void el.offsetWidth; el.classList.add(val > prev.v ? 'gx-up' : 'gx-dn');
  const t0 = performance.now(), D = 900;
  const step = (t) => { const q = Math.min(1, (t - t0) / D); node.nodeValue = fmt(prev.v + (val - prev.v) * ease(q)); if (q < 1) requestAnimationFrame(step); };
  node.nodeValue = fmt(prev.v); requestAnimationFrame(step);
});
})();
