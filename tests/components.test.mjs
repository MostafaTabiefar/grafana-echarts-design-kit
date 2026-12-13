// Extra ECharts components that are not in the demo dashboard: run each one through the panel checker
// on synthetic rows, zero rows and no frames, the same way the demo panels are checked.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { ROOT } from '../tools/common.mjs';
import { check } from '../tools/check_panels.mjs';

const read = (rel) => readFileSync(resolve(ROOT, rel), 'utf8').replace(/\r\n/g, '\n');
const code = (chart, cfg) => read('panels/echarts/prelude.js') + '\n' + read('panels/echarts/' + chart).split('__CFG__').join(JSON.stringify(cfg));
const CASES = {
  'sankey.js': [{ steps: ['Start', 'First try', 'Outcome'], value: 'Users', colors: [['^paid', 'good'], ['lost', 'bad'], ['failed', 'warn']] },
    { Start: ['Checkout', 'Checkout', 'Checkout', 'Checkout'], 'First try': ['Paid at first try', 'Failed', 'Failed', 'Failed'],
      Outcome: ['Paid', 'Paid on retry', 'Lost', 'Lost'], Users: [820, 90, 60, 30] }],
  'stacked-100.js': [{ group: 'Channel', parts: [['Paid first try', 'good'], ['Paid on retry', 'today'], ['Lost', 'bad']], label: 'Lost' },
    { Channel: ['Web', 'App', 'Partner'], 'Paid first try': [700, 1200, 90], 'Paid on retry': [80, 150, 6], Lost: [60, 70, 12] }],
  'dumbbell.js': [{ name: 'Job', before: 'Before', after: 'After', unit: 'min', log: true, higherIsBetter: false, clickVar: 'job' },
    { Job: ['Nightly load', 'Cube refresh', 'Export'], Before: [42, 8, 0.5], After: [65, 6, 0.75] }],
};

test('extra components run on synthetic, zero-row and no-frame data', async () => {
  const d = { title: 'components', panels: [] }, samples = { panels: {}, samples: {} };
  Object.entries(CASES).forEach(([chart, [cfg, rows]], i) => {
    d.panels.push({ id: i + 1, type: 'volkovlabs-echarts-panel', options: { getOption: code(chart, cfg) } });
    samples.panels[i + 1] = [chart]; samples.samples[chart] = rows;
  });
  const out = []; assert.equal(await check(d, samples, (s) => out.push(s)), 0, out.join('\n'));
});

test('sankey sums links between consecutive steps; stacked-100 shares add up to 1', () => {
  const run = (chart) => { const [cfg, rows] = CASES[chart];
    return new Function('context', code(chart, cfg))({ panel: { data: { series: [{ fields: Object.entries(rows).map(([name, values]) => ({ name, values })) }] },
      chart: { getWidth: () => 800, getHeight: () => 380 } }, echarts: { graphic: { LinearGradient: class {} } } }); };
  const links = run('sankey.js').series[0].links;
  assert.equal(links.find((l) => l.source === 'Failed' && l.target === 'Lost').value, 90);
  assert.equal(links.find((l) => l.source === 'Checkout' && l.target === 'Failed').value, 180);
  const s = run('stacked-100.js').series;
  assert.ok(Math.abs(s.reduce((t, x) => t + x.data[0], 0) - 1) < 1e-9);
});
