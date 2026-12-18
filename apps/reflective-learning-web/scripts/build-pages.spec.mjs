/** Unit tests for the GitHub Pages build helpers (run with `node --test`). */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { missingVariables, pagesBaseHref, renderEnvironment } from './build-pages.mjs';

const FULL_ENV = {
  RL_API_BASE_URL: 'https://rl-api.hf.space/',
  RL_SUPABASE_URL: ' https://abc.supabase.co ',
  RL_SUPABASE_PUBLISHABLE_KEY: 'sb_publishable_123',
};

test('missingVariables lists unset and blank variables', () => {
  assert.deepEqual(missingVariables(FULL_ENV), []);
  assert.deepEqual(missingVariables({ ...FULL_ENV, RL_SUPABASE_URL: '  ' }), ['RL_SUPABASE_URL']);
  assert.deepEqual(missingVariables({}), [
    'RL_API_BASE_URL',
    'RL_SUPABASE_URL',
    'RL_SUPABASE_PUBLISHABLE_KEY',
  ]);
});

test('renderEnvironment trims values, drops trailing slashes and enables hash routing', () => {
  const source = renderEnvironment(FULL_ENV);
  assert.match(source, /apiBaseUrl: "https:\/\/rl-api\.hf\.space",/);
  assert.match(source, /supabaseUrl: "https:\/\/abc\.supabase\.co",/);
  assert.match(source, /supabasePublishableKey: "sb_publishable_123",/);
  assert.match(source, /hashRouting: true,/);
  assert.match(source, /import type \{ AppEnvironment \} from '\.\/app-environment';/);
});

test('renderEnvironment escapes quotes so values cannot break out of the string', () => {
  const source = renderEnvironment({ ...FULL_ENV, RL_SUPABASE_PUBLISHABLE_KEY: 'a"b' });
  assert.match(source, /supabasePublishableKey: "a\\"b",/);
});

test('pagesBaseHref nests the app under the Pages base path', () => {
  assert.equal(pagesBaseHref('/mono-magic'), '/mono-magic/reflective-learning-web/');
  assert.equal(pagesBaseHref('/mono-magic/'), '/mono-magic/reflective-learning-web/');
  assert.equal(pagesBaseHref('mono-magic'), '/mono-magic/reflective-learning-web/');
  assert.equal(pagesBaseHref(''), '/reflective-learning-web/');
});
