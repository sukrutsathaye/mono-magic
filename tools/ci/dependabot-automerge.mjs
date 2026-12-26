#!/usr/bin/env node
/**
 * Merges a Dependabot pull request into `dev` once every relevant workflow run is green.
 *
 * Only non-breaking updates are merged: patch and minor bumps, where a minor bump of a
 * `0.x` package counts as breaking (below 1.0 a minor release may break, e.g. React Native
 * 0.86 to 0.89). Major bumps, pre-releases and PRs that anyone besides Dependabot touched
 * are left for a human, with one explanatory comment.
 *
 * The script only talks to the GitHub REST API (through `gh`) and never checks out or runs
 * code from the pull request.
 */
import { execFileSync } from 'node:child_process';
import { setTimeout as sleep } from 'node:timers/promises';
import { pathToFileURL } from 'node:url';

/** Login Dependabot uses for its pull requests and commits. */
export const DEPENDABOT_LOGIN = 'dependabot[bot]';

/** Branch the auto-merge is allowed to target. */
export const TARGET_BRANCH = 'dev';

/** Workflows that must have run, and finished green, before a PR is merged. */
export const REQUIRED_WORKFLOWS = ['CI', 'CodeQL'];

/** Workflows that never block the merge (advisory reviews can fail on API quota). */
export const IGNORED_WORKFLOWS = ['PR Cross-Review'];

/** Hidden marker so the hold-back comment is posted once per pull request. */
export const COMMENT_MARKER = '<!-- dependabot-automerge -->';

const OK_CONCLUSIONS = new Set(['success', 'skipped', 'neutral']);

/**
 * Removes one pair of surrounding single or double quotes, which YAML adds to numeric-looking values such as `'7'`.
 *
 * @param {string} value Raw YAML scalar.
 * @returns {string} The scalar without its quotes.
 */
function unquote(value) {
  const first = value.charAt(0);
  const quoted = (first === "'" || first === '"') && value.length >= 2 && value.endsWith(first);
  return quoted ? value.slice(1, -1) : value;
}

/**
 * Parses the `updated-dependencies` YAML block Dependabot appends to its commit messages.
 *
 * @param {string} message Full commit message.
 * @returns {{name: string, version: string, updateType: string}[]} One entry per dependency.
 */
export function parseUpdatedDependencies(message) {
  const lines = String(message ?? '').split('\n');
  const start = lines.findIndex((line) => line.trim() === 'updated-dependencies:');
  if (start === -1) {
    return [];
  }
  const dependencies = [];
  for (const raw of lines.slice(start + 1)) {
    const line = raw.trimEnd();
    if (line === '...' || line === '---') {
      break;
    }
    const isNewEntry = line.startsWith('- ');
    const content = (isNewEntry ? line.slice(2) : line).trim();
    const separator = content.indexOf(': ');
    if (separator === -1) {
      continue;
    }
    const key = content.slice(0, separator);
    const value = unquote(content.slice(separator + 2).trim());
    if (isNewEntry && key === 'dependency-name') {
      dependencies.push({ name: value, version: '', updateType: '' });
    } else if (dependencies.length > 0 && key === 'dependency-version') {
      dependencies[dependencies.length - 1].version = value;
    } else if (dependencies.length > 0 && key === 'update-type') {
      dependencies[dependencies.length - 1].updateType = value;
    }
  }
  return dependencies;
}

/**
 * Reads the major component of a version such as `11.1.0` or `v6.2.0`.
 *
 * @param {string} version Version string.
 * @returns {number} Major number, or `NaN` when the version is not numeric.
 */
export function majorOf(version) {
  const trimmed = String(version ?? '').trim();
  const withoutPrefix = trimmed.startsWith('v') ? trimmed.slice(1) : trimmed;
  return Number(withoutPrefix.split('.')[0]);
}

/**
 * Decides whether a set of Dependabot updates is safe to merge without a human.
 *
 * @param {{name: string, version: string, updateType: string}[]} dependencies Parsed updates.
 * @returns {{eligible: boolean, blockers: string[]}} `eligible` is true only when `blockers` is empty.
 */
export function classifyUpdates(dependencies) {
  if (dependencies.length === 0) {
    return { eligible: false, blockers: ['no update metadata found in the commit message'] };
  }
  const blockers = [];
  for (const { name, version, updateType } of dependencies) {
    const major = majorOf(version);
    if (!updateType || Number.isNaN(major)) {
      blockers.push(`${name}: update type or version is unknown`);
    } else if (version.includes('-')) {
      blockers.push(`${name} ${version}: pre-release`);
    } else if (updateType === 'version-update:semver-major') {
      blockers.push(`${name} ${version}: major update`);
    } else if (updateType === 'version-update:semver-minor' && major === 0) {
      blockers.push(`${name} ${version}: minor update of a 0.x package (can be breaking)`);
    } else if (
      updateType !== 'version-update:semver-minor' &&
      updateType !== 'version-update:semver-patch'
    ) {
      blockers.push(`${name} ${version}: unsupported update type ${updateType}`);
    }
  }
  return { eligible: blockers.length === 0, blockers };
}

/**
 * Summarises the workflow runs of a commit.
 *
 * Whole workflow runs are inspected, not check runs, because jobs that depend on others only
 * appear once their predecessors finish, which would make a half-finished CI look green.
 *
 * @param {{id: number, name: string, status: string, conclusion: string | null}[]} runs Runs for the head commit.
 * @param {{ownRunId?: number}} [options] `ownRunId` is this workflow's own run, which is skipped.
 * @returns {{state: 'pending' | 'failed' | 'green', detail: string}} Overall state with a reason.
 */
