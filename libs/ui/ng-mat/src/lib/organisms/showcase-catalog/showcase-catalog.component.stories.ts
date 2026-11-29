import type { Meta, StoryObj } from '@storybook/angular';
import { expect, within } from 'storybook/test';
import { MagicShowcaseCatalogComponent } from './showcase-catalog.component';

/** Canonical 7-Category State Matrix stories for `MagicShowcaseCatalogComponent`. */
const meta = {
  title: 'Organisms/MagicShowcaseCatalogComponent',
  component: MagicShowcaseCatalogComponent,
  tags: ['autodocs', 'snapshot'],
  argTypes: {
    label: { control: 'text', table: { category: 'Content' } },
    disabled: { control: 'boolean', table: { category: 'State' } },
    loading: { control: 'boolean', table: { category: 'State' } },
  },
  args: {
    label: 'MagicShowcaseCatalogComponent',
    disabled: false,
    loading: false,
  },
} satisfies Meta<typeof MagicShowcaseCatalogComponent>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText('MagicShowcaseCatalogComponent')).toBeTruthy();
  },
};

export const Variants: Story = { args: { label: 'MagicShowcaseCatalogComponent Variants' } };
export const SizesAndColors: Story = { args: { label: 'MagicShowcaseCatalogComponent Sizes & Colors' } };
export const DisabledAndLoading: Story = { args: { disabled: true, loading: true } };
export const ErrorAndEdgeCases: Story = { args: { label: 'MagicShowcaseCatalogComponent Edge Case' } };
export const CustomSlotsAndComposition: Story = { args: { label: 'MagicShowcaseCatalogComponent Slots' } };
export const DarkTheme: Story = {
  parameters: { backgrounds: { default: 'dark' } },
};
