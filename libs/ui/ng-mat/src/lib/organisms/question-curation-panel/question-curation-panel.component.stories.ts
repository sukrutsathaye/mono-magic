import type { Meta, StoryObj } from '@storybook/angular';
import { expect, within } from 'storybook/test';
import { MagicQuestionCurationPanelComponent } from './question-curation-panel.component';

/** Canonical 7-Category State Matrix stories for `MagicQuestionCurationPanelComponent`. */
const meta = {
  title: 'Organisms/MagicQuestionCurationPanelComponent',
  component: MagicQuestionCurationPanelComponent,
  tags: ['autodocs', 'snapshot'],
  argTypes: {
    label: { control: 'text', table: { category: 'Content' } },
    disabled: { control: 'boolean', table: { category: 'State' } },
    loading: { control: 'boolean', table: { category: 'State' } },
  },
  args: {
    label: 'MagicQuestionCurationPanelComponent',
    disabled: false,
    loading: false,
  },
} satisfies Meta<typeof MagicQuestionCurationPanelComponent>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText('MagicQuestionCurationPanelComponent')).toBeTruthy();
  },
};

export const Variants: Story = { args: { label: 'MagicQuestionCurationPanelComponent Variants' } };
export const SizesAndColors: Story = { args: { label: 'MagicQuestionCurationPanelComponent Sizes & Colors' } };
export const DisabledAndLoading: Story = { args: { disabled: true, loading: true } };
export const ErrorAndEdgeCases: Story = { args: { label: 'MagicQuestionCurationPanelComponent Edge Case' } };
export const CustomSlotsAndComposition: Story = { args: { label: 'MagicQuestionCurationPanelComponent Slots' } };
export const DarkTheme: Story = {
  parameters: { backgrounds: { default: 'dark' } },
};
