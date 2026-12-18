#!/usr/bin/env node
/**
 * Synchronizes Claude Code configuration from `.gemini/` single-source-of-truth files.
 *
 * Keeps Gemini CLI / Antigravity and Claude Code 100% aligned:
 * 1. Generates `.claude/skills/<name>` as one relative symlink per skill found in every
 *    source listed in `.agents/skills.json` (`.gemini/skills`, `.agents/skills`,
 *    `node_modules/storybook-addon-vis/skills`, ...), so Claude Code sees exactly the skills
 *    Gemini CLI / Antigravity / Codex see. Name clashes across sources are an error. Then generates
 *    `.claude/agents/<name>.md` as byte-for-byte copies of `.gemini/agents/<name>.md` plus a
 *    Claude-only `model:` default from `agentModels` in `tools/ci/claude-command-map.json`
 *    (Gemini CLI reads the same frontmatter, so the field cannot live in `.gemini/agents/`).
 * 2. Converts every `.gemini/commands/<name>.toml` into `.claude/commands/<name>.md`
 *    (converting `{{args}}` -> `$ARGUMENTS` and preserving `description` frontmatter),
 *    applying the Claude-only `tools/ci/claude-command-map.json`:
 *    - `exclude`: not mirrored (pure duplicates of a skill, or inactive infrastructure).
 *    - `manualOnly`: mirrored with `disable-model-invocation: true` so the short alias
 *      stays typeable while its description leaves Claude's per-turn context.
 * 3. Mirrors `.gemini/settings.json` `mcpServers` into root `.mcp.json`.
 *
 * Usage:
 *   node tools/ci/sync-claude-config.mjs          # Sync / write files
 *   node tools/ci/sync-claude-config.mjs --check  # Verify in CI (exit 1 on drift)
 */

import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const REPO_ROOT = path.resolve(import.meta.dirname, '../..');

/**
 * Parses a Gemini CLI `.toml` slash command file into `{ description, prompt }`.
 *
 * @param {string} raw - Raw TOML file content.
 * @param {string} filename - Filename for error diagnostics.
 * @returns {{ description: string, prompt: string }} Parsed command fields.
 */
export function parseGeminiCommandToml(raw, filename) {
  const descMatch = raw.match(/^[ \t]*description[ \t]*=[ \t]*"((?:[^"\\]|\\.)*)"[ \t]*$/m);
  const promptMatch = raw.match(/^[ \t]*prompt[ \t]*=[ \t]*"""\r?\n?([\s\S]*?)"""[ \t]*$/m);
  if (!descMatch || !promptMatch) {
    throw new Error(`Unable to parse description/prompt in ${filename}`);
  }
  const description = descMatch[1].replace(/\\"/g, '"').replace(/\\\\/g, '\\').trim();
  const prompt = promptMatch[1].replace(/\{\{\s*args\s*\}\}/g, '$ARGUMENTS').trim();
  return { description, prompt };
}

/**
 * Formats a Claude Code `.claude/commands/<name>.md` slash command file.
 *
 * @param {string} sourceRelPath - Relative path to source `.toml`.
 * @param {{ description: string, prompt: string }} cmd - Parsed command fields.
 * @param {object} [options] - Render options.
 * @param {boolean} [options.manualOnly=false] - Emit `disable-model-invocation: true`
 *   so Claude Code keeps the command typeable but hides it from model invocation.
 * @returns {string} Rendered Markdown command file.
 */
