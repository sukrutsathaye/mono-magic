import type { Meta, StoryObj } from '@storybook/svelte-vite';
import { expect, fn, userEvent, within } from 'storybook/test';
import MagicStepper from './MagicStepper.svelte';

const STEPS = [
  { id: 'plan', label: 'Plan', description: 'Define scope' },
  { id: 'build', label: 'Build', optional: true },
  { id: 'verify', label: 'Verify', description: 'Run checks' },
];

const meta: Meta<typeof MagicStepper> = {
  title: 'Molecules/Stepper',
  component: MagicStepper,
  tags: ['autodocs', 'snapshot'],
  argTypes: {
    orientation: { control: 'select', options: ['horizontal', 'vertical'], table: { category: 'Layout' } },
    color: { control: 'select', options: ['primary', 'secondary', 'tertiary'], table: { category: 'Color' } },
    linear: { control: 'boolean', table: { category: 'Behavior' } },
    alternativeLabel: { control: 'boolean', table: { category: 'Layout' } },
    disabled: { control: 'boolean', table: { category: 'State' } },
  },
  args: {
    steps: STEPS,
    defaultActiveStep: 1,
    orientation: 'horizontal',
    color: 'primary',
    onstepchange: fn(),
  },
};

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByTestId('magic-stepper-trigger-verify'));
    await expect(args.onstepchange).toHaveBeenCalledWith(2, STEPS[2]);
  },
};

export const Variants: Story = {
  args: { orientation: 'vertical' },
};

export const SizesAndColors: Story = {
  args: { color: 'secondary', alternativeLabel: true },
};

export const InteractiveStates: Story = {
  args: { linear: true, defaultActiveStep: 0 },
};

export const DisabledAndLoading: Story = {
  args: { disabled: true },
};

export const ErrorAndEdgeCases: Story = {
  args: {
    steps: [
      { id: 's1', label: 'Setup', completed: true },
      { id: 's2', label: 'Deploy', error: true, errorMessage: 'Missing key' },
    ],
  },
};

export const CustomSlotsAndComposition: Story = {
  args: { alternativeLabel: true },
};

export const DarkTheme: Story = {
  globals: { theme: 'dark' },
};
