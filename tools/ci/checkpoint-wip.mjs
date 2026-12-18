#!/usr/bin/env node
/**
 * Shadow WIP Rescue & Auto-Push Checkpoint CLI (`tools/ci/checkpoint-wip.mjs`).
 *
 * Prevents uncommitted or unpushed work from being trapped inside an ephemeral VM
 * during token exhaustion or context compaction — WITHOUT polluting the active
 * feature branch with messy `wip(...)` commits.
 *
 * How it works:
 * - Clean commits on the feature branch are pushed immediately (`origin/<branch>`).
 * - Uncommitted in-flight edits are snapshotted via a temporary `GIT_INDEX_FILE`
 *   + `git write-tree` + `git commit-tree` onto a separate shadow ref
 *   `origin/wip/<branch>`, leaving `HEAD`, `.git/index`, and the working tree untouched.
 * - Never modifies `main` or `dev`.
 *
 * Usage:
 *   node tools/ci/checkpoint-wip.mjs --mode=precompact
 *   node tools/ci/checkpoint-wip.mjs --mode=stop
 *   node tools/ci/checkpoint-wip.mjs --mode=restore
 *   node tools/ci/checkpoint-wip.mjs --mode=cleanup
 */

import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const PROTECTED_BRANCHES = new Set(['main', 'dev', 'HEAD']);

/**
 * Executes a git command synchronously and returns trimmed stdout.
 *
 * @param {string[]} args - Git CLI arguments.
 * @param {object} [options] - Execution options.
 * @param {string} [options.cwd] - Repository working directory.
 * @param {NodeJS.ProcessEnv} [options.env] - Environment overrides.
 * @param {string} [options.input] - Optional stdin payload.
 * @returns {string} Trimmed stdout output.
 */
export function runGit(args, { cwd = process.cwd(), env = process.env, input } = {}) {
  return execFileSync('git', args, {
    cwd,
    env,
    input,
    encoding: 'utf8',
    stdio: ['pipe', 'pipe', 'pipe'],
  }).trim();
}

/**
 * Executes a git command and returns `{ ok, stdout, stderr }` without throwing.
 *
 * @param {string[]} args - Git CLI arguments.
 * @param {object} [options] - Execution options.
 * @returns {{ ok: boolean, stdout: string, stderr: string }} Result object.
 */
export function tryGit(args, options = {}) {
  try {
    return { ok: true, stdout: runGit(args, options), stderr: '' };
  } catch (error) {
    const stderr = error?.stderr ? String(error.stderr).trim() : String(error?.message ?? error);
    const stdout = error?.stdout ? String(error.stdout).trim() : '';
    return { ok: false, stdout, stderr };
  }
}

/**
 * Computes the shadow rescue branch name for a feature branch.
 *
 * @param {string} branch - Active feature branch name.
 * @returns {string} Shadow ref short name (e.g., `wip/feat/ui-sidebar`).
 */
export function buildShadowRefName(branch) {
  return `wip/${branch}`;
}

/**
 * Returns true if the branch is protected (`main`, `dev`, or detached `HEAD`).
 *
 * @param {string} branch - Current branch name.
 * @returns {boolean} Whether the branch must be skipped.
 */
export function isProtectedBranch(branch) {
  return !branch || PROTECTED_BRANCHES.has(branch);
}

/**
 * Returns the list of porcelain status lines (staged, unstaged, untracked).
 *
 * @param {string} cwd - Repository root directory.
 * @returns {string[]} Non-empty status lines.
 */
export function getDirtyEntries(cwd) {
  const out = runGit(['status', '--porcelain'], { cwd });
  return out ? out.split('\n').filter(Boolean) : [];
}

/**
 * Pushes the active feature branch to `remote` if it has no upstream or has unpushed commits.
 *
 * @param {string} cwd - Repository root directory.
 * @param {string} branch - Active feature branch name.
 * @param {string} [remote='origin'] - Remote name.
 * @returns {{ pushed: boolean, aheadCount: number, error?: string }} Push summary.
 */
export function pushBranchIfAhead(cwd, branch, remote = 'origin') {
  const hasUpstream = tryGit(['rev-parse', '--abbrev-ref', '--symbolic-full-name', '@{u}'], { cwd });
  let aheadCount = 1;
  if (hasUpstream.ok) {
    const countRes = tryGit(['rev-list', '--count', '@{u}..HEAD'], { cwd });
    aheadCount = countRes.ok ? Number.parseInt(countRes.stdout, 10) || 0 : 1;
  }
  if (aheadCount === 0) {
    return { pushed: false, aheadCount: 0 };
  }
  const pushRes = tryGit(['push', '-u', remote, branch], { cwd });
  if (!pushRes.ok) {
    return { pushed: false, aheadCount, error: pushRes.stderr };
  }
  return { pushed: true, aheadCount };
}

