import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  classifyUpdates,
  evaluateRuns,
  majorOf,
  parseUpdatedDependencies,
} from './dependabot-automerge.mjs';

const MESSAGE = `build(deps): bump the npm-minor-patch group with 2 updates

Bumps the npm-minor-patch group with 2 updates.

---
updated-dependencies:
- dependency-name: storybook
  dependency-version: 11.1.0
  dependency-type: direct:development
  update-type: version-update:semver-minor
  dependency-group: storybook
- dependency-name: react-native
  dependency-version: 0.86.4
  dependency-type: direct:production
  update-type: version-update:semver-patch
...

Signed-off-by: dependabot[bot] <support@github.com>`;

describe('parseUpdatedDependencies', () => {
  it('reads name, version and update type for every entry', () => {
    assert.deepEqual(parseUpdatedDependencies(MESSAGE), [
      { name: 'storybook', version: '11.1.0', updateType: 'version-update:semver-minor' },
      { name: 'react-native', version: '0.86.4', updateType: 'version-update:semver-patch' },
    ]);
  });

  it('strips YAML quotes from numeric-looking versions', () => {
    const quoted = `---
updated-dependencies:
- dependency-name: actions/checkout
  dependency-version: '7'
  update-type: version-update:semver-major
...`;
    assert.deepEqual(parseUpdatedDependencies(quoted), [
      { name: 'actions/checkout', version: '7', updateType: 'version-update:semver-major' },
    ]);
  });

  it('returns an empty list without a metadata block', () => {
    assert.deepEqual(parseUpdatedDependencies('fix: something'), []);
    assert.deepEqual(parseUpdatedDependencies(undefined), []);
  });
});

describe('majorOf', () => {
  it('handles plain and v-prefixed versions', () => {
    assert.equal(majorOf('11.1.0'), 11);
    assert.equal(majorOf('v6.2.0'), 6);
    assert.ok(Number.isNaN(majorOf('latest')));
  });
});

describe('classifyUpdates', () => {
  const patch = { name: 'a', version: '1.2.4', updateType: 'version-update:semver-patch' };

  it('accepts patch and minor updates of stable packages', () => {
    const minor = { name: 'b', version: '3.5.0', updateType: 'version-update:semver-minor' };
    assert.deepEqual(classifyUpdates([patch, minor]), { eligible: true, blockers: [] });
  });

  it('accepts a patch update of a 0.x package', () => {
    const result = classifyUpdates([
      { name: 'react-native', version: '0.86.4', updateType: 'version-update:semver-patch' },
    ]);
    assert.equal(result.eligible, true);
  });

  it('blocks major updates and names the package', () => {
    const result = classifyUpdates([
      patch,
      { name: 'vite', version: '9.0.0', updateType: 'version-update:semver-major' },
    ]);
    assert.equal(result.eligible, false);
    assert.deepEqual(result.blockers, ['vite 9.0.0: major update']);
  });

  it('blocks a minor update of a 0.x package', () => {
    const result = classifyUpdates([
      { name: 'react-native', version: '0.89.0', updateType: 'version-update:semver-minor' },
    ]);
    assert.equal(result.eligible, false);
    assert.match(result.blockers[0], /0\.x package/);
  });

  it('blocks pre-releases, unknown types and missing metadata', () => {
    assert.equal(
      classifyUpdates([
        { name: 'a', version: '2.0.0-rc.1', updateType: 'version-update:semver-minor' },
      ]).eligible,
      false,
    );
    assert.equal(classifyUpdates([{ name: 'a', version: '1.0.0', updateType: '' }]).eligible, false);
    assert.equal(
      classifyUpdates([{ name: 'a', version: '1.0.0', updateType: 'version-update:other' }]).eligible,
      false,
    );
    assert.equal(classifyUpdates([]).eligible, false);
  });
});

describe('evaluateRuns', () => {
  const run = (id, name, status, conclusion) => ({ id, name, status, conclusion });

  it('waits until the required workflows exist', () => {
    const result = evaluateRuns([run(1, 'CI', 'completed', 'success')]);
    assert.equal(result.state, 'pending');
    assert.match(result.detail, /CodeQL/);
  });

  it('waits while any run is unfinished', () => {
    const result = evaluateRuns([
      run(1, 'CI', 'completed', 'success'),
      run(2, 'CodeQL', 'in_progress', null),
    ]);
    assert.equal(result.state, 'pending');
  });

  it('fails when a run is not green', () => {
    const result = evaluateRuns([
      run(1, 'CI', 'completed', 'failure'),
      run(2, 'CodeQL', 'completed', 'success'),
    ]);
    assert.equal(result.state, 'failed');
    assert.match(result.detail, /CI \(failure\)/);
  });

  it('ignores the advisory cross-review and its own run', () => {
    const result = evaluateRuns(
      [
        run(1, 'CI', 'completed', 'success'),
        run(2, 'CodeQL', 'completed', 'success'),
        run(3, 'PR Cross-Review', 'completed', 'failure'),
        run(4, 'Dependabot Auto-merge', 'in_progress', null),
        run(5, 'Project #3 Board Sync', 'completed', 'skipped'),
      ],
      { ownRunId: 4 },
    );
    assert.equal(result.state, 'green');
  });
});
