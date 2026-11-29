import { createRawSnippet } from 'svelte';
import type { Meta, StoryObj } from '@storybook/svelte-vite';
import { expect, fn, userEvent, within } from 'storybook/test';
import type { AccordionItem } from '@mono-magic/atomic-design-interfaces';
import StoryMatrix from '../../../../.storybook/StoryMatrix.svelte';
import MagicAccordion from './MagicAccordion.svelte';

const ITEMS: readonly AccordionItem[] = [
  {
    id: 'overview',
    title: 'Overview',
    summary: 'Core architecture',
    icon: '📐',
    content: 'Contract-first Atomic Design synchronized across all UI frameworks.',
  },
  {
    id: 'tokens',
    title: 'Design Tokens',
    summary: 'Material 3 palette',
    icon: '🎨',
    content: 'Material 3 semantic color tokens powered by Tailwind CSS v4.',
  },
  {
    id: 'locked',
    title: 'Enterprise Governance',
    summary: 'Requires SSO',
    icon: '🔒',
    content: 'Restricted enterprise compliance controls.',
    disabled: true,
  },
];

/**
 * `MagicAccordion` renders vertically stacked collapsible disclosure panels with single or
 * multi-expansion (`multiple`), controlled `$bindable` `expandedIds` or uncontrolled
 * `defaultExpandedIds`, per-item icons/summaries, and custom Svelte 5 `panelSlot` snippets.
 *
 * - **Appearances**: `outlined` (crisp border) and `raised` (elevated surface shadow).
 * - **Sizes**: `xs`, `sm`, `md`, `lg`, `xl` trigger padding and typography presets.
 * - **Tokens**: Uses Tailwind CSS v4 surface, border, and divider tokens with full dark-mode parity.
 * - **References**:
 *   - [Material 3 Elevation & Surfaces](https://m3.material.io/styles/elevation/overview)
 *   - [Svelte 5 Snippets (`{@render}`)](https://svelte.dev/docs/svelte/snippet)
 */
const meta: Meta<typeof MagicAccordion> = {
  title: 'Molecules/Accordion',
  component: MagicAccordion,
  tags: ['autodocs', 'snapshot'],
  parameters: {
    docs: {
      description: {
        component:
          '`MagicAccordion` organizes related content sections into keyboard-accessible collapsible regions (`aria-expanded`, `role="region"`) styled with Material 3 Tailwind CSS v4 tokens.',
      },
    },
  },
  argTypes: {
    items: {
      control: 'object',
      description: 'Ordered array of `AccordionItem` descriptors (`id`, `title`, `summary`, `icon`, `content`, `disabled`).',
      table: { category: 'Content' },
    },
    appearance: {
      control: 'select',
      options: ['outlined', 'raised'],
      description: 'Container surface treatment (`outlined` border vs `raised` shadow).',
      table: { category: 'Appearance' },
    },
    size: {
      control: 'select',
      options: ['xs', 'sm', 'md', 'lg', 'xl'],
      description: 'Trigger header density and typography scale.',
      table: { category: 'Appearance' },
    },
    multiple: {
      control: 'boolean',
      description: 'Allows multiple accordion panels to remain expanded simultaneously.',
      table: { category: 'Behavior' },
    },
    expandedIds: {
      control: 'object',
      description: 'Controlled list of currently expanded item IDs (`bind:expandedIds`).',
      table: { category: 'State' },
    },
    defaultExpandedIds: {
      control: 'object',
      description: 'Initial list of expanded item IDs when operating in uncontrolled mode.',
      table: { category: 'State' },
    },
    id: {
      control: 'text',
      description: 'Optional root DOM element `id`.',
      table: { category: 'Accessibility' },
    },
    testId: {
      control: 'text',
      description: 'Deterministic `data-testid` prefix propagated to items, triggers, and panels.',
      table: { category: 'Accessibility' },
    },
    ariaLabel: {
      control: 'text',
      description: 'Accessible `aria-label` applied to the accordion container.',
      table: { category: 'Accessibility' },
    },
    onexpandedchange: {
      action: 'onexpandedchange',
      description: 'Fired with the next array of expanded item IDs whenever a panel toggles.',
      table: { category: 'Events' },
    },
    panelSlot: {
      control: false,
      description: 'Optional Svelte 5 `Snippet<[AccordionItem, boolean]>` overriding default text panel rendering.',
      table: { category: 'Slots' },
    },
  },
  args: {
    items: ITEMS,
    defaultExpandedIds: ['overview'],
    multiple: false,
    appearance: 'outlined',
    size: 'md',
    onexpandedchange: fn(),
  },
};

