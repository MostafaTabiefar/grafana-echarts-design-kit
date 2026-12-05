// Shared header prepended to every ECharts getOption by the builder.
// FB(name): the frame that HAS field `name` (the -- Dashboard -- datasource can return several frames)
// F(i):     frame i as {field: values[]}
const FB = (name) => { const s = (context.panel.data.series || []).find((x) => x.fields.some((f) => f.name === name)); if (!s) return {}; const o = {}; s.fields.forEach((f) => { o[f.name] = Array.from(f.values); }); return o; };
const F = (i = 0) => { const s = (context.panel.data.series || [])[i]; if (!s) return {}; const o = {}; s.fields.forEach((f) => { o[f.name] = Array.from(f.values); }); return o; };
// palette: keep in sync with the CSS tokens in theme.css
const C = { accent: '#7c5cff', today: '#38bdf8', target: '#c7c7cc', grid: '#1c1c1f', axis: '#2c2c30', muted: '#8e8e93', ink: '#f5f5f7', ink2: '#c7c7cc',
  good: '#4ade80', bad: '#f87171', warn: '#f2c94c', gray: '#636366', gray2: '#8e8e93' };
const SANS = "Inter, Vazirmatn, 'Segoe UI', system-ui, sans-serif", MONO = SANS;
const fmt0 = (v) => v == null ? '—' : Math.abs(v) >= 1e9 ? (v / 1e9).toFixed(2) + 'B' : Math.abs(v) >= 1e6 ? (v / 1e6).toFixed(2) + 'M' : Math.abs(v) >= 1e3 ? (v / 1e3).toFixed(2) + 'K' : Math.round(v).toLocaleString('en-US');
const AX = { axisLine: { lineStyle: { color: C.axis } }, axisTick: { show: false }, axisLabel: { color: C.muted, fontFamily: MONO, fontSize: 10.5 }, splitLine: { lineStyle: { color: C.grid } } };
const TIP = { backgroundColor: 'rgba(17,17,19,.97)', borderColor: 'rgba(255,255,255,.10)', textStyle: { color: C.ink, fontFamily: SANS, fontSize: 12 }, extraCssText: 'border-radius:8px;box-shadow:0 8px 24px rgba(0,0,0,.45)' };
const EMPTY = (txt) => ({ backgroundColor: 'transparent', title: { text: txt, left: 'center', top: 'middle', textStyle: { color: C.muted, fontSize: 13, fontWeight: 500, fontFamily: SANS } } });
