import type { Meta, StoryObj } from '@storybook/svelte-vite';
import { expect, fn, userEvent, within } from 'storybook/test';
import type { BreadcrumbItem } from '@mono-magic/atomic-design-interfaces';
import StoryMatrix from '../../../../.storybook/StoryMatrix.svelte';
import MagicBreadcrumbs from './MagicBreadcrumbs.svelte';

const ITEMS: readonly BreadcrumbItem[] = [
  { id: 'home', label: 'Home' },
  { id: 'libs', label: 'Libraries', href: '#libs' },
  { id: 'ui', label: 'UI', href: '#ui' },
  { id: 'svelte', label: 'Svelte TW', current: true },
];

const DEEP_ITEMS: readonly BreadcrumbItem[] = [
  { id: 'org', label: 'Mono-Magic' },
  { id: 'domain', label: 'Libraries' },
  { id: 'ui', label: 'UI Systems' },
  { id: 'svelte', label: 'Svelte 5 TW' },
  { id: 'molecules', label: 'Molecules' },
  { id: 'breadcrumbs', label: 'Breadcrumbs', current: true },
];

/**
 * `MagicBreadcrumbs` renders an accessible `<nav aria-label="Breadcrumb">` hierarchical trail
 * with customizable separators, automatic `aria-current="page"` terminal styling, interactive
 * `maxItems` ellipsis collapsing, per-item icons/links, and Material 3 `ColorIntent` tokens.
 *
 * - **Separators**: Custom string delimiters (`/`, `›`, `•`, `→`).
 * - **Sizes**: `xs`, `sm`, `md`, `lg`, `xl` typography and spacing scales.
 * - **Colors**: `primary`, `secondary`, `tertiary`, `success`, `warning`, `error`, `neutral`.
 * - **References**:
 *   - [Material 3 Navigation & Wayfinding](https://m3.material.io/components/navigation-bar/overview)
 *   - [Svelte 5 `$state` Rune](https://svelte.dev/docs/svelte/$state)
 */
const meta: Meta<typeof MagicBreadcrumbs> = {
  title: 'Molecules/Breadcrumbs',
  component: MagicBreadcrumbs,
  tags: ['autodocs', 'snapshot'],
  parameters: {
    docs: {
      description: {
        component:
          '`MagicBreadcrumbs` provides semantic `<nav><ol>` wayfinding trails with `aria-current="page"` terminal items, interactive `maxItems` path collapsing, and Tailwind CSS v4 color intents.',
      },
    },
  },
  argTypes: {
    items: {
      control: 'object',
      description: 'Ordered trail of `BreadcrumbItem` entries (`id`, `label`, `href`, `icon`, `current`, `disabled`).',
      table: { category: 'Content' },
    },
    separator: {
      control: 'text',
      description: 'Delimiter character rendered between breadcrumb items.',
      table: { category: 'Appearance' },
    },
    size: {
      control: 'select',
      options: ['xs', 'sm', 'md', 'lg', 'xl'],
      description: 'Typography scale and horizontal item gap.',
      table: { category: 'Appearance' },
    },
    color: {
      control: 'select',
      options: ['primary', 'secondary', 'tertiary', 'success', 'warning', 'error', 'neutral'],
      description: 'Semantic Material 3 link color intent for interactive ancestor items.',
      table: { category: 'Appearance' },
    },
    maxItems: {
      control: 'number',
      description: 'Maximum visible items before collapsing middle segments behind an interactive `…` button.',
      table: { category: 'Behavior' },
    },
    itemsBeforeCollapse: {
      control: 'number',
      description: 'Number of leading items kept visible before the `…` collapse button.',
      table: { category: 'Behavior' },
    },
    itemsAfterCollapse: {
      control: 'number',
      description: 'Number of trailing items kept visible after the `…` collapse button.',
      table: { category: 'Behavior' },
    },
    disabled: {
      control: 'boolean',
      description: 'Disables click activation across all breadcrumb items and the collapse trigger.',
      table: { category: 'State' },
    },
    id: {
      control: 'text',
      description: 'Optional `<nav>` DOM element `id`.',
      table: { category: 'Accessibility' },
    },
    testId: {
      control: 'text',
      description: 'Deterministic `data-testid` prefix for `<nav>`, items, and ellipsis button.',
      table: { category: 'Accessibility' },
    },
    ariaLabel: {
      control: 'text',
      description: 'Accessible label for the `<nav>` landmark (defaults to `"Breadcrumb"`).',
      table: { category: 'Accessibility' },
    },
    onitemclick: {
      action: 'onitemclick',
      description: 'Fired with `(item, index)` when an enabled ancestor item is activated.',
      table: { category: 'Events' },
    },
  },
  args: {
    items: ITEMS,
    separator: '/',
    color: 'primary',
    size: 'md',
    disabled: false,
    onitemclick: fn(),
  },
};

