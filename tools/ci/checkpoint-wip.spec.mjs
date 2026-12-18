import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { describe, it } from 'node:test';

import {
  buildShadowRefName,
  isProtectedBranch,
  runCheckpoint,
  runGit,
  tryGit,
} from './checkpoint-wip.mjs';

function createTempRepoPair() {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'mm-checkpoint-test-'));
  const bareDir = path.join(root, 'remote.git');
  const workDir = path.join(root, 'work');

  fs.mkdirSync(bareDir, { recursive: true });
  fs.mkdirSync(workDir, { recursive: true });

  runGit(['init', '--bare', bareDir], { cwd: root });
  runGit(['init', '-b', 'main'], { cwd: workDir });
  runGit(['config', 'user.email', 'test@mono-magic.local'], { cwd: workDir });
  runGit(['config', 'user.name', 'Mono Magic Test'], { cwd: workDir });
  runGit(['remote', 'add', 'origin', bareDir], { cwd: workDir });

  fs.writeFileSync(path.join(workDir, 'README.md'), '# test\n');
  runGit(['add', 'README.md'], { cwd: workDir });
  runGit(['commit', '-m', 'chore(repo): initial commit'], { cwd: workDir });
  runGit(['push', '-u', 'origin', 'main'], { cwd: workDir });

  return {
    root,
    bareDir,
    workDir,
    cleanup: () => fs.rmSync(root, { recursive: true, force: true }),
  };
}

describe('checkpoint-wip CLI', () => {
  it('identifies protected branches and builds shadow ref names', () => {
    assert.equal(isProtectedBranch('main'), true);
    assert.equal(isProtectedBranch('dev'), true);
    assert.equal(isProtectedBranch('HEAD'), true);
    assert.equal(isProtectedBranch('feat/ui-sidebar'), false);
    assert.equal(buildShadowRefName('feat/ui-sidebar'), 'wip/feat/ui-sidebar');
  });

  it('skips every mode when MM_CHECKPOINT_WIP=off', () => {
    const repo = createTempRepoPair();
    try {
      runGit(['checkout', '-b', 'feat/ci-agent'], { cwd: repo.workDir });
      fs.writeFileSync(path.join(repo.workDir, 'dirty.txt'), 'uncommitted\n');
      const res = runCheckpoint({ mode: 'stop', cwd: repo.workDir, env: { MM_CHECKPOINT_WIP: 'off' } });
      assert.equal(res.skipped, true);
      assert.match(res.reason, /MM_CHECKPOINT_WIP=off/);
      assert.equal(tryGit(['ls-remote', '--exit-code', 'origin', 'refs/heads/wip/feat/ci-agent'], { cwd: repo.workDir }).ok, false);
    } finally {
      repo.cleanup();
    }
  });

  it('skips protected branches (main and dev) without mutating anything', () => {
    const repo = createTempRepoPair();
    try {
      fs.writeFileSync(path.join(repo.workDir, 'dirty.txt'), 'uncommitted\n');
      const mainRes = runCheckpoint({ mode: 'precompact', cwd: repo.workDir });
      assert.equal(mainRes.skipped, true);

      runGit(['checkout', '-b', 'dev'], { cwd: repo.workDir });
      const devRes = runCheckpoint({ mode: 'stop', cwd: repo.workDir });
      assert.equal(devRes.skipped, true);
    } finally {
      repo.cleanup();
    }
  });

  it('snapshots dirty files to origin/wip/<branch> without polluting HEAD, then restores & cleans up', () => {
    const repo = createTempRepoPair();
    try {
      runGit(['checkout', '-b', 'feat/test-shadow'], { cwd: repo.workDir });
      fs.writeFileSync(path.join(repo.workDir, 'committed.txt'), 'clean commit\n');
      runGit(['add', 'committed.txt'], { cwd: repo.workDir });
      runGit(['commit', '-m', 'feat(test): add committed file'], { cwd: repo.workDir });
      const headBefore = runGit(['rev-parse', 'HEAD'], { cwd: repo.workDir });

      // Create uncommitted tracked + untracked changes
      fs.writeFileSync(path.join(repo.workDir, 'committed.txt'), 'clean commit\nmodified line\n');
      fs.writeFileSync(path.join(repo.workDir, 'untracked.txt'), 'brand new draft\n');

      // Run precompact checkpoint
      const res = runCheckpoint({ mode: 'precompact', cwd: repo.workDir });
      assert.equal(res.skipped, undefined);
      assert.equal(res.branchPush.pushed, true);
      assert.equal(res.dirty, true);
      assert.equal(res.snapshot.pushed, true);
      assert.equal(res.snapshot.shadowRef, 'wip/feat/test-shadow');

      // Verify HEAD and feature branch commit history were NOT polluted with wip commits
      assert.equal(runGit(['rev-parse', 'HEAD'], { cwd: repo.workDir }), headBefore);
      const remoteLog = runGit(['log', '--oneline', 'feat/test-shadow'], { cwd: repo.bareDir });
      assert.equal(remoteLog.includes('wip('), false);

      // Clone into a brand-new directory (simulating a fresh VM after exhaustion) and restore
      const freshDir = path.join(repo.root, 'fresh-vm');
      runGit(['clone', '-b', 'feat/test-shadow', repo.bareDir, freshDir], { cwd: repo.root });
      const restoreRes = runCheckpoint({ mode: 'restore', cwd: freshDir });
      assert.equal(restoreRes.restored, true);
      assert.equal(
        fs.readFileSync(path.join(freshDir, 'committed.txt'), 'utf8'),
        'clean commit\nmodified line\n'
      );
      assert.equal(fs.readFileSync(path.join(freshDir, 'untracked.txt'), 'utf8'), 'brand new draft\n');

      // Once committed cleanly, stop mode removes stale origin/wip/<branch>
      runGit(['config', 'user.email', 'test@mono-magic.local'], { cwd: freshDir });
      runGit(['config', 'user.name', 'Mono Magic Test'], { cwd: freshDir });
      runGit(['add', '-A'], { cwd: freshDir });
      runGit(['commit', '-m', 'feat(test): finish atomic unit'], { cwd: freshDir });

      const stopRes = runCheckpoint({ mode: 'stop', cwd: freshDir });
      assert.equal(stopRes.dirty, false);
      assert.equal(stopRes.branchPush.pushed, true);
      assert.equal(stopRes.cleanup.deleted, true);
    } finally {
      repo.cleanup();
    }
  });
});
