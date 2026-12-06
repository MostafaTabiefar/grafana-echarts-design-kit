// Business Text afterRender: target bullets built from the hourly trend rows (point the panel at the trend
// panel with the -- Dashboard -- datasource). Content of the panel: <div class='gx gx-bare-marker'><div class='gx-tg'></div></div>
// CFG = { metrics: [{ nm: 'Orders', a: 'Actual', t: 'Target', rr: 'Orders' }], good: 90, ok: 70 }
(() => {
const CFG = __CFG__;
if (!context.element || !context.element.querySelector('.gx-tg')) return;
// Business Text (v6) can re-render the template right after afterRender, swapping .gx-tg for a fresh empty
// node without calling afterRender again. So paint whichever .gx-tg is current, and keep ONE observer per
// panel <section> that repaints when the node is replaced (idempotent across refreshes).
const host = context.element.closest('section') || context.element;
const mount = (html) => {
  const paint = () => { const el = host.querySelector('.gx-tg'); if (el && el.__gxHtml !== html) { el.innerHTML = html; el.__gxHtml = html; } };
  paint();
  if (typeof MutationObserver === 'undefined') return;
  if (host.__gxTgObs) host.__gxTgObs.disconnect();
  host.__gxTgObs = new MutationObserver(paint);
  host.__gxTgObs.observe(host, { childList: true, subtree: true });
};
const rows = context.data || [];
const num = (v) => (v == null || v === '' ? null : Number(v));
const fmt = (v) => v == null || !isFinite(v) ? '—' : Math.abs(v) >= 1e9 ? (v / 1e9).toFixed(2) + 'B' : Math.abs(v) >= 1e6 ? (v / 1e6).toFixed(2) + 'M' : Math.abs(v) >= 1e4 ? (v / 1e3).toFixed(1) + 'K' : Math.round(v).toLocaleString('en-US');
if (!rows.length) { mount("<div class='gx-empty'>No hourly target for this filter</div>"); return; }
const label = String(rows[0]['Ach Label'] || '');
const open = /^until/.test(label);
const cutH = Number((/until (\d+):00/.exec(label) || [])[1]);
let html = '';
CFG.metrics.forEach((m) => {
  // achievement over COMPLETED hours only: actual / target of the hours before the cut-off
  const done = rows.filter((r) => !open || Number(r.Hour) < cutH);
  const actual = rows.reduce((s, r) => s + (num(r[m.a]) || 0), 0);
  const tDone = done.reduce((s, r) => s + (num(r[m.t]) || 0), 0);
  const aDone = done.reduce((s, r) => s + (num(r[m.a]) || 0), 0);
  const day = rows.reduce((s, r) => s + (num(r[m.t]) || 0), 0);
  const ach = tDone > 0 ? aDone / tDone : null;
  const pct = ach == null ? null : ach * 100;
  const st = pct == null ? '' : pct >= CFG.good ? 'g' : pct >= CFG.ok ? 'u' : 'b';
  const gap = pct == null ? '' : (pct >= 100 ? '+' : '−') + Math.abs(pct - 100).toFixed(1) + '%';
  const w = pct == null ? 0 : Math.max(0, Math.min(100, pct / 1.25));          // track = 0..125 %, tick at 100 %
  const rr = m.rr ? num((rows[0] || {})['RR ' + m.rr]) : null;
  const rrEnd = open && ach != null ? aDone + (day - tDone) * (rr && rr > 0 ? rr : ach) : null;
  const line3 = !open ? `Closed · <b>${fmt(actual)}</b> of <b>${fmt(day)}</b>`
    : rrEnd != null ? `Run rate ≈ <b>${fmt(rrEnd)}</b> by end of day` : 'No completed hour yet';
  html += `<div class='r'><div><div class='nm'>${m.nm}</div><div class='pc ${st}'>${pct == null ? '—' : pct.toFixed(1) + '%'}</div></div>
    <div style='min-width:0'><div class='top'><div class='sub'>So far <b>${fmt(actual)}</b> · day target <b>${fmt(day)}</b></div><b class='${st}'>${gap}</b></div>
    <div class='gx-trk'><div class='f ${st}' style='width:${w}%'></div><div class='t' style='left:80%'></div></div>
    <div class='sub'>${line3}</div></div></div>`;
});
html += `<div class='foot'><span><i class='g'></i>≥ ${CFG.good}%</span><span><i class='u'></i>${CFG.ok}–${CFG.good}%</span><span><i class='b'></i>&lt; ${CFG.ok}%</span><span style='margin-left:auto'>${label || '—'} · tick = 100%</span></div>`;
mount(html);
})();