export default meta;
type Story = StoryObj<typeof meta>;

/**
 * Default breadcrumb trail verifying ancestor click activation and `aria-current="page"` terminal state.
 */
export const Default: Story = {
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByTestId('magic-breadcrumbs-item-home'));
    await expect(args.onitemclick).toHaveBeenCalledTimes(1);
    await expect(canvas.getByTestId('magic-breadcrumbs-item-svelte')).toHaveAttribute(
      'aria-current',
      'page',
    );
  },
};

/**
 * Compares slash (`/`), chevron (`›`), bullet (`•`), and collapsed (`maxItems`) trail variants.
 */
export const Variants: Story = {
  render: () => ({
    Component: StoryMatrix,
    props: {
      component: MagicBreadcrumbs,
      layout: 'column',
      items: [
        {
          label: 'Slash Separator ("/")',
          props: { testId: 'bc-slash', items: ITEMS, separator: '/' },
        },
        {
          label: 'Chevron Separator ("›")',
          props: { testId: 'bc-chevron', items: ITEMS, separator: '›', color: 'secondary' },
        },
        {
          label: 'Bullet Separator ("•")',
          props: { testId: 'bc-bullet', items: ITEMS, separator: '•', color: 'tertiary' },
        },
        {
          label: 'Collapsed Deep Trail (maxItems=3)',
          props: {
            testId: 'bc-collapsed',
            items: DEEP_ITEMS,
            separator: '/',
            maxItems: 3,
            itemsBeforeCollapse: 1,
            itemsAfterCollapse: 2,
          },
        },
      ],
    },
  }),
};

/**
 * Exercises all 5 `AtomicSize` typography tokens (`xs`..`xl`) and semantic `ColorIntent` link palettes.
 */
export const SizesAndColors: Story = {
  render: () => ({
    Component: StoryMatrix,
    props: {
      component: MagicBreadcrumbs,
      layout: 'column',
      items: [
        { props: { testId: 'bc-xs', items: ITEMS, size: 'xs', color: 'primary' } },
        { props: { testId: 'bc-sm', items: ITEMS, size: 'sm', color: 'secondary' } },
        { props: { testId: 'bc-md', items: ITEMS, size: 'md', color: 'tertiary' } },
        { props: { testId: 'bc-lg', items: ITEMS, size: 'lg', color: 'success' } },
        { props: { testId: 'bc-xl', items: ITEMS, size: 'xl', color: 'warning' } },
        { props: { testId: 'bc-error', items: ITEMS, size: 'md', color: 'error' } },
        { props: { testId: 'bc-neutral', items: ITEMS, size: 'md', color: 'neutral' } },
      ],
    },
  }),
};

/**
 * Interactive collapsed trail verifying `…` ellipsis expansion followed by clicking a newly revealed segment.
 */
export const InteractiveStates: Story = {
  args: {
    testId: 'bc-interactive',
    items: DEEP_ITEMS,
    maxItems: 3,
    itemsBeforeCollapse: 1,
    itemsAfterCollapse: 1,
    separator: '›',
    onitemclick: fn(),
  },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const ellipsis = canvas.getByTestId('bc-interactive-ellipsis');
    await userEvent.click(ellipsis);
    const revealedItem = canvas.getByTestId('bc-interactive-item-molecules');
    await expect(revealedItem).toBeEnabled();
    await userEvent.click(revealedItem);
    await expect(args.onitemclick).toHaveBeenCalledWith(
      expect.objectContaining({ id: 'molecules', label: 'Molecules' }),
      4,
    );
  },
};

