import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { ROOT } from '../tools/common.mjs';
import { main as bundle } from '../build/build_ai_bundle.mjs';

const read = (rel) => readFileSync(resolve(ROOT, rel), 'utf8').replace(/\r\n/g, '\n');
const SKILL = 'skills/grafana-design-kit/SKILL.md';

test('Claude Code and Codex skill copies are identical', () => {
  assert.equal(read(`.claude/${SKILL}`), read(`.agents/${SKILL}`));
});

test('skill links resolve from both skill folders', () => {
  for (const base of ['.claude', '.agents']) {
    const dir = resolve(ROOT, base, 'skills/grafana-design-kit');
    for (const [, link] of read(`${base}/${SKILL}`).matchAll(/\]\((\.\.\/[^)#]+)\)/g)) {
      assert.ok(existsSync(resolve(dir, link)), `${base}: broken link ${link}`);
    }
  }
});

test('every tool-specific instruction file points to AGENTS.md', () => {
  for (const rel of ['CLAUDE.md', 'GEMINI.md', '.github/copilot-instructions.md', '.cursor/rules/grafana-design-kit.mdc']) {
    assert.match(read(rel), /AGENTS\.md/, rel);
  }
});

test('AI bundles are up to date', () => {
  assert.equal(bundle(['--check']), 0, 'run node build/build_ai_bundle.mjs');
});
