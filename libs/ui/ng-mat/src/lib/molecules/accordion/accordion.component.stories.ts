import type { Meta, StoryObj } from '@storybook/angular';
import { expect, fn, userEvent, within } from 'storybook/test';
import { MagicAccordionComponent } from './accordion.component';

/**
 * `MagicAccordionComponent` composes `MatAccordion` and `MatExpansionPanel`
 * with single and multi-expand modes, controlled/uncontrolled state, icons,
 * summaries, `outlined`/`raised` M3 surface styling, and `[magicAccordionPanel]`
 * templates.
 *
 * - **References**:
 *   - [Angular Material Expansion](https://material.angular.dev/components/expansion/overview)
 */
const meta: Meta<MagicAccordionComponent> = {
  title: 'Molecules/Accordion',
  component: MagicAccordionComponent,
  args: {
    multiple: false,
    appearance: 'outlined',
    size: 'md',
    defaultExpandedIds: ['tokens'],
    items: [
      {
        id: 'tokens',
        title: 'Design Tokens',
        summary: 'M3 color & typography',
        icon: 'palette',
        content:
          'All semantic color roles and spacing tokens map cleanly across Angular Material and Flutter.',
      },
      {
        id: 'a11y',
        title: 'Accessibility',
        summary: 'WCAG 2.1 AA compliant',
        icon: 'accessibility_new',
        content:
          'Keyboard focus management, ARIA roles, and high-contrast palettes are tested on every story.',
      },
      {
        id: 'locked',
        title: 'Enterprise Policy',
        summary: 'Managed externally',
        icon: 'lock',
        disabled: true,
        content: 'Managed by workspace security administrator.',
      },
    ],
    expandedIdsChange: fn(),
  },
  argTypes: {
    items: { control: 'object', table: { category: 'Data' } },
    multiple: { control: 'boolean', table: { category: 'Behavior' } },
    expandedIds: { control: 'object', table: { category: 'State' } },
    defaultExpandedIds: { control: 'object', table: { category: 'State' } },
    appearance: {
      control: 'select',
      options: ['outlined', 'raised'],
      table: { category: 'Appearance' },
    },
    size: {
      control: 'select',
      options: ['xs', 'sm', 'md', 'lg', 'xl'],
      table: { category: 'Appearance' },
    },
    id: { control: 'text', table: { category: 'Accessibility' } },
    testId: { control: 'text', table: { category: 'Accessibility' } },
    ariaLabel: { control: 'text', table: { category: 'Accessibility' } },
    expandedIdsChange: {
      action: 'expandedIdsChange',
      table: { category: 'Events' },
    },
  },
};

export default meta;
type Story = StoryObj<MagicAccordionComponent>;

/**
 * Default outlined single-expand accordion toggling panels cleanly.
 *
 * Inputs: `appearance="outlined"`, `multiple=false`, `defaultExpandedIds=['tokens']`.
 */
export const Default: Story = {
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByText('Accessibility'));
    await expect(args.expandedIdsChange).toHaveBeenCalledWith(['a11y']);
  },
};

/**
 * Raised multi-expand accordion allowing multiple panels open concurrently.
 *
 * Inputs: `appearance="raised"`, `multiple=true`, `defaultExpandedIds=['tokens', 'a11y']`.
 */
export const MultiExpandRaised: Story = {
  args: {
    appearance: 'raised',
    multiple: true,
    defaultExpandedIds: ['tokens', 'a11y'],
  },
};

/**
 * Outlined vs. raised accordion appearance variants.
 */
export const Variants: Story = {
  render: (args) => ({
    props: args,
    template: `
      <div style="display: grid; gap: 16px; max-width: 620px;">
        <magic-accordion appearance="outlined" [items]="items.slice(0, 2)" [defaultExpandedIds]="['tokens']" />
        <magic-accordion appearance="raised" [multiple]="true" [items]="items.slice(0, 2)" [defaultExpandedIds]="['tokens', 'a11y']" />
      </div>
    `,
  }),
};

/**
 * Atomic size scale (`xs`..`xl`) comparison across accordion panels.
 */
export const SizesAndColors: Story = {
  render: () => ({
    template: `
      <div style="display: grid; gap: 12px; max-width: 620px;">
        <magic-accordion size="xs" [items]="[{ id: 'xs', title: 'XS Accordion', content: 'Compact density.' }]" [defaultExpandedIds]="['xs']" />
        <magic-accordion size="md" [items]="[{ id: 'md', title: 'MD Accordion', content: 'Default density.' }]" [defaultExpandedIds]="['md']" />
        <magic-accordion size="xl" appearance="raised" [items]="[{ id: 'xl', title: 'XL Accordion', content: 'Spacious density.' }]" [defaultExpandedIds]="['xl']" />
      </div>
    `,
  }),
};

/**
 * Disabled accordion panels preventing expansion.
 */
export const DisabledAndLoading: Story = {
  args: {
    defaultExpandedIds: [],
    items: [
      { id: 'l1', title: 'Locked Section', summary: 'Admin only', icon: 'lock', disabled: true, content: 'Hidden' },
      { id: 'l2', title: 'Archived Policy', icon: 'archive', disabled: true, content: 'Unavailable' },
    ],
  },
};

/**
 * Edge cases: empty item list and long wrapping title/content overflow.
 */
export const ErrorAndEdgeCases: Story = {
  render: () => ({
    template: `
      <div style="display: grid; gap: 16px; max-width: 420px;">
        <magic-accordion [items]="[]" />
        <magic-accordion [defaultExpandedIds]="['long']" [items]="[{ id: 'long', title: 'An exceptionally long accordion header title verifying wrapping across narrow containers', summary: 'Error details', icon: 'error', content: 'Detailed validation summary text wrapping cleanly inside the expanded region.' }]" />
      </div>
    `,
  }),
};

/**
 * Accordion items composed with icons, summaries, and multi-expand content.
 */
export const CustomSlotsAndComposition: Story = {
  args: {
    appearance: 'raised',
    multiple: true,
    defaultExpandedIds: ['tokens', 'a11y'],
  },
};

/**
 * Dark theme contrast verification using `dark-theme` palette.
 */
export const DarkTheme: Story = {
  globals: { theme: 'dark-theme' },
  parameters: { backgrounds: { default: 'dark' } },
  args: { appearance: 'raised', defaultExpandedIds: ['tokens'] },
};

