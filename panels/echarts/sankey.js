// Flow (Sankey) from rows that each describe one path: step 1 -> step 2 -> step 3, with a count.
// Links between consecutive steps are summed. A node name must not repeat in two steps (ECharts needs a graph without cycles).
// CFG = { steps: ['Start', 'First try', 'Outcome'], value: 'Users', colors: [['^paid', 'good'], ['lost', 'bad']] }   // [regex, colour]
const CFG = __CFG__;
const d = F(0); const cols = CFG.steps.map((s) => d[s] || []); const val = (d[CFG.value] || []).map((v) => Number(v) || 0);
if (!val.length || cols.some((c) => !c.length)) return EMPTY('No data');
const links = {}; const firstTotal = val.reduce((s, x) => s + x, 0);
val.forEach((v, i) => { for (let j = 0; j + 1 < cols.length; j++) { const a = cols[j][i], b = cols[j + 1][i];
  if (a == null || b == null || a === '' || b === '') break; const k = a + '\u0001' + b; links[k] = (links[k] || 0) + v; } });
const names = [...new Set(cols.flat().filter((n) => n != null && n !== ''))].map(String);
const colorOf = (n) => { for (const [re, c] of CFG.colors || []) if (new RegExp(re, 'i').test(n)) return C[c] || c; return C.gray2; };
const pct = (v) => (firstTotal ? (v / firstTotal * 100).toFixed(1) + '%' : '—');
const narrow = context.panel.chart.getWidth() < 520;
return {
  backgroundColor: 'transparent',
  tooltip: { ...TIP, trigger: 'item', formatter: (p) => p.dataType === 'edge'
    ? `${p.data.source} → ${p.data.target}<br/><b>${Math.round(p.data.value).toLocaleString('en-US')}</b> · ${pct(p.data.value)}`
    : `${p.name}<br/><b>${Math.round(p.value || 0).toLocaleString('en-US')}</b> · ${pct(p.value || 0)}` },
  series: [{ type: 'sankey', left: 8, right: narrow ? 90 : 150, top: 12, bottom: 12, nodeWidth: 12, nodeGap: 14, draggable: false, layoutIterations: 0,
    data: names.map((n) => ({ name: n, itemStyle: { color: colorOf(n), borderWidth: 0 } })),
    links: Object.entries(links).map(([k, v]) => { const [s, t] = k.split('\u0001'); return { source: s, target: t, value: v }; }),
    lineStyle: { color: 'gradient', opacity: 0.25, curveness: 0.5 }, emphasis: { focus: 'adjacency', lineStyle: { opacity: 0.5 } },
    label: { color: C.ink, fontFamily: SANS, fontSize: 12, fontWeight: 600,
      formatter: (p) => `${p.name}\n{v|${Math.round(p.value || 0).toLocaleString('en-US')} · ${pct(p.value || 0)}}`,
      rich: { v: { color: C.muted, fontFamily: MONO, fontSize: 11, fontWeight: 400, padding: [3, 0, 0, 0] } } } }],
};
