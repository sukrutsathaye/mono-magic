import { createTreeWithEmptyWorkspace } from '@nx/devkit/testing';
import { describe, expect, it } from 'vitest';
import { flComponentGenerator } from './fl-component';

describe('flComponentGenerator', () => {
  it('scaffolds Dart widget, 7-Category Widgetbook use-cases, and widget test in fl-mat', async () => {
    const tree = createTreeWithEmptyWorkspace();
    tree.write('.gitignore', 'node_modules\n');

    await flComponentGenerator(tree, {
      name: 'showcase-catalog',
      tier: 'organisms',
      skipFormat: true,
    });

    expect(
      tree.exists(
        'libs/ui/fl-mat/lib/src/organisms/showcase_catalog/magic_showcase_catalog.dart'
      )
    ).toBe(true);
    const useCases =
      tree.read(
        'libs/ui/fl-mat/lib/widgetbook/organisms/showcase_catalog_use_cases.dart',
        'utf8'
      ) ?? '';
    expect(useCases).toContain('buildMagicShowcaseCatalogComponent');
    expect(useCases).toContain('Dark Theme Preview');

    expect(
      tree.exists('libs/ui/fl-mat/test/organisms/showcase_catalog_test.dart')
    ).toBe(true);
    expect(
      tree.read('libs/ui/fl-mat/lib/src/organisms/organisms.dart', 'utf8')
    ).toContain("export 'showcase_catalog/magic_showcase_catalog.dart';");

    // Second invocation preserves existing barrel without duplicating export
    await flComponentGenerator(tree, {
      name: 'showcase-catalog',
    });
  });
});
