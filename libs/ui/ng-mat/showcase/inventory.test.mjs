import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { resolve } from 'node:path';
const source = readFileSync(new URL('./stories.ts', import.meta.url), 'utf8');
function files(dir) {
 return readdirSync(dir,{withFileTypes:true}).flatMap(e => e.isDirectory()?files(resolve(dir,e.name)):[resolve(dir,e.name)]);
}
test('gallery loads the complete story catalog and every exported declaration', () => {
 const stories=files(resolve('src/lib')).filter(p=>p.endsWith('.stories.ts'));
 assert.equal(stories.length,47);
 assert.ok(source.includes("../src/lib/**/*.stories.ts"));
 assert.ok(source.includes('Object.values(library)'));
 assert.ok(source.includes("'ɵcmp' in v || 'ɵdir' in v"));
 for(const p of stories) assert.match(readFileSync(p,'utf8'),/component: Magic\w+Component/);
});
test('dialog and study-reader overlays start closed in a multi-example gallery', () => {
 assert.ok(source.includes("if (render && args['open'] === true) args['open'] = false"));
 assert.ok(source.includes("['defaultLauncherOpen','quizPromptOpen']"));
});
test('showcase tsconfig includes story files so Vite dev mode compiles TypeScript stories', () => {
 const tsconfig = JSON.parse(readFileSync(new URL('./tsconfig.json', import.meta.url), 'utf8'));
 assert.ok(Array.isArray(tsconfig.include) && tsconfig.include.includes('../src/lib/**/*.stories.ts'));
});
