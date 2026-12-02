import type { Meta, StoryObj } from '@storybook/angular';
import { expect, within } from 'storybook/test';
import { MagicAssessmentComponent } from './assessment.component';

/** Canonical 7-Category State Matrix stories for `MagicAssessmentComponent`. */
const meta = {
  title: 'Templates/MagicAssessmentComponent',
  component: MagicAssessmentComponent,
  tags: ['autodocs', 'snapshot'],
  argTypes: {
    label: { control: 'text', table: { category: 'Content' } },
    disabled: { control: 'boolean', table: { category: 'State' } },
    loading: { control: 'boolean', table: { category: 'State' } },
  },
  args: {
    label: 'MagicAssessmentComponent',
    disabled: false,
    loading: false,
  },
} satisfies Meta<typeof MagicAssessmentComponent>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText('MagicAssessmentComponent')).toBeTruthy();
  },
};

export const Variants: Story = { args: { label: 'MagicAssessmentComponent Variants' } };
export const SizesAndColors: Story = { args: { label: 'MagicAssessmentComponent Sizes & Colors' } };
export const DisabledAndLoading: Story = { args: { disabled: true, loading: true } };
export const ErrorAndEdgeCases: Story = { args: { label: 'MagicAssessmentComponent Edge Case' } };
export const CustomSlotsAndComposition: Story = { args: { label: 'MagicAssessmentComponent Slots' } };
export const DarkTheme: Story = {
  parameters: { backgrounds: { default: 'dark' } },
};