export default meta;
type Story = StoryObj<typeof meta>;

/**
 * Default single-expand `outlined` accordion verifying panel switching and `onexpandedchange` spy invocation.
 */
export const Default: Story = {
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByTestId('magic-accordion-panel-overview')).toBeInTheDocument();
    await userEvent.click(canvas.getByTestId('magic-accordion-trigger-tokens'));
    await expect(args.onexpandedchange).toHaveBeenCalledWith(['tokens']);
    await expect(canvas.getByTestId('magic-accordion-panel-tokens')).toBeInTheDocument();
  },
};

/**
 * Compares `outlined` and `raised` surface appearances alongside single vs `multiple` expansion modes.
 */
export const Variants: Story = {
  render: () => ({
    Component: StoryMatrix,
    props: {
      component: MagicAccordion,
      layout: 'grid',
      items: [
        {
          label: 'Outlined (Single Expand)',
          props: {
            testId: 'accordion-outlined',
            appearance: 'outlined',
            items: ITEMS,
            defaultExpandedIds: ['overview'],
          },
        },
        {
          label: 'Raised (Multi-Expand)',
          props: {
            testId: 'accordion-raised',
            appearance: 'raised',
            multiple: true,
            items: ITEMS,
            defaultExpandedIds: ['overview', 'tokens'],
          },
        },
      ],
    },
  }),
};

/**
 * Exercises all 5 `AtomicSize` header density presets (`xs`, `sm`, `md`, `lg`, `xl`) stacked vertically.
 */
export const SizesAndColors: Story = {
  render: () => ({
    Component: StoryMatrix,
    props: {
      component: MagicAccordion,
      layout: 'column',
      items: (['xs', 'sm', 'md', 'lg', 'xl'] as const).map((size) => ({
        label: `Size: ${size.toUpperCase()}`,
        props: {
          testId: `accordion-size-${size}`,
          size,
          appearance: size === 'lg' || size === 'xl' ? 'raised' : 'outlined',
          items: ITEMS.slice(0, 2),
          defaultExpandedIds: ['overview'],
        },
      })),
    },
  }),
};

/**
 * Interactive multi-panel configuration verifying concurrent panel expansion and `aria-expanded` state updates.
 */
export const InteractiveStates: Story = {
  args: {
    testId: 'accordion-interactive',
    multiple: true,
    appearance: 'raised',
    defaultExpandedIds: ['overview'],
    onexpandedchange: fn(),
  },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const tokensTrigger = canvas.getByTestId('accordion-interactive-trigger-tokens');
    await expect(tokensTrigger).toHaveAttribute('aria-expanded', 'false');
    await userEvent.click(tokensTrigger);
    await expect(tokensTrigger).toHaveAttribute('aria-expanded', 'true');
    await expect(args.onexpandedchange).toHaveBeenCalledWith(['overview', 'tokens']);
  },
};

/**
 * Showcases partially disabled items alongside a completely locked read-only accordion group.
 */
