import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, it } from 'node:test';

import {
  catalogLoadsExamples,
  checkParity,
  exampleId,
  formatReport,
  requiredContracts,
} from './showcase-parity.mjs';

describe('exampleId', () => {
  it('normalizes every library naming style to the contract id', () => {
    assert.equal(exampleId('MagicDatePicker.stories.ts', '.stories.ts'), 'date-picker');
    assert.equal(exampleId('date-picker.stories.tsx', '.stories.tsx'), 'date-picker');
    assert.equal(exampleId('date-picker.component.stories.ts', '.stories.ts'), 'date-picker');
    assert.equal(exampleId('date_picker_use_cases.dart', '_use_cases.dart'), 'date-picker');
  });
});

describe('requiredContracts', () => {
  it('requires every atom and molecule but only the core organisms', () => {
    const required = requiredContracts({
      atoms: ['button'],
      molecules: ['card'],
      organisms: ['navbar', 'chapter-reader'],
      templates: ['auth'],
    });
    assert.deepEqual(required, ['button', 'card', 'navbar']);
  });
});

describe('catalogLoadsExamples', () => {
  it('needs a story glob in TS catalogs', () => {
    const ts = { suffix: '.stories.ts' };
    assert.equal(catalogLoadsExamples("import.meta.glob('../src/lib/**/*.stories.ts', { eager: true })", ts, []), true);
    assert.equal(catalogLoadsExamples("export const catalog = [{ name: 'MagicButton' }];", ts, []), false);
    assert.equal(catalogLoadsExamples('', ts, []), false);
  });

  it('needs every use-case file imported in the Flutter catalog', () => {
    const dart = { suffix: '_use_cases.dart' };
    const catalog = "import 'examples/atoms/button_use_cases.dart';";
    assert.equal(catalogLoadsExamples(catalog, dart, ['button_use_cases.dart']), true);
    assert.equal(catalogLoadsExamples(catalog, dart, ['button_use_cases.dart', 'chip_use_cases.dart']), false);
  });
});

describe('checkParity', () => {
  const fixture = () => {
    const root = mkdtempSync(join(tmpdir(), 'showcase-parity-'));
    const write = (path, text = '') => {
      mkdirSync(join(root, path, '..'), { recursive: true });
      writeFileSync(join(root, path), text);
    };
    write('good/src/lib/atoms/button/MagicButton.stories.ts');
    write('good/src/lib/molecules/card/MagicCard.stories.ts');
    write('good/src/lib/molecules/extra/MagicExtra.stories.ts');
    write('good/showcase/stories.ts', "import.meta.glob<StoryModule>('../src/lib/**/*.stories.ts', { eager: true })");
    write('bad/src/lib/atoms/button/MagicButton.stories.ts');
    write('bad/showcase/stories.ts', 'export const SHOWCASE = [];');
    return root;
  };
  const library = (name) => ({ name, examples: 'src/lib', suffix: '.stories.ts', catalog: 'showcase/stories.ts' });

  it('reports missing core contracts, extras and hand-written catalogs', () => {
    const results = checkParity({
      contracts: { atoms: ['button'], molecules: ['card'], organisms: [], templates: [] },
      libraries: [library('good'), library('bad')],
      uiRoot: fixture(),
    });
    assert.deepEqual(results, [
      { name: 'good', examples: 3, missing: [], extra: ['extra'], catalogLoadsExamples: true },
      { name: 'bad', examples: 1, missing: ['card'], extra: [], catalogLoadsExamples: false },
    ]);
    const report = formatReport(results);
    assert.equal(report.ok, false);
    assert.match(report.text, /::error::bad has no stories or use cases for the core contract "card"/);
    assert.match(report.text, /::error::bad's showcase catalog does not load every story or use-case file/);
    assert.match(report.text, /note: good shows "extra"/);
  });

  it('passes for the real UI libraries', () => {
    assert.equal(formatReport(checkParity()).ok, true);
  });
});
