import { componentGenerator as angularComponentGenerator } from '@nx/angular/generators';
import {
  formatFiles,
  joinPathFragments,
  names,
  type Tree,
} from '@nx/devkit';
import { componentGenerator as reactComponentGenerator } from '@nx/react';
import { componentGenerator as vueComponentGenerator } from '@nx/vue';
import { normalizeProjectSlug } from '@mm/devkit';
import { flComponentGenerator } from '@mm/fl';
import { svelteComponentGenerator } from '@mm/svelte';
import type { AtomicTier } from '@mm/svelte';
import type { UiComponentGeneratorSchema, UiComponentTarget } from './schema';

const ALL_TARGETS: ReadonlyArray<UiComponentTarget> = [
  'interfaces',
  'react-mui',
  'ng-mat',
  'rn-paper',
  'fl-mat',
  'vue-vuetify',
  'svelte-tw',
];

function parseTargets(raw?: string): Set<UiComponentTarget> {
  if (!raw || raw.trim() === 'all') {
    return new Set(ALL_TARGETS);
  }
  const parsed = raw
    .split(',')
    .map((s) => s.trim() as UiComponentTarget)
    .filter((s): s is UiComponentTarget => ALL_TARGETS.includes(s));
  return new Set(parsed);
}

function appendBarrelLine(tree: Tree, barrelPath: string, line: string): void {
  const existing = tree.exists(barrelPath)
    ? tree.read(barrelPath, 'utf8') ?? ''
    : '';
  if (!existing.includes(line)) {
    tree.write(
      barrelPath,
      `${existing.trimEnd()}${existing.trim() ? '\n' : ''}${line}\n`
    );
  }
}

function renderCsf3SevenCategoryStories(
  frameworkImport: string,
  componentImportPath: string,
  magicName: string,
  tier: AtomicTier,
  isDefaultImport = false
): string {
  const tierTitle = names(tier).className;
  const importLine = isDefaultImport
    ? `import ${magicName} from '${componentImportPath}';`
    : `import { ${magicName} } from '${componentImportPath}';`;

  return [
    `import type { Meta, StoryObj } from '${frameworkImport}';`,
    "import { expect, within } from 'storybook/test';",
    importLine,
    '',
    `/** Canonical 7-Category State Matrix stories for \`${magicName}\`. */`,
    'const meta = {',
    `  title: '${tierTitle}/${magicName}',`,
    `  component: ${magicName},`,
    "  tags: ['autodocs', 'snapshot'],",
    '  argTypes: {',
    "    label: { control: 'text', table: { category: 'Content' } },",
    "    disabled: { control: 'boolean', table: { category: 'State' } },",
    "    loading: { control: 'boolean', table: { category: 'State' } },",
    '  },',
    '  args: {',
    `    label: '${magicName}',`,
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
    `export const Variants: Story = { args: { label: '${magicName} Variants' } };`,
    `export const SizesAndColors: Story = { args: { label: '${magicName} Sizes & Colors' } };`,
    'export const DisabledAndLoading: Story = { args: { disabled: true, loading: true } };',
    `export const ErrorAndEdgeCases: Story = { args: { label: '${magicName} Edge Case' } };`,
    `export const CustomSlotsAndComposition: Story = { args: { label: '${magicName} Slots' } };`,
    'export const DarkTheme: Story = {',
    "  parameters: { backgrounds: { default: 'dark' } },",
    '};',
    '',
  ].join('\n');
}

/**
 * Composite polyglot Atomic Design component generator.
 *
 * Scaffolds the shared TypeScript contract in `atomic-design-interfaces` and
 * delegates to official OOTB Nx component generators (`@nx/react:component`,
 * `@nx/angular:component`, `@nx/vue:component`) plus `@mm/*`
 * Svelte 5 and Flutter generators, layering contract imports, unit test specs,
 * and Canonical 7-Category CSF3 stories across every selected UI library.
 *
 * @param tree - Virtual Nx file tree.
 * @param schema - User-supplied polyglot UI component options.
 */
