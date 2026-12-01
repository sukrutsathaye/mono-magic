#!/usr/bin/env node
/**
 * Synchronizes Claude Code configuration from `.gemini/` single-source-of-truth files.
 *
 * Keeps Gemini CLI / Antigravity and Claude Code 100% aligned:
 * 1. Verifies/creates `.claude/skills -> ../.gemini/skills` and `.claude/agents -> ../.gemini/agents` symlinks.
 * 2. Converts every `.gemini/commands/<name>.toml` into `.claude/commands/<name>.md`
 *    (converting `{{args}}` -> `$ARGUMENTS` and preserving `description` frontmatter).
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
  const descMatch = raw.match(/^\s*description\s*=\s*"((?:[^"\\]|\\.)*)"\s*$/m);
  const promptMatch = raw.match(/^\s*prompt\s*=\s*"""\r?\n?([\s\S]*?)"""\s*$/m);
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
 * @returns {string} Rendered Markdown command file.
 */
export function renderClaudeCommandMarkdown(sourceRelPath, cmd) {
  const escapedDesc = cmd.description.replace(/\\/g, '\\\\').replace(/"/g, '\\"');
  return [
    '---',
    `description: "${escapedDesc}"`,
    '---',
    `<!-- Auto-generated from ${sourceRelPath} by tools/ci/sync-claude-config.mjs. Do NOT hand-edit. -->`,
    '',
    cmd.prompt,
    '',
  ].join('\n');
}

function ensureSymlink(linkPath, expectedTarget, checkOnly, drifts) {
  const relLink = path.relative(REPO_ROOT, linkPath);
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
 * @returns {{ ok: boolean, drifts: string[], commandCount: number }} Sync result.
 */
export function syncClaudeConfig({ checkOnly = false, rootDir = REPO_ROOT } = {}) {
  const drifts = [];

  // 1. Verify / create symlinks for skills and specialist agents
  ensureSymlink(path.join(rootDir, '.claude/skills'), '../.gemini/skills', checkOnly, drifts);
  ensureSymlink(path.join(rootDir, '.claude/agents'), '../.gemini/agents', checkOnly, drifts);

  // 2. Convert .gemini/commands/*.toml -> .claude/commands/*.md
  const geminiCmdDir = path.join(rootDir, '.gemini/commands');
  const claudeCmdDir = path.join(rootDir, '.claude/commands');
  const tomlFiles = fs
    .readdirSync(geminiCmdDir)
    .filter((file) => file.endsWith('.toml'))
    .sort();

  const expectedMdFiles = new Set();
  for (const tomlFile of tomlFiles) {
    const baseName = tomlFile.slice(0, -'.toml'.length);
    const mdFile = `${baseName}.md`;
    expectedMdFiles.add(mdFile);

    const raw = fs.readFileSync(path.join(geminiCmdDir, tomlFile), 'utf8');
    const parsed = parseGeminiCommandToml(raw, tomlFile);
    const rendered = renderClaudeCommandMarkdown(`.gemini/commands/${tomlFile}`, parsed);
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

  return { ok: drifts.length === 0, drifts, commandCount: tomlFiles.length };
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
  console.log(
    checkOnly
      ? `[sync-claude-config] Claude Code config is in sync (${result.commandCount} commands, skills/agents symlinks, .mcp.json).`
      : `[sync-claude-config] Synced Claude Code config (${result.commandCount} commands, skills/agents symlinks, .mcp.json).`
  );
}
