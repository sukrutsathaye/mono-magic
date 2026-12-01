import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { describe, it } from 'node:test';

import { loadClaudeCommandMap, syncClaudeConfig } from './sync-claude-config.mjs';

const toml = (desc) => `description = "${desc}"\nprompt = """\nDo it with {{args}}\n"""\n`;

function createFixture(map) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'mm-sync-claude-test-'));
  fs.mkdirSync(path.join(root, '.gemini/commands'), { recursive: true });
  fs.mkdirSync(path.join(root, '.gemini/skills/real-skill'), { recursive: true });
  fs.mkdirSync(path.join(root, '.gemini/agents'), { recursive: true });
  fs.mkdirSync(path.join(root, 'tools/ci'), { recursive: true });
  fs.writeFileSync(path.join(root, '.gemini/skills/real-skill/SKILL.md'), '# skill\n');
  fs.writeFileSync(path.join(root, '.gemini/settings.json'), '{"mcpServers":{}}\n');
  for (const name of ['workflow', 'alias', 'dupe']) {
    fs.writeFileSync(path.join(root, '.gemini/commands', `${name}.toml`), toml(`${name} command`));
  }
  if (map) {
    fs.writeFileSync(path.join(root, 'tools/ci/claude-command-map.json'), JSON.stringify(map));
  }
  return root;
}

const validMap = { exclude: { dupe: 'real-skill' }, manualOnly: { alias: 'real-skill' } };

describe('sync-claude-config command map', () => {
  it('skips excluded commands and marks manual-only aliases', () => {
    const root = createFixture(validMap);
    const result = syncClaudeConfig({ rootDir: root });
    const cmdDir = path.join(root, '.claude/commands');

    assert.equal(result.ok, true);
    assert.deepEqual(fs.readdirSync(cmdDir).sort(), ['alias.md', 'workflow.md']);
    assert.match(fs.readFileSync(path.join(cmdDir, 'alias.md'), 'utf8'), /^disable-model-invocation: true$/m);
    assert.doesNotMatch(fs.readFileSync(path.join(cmdDir, 'workflow.md'), 'utf8'), /disable-model-invocation/);
    assert.equal(result.mirroredCount, 2);
    assert.equal(result.commandCount, 3);
  });

  it('reports a reappearing excluded command as drift under --check', () => {
    const root = createFixture(validMap);
    syncClaudeConfig({ rootDir: root });
    fs.writeFileSync(path.join(root, '.claude/commands/dupe.md'), 'stale\n');

    const result = syncClaudeConfig({ rootDir: root, checkOnly: true });
    assert.equal(result.ok, false);
    assert.ok(result.drifts.some((d) => d.includes('.claude/commands/dupe.md')));
  });

  it('fails loudly when a mapped skill is missing', () => {
    const root = createFixture({ manualOnly: { alias: 'renamed-skill' } });
    assert.throws(() => loadClaudeCommandMap(root), /no \.gemini\/skills\/renamed-skill\/SKILL\.md/);
  });

  it('fails loudly when a mapped command no longer exists', () => {
    const root = createFixture({ exclude: { 'gone-command': null } });
    assert.throws(() => loadClaudeCommandMap(root), /no \.gemini\/commands\/gone-command\.toml/);
  });

  it('rejects a command listed in both groups', () => {
    const root = createFixture({ exclude: { alias: null }, manualOnly: { alias: 'real-skill' } });
    assert.throws(() => loadClaudeCommandMap(root), /both exclude and manualOnly/);
  });

  it('mirrors every command when no map exists', () => {
    const root = createFixture(null);
    const result = syncClaudeConfig({ rootDir: root });
    assert.equal(result.mirroredCount, 3);
  });
});
