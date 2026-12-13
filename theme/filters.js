// Business Text afterRender of the filter bar. Buttons inside .gx-tabs[data-var] and <select class='gx-sel' data-var>
// set a (hidden) dashboard variable through the URL; the active button / selected option is re-marked from the URL
// whenever the DOM changes. A select can be filled from the query rows ({{#each data}}<option value='{{v}}'>…).
// Keep the real variables hidden (hide: 2) when a panel controls them.
const GF = window.__gxf || (window.__gxf = {});
GF.loc = context.grafana.locationService;
GF.rv = context.grafana.replaceVariables;
const sec = context.element.closest('section'); if (sec) sec.classList.add('gx-bare');
if (!GF.ready) {                                     // afterRender runs on every refresh: install listeners once
  GF.ready = true;
  const cur = (n) => {
    const u = new URLSearchParams(location.search).getAll('var-' + n);
    if (u.length > 1) return '$__all';
    if (u.length === 1) return u[0];
    const v = GF.rv('${' + n + ':raw}');
    return /,|\{/.test(v) ? '$__all' : v;
  };
  const set = (n, v) => GF.loc.partial({ ['var-' + n]: v }, true);
  GF.mark = () => {
    document.querySelectorAll('.gx-tabs[data-var]').forEach((s) => {
      const c = cur(s.dataset.var); s.querySelectorAll('button').forEach((b) => b.classList.toggle('on', b.dataset.v === c)); });
    document.querySelectorAll('select.gx-sel[data-var]').forEach((s) => {
      // size inline, so the box never depends on the theme having loaded yet (Grafana squeezes a bare <select>)
      Object.assign(s.style, { boxSizing: 'border-box', height: '28px', minWidth: '160px', padding: '0 28px 0 10px', fontSize: '12.5px',
        color: '#f5f5f7', backgroundColor: '#111113', border: '1px solid rgba(255,255,255,.12)', borderRadius: '8px' });
      const c = cur(s.dataset.var);
      if (s.value !== c && [...s.options].some((o) => o.value === c)) s.value = c; });
  };
  document.addEventListener('click', (e) => {
    const b = e.target.closest && e.target.closest('.gx-tabs[data-var] button'); if (!b) return;
    const s = b.closest('.gx-tabs'); s.querySelectorAll('button').forEach((x) => x.classList.toggle('on', x === b));
    set(s.dataset.var, b.dataset.v);
  }, true);
  document.addEventListener('change', (e) => {
    const s = e.target; if (s && s.matches && s.matches('select.gx-sel[data-var]')) set(s.dataset.var, s.value);
  }, true);
  let queued = false;
  new MutationObserver(() => { if (!queued) { queued = true; requestAnimationFrame(() => { queued = false; GF.mark(); }); } })
    .observe(document.body, { childList: true, subtree: true });
}
GF.mark(); setTimeout(GF.mark, 300); setTimeout(GF.mark, 1500);
