import { readFileSync, mkdirSync, writeFileSync } from 'node:fs';
import { resolve, relative, isAbsolute } from 'node:path';
import { pathToFileURL } from 'node:url';
import { ROOT, readJson, model, panels, hash } from '../tools/common.mjs';

export function parseCSV(text) {
  const rows = []; let row = [], field = '', quoted = false;
  text = text.replace(/^\uFEFF/, '');
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (c === '"') {
      if (quoted && text[i + 1] === '"') { field += '"'; i++; }
      else if (quoted || field === '') quoted = !quoted;
      else throw new Error('Malformed CSV quote.');
    } else if (c === ',' && !quoted) { row.push(field); field = ''; }
    else if ((c === '\n' || c === '\r') && !quoted) {
      if (c === '\r' && text[i + 1] === '\n') i++;
      row.push(field); rows.push(row); row = []; field = '';
    } else field += c;
  }
  if (quoted) throw new Error('Unclosed CSV quote.');
  if (field || row.length) { row.push(field); rows.push(row); }
  const header = rows.shift();
  if (!header?.length || new Set(header).size !== header.length) throw new Error('CSV requires unique column names.');
  if (rows.some(r => r.length !== header.length)) throw new Error('CSV row width does not match header.');
  return Object.fromEntries(header.map((key, index) => {
    const values = rows.map(r => r[index]);
    const numeric = values.some(v => v !== '') && values.every(v => v === '' || /^[-+]?(?:\d+\.?\d*|\.\d+)(?:[eE][-+]?\d+)?$/.test(v));
    return [key, values.map(v => v === '' ? null : numeric ? Number(v) : v)];
  }));
}

export function assemble(root = ROOT) {
  const spec = readJson(resolve(root, 'build/demo-spec.json'));
  const d = structuredClone(spec.dashboard);
  const asset = name => {
    const path = resolve(root, name), rel = relative(root, path);
    if (rel.startsWith('..') || isAbsolute(rel)) throw new Error('Asset escapes the repository root.');
    return readFileSync(path, 'utf8').replace(/\r\n/g, '\n'); // same output on Windows (CRLF checkouts) and Unix
  };
  const css = asset('theme/theme.css');
  const manifest = { dashboardUid: d.uid, panels: [] };
  for (const p of panels(d)) {
    const b = spec.bindings[p.id];
    if (!b) throw new Error(`Missing asset binding for panel ${p.id}`);
    const bind = text => {
      if (text.includes('__CFG__') && !b.config) throw new Error(`Missing config for panel ${p.id}`);
      return text.split('__CFG__').join(JSON.stringify(b.config || {})).split('__CSS__').join(JSON.stringify(css));
    };
    if (b.chart) {
      p.options.getOption = bind(asset('panels/echarts/prelude.js') + '\n' + asset('panels/echarts/' + b.chart));
    } else {
      p.options.content = asset(b.content);
      p.options.defaultContent = b.emptyIsContent ? p.options.content : "<div class='gx'><div class='gx-empty'>Waiting for data…</div></div>";
      p.options.afterRender = (b.after || []).map(name => bind(asset(name))).join('\n');
    }
    for (const code of [p.options.getOption, p.options.afterRender]) {
      if (!code) continue;
      if (/__(?:CFG|CSS)__/.test(code)) throw new Error(`Unbound template in panel ${p.id}`);
      new Function('context', code); // Syntax only. Runtime checking is a separate command.
    }
    manifest.panels.push({ id: p.id, type: p.type, binding: b, sourcePanels: (p.targets || []).filter(t => t.panelId !== undefined).map(t => t.panelId) });
  }
  model(d);
  const byId = new Map([...panels(d)].map(p => [p.id, p]));
  const sample = { panels: {}, samples: {} };
  const resolveSamples = (id, visiting = new Set()) => {
    if (visiting.has(id)) throw new Error(`Shared-panel dependency cycle: ${id}`);
    const p = byId.get(id); if (!p) throw new Error(`Missing shared source panel: ${id}`);
    if (sample.panels[id]) return sample.panels[id];
    visiting.add(id); const keys = [];
    for (const t of p.targets || []) {
      if (t.csvContent !== undefined) {
        const key = `panel-${id}-${t.refId || 'A'}`;
        if (sample.samples[key]) throw new Error(`Duplicate target refId on panel ${id}`);
        sample.samples[key] = parseCSV(t.csvContent); keys.push(key);
      } else if (t.datasource?.uid === '-- Dashboard --' && t.panelId !== undefined) {
        keys.push(...resolveSamples(t.panelId, new Set(visiting)));
      } else throw new Error(`Unsupported demo target on panel ${id}; use CSV or a shared dashboard source.`);
    }
    if (!keys.length) { const key = `panel-${id}-layout`; sample.samples[key] = { _layout: [1] }; keys.push(key); }
    sample.panels[id] = [...new Set(keys)]; return sample.panels[id];
  };
  for (const p of panels(d)) resolveSamples(p.id);
  manifest.dashboardHash = hash(d); manifest.samplesHash = hash(sample);
  return { dashboard: d, samples: sample, manifest };
}

export function build(root = ROOT, output = resolve(root, 'examples')) {
  const result = assemble(root); mkdirSync(output, { recursive: true });
  for (const [name, value] of [['demo-dashboard.json', result.dashboard], ['samples.demo.json', result.samples], ['build-manifest.json', result.manifest]]) {
    writeFileSync(resolve(output, name), JSON.stringify(value, null, 2) + '\n');
  }
  return result;
}
if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  try {
    const args = process.argv.slice(2);
    if (args.length && !(args.length === 2 && args[0] === '--out')) throw new Error('Usage: node build/build_demo.mjs [--out <directory>]');
    const result = build(ROOT, args[1] ? resolve(args[1]) : undefined);
    console.log(`Built ${result.dashboard.panels.length} synthetic panels; SHA-256 ${result.manifest.dashboardHash}`);
  } catch (e) { console.error(e.message); process.exitCode = 1; }
}