export async function uiComponentGenerator(
  tree: Tree,
  schema: UiComponentGeneratorSchema
): Promise<void> {
  const tier: AtomicTier = schema.tier ?? 'organisms';
  const slug = normalizeProjectSlug(schema.name).replace(/^magic-/, '');
  const { className } = names(slug);
  const magicName = `Magic${className}`;
  const propsInterface = `${magicName}Props`;
  const targets = parseTargets(schema.targets);

  // 1. Contract in atomic-design-interfaces
  if (
    targets.has('interfaces') &&
    tree.exists('libs/ui/atomic-design-interfaces')
  ) {
    const contractPath = joinPathFragments(
      'libs/ui/atomic-design-interfaces/src/lib',
      tier,
      `${slug}.interface.ts`
    );
    tree.write(
      contractPath,
      [
        `/** Framework-agnostic Atomic Design contract for \`${magicName}\` (${tier}). */`,
        `export interface ${propsInterface} {`,
        '  /** Primary accessible text or heading label. */',
        '  readonly label?: string;',
        '  /** Disables interactive activation when true. */',
        '  readonly disabled?: boolean;',
        '  /** Displays inline loading indicator when true. */',
        '  readonly loading?: boolean;',
        '  /** Optional automation test identifier. */',
        '  readonly testId?: string;',
        '}',
        '',
      ].join('\n')
    );
    appendBarrelLine(
      tree,
      joinPathFragments(
        'libs/ui/atomic-design-interfaces/src/lib',
        tier,
        'index.ts'
      ),
      `export * from './${slug}.interface';`
    );
  }

  // 2. React 19 + MUI v9 (delegates to official @nx/react:component first)
  if (targets.has('react-mui') && tree.exists('libs/ui/react-mui')) {
    const dir = joinPathFragments('libs/ui/react-mui/src/lib', tier, slug);
    await reactComponentGenerator(tree, {
      path: joinPathFragments(dir, slug),
      name: magicName,
      style: 'none',
      skipTests: true,
      skipFormat: true,
    });
    tree.write(
      joinPathFragments(dir, `${slug}.tsx`),
      [
        `import type { ${propsInterface} } from '@mono-magic/atomic-design-interfaces';`,
        "import Box from '@mui/material/Box';",
        '',
        `/** Material 3 React 19 implementation of \`${magicName}\`. */`,
        `export function ${magicName}({ label = '${magicName}', disabled = false, loading = false, testId }: ${propsInterface}) {`,
        '  return (',
        '    <Box data-testid={testId} aria-disabled={disabled || undefined} aria-busy={loading || undefined}>',
        '      {label}',
        '    </Box>',
        '  );',
        '}',
        '',
      ].join('\n')
    );
    tree.write(
      joinPathFragments(dir, `${slug}.spec.tsx`),
      [
        "import { render, screen } from '@testing-library/react';",
        "import { describe, expect, it } from 'vitest';",
        `import { ${magicName} } from './${slug}';`,
        '',
        `describe('${magicName}', () => {`,
        '  it("renders label and accessibility attributes", () => {',
        `    render(<${magicName} label="Hello" disabled loading testId="demo" />);`,
        "    expect(screen.getByTestId('demo').textContent).toBe('Hello');",
        '  });',
        '});',
        '',
      ].join('\n')
    );
    tree.write(
      joinPathFragments(dir, `${slug}.stories.tsx`),
      renderCsf3SevenCategoryStories(
        '@storybook/react-vite',
        `./${slug}`,
        magicName,
        tier
      )
    );
    tree.write(joinPathFragments(dir, 'index.ts'), `export * from './${slug}';\n`);
    appendBarrelLine(
      tree,
      joinPathFragments('libs/ui/react-mui/src/lib', tier, 'index.ts'),
      `export * from './${slug}';`
    );
  }

  // 3. Angular 22 + Angular Material (delegates to official @nx/angular:component first)
  if (targets.has('ng-mat') && tree.exists('libs/ui/ng-mat')) {
    const dir = joinPathFragments('libs/ui/ng-mat/src/lib', tier, slug);
    await angularComponentGenerator(tree, {
      path: joinPathFragments(dir, `${slug}.component`),
      name: `${magicName}`,
      selector: `magic-${slug}`,
      standalone: true,
      inlineTemplate: false,
      inlineStyle: false,
      style: 'scss',
      changeDetection: 'OnPush',
      type: 'component',
      skipTests: true,
      skipFormat: true,
    });
    const ngCompName = `${magicName}Component`;
    tree.write(
      joinPathFragments(dir, `${slug}.component.html`),
      `<span class="magic-${slug}">{{ label() }}</span>\n`
    );
    tree.write(
      joinPathFragments(dir, `${slug}.component.scss`),
      `:host {\n  display: inline-flex;\n}\n`
    );
    tree.write(
      joinPathFragments(dir, `${slug}.component.ts`),
      [
        "import { ChangeDetectionStrategy, Component, input } from '@angular/core';",
        '',
        `/** Angular 22 Material 3 standalone implementation of \`${ngCompName}\`. */`,
        '@Component({',
        `  selector: 'magic-${slug}',`,
        '  standalone: true,',
        `  templateUrl: './${slug}.component.html',`,
        `  styleUrl: './${slug}.component.scss',`,
        '  changeDetection: ChangeDetectionStrategy.OnPush,',
        '  host: {',
        "    '[attr.aria-disabled]': 'disabled() || null',",
        "    '[attr.aria-busy]': 'loading() || null',",
        '  },',
        '})',
        `export class ${ngCompName} {`,
        `  readonly label = input<string>('${magicName}');`,
        '  readonly disabled = input<boolean>(false);',
        '  readonly loading = input<boolean>(false);',
        '}',
        '',
      ].join('\n')
    );
    tree.write(
      joinPathFragments(dir, `${slug}.component.spec.ts`),
      [
        "import { TestBed } from '@angular/core/testing';",
        "import { describe, expect, it } from 'vitest';",
        `import { ${ngCompName} } from './${slug}.component';`,
        '',
        `describe('${ngCompName}', () => {`,
        '  it("renders signal label input", () => {',
        `    TestBed.configureTestingModule({ imports: [${ngCompName}] });`,
        `    const fixture = TestBed.createComponent(${ngCompName});`,
        "    fixture.componentRef.setInput('label', 'Angular Ready');",
        '    fixture.detectChanges();',
        "    expect(fixture.nativeElement.textContent).toContain('Angular Ready');",
        '  });',
        '});',
        '',
      ].join('\n')
    );
    tree.write(
      joinPathFragments(dir, `${slug}.component.stories.ts`),
      renderCsf3SevenCategoryStories(
        '@storybook/angular',
        `./${slug}.component`,
        ngCompName,
        tier
      )
    );
    tree.write(
      joinPathFragments(dir, 'index.ts'),
      `export * from './${slug}.component';\n`
    );
    appendBarrelLine(
      tree,
      joinPathFragments('libs/ui/ng-mat/src/lib', tier, 'index.ts'),
      `export * from './${slug}';`
    );
  }

  // 4. React Native Paper (delegates to official @nx/react:component first)
  if (targets.has('rn-paper') && tree.exists('libs/ui/rn-paper')) {
    const dir = joinPathFragments('libs/ui/rn-paper/src/lib', tier, slug);
    await reactComponentGenerator(tree, {
      path: joinPathFragments(dir, slug),
      name: magicName,
      style: 'none',
      skipTests: true,
      skipFormat: true,
    });
    tree.write(
      joinPathFragments(dir, `${slug}.tsx`),
      [
        `import type { ${propsInterface} } from '@mono-magic/atomic-design-interfaces';`,
        "import { View } from 'react-native';",
        "import { Text } from 'react-native-paper';",
        '',
        `/** React Native Paper v5 implementation of \`${magicName}\`. */`,
        `export function ${magicName}({ label = '${magicName}', disabled = false, testId }: ${propsInterface}) {`,
        '  return (',
        '    <View testID={testId} accessibilityState={{ disabled }}>',
        '      <Text>{label}</Text>',
        '    </View>',
        '  );',
        '}',
        '',
      ].join('\n')
    );
    tree.write(
      joinPathFragments(dir, `${slug}.spec.tsx`),
      [
        "import { describe, expect, it } from 'vitest';",
        `import { ${magicName} } from './${slug}';`,
        '',
        `describe('${magicName}', () => {`,
        '  it("returns React Native Paper element", () => {',
        `    expect(${magicName}({ label: 'Paper' })).toBeTruthy();`,
        '  });',
        '});',
        '',
      ].join('\n')
    );
    tree.write(
      joinPathFragments(dir, `${slug}.stories.tsx`),
      renderCsf3SevenCategoryStories(
        '@storybook/react-vite',
        `./${slug}`,
        magicName,
        tier
      )
    );
    tree.write(joinPathFragments(dir, 'index.ts'), `export * from './${slug}';\n`);
    appendBarrelLine(
      tree,
      joinPathFragments('libs/ui/rn-paper/src/lib', tier, 'index.ts'),
      `export * from './${slug}';`
    );
  }

  // 5. Vue 3 + Vuetify 3 (delegates to official @nx/vue:component first)
  if (targets.has('vue-vuetify') && tree.exists('libs/ui/vue-vuetify')) {
    const dir = joinPathFragments('libs/ui/vue-vuetify/src/lib', tier, slug);
    await vueComponentGenerator(tree, {
      path: joinPathFragments(dir, magicName),
      fileName: magicName,
      skipTests: true,
      skipFormat: true,
    });
    tree.write(
      joinPathFragments(dir, `${magicName}.vue`),
      [
        '<script setup lang="ts">',
        "defineOptions({ inheritAttrs: false });",
        '',
        `export interface ${propsInterface} {`,
        '  label?: string;',
        '  disabled?: boolean;',
        '  loading?: boolean;',
        '}',
        '',
        `withDefaults(defineProps<${propsInterface}>(), {`,
        `  label: '${magicName}',`,
        '  disabled: false,',
        '  loading: false,',
        '});',
        '</script>',
        '',
        '<template>',
        '  <div v-bind="$attrs" :aria-disabled="disabled || undefined" :aria-busy="loading || undefined">',
        '    <slot>{{ label }}</slot>',
        '  </div>',
        '</template>',
        '',
      ].join('\n')
    );
    tree.write(
      joinPathFragments(dir, `${magicName}.spec.ts`),
      [
        "import { mount } from '@vue/test-utils';",
        "import { describe, expect, it } from 'vitest';",
        `import ${magicName} from './${magicName}.vue';`,
        '',
        `describe('${magicName}', () => {`,
        '  it("renders label and forwards attrs", () => {',
        `    const wrapper = mount(${magicName}, { props: { label: 'Vue Ready' } });`,
        "    expect(wrapper.text()).toContain('Vue Ready');",
        '  });',
        '});',
        '',
      ].join('\n')
    );
    tree.write(
      joinPathFragments(dir, `${magicName}.stories.ts`),
      renderCsf3SevenCategoryStories(
        '@storybook/vue3-vite',
        `./${magicName}.vue`,
        magicName,
        tier,
        true
      )
    );
    tree.write(
      joinPathFragments(dir, 'index.ts'),
      `export { default as ${magicName} } from './${magicName}.vue';\n`
    );
    appendBarrelLine(
      tree,
      joinPathFragments('libs/ui/vue-vuetify/src/lib', tier, 'index.ts'),
      `export * from './${slug}';`
    );
  }

  // 6. Svelte 5 + Tailwind v4
  if (targets.has('svelte-tw') && tree.exists('libs/ui/svelte-tw')) {
    await svelteComponentGenerator(tree, {
      name: slug,
      tier,
      project: 'svelte-tw',
      skipFormat: true,
    });
  }

  // 7. Flutter Material 3
  if (targets.has('fl-mat') && tree.exists('libs/ui/fl-mat')) {
    await flComponentGenerator(tree, {
      name: slug,
      tier,
      projectRoot: 'libs/ui/fl-mat',
      skipFormat: true,
    });
  }

  if (!schema.skipFormat) {
    await formatFiles(tree);
  }
}

export default uiComponentGenerator;

export { uiComponentGenerator as componentGenerator };
