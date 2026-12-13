// Biggest changes as dumbbells: the previous value (grey dot) -> the current value (green = better, red = worse),
// sorted as the query returns them; rows that don't fit the panel height are dropped. Optional log scale for values
// that differ by orders of magnitude, and an optional click that sets a dashboard variable to the row's name.
// CFG = { name: 'Job', before: 'Before', after: 'After', unit: 'min', log: false, higherIsBetter: false, clickVar: null }
const CFG = __CFG__;
const d = F(0); const nm = (d[CFG.name] || []).map(String);
const rows0 = nm.map((n, i) => ({ n, b: Number((d[CFG.before] || [])[i]), a: Number((d[CFG.after] || [])[i]) }))
  .filter((r) => isFinite(r.a) && isFinite(r.b) && (!CFG.log || (r.a > 0 && r.b > 0)));
if (!rows0.length) return EMPTY('No changes in this range');
const H = context.panel.chart.getHeight();
const rows = rows0.slice(0, Math.max(4, Math.floor((H - 30) / 20)));
const better = (r) => (CFG.higherIsBetter ? r.a >= r.b : r.a <= r.b);
const u = CFG.unit ? ' ' + CFG.unit : '';
const pctTxt = (r) => (r.b ? (r.a >= r.b ? '+' : '−') + Math.abs((r.a / r.b - 1) * 100).toFixed(0) + '%' : '');
const delta = (r) => (r.a >= r.b ? '+' : '−') + fmt0(Math.abs(r.a - r.b)) + u + '  ' + pctTxt(r);
try { const ch = context.panel.chart; ch.off('click');            // getOption runs on every refresh: drop the old handler first
  if (CFG.clickVar) ch.on('click', (p) => { const r = rows[p.dataIndex]; if (r) context.grafana.locationService.partial({ ['var-' + CFG.clickVar]: r.n }, true); }); } catch (e) { /* offline */ }
return {
  backgroundColor: 'transparent', animationDuration: 500,
  grid: { left: 8, right: 120, top: 10, bottom: 22, containLabel: true },
  tooltip: { ...TIP, trigger: 'axis', axisPointer: { type: 'shadow', shadowStyle: { color: 'rgba(255,255,255,.03)' } },
    formatter: (ps) => { const r = rows[ps[0].dataIndex]; if (!r) return '';
      return `<b>${r.n}</b><br/>${fmt0(r.b)}${u} → <b style="color:${better(r) ? C.good : C.bad}">${fmt0(r.a)}${u}</b> (${pctTxt(r)})`; } },
  xAxis: { type: CFG.log ? 'log' : 'value', ...AX, splitLine: { show: false }, axisLabel: { ...AX.axisLabel, formatter: (v) => fmt0(v), hideOverlap: true } },
  yAxis: { type: 'category', inverse: true, data: rows.map((r) => r.n), ...AX, axisLine: { show: false },
    axisLabel: { color: C.ink2, fontFamily: SANS, fontSize: 11.5, width: 160, overflow: 'truncate' } },
  series: [
    { type: 'custom', z: 1, silent: true, tooltip: { show: false }, encode: { x: [1, 2], y: 0 }, data: rows.map((r, i) => [i, r.b, r.a]),
      renderItem: (params, api) => { const a = api.coord([api.value(1), api.value(0)]), b = api.coord([api.value(2), api.value(0)]);
        const up = rows[params.dataIndex] && better(rows[params.dataIndex]);
        return { type: 'line', shape: { x1: a[0], y1: a[1], x2: b[0], y2: b[1] }, style: { stroke: up ? 'rgba(74,222,128,.5)' : 'rgba(248,113,113,.55)', lineWidth: 2.5 } }; } },
    { name: 'Before', type: 'scatter', z: 2, symbolSize: 8, itemStyle: { color: C.gray }, data: rows.map((r) => r.b) },
    { name: 'Now', type: 'scatter', z: 3, symbolSize: 10, data: rows.map((r) => ({ value: r.a, itemStyle: { color: better(r) ? C.good : C.bad } })),
      label: { show: true, position: 'right', distance: 8, fontFamily: MONO, fontSize: 11, formatter: (p) => (rows[p.dataIndex] ? delta(rows[p.dataIndex]) : ''),
        color: C.ink2 } },
  ],
};