/**
 * Creates a shadow snapshot commit of all dirty/untracked files using a temporary
 * `GIT_INDEX_FILE` and force-pushes it to `<remote>/wip/<branch>` without mutating
 * `HEAD`, `.git/index`, or the working tree.
 *
 * @param {string} cwd - Repository root directory.
 * @param {string} branch - Active feature branch name.
 * @param {string} [remote='origin'] - Remote name.
 * @returns {{ dirty: boolean, dirtyCount: number, shadowRef: string, commitSha?: string, pushed: boolean, error?: string }} Snapshot result.
 */
export function createShadowSnapshot(cwd, branch, remote = 'origin') {
  const dirtyEntries = getDirtyEntries(cwd);
  const shadowRef = buildShadowRefName(branch);
  if (dirtyEntries.length === 0) {
    return { dirty: false, dirtyCount: 0, shadowRef, pushed: false };
  }

  const gitDirRaw = runGit(['rev-parse', '--git-dir'], { cwd });
  const gitDir = path.isAbsolute(gitDirRaw) ? gitDirRaw : path.resolve(cwd, gitDirRaw);
  const realIndex = path.join(gitDir, 'index');
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'mm-wip-index-'));
  const tmpIndex = path.join(tmpDir, 'index');

  try {
    if (fs.existsSync(realIndex)) {
      fs.copyFileSync(realIndex, tmpIndex);
    }
    const env = { ...process.env, GIT_INDEX_FILE: tmpIndex };
    runGit(['add', '-A'], { cwd, env });
    const treeSha = runGit(['write-tree'], { cwd, env });
    const headSha = runGit(['rev-parse', 'HEAD'], { cwd });
    const summaryFiles = dirtyEntries.slice(0, 15).join('\n');
    const message = [
      `wip(${branch}): shadow rescue snapshot (${new Date().toISOString()})`,
      '',
      `Dirty entries (${dirtyEntries.length}):`,
      summaryFiles,
      '',
      `Restore via: node tools/ci/checkpoint-wip.mjs --mode=restore`,
    ].join('\n');

    const commitSha = runGit(['commit-tree', treeSha, '-p', headSha, '-m', message], { cwd });
    const pushRes = tryGit(['push', '--force', remote, `${commitSha}:refs/heads/${shadowRef}`], {
      cwd,
    });
    if (!pushRes.ok) {
      return {
        dirty: true,
        dirtyCount: dirtyEntries.length,
        shadowRef,
        commitSha,
        pushed: false,
        error: pushRes.stderr,
      };
    }
    return {
      dirty: true,
      dirtyCount: dirtyEntries.length,
      shadowRef,
      commitSha,
      pushed: true,
    };
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
}

/**
 * Deletes the remote shadow rescue ref (`origin/wip/<branch>`) if it exists.
 *
 * @param {string} cwd - Repository root directory.
 * @param {string} branch - Active feature branch name.
 * @param {string} [remote='origin'] - Remote name.
 * @returns {{ deleted: boolean, shadowRef: string }} Cleanup summary.
 */
export function cleanupShadowRef(cwd, branch, remote = 'origin') {
  const shadowRef = buildShadowRefName(branch);
  const exists = tryGit(['ls-remote', '--heads', remote, shadowRef], { cwd });
  if (!exists.ok || !exists.stdout) {
    return { deleted: false, shadowRef };
  }
  const del = tryGit(['push', remote, '--delete', shadowRef], { cwd });
  return { deleted: del.ok, shadowRef };
}

/**
 * Restores a shadow rescue snapshot from `<remote>/wip/<branch>` into the working tree
 * as unstaged changes (leaving `HEAD` untouched so the developer/agent can commit atomically).
 *
 * @param {string} cwd - Repository root directory.
 * @param {string} branch - Active feature branch name.
 * @param {string} [remote='origin'] - Remote name.
 * @returns {{ restored: boolean, shadowRef: string, error?: string }} Restore summary.
 */
export function restoreShadowSnapshot(cwd, branch, remote = 'origin') {
  const shadowRef = buildShadowRefName(branch);
  const fetchRes = tryGit(['fetch', remote, `refs/heads/${shadowRef}`], { cwd });
  if (!fetchRes.ok) {
    return { restored: false, shadowRef, error: `No shadow ref ${remote}/${shadowRef} found.` };
  }
  const diffRes = tryGit(['diff', '--binary', 'HEAD', 'FETCH_HEAD'], { cwd });
  if (!diffRes.ok || !diffRes.stdout) {
    return { restored: false, shadowRef, error: 'Shadow snapshot has no diff relative to HEAD.' };
  }
  const applyRes = tryGit(['apply', '--3way', '--whitespace=nowarn'], {
    cwd,
    input: `${diffRes.stdout}\n`,
  });
  if (!applyRes.ok) {
    return { restored: false, shadowRef, error: applyRes.stderr };
  }
  return { restored: true, shadowRef };
}

