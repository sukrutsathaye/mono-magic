import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { expect, within } from 'storybook/test';
import MagicTextInput from '../../atoms/text-input/MagicTextInput.vue';
import MagicFormField from './MagicFormField.vue';

const meta: Meta<typeof MagicFormField> = {
  title: 'Molecules/FormField',
  component: MagicFormField,
  tags: ['autodocs', 'snapshot'],
  argTypes: {
    appearance: { control: 'select', options: ['outlined', 'filled'] },
    size: { control: 'select', options: ['xs', 'sm', 'md', 'lg', 'xl'] },
    subscriptSizing: { control: 'select', options: ['fixed', 'dynamic'] },
    required: { control: 'boolean' },
    hideRequiredMarker: { control: 'boolean' },
  },
  args: {
    label: 'Project Name',
    hint: 'Use kebab-case (e.g., showcase-portal)',
    appearance: 'outlined',
    size: 'md',
    required: true,
  },
  render: (args) => ({
    components: { MagicFormField, MagicTextInput },
    setup: () => ({ args }),
    template: `
      <MagicFormField v-bind="args">
        <MagicTextInput placeholder="showcase-portal" />
      </MagicFormField>
    `,
  }),
};

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText(/Project Name/i)).toBeTruthy();
  },
};

export const Variants: Story = {
  render: () => ({
    components: { MagicFormField, MagicTextInput },
    template: `
      <div class="d-flex flex-column ga-4" style="max-width: 360px">
        <MagicFormField label="Outlined Field" appearance="outlined" hint="Outlined shell">
          <MagicTextInput placeholder="Outlined" />
        </MagicFormField>
        <MagicFormField label="Filled Field" appearance="filled" hint="Filled shell">
          <MagicTextInput variant="filled" placeholder="Filled" />
        </MagicFormField>
      </div>
    `,
  }),
};

export const SizesAndColors: Story = {
  render: () => ({
    components: { MagicFormField, MagicTextInput },
    template: `
      <div class="d-flex flex-column ga-3" style="max-width: 360px">
        <MagicFormField label="Small" size="sm"><MagicTextInput size="sm" placeholder="sm" /></MagicFormField>
        <MagicFormField label="Large" size="lg"><MagicTextInput size="lg" placeholder="lg" /></MagicFormField>
      </div>
    `,
  }),
};

export const InteractiveStates: Story = {};

export const DisabledAndLoading: Story = {
  render: () => ({
    components: { MagicFormField, MagicTextInput },
    template: `
      <MagicFormField label="Locked Field" hint="Read-only state">
        <MagicTextInput disabled placeholder="Disabled" />
      </MagicFormField>
    `,
  }),
};

export const ErrorAndEdgeCases: Story = {
  args: {
    errorText: 'Project name is required',
  },
};

export const CustomSlotsAndComposition: Story = {
  render: () => ({
    components: { MagicFormField, MagicTextInput },
    template: `
      <MagicFormField>
        <template #label><strong>Custom Label Slot</strong></template>
        <MagicTextInput placeholder="Value" />
        <template #hint><span>Custom hint slot</span></template>
      </MagicFormField>
    `,
  }),
};

export const DarkTheme: Story = {
  globals: { theme: 'dark' },
};
