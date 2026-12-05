// Donut with the hero share in the middle and a value + share legend (replaces the pie chart).
// Legend sits to the right of the donut, and below it only when the panel is too narrow.
// CFG = { name: 'Status', value: 'Orders', hero: 'delivered', heroLabel: 'delivered', unit: 'orders',
//         map: { delivered: ['Delivered', '#4ade80', 1], pending: ['Pending', '#c7c7cc', 2] } }   // key -> [label, colour, order]
const CFG = __CFG__;
const d = F(0); const names = d[CFG.name] || [], vals = d[CFG.value] || [];
if (!names.length) return EMPTY('No data');
const items = names.map((n, i) => { const k = String(n); const m = CFG.map[k] || CFG.map[k.toLowerCase()] || [k.replace(/_/g, ' '), C.gray, 99];
  return { key: k, name: m[0], color: m[1], ord: m[2], value: Number(vals[i]) || 0 }; }).sort((a, b) => a.ord - b.ord || b.value - a.value);
const total = items.reduce((s, x) => s + x.value, 0);
const hero = items.find((x) => x.key.toLowerCase() === CFG.hero) || { value: 0 };
const pct = (v) => total ? (v / total * 100).toFixed(1) + '%' : '—';
const W = context.panel.chart.getWidth(), Hh = context.panel.chart.getHeight();
const cmp = W < 600, RW = cmp ? { n: 100, v: 50, p: 44 } : { n: 120, v: 62, p: 50 };
const side = W >= 380, LEGW = RW.n + RW.v + RW.p + 30;
const legH = items.length * 19 + 6;
const pieW = side ? W - LEGW - (cmp ? 10 : 20) : W;
const cx = Math.round(pieW / 2);
const cy = side ? Math.round(Hh / 2) : Math.max(60, Math.round((Hh - legH) / 2));
const R = Math.max(40, Math.min(pieW / 2 - (cmp ? 16 : 28), cy - 30, 125));
return {
  backgroundColor: 'transparent',
  tooltip: { ...TIP, trigger: 'item', formatter: (p) => `${p.marker}${p.name}<br/><b>${Math.round(p.value).toLocaleString('en-US')}</b> · ${pct(p.value)}` },
  title: { text: pct(hero.value), subtext: CFG.heroLabel + '\n' + Math.round(total).toLocaleString('en-US') + ' ' + CFG.unit, left: cx, textAlign: 'center', top: cy - 31, itemGap: 4,
    textStyle: { color: C.ink, fontSize: 24, fontWeight: 700, fontFamily: SANS }, subtextStyle: { color: C.muted, fontSize: 11, fontFamily: MONO, lineHeight: 15, align: 'center' } },
  legend: { ...(side ? { left: pieW + (cmp ? 2 : 8), top: 'middle' } : { bottom: 0, left: 'center' }), orient: 'vertical', icon: 'circle', itemWidth: 8, itemHeight: 8, itemGap: side ? 10 : 6, selectedMode: false,
    formatter: (n) => { const it = items.find((x) => x.name === n); return `{n|${n}}{v|${Math.round(it.value).toLocaleString('en-US')}}{p|${pct(it.value)}}`; },
    textStyle: { color: C.ink2, fontFamily: SANS, rich: { n: { width: RW.n, fontSize: cmp ? 11.5 : 12, color: C.ink2 }, v: { width: RW.v, align: 'right', fontFamily: MONO, fontSize: 11.5, color: C.ink }, p: { width: RW.p, align: 'right', fontFamily: MONO, fontSize: 11.5, color: C.muted } } } },
  series: [{ type: 'pie', radius: [Math.round(R * 0.82), R], center: [cx, cy], padAngle: 1.5, minAngle: 2, avoidLabelOverlap: true,
    itemStyle: { borderRadius: 3, borderWidth: 0 }, label: { show: false }, labelLine: { show: false }, emphasis: { scale: true, scaleSize: 3 },
    data: items.map((x) => ({ name: x.name, value: x.value, itemStyle: { color: x.color } })) }],
};