export function renderClaudeCommandMarkdown(sourceRelPath, cmd, { manualOnly = false } = {}) {
  const escapedDesc = cmd.description.replace(/\\/g, '\\\\').replace(/"/g, '\\"');
  return [
    '---',
    `description: "${escapedDesc}"`,
    ...(manualOnly ? ['disable-model-invocation: true'] : []),
    '---',
    `<!-- Auto-generated from ${sourceRelPath} by tools/ci/sync-claude-config.mjs. Do NOT hand-edit. -->`,
    '',
    cmd.prompt,
    '',
  ].join('\n');
}

/**
 * Loads and validates the Claude-only command map in both directions: every key must
 * still have a `.gemini/commands/<key>.toml`, and every non-null skill value must have a
 * `.gemini/skills/<skill>/SKILL.md`. Throws with every problem listed, so a rename on the
 * Gemini side fails CI loudly instead of silently changing Claude's command set.
 *
 * @param {string} rootDir - Repository root directory.
 * @returns {{ exclude: Set<string>, manualOnly: Set<string> }} Command names per group.
 */
export function loadClaudeCommandMap(rootDir) {
  const mapPath = path.join(rootDir, 'tools/ci/claude-command-map.json');
  if (!fs.existsSync(mapPath)) {
    return { exclude: new Set(), manualOnly: new Set() };
  }
  const map = JSON.parse(fs.readFileSync(mapPath, 'utf8'));
  const groups = { exclude: map.exclude ?? {}, manualOnly: map.manualOnly ?? {} };
  const errors = [];
  for (const [group, entries] of Object.entries(groups)) {
    for (const [command, skill] of Object.entries(entries)) {
      if (!fs.existsSync(path.join(rootDir, '.gemini/commands', `${command}.toml`))) {
        errors.push(`${group}.${command}: no .gemini/commands/${command}.toml`);
      }
      if (skill !== null && !fs.existsSync(path.join(rootDir, '.gemini/skills', skill, 'SKILL.md'))) {
        errors.push(`${group}.${command}: no .gemini/skills/${skill}/SKILL.md`);
      }
    }
  }
  for (const command of Object.keys(groups.exclude)) {
    if (command in groups.manualOnly) {
      errors.push(`${command}: listed in both exclude and manualOnly`);
    }
  }
  if (errors.length > 0) {
    throw new Error(`Invalid tools/ci/claude-command-map.json:\n  - ${errors.join('\n  - ')}`);
  }
  return { exclude: new Set(Object.keys(groups.exclude)), manualOnly: new Set(Object.keys(groups.manualOnly)) };
}

/**
 * Loads the Claude-only `agentModels` map (agent name -> `haiku` | `sonnet` | `opus` | `inherit`)
 * and validates that each key has a `.gemini/agents/<name>.md` and each value is a known alias.
 *
 * @param {string} rootDir - Repository root directory.
 * @returns {Record<string, string>} Agent model defaults.
 */
export function loadAgentModels(rootDir) {
  const mapPath = path.join(rootDir, 'tools/ci/claude-command-map.json');
  if (!fs.existsSync(mapPath)) {
    return {};
  }
  const agentModels = JSON.parse(fs.readFileSync(mapPath, 'utf8')).agentModels ?? {};
  const errors = [];
  for (const [agent, model] of Object.entries(agentModels)) {
    if (!fs.existsSync(path.join(rootDir, '.gemini/agents', `${agent}.md`))) {
      errors.push(`agentModels.${agent}: no .gemini/agents/${agent}.md`);
    }
    if (!['haiku', 'sonnet', 'opus', 'inherit'].includes(model)) {
      errors.push(`agentModels.${agent}: unknown model alias "${model}"`);
    }
  }
  if (errors.length > 0) {
    throw new Error(`Invalid tools/ci/claude-command-map.json:\n  - ${errors.join('\n  - ')}`);
  }
  return agentModels;
}

/**
 * Renders a Claude Code agent file: the Gemini source unchanged, with `model: <alias>`
 * inserted as the last frontmatter line when a model default is mapped.
 *
 * @param {string} raw - Source `.gemini/agents/<name>.md` content.
 * @param {string | undefined} model - Model alias, or undefined to inherit the session model.
 * @param {string} filename - Filename for error diagnostics.
 * @returns {string} Rendered agent file.
 */
export function renderClaudeAgentMarkdown(raw, model, filename) {
  const match = raw.match(/^---\r?\n([\s\S]*?)\r?\n---(\r?\n|$)/);
  if (!match) {
    throw new Error(`Missing YAML frontmatter in .gemini/agents/${filename}`);
  }
  if (/^model\s*:/m.test(match[1])) {
    throw new Error(
      `.gemini/agents/${filename} sets model:, which Gemini CLI also reads. Set Claude defaults in tools/ci/claude-command-map.json -> agentModels instead.`
    );
  }
  if (!model) {
    return raw;
  }
  const closeAt = match[0].lastIndexOf('---');
  return `${raw.slice(0, closeAt)}model: ${model}\n${raw.slice(closeAt)}`;
}

function syncAgents(rootDir, checkOnly, drifts) {
  const sourceDir = path.join(rootDir, '.gemini/agents');
  const targetDir = path.join(rootDir, '.claude/agents');
  const agentModels = loadAgentModels(rootDir);

  let targetIsSymlink = false;
  try {
    targetIsSymlink = fs.lstatSync(targetDir).isSymbolicLink();
  } catch {
    // Missing directory
  }
  if (targetIsSymlink) {
    if (checkOnly) {
      drifts.push('.claude/agents is a symlink; expected generated agent copies');
      return;
    }
    // Remove the link itself (never write through it into .gemini/agents).
    fs.unlinkSync(targetDir);
  }

  const expected = new Set();
  for (const file of fs.readdirSync(sourceDir).filter((f) => f.endsWith('.md')).sort()) {
    expected.add(file);
    const raw = fs.readFileSync(path.join(sourceDir, file), 'utf8');
    const rendered = renderClaudeAgentMarkdown(raw, agentModels[file.slice(0, -'.md'.length)], file);
    syncFile(path.join(targetDir, file), rendered, checkOnly, drifts);
  }
  if (fs.existsSync(targetDir)) {
    for (const file of fs.readdirSync(targetDir)) {
      if (!expected.has(file)) {
        if (checkOnly) {
          drifts.push(`Stale Claude agent file: .claude/agents/${file}`);
        } else {
          fs.rmSync(path.join(targetDir, file), { recursive: true, force: true });
        }
      }
    }
  }
}

/** Skill sources used when `.agents/skills.json` is absent. */
const DEFAULT_SKILL_SOURCES = ['.gemini/skills'];

/**
 * Reads the skill source directories registered in `.agents/skills.json`.
 *
 * @param {string} rootDir - Repository root directory.
 * @returns {string[]} Repo-relative source directories, in registration order.
 */
export function loadSkillSources(rootDir) {
  const manifestPath = path.join(rootDir, '.agents/skills.json');
  if (!fs.existsSync(manifestPath)) {
    return DEFAULT_SKILL_SOURCES;
  }
  const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
  const entries = Array.isArray(manifest.entries) ? manifest.entries : [];
  return entries.map((entry, i) => {
    if (typeof entry?.path !== 'string' || entry.path.length === 0) {
      throw new Error(`.agents/skills.json entries[${i}] has no "path"`);
    }
    const normalized = path.posix.normalize(entry.path.replace(/\\/g, '/'));
    if (path.posix.isAbsolute(normalized) || normalized.startsWith('..')) {
      throw new Error(`.agents/skills.json entries[${i}].path must stay inside the repo: ${entry.path}`);
    }
    return normalized;
  });
}

/**
 * Maps every skill name to its repo-relative directory across all sources.
 * A source under `node_modules/` that is not installed is reported in `optional`
 * instead of failing, so the check also works before `pnpm install`.
 *
 * @param {string} rootDir - Repository root directory.
 * @returns {{ skills: Map<string, string>, optional: string[] }} Skills and skipped sources.
 */
export function collectSkills(rootDir) {
  const skills = new Map();
  const optional = [];
  const errors = [];
  for (const source of loadSkillSources(rootDir)) {
    const sourceDir = path.join(rootDir, source);
    if (!fs.existsSync(sourceDir)) {
      if (source.split('/').includes('node_modules')) {
        optional.push(source);
        continue;
      }
      errors.push(`skill source ${source} does not exist`);
      continue;
    }
    for (const name of fs.readdirSync(sourceDir).sort()) {
      const skillDir = path.posix.join(source, name);
      if (!fs.existsSync(path.join(rootDir, skillDir, 'SKILL.md'))) {
        continue;
      }
      if (skills.has(name)) {
        errors.push(`skill "${name}" exists in both ${skills.get(name)} and ${skillDir}`);
        continue;
      }
      skills.set(name, skillDir);
    }
  }
  if (errors.length > 0) {
    throw new Error(`Invalid skill sources:\n  - ${errors.join('\n  - ')}`);
  }
  return { skills, optional };
}

/**
 * Keeps `.claude/skills/` as exactly one relative symlink per registered skill.
 *
 * @param {string} rootDir - Repository root directory.
 * @param {boolean} checkOnly - Report drift instead of writing.
 * @param {string[]} drifts - Drift messages, appended in place.
 * @returns {number} Number of expected skill links.
 */
function syncSkills(rootDir, checkOnly, drifts) {
  const { skills, optional } = collectSkills(rootDir);
  const skillsDir = path.join(rootDir, '.claude/skills');

  let isLegacyLink = false;
  try {
    isLegacyLink = fs.lstatSync(skillsDir).isSymbolicLink();
  } catch {
    // Missing directory: created below.
  }
  if (isLegacyLink) {
    if (checkOnly) {
      drifts.push('.claude/skills is a single symlink; expected one symlink per skill');
      return skills.size;
    }
    fs.unlinkSync(skillsDir);
  }
  if (!checkOnly) {
    fs.mkdirSync(skillsDir, { recursive: true });
  }

  for (const [name, skillDir] of skills) {
    const target = path.relative(skillsDir, path.join(rootDir, skillDir)).split(path.sep).join('/');
    ensureSymlink(path.join(skillsDir, name), target, checkOnly, drifts, rootDir);
  }

  if (!fs.existsSync(skillsDir)) {
    return skills.size;
  }
  for (const entry of fs.readdirSync(skillsDir)) {
    if (skills.has(entry)) {
      continue;
    }
    const entryPath = path.join(skillsDir, entry);
    if (!fs.lstatSync(entryPath).isSymbolicLink()) {
      drifts.push(`.claude/skills/${entry} is not a symlink; author skills in a registered source instead`);
      continue;
    }
    const resolved = path.relative(rootDir, path.resolve(skillsDir, fs.readlinkSync(entryPath)));
    if (optional.some((source) => resolved.split(path.sep).join('/').startsWith(`${source}/`))) {
      continue;
    }
    if (checkOnly) {
      drifts.push(`Stale skill link: .claude/skills/${entry}`);
    } else {
      fs.unlinkSync(entryPath);
    }
  }
  return skills.size;
}

function ensureSymlink(linkPath, expectedTarget, checkOnly, drifts, rootDir = REPO_ROOT) {
  const relLink = path.relative(rootDir, linkPath);
  let currentTarget = null;
  try {
    const stat = fs.lstatSync(linkPath);
    if (stat.isSymbolicLink()) {
      currentTarget = fs.readlinkSync(linkPath);
    }
  } catch {
    // Missing symlink
  }

  if (currentTarget === expectedTarget) {
    return;
  }

  if (checkOnly) {
    drifts.push(`Symlink ${relLink} expected -> ${expectedTarget} (found: ${currentTarget ?? 'missing'})`);
    return;
  }

  fs.mkdirSync(path.dirname(linkPath), { recursive: true });
  if (fs.existsSync(linkPath) || currentTarget !== null) {
    fs.rmSync(linkPath, { recursive: true, force: true });
  }
  fs.symlinkSync(expectedTarget, linkPath);
}

function syncFile(targetPath, expectedContent, checkOnly, drifts) {
  const relPath = path.relative(REPO_ROOT, targetPath);
  const existing = fs.existsSync(targetPath) ? fs.readFileSync(targetPath, 'utf8') : null;
  if (existing === expectedContent) {
    return;
  }
  if (checkOnly) {
    drifts.push(`File out of sync: ${relPath}`);
    return;
  }
  fs.mkdirSync(path.dirname(targetPath), { recursive: true });
  fs.writeFileSync(targetPath, expectedContent, 'utf8');
}

/**
 * Runs the full Gemini -> Claude parity sync (or `--check` verification).
 *
 * @param {object} [options] - Sync options.
 * @param {boolean} [options.checkOnly=false] - If true, report drift without writing.
 * @param {string} [options.rootDir=REPO_ROOT] - Repository root directory.
 * @returns {{ ok: boolean, drifts: string[], commandCount: number, mirroredCount: number, manualOnlyCount: number, skillCount: number }} Sync result.
 */
export function syncClaudeConfig({ checkOnly = false, rootDir = REPO_ROOT } = {}) {
  const drifts = [];

  // 1. Generate per-skill symlinks and specialist agent copies
  const skillCount = syncSkills(rootDir, checkOnly, drifts);
  syncAgents(rootDir, checkOnly, drifts);

  // 2. Convert .gemini/commands/*.toml -> .claude/commands/*.md
  const geminiCmdDir = path.join(rootDir, '.gemini/commands');
  const claudeCmdDir = path.join(rootDir, '.claude/commands');
  const tomlFiles = fs
    .readdirSync(geminiCmdDir)
    .filter((file) => file.endsWith('.toml'))
    .sort();

  const commandMap = loadClaudeCommandMap(rootDir);
  const expectedMdFiles = new Set();
  for (const tomlFile of tomlFiles) {
    const baseName = tomlFile.slice(0, -'.toml'.length);
    if (commandMap.exclude.has(baseName)) {
      continue;
    }
    const mdFile = `${baseName}.md`;
    expectedMdFiles.add(mdFile);

    const raw = fs.readFileSync(path.join(geminiCmdDir, tomlFile), 'utf8');
    const parsed = parseGeminiCommandToml(raw, tomlFile);
    const rendered = renderClaudeCommandMarkdown(`.gemini/commands/${tomlFile}`, parsed, {
      manualOnly: commandMap.manualOnly.has(baseName),
    });
    syncFile(path.join(claudeCmdDir, mdFile), rendered, checkOnly, drifts);
  }

  if (fs.existsSync(claudeCmdDir)) {
    for (const existingFile of fs.readdirSync(claudeCmdDir)) {
      if (existingFile.endsWith('.md') && !expectedMdFiles.has(existingFile)) {
        if (checkOnly) {
          drifts.push(`Stale Claude command file: .claude/commands/${existingFile}`);
        } else {
          fs.unlinkSync(path.join(claudeCmdDir, existingFile));
        }
      }
    }
  }

  // 3. Mirror .gemini/settings.json mcpServers -> root .mcp.json
  const geminiSettings = JSON.parse(
    fs.readFileSync(path.join(rootDir, '.gemini/settings.json'), 'utf8')
  );
  const mcpJson = `${JSON.stringify({ mcpServers: geminiSettings.mcpServers ?? {} }, null, 2)}\n`;
  syncFile(path.join(rootDir, '.mcp.json'), mcpJson, checkOnly, drifts);

  return {
    ok: drifts.length === 0,
    drifts,
    commandCount: tomlFiles.length,
    mirroredCount: expectedMdFiles.size,
    manualOnlyCount: commandMap.manualOnly.size,
    skillCount,
  };
}

const isMain = process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;
if (isMain) {
  const checkOnly = process.argv.includes('--check');
  const result = syncClaudeConfig({ checkOnly });
  if (!result.ok) {
    console.error('[sync-claude-config] Drift detected between .gemini/ and Claude Code config:');
    for (const drift of result.drifts) {
      console.error(`  - ${drift}`);
    }
    console.error('Run: node tools/ci/sync-claude-config.mjs');
    process.exit(1);
  }
  const summary = `${result.mirroredCount} of ${result.commandCount} commands mirrored, ${result.manualOnlyCount} manual-only; ${result.skillCount} skill links; agent copies; .mcp.json`;
  console.log(
    checkOnly
      ? `[sync-claude-config] Claude Code config is in sync (${summary}).`
      : `[sync-claude-config] Synced Claude Code config (${summary}).`
  );
}