export const DisabledAndLoading: Story = {
  render: () => ({
    Component: StoryMatrix,
    props: {
      component: MagicAccordion,
      layout: 'grid',
      items: [
        {
          label: 'Partially Disabled Item',
          props: {
            testId: 'accordion-partial-disabled',
            items: ITEMS,
            defaultExpandedIds: ['overview'],
          },
        },
        {
          label: 'All Panels Disabled',
          props: {
            testId: 'accordion-all-disabled',
            appearance: 'raised',
            items: ITEMS.map((item) => ({ ...item, disabled: true })),
            defaultExpandedIds: ['overview'],
          },
        },
      ],
    },
  }),
};

/**
 * Exercises 0-item empty containers, single-panel accordions, and long localized header/summary truncation.
 */
export const ErrorAndEdgeCases: Story = {
  render: () => ({
    Component: StoryMatrix,
    props: {
      component: MagicAccordion,
      layout: 'column',
      items: [
        {
          label: 'Empty Items Array (0 Panels)',
          props: {
            testId: 'accordion-empty',
            items: [],
            ariaLabel: 'Empty accordion',
          },
        },
        {
          label: 'Single Disclosure Item',
          props: {
            testId: 'accordion-single',
            items: [
              {
                id: 'only',
                title: 'Standalone Release Notes',
                content: 'Single-item disclosure without sibling dividers.',
              },
            ],
            defaultExpandedIds: ['only'],
          },
        },
        {
          label: 'Long Title & Summary Overflow Resilience',
          props: {
            testId: 'accordion-overflow',
            items: [
              {
                id: 'long',
                icon: '⚠️',
                title:
                  'Extremely Long Multi-Region Infrastructure Rollout Configuration Section Header',
                summary:
                  'Secondary summary text verifying single-line flex truncation inside narrow containers',
                content:
                  'Panel body wraps cleanly across multiple lines without clipping diagnostic details.',
              },
            ],
            defaultExpandedIds: ['long'],
          },
        },
      ],
    },
  }),
};

/**
 * Demonstrates custom Svelte 5 `panelSlot` `Snippet` composition receiving `(item, isExpanded)`.
 */
export const CustomSlotsAndComposition: Story = {
  render: () => ({
    Component: StoryMatrix,
    props: {
      component: MagicAccordion,
      layout: 'grid',
      items: [
        {
          label: 'Icons & Summary Metadata',
          props: {
            testId: 'accordion-metadata',
            appearance: 'outlined',
            items: ITEMS,
            defaultExpandedIds: ['tokens'],
          },
        },
        {
          label: 'Custom panelSlot Snippet',
          props: {
            testId: 'accordion-custom-slot',
            appearance: 'raised',
            items: ITEMS.slice(0, 2),
            defaultExpandedIds: ['overview'],
            panelSlot: createRawSnippet<[AccordionItem, boolean]>((item, isOpen) => ({
              render: () =>
                `<div class="rounded-lg border border-indigo-200 bg-indigo-50/70 p-3 text-xs text-indigo-950 dark:border-indigo-800 dark:bg-indigo-950/40 dark:text-indigo-100"><div class="font-semibold">${item().title} (${isOpen() ? 'Expanded' : 'Collapsed'})</div><p class="mt-1 opacity-80">${item().content ?? ''}</p></div>`,
            })),
          },
        },
      ],
    },
  }),
};

/**
 * Verifies dark-mode surface contrast, divider borders, and muted disabled triggers across `outlined` and `raised` variants.
 */
export const DarkTheme: Story = {
  globals: { theme: 'dark-theme' },
  render: () => ({
    Component: StoryMatrix,
    props: {
      component: MagicAccordion,
      layout: 'grid',
      items: [
        {
          label: 'Dark Outlined',
          props: {
            testId: 'accordion-dark-outlined',
            appearance: 'outlined',
            items: ITEMS,
            defaultExpandedIds: ['overview'],
          },
        },
        {
          label: 'Dark Raised (Multiple)',
          props: {
            testId: 'accordion-dark-raised',
            appearance: 'raised',
            multiple: true,
            items: ITEMS,
            defaultExpandedIds: ['overview', 'tokens'],
          },
        },
      ],
    },
  }),
};
