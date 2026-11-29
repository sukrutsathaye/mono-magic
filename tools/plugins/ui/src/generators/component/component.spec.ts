import { addProjectConfiguration, updateJson } from '@nx/devkit';
import { createTreeWithEmptyWorkspace } from '@nx/devkit/testing';
import { describe, expect, it } from 'vitest';
import { uiComponentGenerator } from './component';

describe('uiComponentGenerator', () => {
  it('scaffolds contract + components + 7-Category stories across all 7 UI targets via OOTB and custom generators', async () => {
    const tree = createTreeWithEmptyWorkspace();
    tree.write('.gitignore', 'node_modules\n');
    updateJson(tree, 'package.json', (pkg) => ({
      ...pkg,
      dependencies: {
        '@angular/core': '^22.2.0',
        react: '^19.0.0',
        vue: '^3.5.0',
      },
    }));

    for (const proj of [
      'atomic-design-interfaces',
      'react-mui',
      'ng-mat',
      'rn-paper',
      'vue-vuetify',
      'svelte-tw',
    ]) {
      addProjectConfiguration(tree, proj, {
        root: `libs/ui/${proj}`,
        sourceRoot: `libs/ui/${proj}/src`,
        projectType: 'library',
      });
      tree.write(`libs/ui/${proj}/src/index.ts`, 'export {};\n');
    }
    tree.write('libs/ui/fl-mat/pubspec.yaml', 'name: fl_mat\n');

    await uiComponentGenerator(tree, {
      name: 'showcase-catalog',
      tier: 'organisms',
      skipFormat: true,
    });

    expect(
      tree.exists(
        'libs/ui/atomic-design-interfaces/src/lib/organisms/showcase-catalog.interface.ts'
      )
    ).toBe(true);
    expect(
      tree.exists(
        'libs/ui/react-mui/src/lib/organisms/showcase-catalog/showcase-catalog.stories.tsx'
      )
    ).toBe(true);
    expect(
      tree.exists(
        'libs/ui/ng-mat/src/lib/organisms/showcase-catalog/showcase-catalog.component.stories.ts'
      )
    ).toBe(true);
    expect(
      tree.exists(
        'libs/ui/ng-mat/src/lib/organisms/showcase-catalog/showcase-catalog.component.html'
      )
    ).toBe(true);
    expect(
      tree.exists(
        'libs/ui/ng-mat/src/lib/organisms/showcase-catalog/showcase-catalog.component.scss'
      )
    ).toBe(true);
    const ngCompTs = tree.read(
      'libs/ui/ng-mat/src/lib/organisms/showcase-catalog/showcase-catalog.component.ts',
      'utf-8'
    );
    expect(ngCompTs).toContain('standalone: true');
    expect(ngCompTs).toContain("templateUrl: './showcase-catalog.component.html'");
    expect(ngCompTs).toContain("styleUrl: './showcase-catalog.component.scss'");
    expect(
      tree.exists(
        'libs/ui/rn-paper/src/lib/organisms/showcase-catalog/showcase-catalog.stories.tsx'
      )
    ).toBe(true);
    expect(
      tree.exists(
        'libs/ui/vue-vuetify/src/lib/organisms/showcase-catalog/MagicShowcaseCatalog.stories.ts'
      )
    ).toBe(true);
    expect(
      tree.exists(
        'libs/ui/svelte-tw/src/lib/organisms/showcase-catalog/MagicShowcaseCatalog.stories.ts'
      )
    ).toBe(true);
    expect(
      tree.exists(
        'libs/ui/fl-mat/lib/src/organisms/showcase_catalog/magic_showcase_catalog.dart'
      )
    ).toBe(true);
  });

  it('supports selective --targets filtering and formatting', async () => {
    const tree = createTreeWithEmptyWorkspace();
    tree.write('.gitignore', 'node_modules\n');
    tree.write(
      'libs/ui/atomic-design-interfaces/src/lib/atoms/index.ts',
      "export * from './pill.interface';\n"
    );

    await uiComponentGenerator(tree, {
      name: 'magic-pill',
      tier: 'atoms',
      targets: 'interfaces',
    });

    expect(
      tree.exists(
        'libs/ui/atomic-design-interfaces/src/lib/atoms/pill.interface.ts'
      )
    ).toBe(true);
    expect(tree.exists('libs/ui/react-mui')).toBe(false);
  });
});
