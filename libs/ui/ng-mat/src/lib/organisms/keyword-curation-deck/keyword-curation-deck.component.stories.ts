import type { Meta, StoryObj } from '@storybook/angular';
import { expect, within } from 'storybook/test';
import { MagicKeywordCurationDeckComponent } from './keyword-curation-deck.component';

/** Canonical 7-Category State Matrix stories for `MagicKeywordCurationDeckComponent`. */
const meta = {
  title: 'Organisms/MagicKeywordCurationDeckComponent',
  component: MagicKeywordCurationDeckComponent,
  tags: ['autodocs', 'snapshot'],
  argTypes: {
    label: { control: 'text', table: { category: 'Content' } },
    disabled: { control: 'boolean', table: { category: 'State' } },
    loading: { control: 'boolean', table: { category: 'State' } },
  },
  args: {
    label: 'MagicKeywordCurationDeckComponent',
    disabled: false,
    loading: false,
  },
} satisfies Meta<typeof MagicKeywordCurationDeckComponent>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText('MagicKeywordCurationDeckComponent')).toBeTruthy();
  },
};

export const Variants: Story = { args: { label: 'MagicKeywordCurationDeckComponent Variants' } };
export const SizesAndColors: Story = { args: { label: 'MagicKeywordCurationDeckComponent Sizes & Colors' } };
export const DisabledAndLoading: Story = { args: { disabled: true, loading: true } };
export const ErrorAndEdgeCases: Story = { args: { label: 'MagicKeywordCurationDeckComponent Edge Case' } };
export const CustomSlotsAndComposition: Story = { args: { label: 'MagicKeywordCurationDeckComponent Slots' } };
export const DarkTheme: Story = {
  parameters: { backgrounds: { default: 'dark' } },
};
