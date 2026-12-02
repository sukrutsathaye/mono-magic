import type { Meta, StoryObj } from '@storybook/angular';
import { expect, within } from 'storybook/test';
import { MagicTopicLibraryComponent } from './topic-library.component';

/** Canonical 7-Category State Matrix stories for `MagicTopicLibraryComponent`. */
const meta = {
  title: 'Templates/MagicTopicLibraryComponent',
  component: MagicTopicLibraryComponent,
  tags: ['autodocs', 'snapshot'],
  argTypes: {
    label: { control: 'text', table: { category: 'Content' } },
    disabled: { control: 'boolean', table: { category: 'State' } },
    loading: { control: 'boolean', table: { category: 'State' } },
  },
  args: {
    label: 'MagicTopicLibraryComponent',
    disabled: false,
    loading: false,
  },
} satisfies Meta<typeof MagicTopicLibraryComponent>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText('MagicTopicLibraryComponent')).toBeTruthy();
  },
};

export const Variants: Story = { args: { label: 'MagicTopicLibraryComponent Variants' } };
export const SizesAndColors: Story = { args: { label: 'MagicTopicLibraryComponent Sizes & Colors' } };
export const DisabledAndLoading: Story = { args: { disabled: true, loading: true } };
export const ErrorAndEdgeCases: Story = { args: { label: 'MagicTopicLibraryComponent Edge Case' } };
export const CustomSlotsAndComposition: Story = { args: { label: 'MagicTopicLibraryComponent Slots' } };
export const DarkTheme: Story = {
  parameters: { backgrounds: { default: 'dark' } },
};
