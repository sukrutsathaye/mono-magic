import { addProjectConfiguration } from '@nx/devkit';
import { createTreeWithEmptyWorkspace } from '@nx/devkit/testing';
import { describe, expect, it } from 'vitest';
import { svelteComponentGenerator } from './svelte-component';

describe('svelteComponentGenerator', () => {
  it('scaffolds Svelte 5 runes component, spec, and 7-Category CSF3 stories in libs/ui/svelte-tw', async () => {
    const tree = createTreeWithEmptyWorkspace();
    tree.write('.gitignore', 'node_modules\n');
    tree.write('libs/ui/svelte-tw/src/lib/organisms/index.ts', '');

    await svelteComponentGenerator(tree, {
      name: 'magic-navbar',
      tier: 'organisms',
      skipFormat: true,
    });

    const svelteCode =
      tree.read(
        'libs/ui/svelte-tw/src/lib/organisms/navbar/MagicNavbar.svelte',
        'utf8'
      ) ?? '';
    expect(svelteCode).toContain('$props()');
    expect(svelteCode).toContain('$bindable');
    expect(svelteCode).toContain('{...restProps}');

    const storiesCode =
      tree.read(
        'libs/ui/svelte-tw/src/lib/organisms/navbar/MagicNavbar.stories.ts',
        'utf8'
      ) ?? '';
    expect(storiesCode).toContain('export const Default');
    expect(storiesCode).toContain('export const DarkTheme');
  });

  it('resolves custom registered project root and defaults to atoms tier', async () => {
    const tree = createTreeWithEmptyWorkspace();
    tree.write('.gitignore', 'node_modules\n');
    addProjectConfiguration(tree, 'custom-svelte', {
      root: 'libs/features/ts-custom-svelte',
      projectType: 'library',
    });

    await svelteComponentGenerator(tree, {
      name: 'pill',
      project: 'custom-svelte',
    });

    expect(
      tree.exists(
        'libs/features/ts-custom-svelte/src/lib/atoms/pill/MagicPill.svelte'
      )
    ).toBe(true);
  });
});
