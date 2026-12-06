// Running total vs the cumulative hourly target + per-hour bars + run-rate (RR) projection to end of day.
// CFG = { a: 'Actual', t: 'Target', sc: 1, u: '', rr: 'Orders' (optional) }
// Expected frame: Hour (0..23), <a> (null for hours that haven't completed), <t>, 'Ach Label' ("until 14:00" while the day is open)
// Optional one-row frame with 'RR <rr>' (average achievement of reference days) and 'Y|W|PM|CM <rr>' for the tooltip basis.
const CFG = __CFG__;
const fmt = fmt0;
const d = FB('Hour'); const H = d.Hour || [];
const RRD = FB('RR ' + (CFG.rr || '')); const rrA = CFG.rr && RRD['RR ' + CFG.rr] ? Number(RRD['RR ' + CFG.rr][0]) : null;
if (!H.length) return EMPTY('No hourly target for this filter');
const act = (d[CFG.a] || []).map((v) => (v == null ? null : v * CFG.sc));
const tgt = (d[CFG.t] || []).map((v) => (v == null ? null : v * CFG.sc));
const label = String((d['Ach Label'] || [''])[0] || '');
const open = /^until/.test(label);
let last = -1; act.forEach((v, i) => { if (v != null) last = i; });
const x = H.map((h) => String(h).padStart(2, '0') + ':00');
let s = 0; const cA = act.map((v, i) => { if (i > last) return null; s += v || 0; return s; });
let t = 0; const cT = tgt.map((v) => { t += v || 0; return t; });
// RR = actual through the completed hours + remaining target x average achievement of reference days;
// falls back to today's own attainment so far when no reference achievement is supplied
// Actuals are null for incomplete hours, so `last` itself is the last completed hour.
const base = open ? last : -1;
const useRR = open && rrA != null && isFinite(rrA) && rrA > 0;
const r = useRR ? rrA : base >= 0 && cT[base] > 0 ? cA[base] / cT[base] : null;
const a0 = base >= 0 ? cA[base] : 0, t0 = base >= 0 ? cT[base] : 0;
const pace = x.map((_, i) => (r == null || (!useRR && base < 0) || i < Math.max(base, 0) ? null : useRR ? a0 + (cT[i] - t0) * r : cT[i] * r));
const pctS = (v) => (v == null || !isFinite(v) ? '—' : (v * 100).toFixed(0) + '%');
const basis = useRR ? ['Y', 'W', 'PM', 'CM'].map((k, j) => ['yesterday', 'last week', 'last month', 'month avg'][j] + ' ' + pctS(RRD[k + ' ' + CFG.rr] ? RRD[k + ' ' + CFG.rr][0] : null)).join(' · ') : '';
const u = CFG.u ? ' ' + CFG.u : '';
const lab = (v) => fmt(v) + u;
const hmax = Math.max(1, ...act.filter((v) => v != null), ...tgt.filter((v) => v != null));
const endLabel = (txt, color, dy = 0) => ({ show: true, formatter: txt, color, fontFamily: MONO, fontSize: 11, fontWeight: 600, distance: 6, position: 'right', offset: [0, dy] });
const E = cT.length - 1;
// the target and RR end labels are two lines each (~30 px): when their end points are closer than that, push the
// LOWER label down by the overlap (the higher one stays put, so it is never clipped at the top). The y max is
// estimated with ECharts' own 'nice' rounding for splitNumber 4; the plot height is the panel height minus the grid.
const hasRR = r != null && pace[E] != null; const tUp = !hasRR || cT[E] >= pace[E];
const niceUp = (v) => { const e = Math.pow(10, Math.floor(Math.log10(v))), f = v / e; return (f < 1.5 ? 1 : f < 2.5 ? 2 : f < 4 ? 3 : f < 7 ? 5 : 10) * e; };
const yTop = Math.max(1, ...cT.filter((v) => v != null), ...cA.filter((v) => v != null), ...pace.filter((v) => v != null));
const yMax = Math.ceil(yTop / niceUp(yTop / 4)) * niceUp(yTop / 4);
const gapPx = hasRR ? Math.abs(cT[E] - pace[E]) / yMax * Math.max(1, context.panel.chart.getHeight() - 58) : 99;
const push = Math.max(0, Math.ceil(30 - gapPx));
const S = [
  { name: 'Per hour', type: 'bar', yAxisIndex: 1, data: act, barWidth: '56%', z: 1,
    itemStyle: { color: 'rgba(255,255,255,.07)', borderRadius: [2, 2, 0, 0] }, emphasis: { itemStyle: { color: 'rgba(56,189,248,.45)' } } },
  { name: 'Target', type: 'line', data: cT, showSymbol: false, z: 2, lineStyle: { color: C.target, width: 1.4, type: [6, 5], opacity: .8 }, itemStyle: { color: C.target },
    markPoint: { symbol: 'circle', symbolSize: 1, data: [{ coord: [x[E], cT[E]], label: endLabel((open ? 'Day target\n' : 'Target\n') + fmt(cT[E]), C.target, tUp ? 0 : push) }] } },
  ...(r != null ? [{ name: 'Run rate', type: 'line', data: pace, showSymbol: false, z: 2, lineStyle: { color: C.today, width: 1.2, type: [2, 4], opacity: .7 }, itemStyle: { color: C.today },
    markPoint: { symbol: 'circle', symbolSize: 1, data: [{ coord: [x[E], pace[E]], label: endLabel('RR\n' + fmt(pace[E]), 'rgba(56,189,248,.85)', tUp ? push : 0) }] } }] : []),
  { name: 'Today', type: 'line', data: cA, showSymbol: false, z: 3, lineStyle: { color: C.today, width: 2.2 }, itemStyle: { color: C.today },
    areaStyle: { color: new context.echarts.graphic.LinearGradient(0, 0, 0, 1, [{ offset: 0, color: 'rgba(56,189,248,.18)' }, { offset: 1, color: 'rgba(56,189,248,0)' }]) },
    markLine: open && last >= 0 ? { symbol: 'none', silent: true, lineStyle: { color: 'rgba(255,255,255,.14)', type: 'dashed' },
      label: { formatter: 'NOW', color: C.muted, fontFamily: MONO, fontSize: 10.5, position: 'end' }, data: [{ xAxis: x[last] }] } : undefined,
    markPoint: last >= 0 ? { symbol: 'circle', symbolSize: 9, itemStyle: { color: '#0a0a0b', borderColor: C.today, borderWidth: 2 },
      label: { show: !open, ...endLabel(fmt(cA[last]), C.today), position: 'left' }, data: [{ coord: [x[last], cA[last]] }] } : undefined },
  ...(open && last >= 0 ? [{ name: 'now', type: 'effectScatter', data: [[x[last], cA[last]]], symbolSize: 7, z: 4, silent: true,
    rippleEffect: { scale: 3.6, brushType: 'stroke', period: 2.4 }, itemStyle: { color: C.today }, tooltip: { show: false } }] : []),
];
return {
  backgroundColor: 'transparent', animationDuration: 500,
  grid: { left: 48, right: 84, top: 16, bottom: 42 },
  legend: { bottom: 2, left: 0, icon: 'roundRect', itemWidth: 12, itemHeight: 2, itemGap: 14, textStyle: { color: C.muted, fontSize: 11.5, fontFamily: SANS },
    data: ['Today', 'Target'].concat(r != null ? ['Run rate'] : []).concat(['Per hour']) },
  tooltip: { ...TIP, trigger: 'axis', axisPointer: { type: 'line', lineStyle: { color: 'rgba(255,255,255,.18)' } },
    formatter: (p) => { const i = p[0].dataIndex; const row = (k, v, c) => `<div style="display:flex;justify-content:space-between;gap:18px"><span style="color:${c || '#8e8e93'}">${k}</span><b>${v}</b></div>`;
      return `<b>${x[i]}–${String(Number(H[i]) + 1).padStart(2, '0')}:00</b>`
        + (act[i] != null ? row('This hour', lab(act[i])) : '') + row('Target this hour', lab(tgt[i]))
        + (cA[i] != null ? row('Running total', lab(cA[i]), C.today) : '') + row('Target to here', lab(cT[i]), C.target)
        + (cA[i] != null && cT[i] ? row('of target', (cA[i] / cT[i] * 100).toFixed(1) + '%') : '')
        + (pace[i] != null && i > base ? row('Run rate (RR)', lab(pace[i])) : '')
        + (basis && i === E ? `<div style="margin-top:6px;color:#8e8e93;font-size:11px">RR basis ${(r * 100).toFixed(1)}% = avg of ${basis}</div>` : ''); } },
  xAxis: { type: 'category', data: x, boundaryGap: true, ...AX, splitLine: { show: false }, axisLabel: { ...AX.axisLabel, interval: 2 } },
  yAxis: [{ type: 'value', ...AX, splitNumber: 4, axisLabel: { ...AX.axisLabel, formatter: (v) => new Intl.NumberFormat('en-US', { notation: 'compact', maximumFractionDigits: 1 }).format(v) } },
          { type: 'value', max: hmax * 2.4, show: false, splitLine: { show: false } }],
  series: S,
};
