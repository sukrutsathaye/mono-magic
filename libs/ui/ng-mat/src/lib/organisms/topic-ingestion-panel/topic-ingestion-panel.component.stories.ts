import type { Meta, StoryObj } from '@storybook/angular';
import { expect, within } from 'storybook/test';
import { MagicTopicIngestionPanelComponent } from './topic-ingestion-panel.component';

/** Canonical 7-Category State Matrix stories for `MagicTopicIngestionPanelComponent`. */
const meta = {
  title: 'Organisms/MagicTopicIngestionPanelComponent',
  component: MagicTopicIngestionPanelComponent,
  tags: ['autodocs', 'snapshot'],
  argTypes: {
    label: { control: 'text', table: { category: 'Content' } },
    disabled: { control: 'boolean', table: { category: 'State' } },
    loading: { control: 'boolean', table: { category: 'State' } },
  },
  args: {
    label: 'MagicTopicIngestionPanelComponent',
    disabled: false,
    loading: false,
  },
} satisfies Meta<typeof MagicTopicIngestionPanelComponent>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText('MagicTopicIngestionPanelComponent')).toBeTruthy();
  },
};

export const Variants: Story = { args: { label: 'MagicTopicIngestionPanelComponent Variants' } };
export const SizesAndColors: Story = { args: { label: 'MagicTopicIngestionPanelComponent Sizes & Colors' } };
export const DisabledAndLoading: Story = { args: { disabled: true, loading: true } };
export const ErrorAndEdgeCases: Story = { args: { label: 'MagicTopicIngestionPanelComponent Edge Case' } };
export const CustomSlotsAndComposition: Story = { args: { label: 'MagicTopicIngestionPanelComponent Slots' } };
export const DarkTheme: Story = {
  parameters: { backgrounds: { default: 'dark' } },
};
