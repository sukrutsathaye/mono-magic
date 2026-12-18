import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { resolve } from 'node:path';
import test from 'node:test';

// Run with the library as the working directory (the Nx target does this).
const gallery = readFileSync(new URL('./Gallery.svelte', import.meta.url), 'utf8');
const app = readFileSync(new URL('./App.svelte', import.meta.url), 'utf8');
function indexFiles(directory) {
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const path = resolve(directory, entry.name);
    return entry.isDirectory() ? indexFiles(path) : entry.name === 'index.ts' ? [path] : [];
  });
}
test('gallery covers every exported component exactly once', () => {
  const exported = new Set(indexFiles(resolve('src/lib')).flatMap((path) => [...readFileSync(path, 'utf8').matchAll(/default as (Magic\w+)/g)].map((match) => match[1])));
  const entries = [...gallery.matchAll(/name: '(Magic\w+)'/g)].map((match) => match[1]);
  assert.deepEqual(entries.toSorted(), [...exported].toSorted());
});
test('every gallery entry has a nonempty live usage snippet', () => {
  const demos = [...gallery.matchAll(/detail: '[^']*', demo: (\w+) }/g)];
  assert.equal(demos.length, 34);
  for (const [, name] of demos) assert.ok(gallery.split(`{#snippet ${name}()}`)[1]?.split('\n{/snippet}')[0].trim(), name);
});
test('theme picker covers all eleven stylesheet palettes', () => {
  const css = readFileSync(resolve('src/lib/styles/tailwind.css'), 'utf8');
  const palettes = [...css.matchAll(/^\[data-palette="([^"]+)"\]/gm)].map((match) => match[1]);
  const choices = app.match(/const palettes = \[([^\]]+)\]/)?.[1];
  assert.ok(choices);
  assert.equal(palettes.length, 11);
  assert.deepEqual([...choices.matchAll(/'([^']+)'/g)].map((match) => match[1]).toSorted(), palettes.toSorted());
});
