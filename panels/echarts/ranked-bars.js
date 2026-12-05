// Ranked horizontal bars (replaces the bar gauge): share of total, colour by meaning, value + share at the bar end.
// Rows that don't fit the panel height are folded into one "Other (n)" row.
// CFG = { name: 'Channel', count: 'Orders', share: null|'Share', unit: 'orders', colors: [['^web', 'today'], ['partner', '#a352cc']] }
const CFG = __CFG__;
const fmt = fmt0;
const d = F(0); const raw = d[CFG.name] || [];
if (!raw.length) return EMPTY('No data');
const cnt = (d[CFG.count] || []).map((v) => (v == null ? null : Number(v)));
const share0 = CFG.share ? (d[CFG.share] || []).map((v) => (v == null ? null : Number(v))) : [];
const tot = cnt.reduce((s, v) => s + (v || 0), 0);
const rows = raw.map((n, i) => ({ name: String(n), share: share0.length ? share0[i] : tot ? (cnt[i] || 0) / tot : 0, count: cnt[i] }))
  .sort((a, b) => b.share - a.share);
const fit = Math.max(4, Math.floor((context.panel.chart.getHeight() - 12) / 22));
if (rows.length > fit) { const tail = rows.splice(fit - 1);
  rows.push({ name: `Other (${tail.length})`, share: tail.reduce((s, r) => s + (r.share || 0), 0),
    count: tail.some((r) => r.count != null) ? tail.reduce((s, r) => s + (r.count || 0), 0) : null }); }
const colorOf = (n) => { for (const [re, c] of CFG.colors || []) if (new RegExp(re, 'i').test(n)) return C[c] || c; return C.gray; };
const small = context.panel.chart.getWidth() < 420;
return {
  backgroundColor: 'transparent', animationDuration: 500,
  grid: { left: 8, right: small ? 64 : 112, top: 6, bottom: 6, containLabel: true },
  tooltip: { ...TIP, trigger: 'item', formatter: (p) => { const r = rows[p.dataIndex];
    return `${p.marker}${r.name}<br/><b>${(r.share * 100).toFixed(2)}%</b>` + (r.count != null ? ` · ${Math.round(r.count).toLocaleString('en-US')} ${CFG.unit || ''}` : ''); } },
  xAxis: { type: 'value', max: Math.max(...rows.map((r) => r.share)) * 1.02, show: false },
  yAxis: { type: 'category', inverse: true, data: rows.map((r) => r.name), axisLine: { show: false }, axisTick: { show: false },
    axisLabel: { color: C.ink2, fontFamily: SANS, fontSize: 12, width: 140, overflow: 'truncate' } },
  series: [{ type: 'bar', barWidth: '50%', barMaxWidth: 12, showBackground: true, backgroundStyle: { color: 'rgba(255,255,255,.03)', borderRadius: 3 },
    data: rows.map((r) => ({ value: r.share, itemStyle: { color: colorOf(r.name), borderRadius: 3 } })),
    label: { show: true, position: 'right', distance: 8, color: C.ink2, fontFamily: MONO, fontSize: 11, fontWeight: 500,
      formatter: (p) => { const r = rows[p.dataIndex]; return (r.share * 100).toFixed(1) + '%' + (!small && r.count != null ? `{c|  ${fmt(r.count)}}` : ''); },
      rich: { c: { color: C.muted, fontFamily: MONO, fontSize: 11, fontWeight: 400 } } } }],
};
