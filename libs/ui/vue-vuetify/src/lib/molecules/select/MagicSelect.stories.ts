import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { expect, within } from 'storybook/test';
import MagicSelect from './MagicSelect.vue';

const OPTIONS = [
  { value: 'react', label: 'React 19' },
  { value: 'angular', label: 'Angular 22' },
  { value: 'vue', label: 'Vue 3.5' },
  { value: 'svelte', label: 'Svelte 5', disabled: true },
];

const meta: Meta<typeof MagicSelect> = {
  title: 'Molecules/Select',
  component: MagicSelect,
  tags: ['autodocs', 'snapshot'],
  argTypes: {
    appearance: { control: 'select', options: ['outlined', 'filled'] },
    size: { control: 'select', options: ['xs', 'sm', 'md', 'lg', 'xl'] },
    multiple: { control: 'boolean' },
    disabled: { control: 'boolean' },
  },
  args: {
    label: 'UI Framework',
    hint: 'Select target framework',
    options: OPTIONS,
    value: 'vue',
    appearance: 'outlined',
    size: 'md',
  },
};

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole('combobox', { name: 'UI Framework' })).toBeTruthy();
  },
};

export const Variants: Story = {
  render: () => ({
    components: { MagicSelect },
    setup: () => ({ options: OPTIONS }),
    template: `
      <div class="d-flex flex-column ga-3" style="max-width: 360px">
        <MagicSelect label="Outlined" appearance="outlined" :options="options" value="react" />
        <MagicSelect label="Filled" appearance="filled" :options="options" value="vue" />
      </div>
    `,
  }),
};

export const SizesAndColors: Story = {
  render: () => ({
    components: { MagicSelect },
    setup: () => ({ options: OPTIONS }),
    template: `
      <div class="d-flex flex-column ga-3" style="max-width: 360px">
        <MagicSelect label="Small" size="sm" :options="options" />
        <MagicSelect label="Large" size="lg" :options="options" />
      </div>
    `,
  }),
};

export const InteractiveStates: Story = {
  args: {
    multiple: true,
    customTriggerSummary: true,
    value: ['react', 'vue'],
  },
};

export const DisabledAndLoading: Story = {
  args: {
    disabled: true,
    label: 'Disabled Select',
  },
};

export const ErrorAndEdgeCases: Story = {
  args: {
    errorText: 'Please choose at least one framework',
  },
};

export const CustomSlotsAndComposition: Story = {
  args: {
    label: 'Grouped Select',
    optionGroups: [
      { label: 'Web', options: [{ value: 'react', label: 'React' }, { value: 'vue', label: 'Vue' }] },
      { label: 'Mobile', options: [{ value: 'flutter', label: 'Flutter' }] },
    ],
  },
};

export const DarkTheme: Story = {
  globals: { theme: 'dark' },
};
