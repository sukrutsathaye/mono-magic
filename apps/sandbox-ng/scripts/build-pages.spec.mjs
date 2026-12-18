import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { pagesBaseHref as base } from './build-pages.mjs';

describe('sandbox-ng build-pages', () => {
  it('serves the app under the Pages base path', () => {
    assert.equal(base('/mono-magic'), '/mono-magic/sandbox-ng/');
    assert.equal(base('mono-magic//'), '/mono-magic/sandbox-ng/');
  });

  it('serves the app at the root without a base path', () => {
    assert.equal(base(''), '/sandbox-ng/');
  });
});
