import { readFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';

export const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
export const readJson = path => JSON.parse(readFileSync(path, 'utf8').replace(/^\uFEFF/, ''));
export function* panels(d) { for (const p of d.panels || []) { yield p; yield* panels(p); } }
export function model(value) {
  const d = value.dashboard || value;
  if (!d || !Array.isArray(d.panels) || typeof d.title !== 'string') throw new Error('Expected classic dashboard JSON with title and panels. Schema v2 is unsupported.');
  const ids = new Set();
  for (const p of panels(d)) {
    if (!Number.isInteger(p.id) || ids.has(p.id)) throw new Error(`Missing or duplicate panel id: ${p.id}`);
    ids.add(p.id);
  }
  return d;
}
const canonical = v => Array.isArray(v) ? v.map(canonical) : v && typeof v === 'object'
  ? Object.fromEntries(Object.keys(v).sort().map(k => [k, canonical(v[k])])) : v;
export const hash = value => createHash('sha256').update(JSON.stringify(canonical(value)) ?? 'undefined').digest('hex');