/**
 * Showcases globally `disabled` breadcrumb trails, per-item disabled segments, and locked ellipsis buttons.
 */
export const DisabledAndLoading: Story = {
  render: () => ({
    Component: StoryMatrix,
    props: {
      component: MagicBreadcrumbs,
      layout: 'column',
      items: [
        {
          label: 'Entire Trail Disabled',
          props: { testId: 'bc-all-disabled', items: ITEMS, disabled: true },
        },
        {
          label: 'Per-Item Restricted Ancestor',
          props: {
            testId: 'bc-item-disabled',
            items: [
              { id: 'home', label: 'Home' },
              { id: 'admin', label: 'Admin Vault', disabled: true },
              { id: 'audit', label: 'Audit Logs', current: true },
            ],
          },
        },
        {
          label: 'Disabled Collapsed Ellipsis',
          props: {
            testId: 'bc-collapsed-disabled',
            items: DEEP_ITEMS,
            maxItems: 2,
            disabled: true,
          },
        },
      ],
    },
  }),
};

/**
 * Exercises empty 0-item arrays, single-root pages, and deeply nested multi-word paths.
 */
export const ErrorAndEdgeCases: Story = {
  render: () => ({
    Component: StoryMatrix,
    props: {
      component: MagicBreadcrumbs,
      layout: 'column',
      items: [
        {
          label: 'Empty Trail (0 Items)',
          props: { testId: 'bc-empty', items: [] },
        },
        {
          label: 'Single Root Item',
          props: {
            testId: 'bc-single',
            items: [{ id: 'root', label: 'Workspace Dashboard', current: true }],
          },
        },
        {
          label: 'Deep Wrapping Path',
          props: {
            testId: 'bc-deep-wrap',
            separator: '/',
            items: [
              { id: '1', label: 'Organization' },
              { id: '2', label: 'Platform Engineering' },
              { id: '3', label: 'Design Systems' },
              { id: '4', label: 'Polyglot UI Packages' },
              { id: '5', label: 'Svelte 5 Tailwind v4' },
              { id: '6', label: 'Component Story Matrix', current: true },
            ],
          },
        },
      ],
    },
  }),
};

/**
 * Demonstrates per-item leading `icon` glyphs, anchor `href` links, and custom collapse window ratios.
 */
export const CustomSlotsAndComposition: Story = {
  render: () => ({
    Component: StoryMatrix,
    props: {
      component: MagicBreadcrumbs,
      layout: 'column',
      items: [
        {
          label: 'Leading Item Icons',
          props: {
            testId: 'bc-icons',
            separator: '›',
            items: [
              { id: 'home', label: 'Workspace', icon: '🏠' },
              { id: 'libs', label: 'Libraries', icon: '📦', href: '#libs' },
              { id: 'ui', label: 'Svelte TW', icon: '🎨', href: '#ui' },
              { id: 'spec', label: 'Breadcrumbs', icon: '✨', current: true },
            ],
          },
        },
        {
          label: 'Asymmetric Collapse Window (2 Before, 2 After)',
          props: {
            testId: 'bc-asymmetric',
            separator: '→',
            color: 'secondary',
            items: DEEP_ITEMS,
            maxItems: 4,
            itemsBeforeCollapse: 2,
            itemsAfterCollapse: 2,
          },
        },
      ],
    },
  }),
};

/**
 * Verifies link contrast, separator muted tones, and `aria-current="page"` legibility in dark mode.
 */
export const DarkTheme: Story = {
  globals: { theme: 'dark-theme' },
  render: () => ({
    Component: StoryMatrix,
    props: {
      component: MagicBreadcrumbs,
      layout: 'column',
      items: [
        {
          label: 'Dark Primary Trail',
          props: { testId: 'bc-dark-primary', items: ITEMS, color: 'primary' },
        },
        {
          label: 'Dark Collapsed Secondary Trail',
          props: {
            testId: 'bc-dark-collapsed',
            items: DEEP_ITEMS,
            separator: '›',
            color: 'secondary',
            maxItems: 3,
          },
        },
      ],
    },
  }),
};
