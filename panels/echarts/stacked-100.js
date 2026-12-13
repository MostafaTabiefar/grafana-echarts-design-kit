// 100 % stacked horizontal bars: how each group splits into parts. The legend hides on narrow panels.
// CFG = { group: 'Channel', parts: [['Paid first try', 'good'], ['Paid on retry', 'today'], ['Lost', 'bad']], label: 'Lost' }
// parts = [column, colour] in stack order; label = the one part whose share is written inside its bar (optional).
const CFG = __CFG__;
const d = F(0); const g = (d[CFG.group] || []).map(String);
if (!g.length) return EMPTY('No data');
const val = (k, i) => Number((d[k] || [])[i]) || 0;
const tot = g.map((_, i) => CFG.parts.reduce((s, [k]) => s + val(k, i), 0));
const small = context.panel.chart.getWidth() < 520;
const last = CFG.parts.length - 1;
return {
  backgroundColor: 'transparent', animationDuration: 500,
  grid: { left: 8, right: 16, top: 8, bottom: small ? 8 : 34, containLabel: true },
  tooltip: { ...TIP, trigger: 'axis', axisPointer: { type: 'shadow', shadowStyle: { color: 'rgba(255,255,255,.03)' } },
    formatter: (ps) => { const i = ps[0].dataIndex;
      return `<b>${g[i]}</b> · ${Math.round(tot[i]).toLocaleString('en-US')}<br/>` + ps.map((p) => `${p.marker}${p.seriesName} <b>${(p.value * 100).toFixed(1)}%</b>`).join('<br/>'); } },
  legend: { show: !small, bottom: 2, left: 0, icon: 'roundRect', itemWidth: 10, itemHeight: 10, textStyle: { color: C.ink2, fontFamily: SANS, fontSize: 11.5 } },
  xAxis: { type: 'value', max: 1, ...AX, axisLabel: { ...AX.axisLabel, formatter: (v) => Math.round(v * 100) + '%' } },
  yAxis: { type: 'category', inverse: true, data: g, ...AX, axisLine: { show: false }, axisLabel: { color: C.ink2, fontFamily: SANS, fontSize: 12 } },
  series: CFG.parts.map(([k, col], j) => ({ name: k, type: 'bar', stack: 'all', barWidth: '56%', barMaxWidth: 18,
    data: g.map((_, i) => (tot[i] ? val(k, i) / tot[i] : 0)),
    itemStyle: { color: C[col] || col, borderRadius: j === 0 ? [3, 0, 0, 3] : j === last ? [0, 3, 3, 0] : 0 },
    label: { show: k === CFG.label, position: 'insideRight', color: '#fff', fontFamily: MONO, fontSize: 11, fontWeight: 700,
      formatter: (p) => (p.value > 0.04 ? Math.round(p.value * 100) + '%' : '') } })),
};
