import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { expect, fn, userEvent, within } from 'storybook/test';
import MagicListItem from './MagicListItem.vue';

const meta: Meta<typeof MagicListItem> = {
  title: 'Molecules/ListItem',
  component: MagicListItem,
  tags: ['autodocs', 'snapshot'],
  argTypes: {
    appearance: { control: 'select', options: ['standard', 'outlined', 'filled'] },
    selectable: { control: 'boolean' },
    selected: { control: 'boolean' },
    disabled: { control: 'boolean' },
  },
  args: {
    primaryText: 'Release Pipeline',
    secondaryText: 'Automated Storybook & coverage deploy',
    overlineText: 'CI/CD',
    leadingIcon: 'rocket_launch',
    trailingBadge: 2,
    trailingIcon: 'chevron_right',
    interactive: true,
    divider: true,
    onClick: fn(),
  },
};

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByText('Release Pipeline'));
    await expect(args.onClick).toHaveBeenCalled();
  },
};

export const Variants: Story = {
  render: () => ({
    components: { MagicListItem },
    template: `
      <div class="d-flex flex-column ga-2" style="max-width: 420px">
        <MagicListItem primary-text="Standard" appearance="standard" />
        <MagicListItem primary-text="Outlined" appearance="outlined" />
        <MagicListItem primary-text="Filled" appearance="filled" />
      </div>
    `,
  }),
};

export const SizesAndColors: Story = {
  args: { dense: true, color: 'secondary' },
};

export const InteractiveStates: Story = {
  args: { selectable: true, selected: true },
};

export const DisabledAndLoading: Story = {
  args: { disabled: true },
};

export const ErrorAndEdgeCases: Story = {
  args: { leadingAvatarText: 'SS', leadingIcon: undefined, overlineText: undefined },
};

export const CustomSlotsAndComposition: Story = {
  render: () => ({
    components: { MagicListItem },
    template: `
      <MagicListItem primary-text="Slotted Row">
        <template #trailing><span class="text-caption">Custom</span></template>
      </MagicListItem>
    `,
  }),
};

export const DarkTheme: Story = {
  globals: { theme: 'dark' },
};
