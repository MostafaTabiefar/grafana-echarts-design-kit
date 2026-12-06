import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { resolve } from 'node:path';
import { assemble, build, parseCSV } from '../build/build_demo.mjs';
import { ROOT, readJson } from '../tools/common.mjs';
import { check } from '../tools/check_panels.mjs';

test('demo is deterministic and preserves numeric data, hidden variables and shared targets', () => {
  const a = assemble(); assert.deepEqual(a, assemble()); assert.equal(a.dashboard.panels.length, 10);
  for (const id of [5, 6]) {
    assert.equal(a.dashboard.panels.find(p => p.id === id).targets[0].panelId, 4);
    assert.deepEqual(a.samples.panels[id], a.samples.panels[4]);
  }
  for (const name of ['period','channel']) assert.equal(a.dashboard.templating.list.find(v => v.name === name).hide, 2);
  assert(!JSON.stringify(a.dashboard).includes('__CFG__')); assert(!JSON.stringify(a.dashboard).includes('__CSS__'));
  const trend = a.samples.samples[a.samples.panels[4][0]];
  assert.equal(typeof trend.Target[0], 'number'); assert.equal(trend.Actual[14], null); assert.equal(trend.Hour[0], 0);
});
test('all generated panel code runs on sample, zero-row and no-frame data', async () => {
  const a = assemble(); assert.equal(await check(a.dashboard, a.samples, () => {}), 0);
});
test('builder writes an import model, samples and evidence to the chosen output folder', t => {
  const output = mkdtempSync(resolve(tmpdir(), 'gx-build-test-'));
  t.after(() => rmSync(output, { recursive: true, force: true }));
  const a = build(ROOT, output);
  assert.deepEqual(readJson(resolve(output, 'demo-dashboard.json')), a.dashboard);
  assert.deepEqual(readJson(resolve(output, 'samples.demo.json')), a.samples);
  assert.equal(readJson(resolve(output, 'build-manifest.json')).dashboardHash, a.manifest.dashboardHash);
});
test('CSV preserves quoted data, numeric zero and empty null, and rejects malformed input', () => {
  const data = parseCSV('\uFEFFA,B,C\r\n0,"a,b","line1\nline2"\r\n,"say ""hi""",text');
  assert.deepEqual(data.A, [0, null]); assert.equal(data.B[0], 'a,b'); assert.equal(data.B[1], 'say "hi"'); assert.equal(data.C[0], 'line1\nline2');
  assert.throws(() => parseCSV('a,a\n1,2'), /unique/); assert.throws(() => parseCSV('a,b\n1'), /width/); assert.throws(() => parseCSV('a\n"broken'), /Unclosed/);
});
test('projection anchors on last completed hour; closed/empty actuals have no projection', () => {
  const code = assemble().dashboard.panels.find(p => p.id === 4).options.getOption;
  const run = (actual, label) => new Function('context', code)({ panel: { data: { series: [{ fields: Object.entries({ Hour: [0,1,2], Actual: actual, Target: [10,20,30], 'Ach Label': [label,'',''] }).map(([name, values]) => ({ name, values })) }] }, chart: { getWidth: () => 520, getHeight: () => 380 } }, echarts: { graphic: { LinearGradient: class {} } } });
  const open = run([10,15,null], 'until 02:00').series.find(s => s.name === 'Run rate');
  assert.equal(open.data[1], 25); assert.equal(open.data[2], 50);
  assert(!run([10,15,20], '').series.some(s => s.name === 'Run rate'));
  assert(!run([null,null,null], 'until 00:00').series.some(s => s.name === 'Run rate'));
});
test('theme handles a Grafana subpath without activating on another dashboard', () => {
  const code = readFileSync(resolve(ROOT, 'theme/inject-theme.js'), 'utf8').split('__CSS__').join('""');
  const events = []; let listener;
  const body = { classList: { toggle: (name, on) => events.push([name, on]) } };
  const doc = { body, getElementById: () => ({ textContent: '' }), querySelectorAll: () => [] }, fakeWindow = {};
  new Function('window','document','location','setTimeout','context', code)(fakeWindow, doc, { pathname: '/grafana/d/kit-demo/title' }, () => {}, { grafana: { locationService: { getHistory: () => ({ listen: fn => { listener = fn; } }) } } });
  assert.equal(events.at(-1)[1], true);
  listener({ pathname: '/grafana/d/other/title' }); assert.equal(events.at(-1)[1], false);
  listener({ location: { pathname: '/grafana/d/kit-demo/new-slug' } }); assert.equal(events.at(-1)[1], true);
  assert(fakeWindow.__gxPaths.has('/grafana/d/kit-demo'));
});
test('ranked-bars colors are [regex, colour] pairs, so no bar silently falls back to the default palette', () => {
  const spec = readJson(resolve(ROOT, 'build/demo-spec.json'));
  for (const [id, b] of Object.entries(spec.bindings)) {
    if (b.chart !== 'ranked-bars.js') continue;
    for (const pair of b.config.colors || []) assert(Array.isArray(pair) && pair.length === 2, `panel ${id}: colors entry ${JSON.stringify(pair)}`);
  }
});
test('build output has no CRLF, so a Windows checkout rebuilds byte-identical files', () => {
  for (const p of assemble().dashboard.panels) {
    for (const k of ['getOption', 'afterRender', 'content', 'defaultContent']) {
      assert(!String(p.options[k] ?? '').includes('\r'), `panel ${p.id} options.${k} contains a carriage return`);
    }
  }
});
