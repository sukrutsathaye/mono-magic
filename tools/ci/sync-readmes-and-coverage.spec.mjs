import assert from 'node:assert/strict';
import { test } from 'node:test';
import { findUndocumentedProjects } from './sync-readmes-and-coverage.mjs';

const graph = {
  nodes: {
    portal: { name: 'showcase-portal', data: { root: 'apps/showcase-portal' } },
    core: { name: 'utils-ts-core', data: { root: 'libs/utils/ts-core' } },
    plugin: { name: 'devkit', data: { root: 'tools/plugins/devkit' } },
    ghost: { name: 'ghost-app', data: { root: 'apps/does-not-exist' } },
  },
};

test('reports apps and libs that the root README does not link', () => {
  const problems = findUndocumentedProjects(graph, '[README.md](libs/utils/ts-core/README.md)');
  assert.ok(problems.includes('Root README.md is missing a link to apps/showcase-portal/README.md (showcase-portal).'));
  assert.ok(!problems.some((p) => p.includes('utils-ts-core')));
});

test('reports projects with no README of their own', () => {
  const problems = findUndocumentedProjects(graph, '');
  assert.ok(problems.includes('Missing project README: apps/does-not-exist/README.md (ghost-app).'));
});

test('ignores projects outside apps/ and libs/', () => {
  const problems = findUndocumentedProjects(graph, '');
  assert.ok(!problems.some((p) => p.includes('devkit')));
});
