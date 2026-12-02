import type { Meta, StoryObj } from '@storybook/angular';
import { expect, within } from 'storybook/test';
import { MagicCurationWorkspaceComponent } from './curation-workspace.component';

/** Canonical 7-Category State Matrix stories for `MagicCurationWorkspaceComponent`. */
const meta = {
  title: 'Templates/MagicCurationWorkspaceComponent',
  component: MagicCurationWorkspaceComponent,
  tags: ['autodocs', 'snapshot'],
  argTypes: {
    label: { control: 'text', table: { category: 'Content' } },
    disabled: { control: 'boolean', table: { category: 'State' } },
    loading: { control: 'boolean', table: { category: 'State' } },
  },
  args: {
    label: 'MagicCurationWorkspaceComponent',
    disabled: false,
    loading: false,
  },
} satisfies Meta<typeof MagicCurationWorkspaceComponent>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText('MagicCurationWorkspaceComponent')).toBeTruthy();
  },
};

export const Variants: Story = { args: { label: 'MagicCurationWorkspaceComponent Variants' } };
export const SizesAndColors: Story = { args: { label: 'MagicCurationWorkspaceComponent Sizes & Colors' } };
export const DisabledAndLoading: Story = { args: { disabled: true, loading: true } };
export const ErrorAndEdgeCases: Story = { args: { label: 'MagicCurationWorkspaceComponent Edge Case' } };
export const CustomSlotsAndComposition: Story = { args: { label: 'MagicCurationWorkspaceComponent Slots' } };
export const DarkTheme: Story = {
  parameters: { backgrounds: { default: 'dark' } },
};
