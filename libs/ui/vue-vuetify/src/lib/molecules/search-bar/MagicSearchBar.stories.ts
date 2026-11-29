import { ref } from 'vue';
import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { expect, fn, userEvent, within } from 'storybook/test';
import MagicSearchBar from './MagicSearchBar.vue';

const meta: Meta<typeof MagicSearchBar> = {
  title: 'Molecules/SearchBar',
  component: MagicSearchBar,
  tags: ['autodocs', 'snapshot'],
  argTypes: {
    buttonVariant: { control: 'select', options: ['filled', 'tonal', 'outlined', 'text'] },
    buttonColor: { control: 'select', options: ['primary', 'secondary', 'tertiary', 'neutral'] },
    size: { control: 'select', options: ['xs', 'sm', 'md', 'lg', 'xl'] },
    disabled: { control: 'boolean' },
    loading: { control: 'boolean' },
  },
  args: {
    placeholder: 'Search components...',
    submitLabel: 'Search',
    buttonVariant: 'filled',
    buttonColor: 'primary',
    size: 'md',
    onSearch: fn(),
  },
};

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    const input = canvas.getByPlaceholderText('Search components...');
    await userEvent.type(input, 'card');
    await userEvent.click(canvas.getByRole('button', { name: 'Search' }));
    await expect(args.onSearch).toHaveBeenCalledWith('card');
  },
};

export const Variants: Story = {
  render: () => ({
    components: { MagicSearchBar },
    template: `
      <div class="d-flex flex-column ga-3" style="max-width: 480px">
        <MagicSearchBar button-variant="filled" placeholder="Filled submit" />
        <MagicSearchBar button-variant="outlined" placeholder="Outlined submit" />
      </div>
    `,
  }),
};

export const SizesAndColors: Story = {
  render: () => ({
    components: { MagicSearchBar },
    template: `
      <div class="d-flex flex-column ga-3" style="max-width: 480px">
        <MagicSearchBar size="sm" button-color="secondary" placeholder="Compact" />
        <MagicSearchBar size="lg" button-color="tertiary" placeholder="Large" />
      </div>
    `,
  }),
};

export const InteractiveStates: Story = {
  render: () => ({
    components: { MagicSearchBar },
    setup: () => ({ query: ref('vuetify') }),
    template: `<MagicSearchBar v-model="query" />`,
  }),
};

export const DisabledAndLoading: Story = {
  render: () => ({
    components: { MagicSearchBar },
    template: `
      <div class="d-flex flex-column ga-3" style="max-width: 480px">
        <MagicSearchBar disabled placeholder="Disabled" />
        <MagicSearchBar loading placeholder="Searching..." />
      </div>
    `,
  }),
};

export const ErrorAndEdgeCases: Story = {
  args: {
    label: 'Catalog Filter',
    query: '',
  },
};

export const CustomSlotsAndComposition: Story = {
  args: {
    submitLabel: 'Filter',
    buttonVariant: 'tonal',
  },
};

export const DarkTheme: Story = {
  globals: { theme: 'dark' },
};
