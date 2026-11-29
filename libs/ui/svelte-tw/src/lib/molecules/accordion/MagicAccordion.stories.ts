import type { Meta, StoryObj } from '@storybook/svelte-vite';
import { expect, fn, userEvent, within } from 'storybook/test';
import MagicAccordion from './MagicAccordion.svelte';

const ITEMS = [
  { id: 'overview', title: 'Overview', summary: 'Core architecture', content: 'Contract-first Atomic Design.' },
  { id: 'tokens', title: 'Design Tokens', content: 'Material 3 semantic color tokens.' },
  { id: 'locked', title: 'Enterprise', content: 'Restricted section.', disabled: true },
];

const meta: Meta<typeof MagicAccordion> = {
  title: 'Molecules/Accordion',
  component: MagicAccordion,
  tags: ['autodocs', 'snapshot'],
  argTypes: {
    appearance: { control: 'select', options: ['outlined', 'raised'], table: { category: 'Appearance' } },
    size: { control: 'select', options: ['xs', 'sm', 'md', 'lg', 'xl'], table: { category: 'Sizing' } },
    multiple: { control: 'boolean', table: { category: 'Behavior' } },
  },
  args: {
    items: ITEMS,
    defaultExpandedIds: ['overview'],
    appearance: 'outlined',
    size: 'md',
    onexpandedchange: fn(),
  },
};

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByTestId('magic-accordion-trigger-tokens'));
    await expect(args.onexpandedchange).toHaveBeenCalledWith(['tokens']);
  },
};

export const Variants: Story = {
  args: { appearance: 'raised' },
};

export const SizesAndColors: Story = {
  args: { size: 'lg' },
};

export const InteractiveStates: Story = {
  args: { multiple: true, defaultExpandedIds: ['overview', 'tokens'] },
};

export const DisabledAndLoading: Story = {
  args: { items: ITEMS.map((i) => ({ ...i, disabled: true })) },
};

export const ErrorAndEdgeCases: Story = {
  args: { items: [{ id: 'single', title: 'Single Item', content: 'Only one item.' }] },
};

export const CustomSlotsAndComposition: Story = {
  args: { appearance: 'raised', size: 'sm' },
};

export const DarkTheme: Story = {
  globals: { theme: 'dark' },
};