export function evaluateRuns(runs, { ownRunId } = {}) {
  const relevant = runs.filter(
    (run) => run.id !== ownRunId && !IGNORED_WORKFLOWS.includes(run.name),
  );
  const missing = REQUIRED_WORKFLOWS.filter((name) => !relevant.some((run) => run.name === name));
  if (missing.length > 0) {
    return { state: 'pending', detail: `waiting for workflow(s) to start: ${missing.join(', ')}` };
  }
  const unfinished = relevant.filter((run) => run.status !== 'completed');
  if (unfinished.length > 0) {
    return {
      state: 'pending',
      detail: `still running: ${unfinished.map((run) => run.name).join(', ')}`,
    };
  }
  const failed = relevant.filter((run) => !OK_CONCLUSIONS.has(run.conclusion ?? ''));
  if (failed.length > 0) {
    return {
      state: 'failed',
      detail: `not green: ${failed.map((run) => `${run.name} (${run.conclusion})`).join(', ')}`,
    };
  }
  return { state: 'green', detail: 'all workflow runs succeeded' };
}

/**
 * Calls the GitHub REST API through the `gh` CLI without a shell.
 *
 * @param {string[]} args Arguments after `gh api`.
 * @returns {unknown} Parsed JSON response, or `null` for an empty body.
 */
function gh(args) {
  const output = execFileSync('gh', ['api', ...args], { encoding: 'utf8' });
  return output.trim() === '' ? null : JSON.parse(output);
}

/**
 * Reads a required environment variable.
 *
 * @param {string} name Variable name.
 * @returns {string} Its value.
 */
function requireEnv(name) {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Missing required environment variable ${name}`);
  }
  return value;
}

/**
 * Posts the hold-back comment unless it was already posted.
 *
 * @param {string} repo `owner/name`.
 * @param {number} number Pull request number.
 * @param {string[]} blockers Reasons the PR needs a human.
 */
function commentOnce(repo, number, blockers) {
  const comments = gh([`repos/${repo}/issues/${number}/comments?per_page=100`]);
  if (comments.some((comment) => String(comment.body).includes(COMMENT_MARKER))) {
    return;
  }
  const body = [
    COMMENT_MARKER,
    'Not auto-merged: this update needs a manual review.',
    '',
    ...blockers.map((blocker) => `- ${blocker}`),
  ].join('\n');
  gh(['-X', 'POST', `repos/${repo}/issues/${number}/comments`, '-f', `body=${body}`]);
}

/**
 * Entry point: validates the PR, waits for green workflow runs, then merges.
 *
 * @returns {Promise<void>} Resolves when the PR was merged or deliberately left alone.
 */
async function main() {
  const repo = requireEnv('GITHUB_REPOSITORY');
  const number = Number(requireEnv('PR_NUMBER'));
  const headSha = requireEnv('HEAD_SHA');
  const ownRunId = Number(process.env.GITHUB_RUN_ID ?? 0);
  const dryRun = process.env.DRY_RUN === 'true';
  const intervalMs = Number(process.env.POLL_INTERVAL_SECONDS ?? 60) * 1000;
  const deadline = Date.now() + Number(process.env.TIMEOUT_MINUTES ?? 60) * 60_000;

  const pr = gh([`repos/${repo}/pulls/${number}`]);
  if (
    pr.state !== 'open' ||
    pr.user.login !== DEPENDABOT_LOGIN ||
    pr.base.ref !== TARGET_BRANCH ||
    pr.head.repo?.full_name !== repo ||
    pr.head.sha !== headSha
  ) {
    console.log(`#${number} is not an open, current Dependabot PR into ${TARGET_BRANCH}; skipping.`);
    return;
  }

  const commits = gh([`repos/${repo}/pulls/${number}/commits?per_page=100`]);
  const foreign = commits.filter((commit) => commit.author?.login !== DEPENDABOT_LOGIN);
  if (foreign.length > 0) {
    console.log(`#${number} has commits that are not from Dependabot; leaving it to a human.`);
    return;
  }

  const dependencies = commits.flatMap((commit) => parseUpdatedDependencies(commit.commit.message));
  const { eligible, blockers } = classifyUpdates(dependencies);
  if (!eligible) {
    console.log(`#${number} held back:\n${blockers.join('\n')}`);
    if (!dryRun) {
      commentOnce(repo, number, blockers);
    }
    return;
  }

  for (;;) {
    const { workflow_runs: runs } = gh([
      `repos/${repo}/actions/runs?head_sha=${headSha}&per_page=100`,
    ]);
    const { state, detail } = evaluateRuns(runs, { ownRunId });
    console.log(`#${number}: ${state} (${detail})`);
    if (state === 'failed') {
      console.log('Not merging. Re-run this job once the failing workflow is fixed or re-run.');
      return;
    }
    if (state === 'green') {
      break;
    }
    if (Date.now() >= deadline) {
      console.log('Timed out waiting for the workflow runs; not merging.');
      return;
    }
    await sleep(intervalMs);
  }

  if (dryRun) {
    console.log(`DRY_RUN: would merge #${number} at ${headSha}.`);
    return;
  }
  gh([
    '-X',
    'PUT',
    `repos/${repo}/pulls/${number}/merge`,
    '-f',
    'merge_method=merge',
    '-f',
    `sha=${headSha}`,
    '-f',
    `commit_title=${pr.title} (#${number})`,
  ]);
  console.log(`Merged #${number} into ${TARGET_BRANCH}.`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch((error) => {
    console.error(error);
    process.exitCode = 1;
  });
}
