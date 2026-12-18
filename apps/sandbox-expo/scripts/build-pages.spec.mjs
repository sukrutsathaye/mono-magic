import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { pagesBaseUrl as base } from './build-pages.mjs';

describe('sandbox-expo build-pages', () => {
  it('serves the app under the Pages base path', () => {
    assert.equal(base('/mono-magic'), '/mono-magic/sandbox-expo');
    assert.equal(base('mono-magic//'), '/mono-magic/sandbox-expo');
  });

  it('serves the app at the root without a base path', () => {
    assert.equal(base(''), '/sandbox-expo');
  });
});