/**
 * Executes the checkpoint workflow for the given mode.
 *
 * @param {object} options - Execution parameters.
 * @param {'precompact' | 'stop' | 'restore' | 'cleanup'} [options.mode='stop'] - Checkpoint mode.
 * @param {string} [options.cwd=process.cwd()] - Repository working directory.
 * @param {string} [options.remote='origin'] - Remote name.
 * @returns {object} Structured execution report.
 */
export function runCheckpoint({ mode = 'stop', cwd = process.cwd(), remote = 'origin' } = {}) {
  // The @claude workflow (or any run setting MM_SKIP_WIP_CHECKPOINT=1) pushes its own commits and
  // must not leave stray `wip/<branch>` snapshots behind; restore/cleanup stay usable manually.
  const disabled =
    process.env.MM_SKIP_WIP_CHECKPOINT === '1' ||
    (process.env.GITHUB_ACTIONS === 'true' && process.env.GITHUB_WORKFLOW === 'Claude');
  if (disabled && (mode === 'stop' || mode === 'precompact')) {
    return { skipped: true, reason: 'Shadow snapshots disabled for this run', branch: '' };
  }

  const branchRes = tryGit(['rev-parse', '--abbrev-ref', 'HEAD'], { cwd });
  const branch = branchRes.ok ? branchRes.stdout : '';

  if (isProtectedBranch(branch)) {
    return { skipped: true, reason: `Protected or detached branch (${branch || 'unknown'})`, branch };
  }

  if (mode === 'restore') {
    return { mode, branch, ...restoreShadowSnapshot(cwd, branch, remote) };
  }

  if (mode === 'cleanup') {
    return { mode, branch, ...cleanupShadowRef(cwd, branch, remote) };
  }

  const branchPush = pushBranchIfAhead(cwd, branch, remote);
  const dirtyEntries = getDirtyEntries(cwd);

  if (dirtyEntries.length === 0) {
    const cleanup = cleanupShadowRef(cwd, branch, remote);
    return { mode, branch, branchPush, dirty: false, cleanup };
  }

  const snapshot = createShadowSnapshot(cwd, branch, remote);
  return { mode, branch, branchPush, dirty: true, snapshot };
}

function parseArgs(argv) {
  let mode = 'stop';
  let remote = 'origin';
  for (const arg of argv) {
    if (arg.startsWith('--mode=')) {
      mode = arg.slice('--mode='.length);
    } else if (arg.startsWith('--remote=')) {
      remote = arg.slice('--remote='.length);
    }
  }
  return { mode, remote };
}

const isMain = process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;
if (isMain) {
  const { mode, remote } = parseArgs(process.argv.slice(2));
  const result = runCheckpoint({ mode, remote });
  if (result.skipped) {
    console.log(`[checkpoint-wip] Skipped: ${result.reason}`);
    process.exit(0);
  }
  if (mode === 'restore') {
    if (result.restored) {
      console.log(`[checkpoint-wip] Restored shadow snapshot from ${remote}/${result.shadowRef} into working tree.`);
      process.exit(0);
    }
    console.error(`[checkpoint-wip] Restore failed: ${result.error}`);
    process.exit(1);
  }
  if (mode === 'cleanup') {
    console.log(
      result.deleted
        ? `[checkpoint-wip] Deleted shadow ref ${remote}/${result.shadowRef}.`
        : `[checkpoint-wip] No shadow ref ${remote}/${result.shadowRef} to delete.`
    );
    process.exit(0);
  }

  if (result.branchPush?.pushed) {
    console.log(
      `[checkpoint-wip] Pushed ${result.branchPush.aheadCount} commit(s) on ${result.branch} to ${remote}.`
    );
  }
  if (result.dirty && result.snapshot?.pushed) {
    console.log(
      `[checkpoint-wip] Protected ${result.snapshot.dirtyCount} dirty file(s) on shadow ref ${remote}/${result.snapshot.shadowRef} (HEAD untouched).`
    );
    if (mode === 'stop') {
      console.log(
        `[checkpoint-wip] Reminder: finish your micro-atomic commit on ${result.branch} and push so ${remote}/${result.snapshot.shadowRef} can be cleaned up.`
      );
    }
  } else if (result.dirty && result.snapshot?.error) {
    console.warn(`[checkpoint-wip] Warning: could not push shadow snapshot: ${result.snapshot.error}`);
  } else if (result.cleanup?.deleted) {
    console.log(`[checkpoint-wip] Branch clean; removed stale shadow ref ${remote}/${result.cleanup.shadowRef}.`);
  }
  process.exit(0);
}
