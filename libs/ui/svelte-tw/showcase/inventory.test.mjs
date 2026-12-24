import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import test from 'node:test';

// Run with the library as the working directory (the Nx target does this).
// Story coverage and rendering are checked by showcase/stories.spec.ts in `nx test svelte-tw`.
const app = readFileSync(new URL('./App.svelte', import.meta.url), 'utf8');
const stories = readFileSync(new URL('./stories.ts', import.meta.url), 'utf8');
test('the catalog is built from every component story file', () => {
  assert.ok(stories.includes("import.meta.glob<StoryModule>('../src/lib/**/*.stories.ts'"));
  assert.ok(stories.includes('composeStories('));
});
test('theme picker covers all eleven stylesheet palettes', () => {
  const css = readFileSync(resolve('src/lib/styles/tailwind.css'), 'utf8');
  const palettes = [...css.matchAll(/^\[data-palette="([^"]+)"\]/gm)].map((match) => match[1]);
  const choices = app.match(/const palettes = \[([^\]]+)\]/)?.[1];
  assert.ok(choices);
  assert.equal(palettes.length, 11);
  assert.deepEqual([...choices.matchAll(/'([^']+)'/g)].map((match) => match[1]).toSorted(), palettes.toSorted());
});
