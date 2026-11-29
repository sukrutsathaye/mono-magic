import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { expect, fn, userEvent, within } from 'storybook/test';
import MagicBreadcrumbs from './MagicBreadcrumbs.vue';

const ITEMS = [
  { id: 'home', label: 'Home', href: '#/', icon: 'home' },
  { id: 'ui', label: 'UI', href: '#/ui' },
  { id: 'molecules', label: 'Molecules', href: '#/ui/molecules' },
  { id: 'current', label: 'Breadcrumbs', current: true },
];

const meta: Meta<typeof MagicBreadcrumbs> = {
  title: 'Molecules/Breadcrumbs',
  component: MagicBreadcrumbs,
  tags: ['autodocs', 'snapshot'],
  argTypes: {
    color: { control: 'select', options: ['primary', 'secondary', 'tertiary', 'neutral'] },
    disabled: { control: 'boolean' },
  },
  args: {
    items: ITEMS,
    separator: '/',
    color: 'primary',
    onItemClick: fn(),
  },
};

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByText('Home'));
    await expect(args.onItemClick).toHaveBeenCalled();
  },
};

export const Variants: Story = {
  args: { maxItems: 3, separator: '›' },
};

export const SizesAndColors: Story = {
  args: { color: 'secondary', size: 'lg' },
};

export const InteractiveStates: Story = {};

export const DisabledAndLoading: Story = {
  args: { disabled: true },
};

export const ErrorAndEdgeCases: Story = {
  args: { items: [{ id: 'only', label: 'Root', current: true }] },
};

export const CustomSlotsAndComposition: Story = {
  args: { separator: '→' },
};

export const DarkTheme: Story = {
  globals: { theme: 'dark' },
};
