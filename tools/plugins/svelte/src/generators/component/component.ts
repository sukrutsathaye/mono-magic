import {
  formatFiles,
  joinPathFragments,
  names,
  readProjectConfiguration,
  type Tree,
} from '@nx/devkit';
import { normalizeProjectSlug } from '@mm/devkit';
import type { SvelteComponentGeneratorSchema } from './schema';

/**
 * Scaffolds a Svelte 5 (runes) + Tailwind CSS v4 Atomic Design component
 * (`Magic<ClassName>.svelte`, `.spec.ts`, Canonical 7-Category `.stories.ts`, and `index.ts`)
 * following `.gemini/skills/ui-svelte-tw/SKILL.md` and `.gemini/skills/interactive-stories/SKILL.md`.
 *
 * @param tree - Virtual Nx file tree.
 * @param schema - User-supplied Svelte component generator options.
 */
export async function svelteComponentGenerator(
  tree: Tree,
  schema: SvelteComponentGeneratorSchema
): Promise<void> {
  const tier = schema.tier ?? 'atoms';
  const project = schema.project ?? 'svelte-tw';
  const slug = normalizeProjectSlug(schema.name).replace(/^magic-/, '');
  const { className } = names(slug);
  const magicName = `Magic${className}`;

  const projectRoot = tree.exists(joinPathFragments('libs/ui', project))
    ? joinPathFragments('libs/ui', project)
    : readProjectConfiguration(tree, project).root;

  const compDir = joinPathFragments(projectRoot, 'src/lib', tier, slug);
  const tierCapitalized = names(tier).className;

  tree.write(
    joinPathFragments(compDir, `${magicName}.svelte`),
    [
      '<script lang="ts" module>',
      "  import type { Snippet } from 'svelte';",
      "  import type { HTMLAttributes } from 'svelte/elements';",
      '',
      `  /** Root Bits UI / HTML superset props for \`${magicName}\`. */`,
      `  export interface ${magicName}Props extends HTMLAttributes<HTMLDivElement> {`,
      '    /** Primary accessible text or heading label. */',
      '    label?: string;',
      '    /** Visual style variant. */',
      "    variant?: 'filled' | 'tonal' | 'outlined' | 'elevated' | 'text';",
      '    /** Semantic size token. */',
      "    size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';",
      '    /** Disables interactive activation. */',
      '    disabled?: boolean;',
      '    /** Keeps disabled element focusable for tooltips/a11y. */',
      '    disabledInteractive?: boolean;',
      '    /** Displays inline busy state. */',
      '    loading?: boolean;',
      '    /** Two-way bindable value state. */',
      '    value?: string;',
      '    /** Optional default content snippet. */',
      '    children?: Snippet;',
      '  }',
      '</script>',
      '',
      '<script lang="ts">',
      '  let {',
      `    label = '${magicName}',`,
      "    variant = 'filled',",
      "    size = 'md',",
      '    disabled = false,',
      '    disabledInteractive = false,',
      '    loading = false,',
      "    value = $bindable(''),",
      '    children,',
      '    class: className = "",',
      '    ...restProps',
      `  }: ${magicName}Props = $props();`,
      '</script>',
      '',
      '<div',
      '  {...restProps}',
      '  data-variant={variant}',
      '  data-size={size}',
      '  aria-disabled={disabled || disabledInteractive || undefined}',
      '  aria-busy={loading || undefined}',
      '  class={`magic-' + slug + ' ${className}`.trim()}',
      '>',
      '  {#if children}',
      '    {@render children()}',
      '  {:else}',
      '    <span>{label}</span>',
      '  {/if}',
      '</div>',
      '',
    ].join('\n')
  );

  tree.write(
    joinPathFragments(compDir, `${magicName}.spec.ts`),
    [
      "import { render, screen } from '@testing-library/svelte';",
      "import { describe, expect, it } from 'vitest';",
      `import ${magicName} from './${magicName}.svelte';`,
      '',
      `describe('${magicName}', () => {`,
      '  it("renders label and forwards ARIA/data attributes", () => {',
      `    render(${magicName}, { props: { label: 'Hello', variant: 'tonal', loading: true } });`,
      "    const el = screen.getByText('Hello').closest('div');",
      "    expect(el?.getAttribute('data-variant')).toBe('tonal');",
      "    expect(el?.getAttribute('aria-busy')).toBe('true');",
      '  });',
      '});',
      '',
    ].join('\n')
  );

  tree.write(
    joinPathFragments(compDir, `${magicName}.stories.ts`),
    [
      "import type { Meta, StoryObj } from '@storybook/svelte-vite';",
      "import { expect, within } from 'storybook/test';",
      `import ${magicName} from './${magicName}.svelte';`,
      '',
      `/** Canonical 7-Category State Matrix stories for \`${magicName}\`. */`,
      'const meta = {',
      `  title: '${tierCapitalized}/${magicName}',`,
      `  component: ${magicName},`,
      "  tags: ['autodocs', 'snapshot'],",
      '  argTypes: {',
      "    label: { control: 'text', table: { category: 'Content' } },",
      "    variant: { control: 'select', options: ['filled', 'tonal', 'outlined', 'elevated', 'text'], table: { category: 'Appearance' } },",
      "    size: { control: 'select', options: ['xs', 'sm', 'md', 'lg', 'xl'], table: { category: 'Appearance' } },",
      "    disabled: { control: 'boolean', table: { category: 'State' } },",
      "    disabledInteractive: { control: 'boolean', table: { category: 'State' } },",
      "    loading: { control: 'boolean', table: { category: 'State' } },",
      '  },',
      '  args: {',
      `    label: '${magicName}',`,
      "    variant: 'filled',",
      "    size: 'md',",
      '    disabled: false,',
      '    loading: false,',
      '  },',
      `} satisfies Meta<typeof ${magicName}>;`,
      '',
      'export default meta;',
      'type Story = StoryObj<typeof meta>;',
      '',
      'export const Default: Story = {',
      '  play: async ({ canvasElement }) => {',
      '    const canvas = within(canvasElement);',
      `    await expect(canvas.getByText('${magicName}')).toBeTruthy();`,
      '  },',
      '};',
      '',
      "export const Variants: Story = { args: { variant: 'outlined' } };",
      "export const SizesAndColors: Story = { args: { size: 'lg', variant: 'tonal' } };",
      'export const DisabledAndLoading: Story = { args: { disabled: true, loading: true } };',
      "export const ErrorAndEdgeCases: Story = { args: { label: 'Edge case overflow label' } };",
      "export const CustomSlotsAndComposition: Story = { args: { variant: 'elevated' } };",
      'export const DarkTheme: Story = {',
      "  parameters: { backgrounds: { default: 'dark' } },",
      '};',
      '',
    ].join('\n')
  );

  tree.write(
    joinPathFragments(compDir, 'index.ts'),
    `export { default as ${magicName}, type ${magicName}Props } from './${magicName}.svelte';\n`
  );

  const tierBarrelPath = joinPathFragments(projectRoot, 'src/lib', tier, 'index.ts');
  const exportLine = `export * from './${slug}';`;
  const existingTierBarrel = tree.exists(tierBarrelPath)
    ? (tree.read(tierBarrelPath, 'utf8') as string)
    : '';
  if (!existingTierBarrel.includes(exportLine)) {
    tree.write(
      tierBarrelPath,
      `${existingTierBarrel.trimEnd()}${existingTierBarrel.trim() ? '\n' : ''}${exportLine}\n`
    );
  }

  if (!schema.skipFormat) {
    await formatFiles(tree);
  }
}

export default svelteComponentGenerator;

export { svelteComponentGenerator as componentGenerator };
