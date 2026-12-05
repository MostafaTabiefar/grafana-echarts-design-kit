// Business Text afterRender of the FIRST panel (the header). The builder replaces __CSS__ with theme.css as a JS string.
{ // one <style> in <head>, rewritten on every render so an open tab picks up new CSS without a reload
  let s = document.getElementById('gx-theme');
  if (!s) { s = document.createElement('style'); s.id = 'gx-theme'; document.head.appendChild(s); }
  const css = __CSS__;
  if (s.textContent !== css) s.textContent = css;
}
{ // Grafana chrome is restyled only while THIS dashboard is open: body.gx-on follows the URL,
  // so the overrides don't leak into other dashboards opened later in the same tab (Grafana is a SPA)
  const P = window.__gxPaths || (window.__gxPaths = new Set());
  P.add(location.pathname.split('/').slice(0, 3).join('/'));            // "/d/<uid>"
  const on = (p) => [...P].some((x) => p === x || p.startsWith(x + '/'));
  document.body.classList.toggle('gx-on', on(location.pathname));
  if (!window.__gxNav) {
    try {
      context.grafana.locationService.getHistory().listen((l) => document.body.classList.toggle('gx-on', on((l && l.pathname) || location.pathname)));
      window.__gxNav = true;
    } catch (e) { /* older runtime: the class stays until reload */ }
  }
}
// Paint the page background: find Grafana's canvas element by its computed colour and size.
// Bare panels: any template containing .gx-bare-marker makes its <section> transparent and borderless.
const paint = () => {
  document.querySelectorAll('body > div *').forEach((e) => {
    if (e.dataset && e.dataset.gxBg) return;
    const bg = getComputedStyle(e).backgroundColor;
    if (bg === 'rgb(17, 18, 23)' && e.getBoundingClientRect().width > 900) { e.classList.add('gx-page-bg'); e.dataset.gxBg = '1'; }
  });
  document.querySelectorAll('.gx-bare-marker').forEach((m) => { const s = m.closest('section'); if (s) s.classList.add('gx-bare'); });
};
paint(); setTimeout(paint, 800); setTimeout(paint, 2500);
