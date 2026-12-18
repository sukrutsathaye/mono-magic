import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { describe, it } from 'node:test';

import {
  collectSkills,
  loadAgentModels,
  loadClaudeCommandMap,
  renderClaudeAgentMarkdown,
  syncClaudeConfig,
} from './sync-claude-config.mjs';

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

describe('sync-claude-config agent copies', () => {
  const agentSource = '---\nname: worker\ndescription: >-\n  Does work.\n---\n\n# Worker\n';

  function createAgentFixture(agentModels, { symlink = false } = {}) {
    const root = createFixture({ ...validMap, agentModels });
    fs.writeFileSync(path.join(root, '.gemini/agents/worker.md'), agentSource);
    fs.writeFileSync(path.join(root, '.gemini/agents/plain.md'), agentSource.replace('worker', 'plain'));
    if (symlink) {
      fs.mkdirSync(path.join(root, '.claude'), { recursive: true });
      fs.symlinkSync('../.gemini/agents', path.join(root, '.claude/agents'));
    }
    return root;
  }

  it('copies agents byte-for-byte and injects the mapped model', () => {
    const root = createAgentFixture({ worker: 'haiku' });
    assert.equal(syncClaudeConfig({ rootDir: root }).ok, true);
    const worker = fs.readFileSync(path.join(root, '.claude/agents/worker.md'), 'utf8');
    assert.equal(worker, agentSource.replace('\n---\n\n', '\nmodel: haiku\n---\n\n'));
    assert.equal(fs.readFileSync(path.join(root, '.claude/agents/plain.md'), 'utf8'), agentSource.replace('worker', 'plain'));
  });

  it('replaces a legacy symlink without writing into .gemini/agents', () => {
    const root = createAgentFixture({ worker: 'opus' }, { symlink: true });
    assert.equal(syncClaudeConfig({ rootDir: root, checkOnly: true }).ok, false);
    syncClaudeConfig({ rootDir: root });
    assert.equal(fs.lstatSync(path.join(root, '.claude/agents')).isSymbolicLink(), false);
    assert.equal(fs.readFileSync(path.join(root, '.gemini/agents/worker.md'), 'utf8'), agentSource);
  });

  it('reports a hand-edited agent copy as drift', () => {
    const root = createAgentFixture({ worker: 'sonnet' });
    syncClaudeConfig({ rootDir: root });
    fs.appendFileSync(path.join(root, '.claude/agents/worker.md'), 'edit\n');
    const result = syncClaudeConfig({ rootDir: root, checkOnly: true });
    assert.ok(result.drifts.some((d) => d.endsWith('.claude/agents/worker.md')));
  });

  it('rejects unknown agents, unknown aliases and model: in the Gemini source', () => {
    assert.throws(() => loadAgentModels(createAgentFixture({ ghost: 'haiku' })), /no \.gemini\/agents\/ghost\.md/);
    assert.throws(() => loadAgentModels(createAgentFixture({ worker: 'gpt' })), /unknown model alias "gpt"/);
    assert.throws(
      () => renderClaudeAgentMarkdown('---\nname: x\nmodel: opus\n---\n', 'haiku', 'x.md'),
      /sets model:/
    );
  });
});

describe('sync-claude-config skill links', () => {
  function addSkill(root, source, name) {
    fs.mkdirSync(path.join(root, source, name), { recursive: true });
    fs.writeFileSync(path.join(root, source, name, 'SKILL.md'), `---\nname: ${name}\n---\n`);
  }

  function createSkillsFixture(sources) {
    const root = createFixture(validMap);
    fs.mkdirSync(path.join(root, '.agents'), { recursive: true });
    fs.writeFileSync(
      path.join(root, '.agents/skills.json'),
      JSON.stringify({ entries: sources.map((p) => ({ path: p })) })
    );
    addSkill(root, '.agents/skills', 'shared-skill');
    return root;
  }

  const linkOf = (root, name) => fs.readlinkSync(path.join(root, '.claude/skills', name));

  it('links every skill from every registered source', () => {
    const root = createSkillsFixture(['.gemini/skills', '.agents/skills']);
    const result = syncClaudeConfig({ rootDir: root });
    assert.equal(result.ok, true);
    assert.equal(result.skillCount, 2);
    assert.equal(linkOf(root, 'real-skill'), '../../.gemini/skills/real-skill');
    assert.equal(linkOf(root, 'shared-skill'), '../../.agents/skills/shared-skill');
    assert.ok(fs.existsSync(path.join(root, '.claude/skills/shared-skill/SKILL.md')));
    assert.equal(syncClaudeConfig({ rootDir: root, checkOnly: true }).ok, true);
  });

  it('replaces the legacy single .claude/skills symlink', () => {
    const root = createSkillsFixture(['.gemini/skills', '.agents/skills']);
    fs.mkdirSync(path.join(root, '.claude'), { recursive: true });
    fs.symlinkSync('../.gemini/skills', path.join(root, '.claude/skills'));
    const check = syncClaudeConfig({ rootDir: root, checkOnly: true });
    assert.ok(check.drifts.some((d) => d.includes('single symlink')));
    syncClaudeConfig({ rootDir: root });
    assert.equal(fs.lstatSync(path.join(root, '.claude/skills')).isSymbolicLink(), false);
    assert.equal(fs.readdirSync(path.join(root, '.gemini/skills')).length, 1);
  });

  it('reports and prunes stale links but never deletes a real directory', () => {
    const root = createSkillsFixture(['.gemini/skills', '.agents/skills']);
    syncClaudeConfig({ rootDir: root });
    fs.rmSync(path.join(root, '.agents/skills/shared-skill'), { recursive: true });
    fs.mkdirSync(path.join(root, '.claude/skills/hand-made'));
    const check = syncClaudeConfig({ rootDir: root, checkOnly: true });
    assert.ok(check.drifts.includes('Stale skill link: .claude/skills/shared-skill'));
    assert.ok(check.drifts.some((d) => d.startsWith('.claude/skills/hand-made is not a symlink')));
    syncClaudeConfig({ rootDir: root });
    assert.equal(fs.existsSync(path.join(root, '.claude/skills/shared-skill')), false);
    assert.equal(fs.existsSync(path.join(root, '.claude/skills/hand-made')), true);
  });

  it('rejects a skill name registered by two sources', () => {
    const root = createSkillsFixture(['.gemini/skills', '.agents/skills']);
    addSkill(root, '.agents/skills', 'real-skill');
    assert.throws(() => collectSkills(root), /"real-skill" exists in both/);
  });

  it('tolerates an uninstalled node_modules source and keeps its links', () => {
    const root = createSkillsFixture(['.gemini/skills', 'node_modules/pkg/skills']);
    addSkill(root, 'node_modules/pkg/skills', 'pkg-skill');
    syncClaudeConfig({ rootDir: root });
    fs.rmSync(path.join(root, 'node_modules'), { recursive: true });
    assert.deepEqual(collectSkills(root).optional, ['node_modules/pkg/skills']);
    assert.equal(syncClaudeConfig({ rootDir: root, checkOnly: true }).ok, true);
    assert.equal(linkOf(root, 'pkg-skill'), '../../node_modules/pkg/skills/pkg-skill');
  });

  it('rejects a missing non-optional source and paths outside the repo', () => {
    assert.throws(() => collectSkills(createSkillsFixture(['.gemini/skills', 'nope/skills'])), /nope\/skills does not exist/);
    assert.throws(() => collectSkills(createSkillsFixture(['../outside'])), /must stay inside the repo/);
  });
});
