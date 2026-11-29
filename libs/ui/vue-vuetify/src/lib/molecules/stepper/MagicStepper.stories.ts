import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { expect, fn, userEvent, within } from 'storybook/test';
import MagicStepper from './MagicStepper.vue';

const STEPS = [
  { id: 'plan', label: 'Plan', description: 'Define contracts', completed: true },
  { id: 'build', label: 'Implement', description: 'Write components' },
  { id: 'verify', label: 'Verify', description: 'Run tests & baselines', optional: true },
];

const meta: Meta<typeof MagicStepper> = {
  title: 'Molecules/Stepper',
  component: MagicStepper,
  tags: ['autodocs', 'snapshot'],
  argTypes: {
    orientation: { control: 'select', options: ['horizontal', 'vertical'] },
    linear: { control: 'boolean' },
    color: { control: 'select', options: ['primary', 'secondary', 'tertiary'] },
  },
  args: {
    steps: STEPS,
    defaultActiveStep: 1,
    orientation: 'horizontal',
    color: 'primary',
    onStepChange: fn(),
  },
};

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    const buttons = canvas.getAllByRole('button');
    await userEvent.click(buttons[2]);
    await expect(args.onStepChange).toHaveBeenCalledWith(2);
  },
};

export const Variants: Story = {
  args: { orientation: 'vertical' },
};

export const SizesAndColors: Story = {
  args: { color: 'secondary', size: 'lg' },
};

export const InteractiveStates: Story = {
  args: { linear: true, defaultActiveStep: 0 },
};

export const DisabledAndLoading: Story = {
  args: {
    steps: [
      { id: 'a', label: 'Ready' },
      { id: 'b', label: 'Locked', disabled: true },
    ],
  },
};

export const ErrorAndEdgeCases: Story = {
  args: {
    steps: [
      { id: 'a', label: 'Setup', completed: true },
      { id: 'b', label: 'Deploy', error: true, errorMessage: 'Missing token' },
    ],
  },
};

export const CustomSlotsAndComposition: Story = {
  args: {
    steps: [{ id: 'a', label: 'Launch', icon: 'rocket_launch' }],
  },
};

export const DarkTheme: Story = {
  globals: { theme: 'dark' },
};
