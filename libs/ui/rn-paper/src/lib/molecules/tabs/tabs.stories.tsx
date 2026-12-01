import type { Meta, StoryObj } from '@storybook/react';
import { Text, View } from 'react-native';
import { expect, fn, userEvent, within } from 'storybook/test';
import { MagicPaperProvider } from '../../theme/paper-theme';
import { MagicTabs, type TabItem } from './tabs';

const SAMPLE_TABS: readonly TabItem[] = [
  {
    id: 'overview',
    label: 'Overview',
    icon: 'dashboard',
    content:
      'Workspace overview showing active packages, build health, and shared tokens.',
  },
  {
    id: 'activity',
    label: 'Activity',
    icon: 'notifications',
    badgeContent: 3,
    content: 'Recent commits, Storybook visual snapshots, and pipeline runs.',
  },
  {
    id: 'security',
    label: 'Security',
    icon: 'lock',
    disabled: true,
    content: 'Restricted section.',
  },
  {
    id: 'settings',
    label: 'Settings',
    icon: 'settings',
    content: 'Configure Material 3 palette, font scaling, and density tokens.',
  },
];

/**
 * `MagicTabs` is the Material 3 navigation tabs molecule for `@mono-magic/rn-paper`.
 *
 * It supports `horizontal` and `vertical` orientations, `primary` and `secondary`
 * M3 tab layouts, `MagicBadge` counters, scrollable tab strips, lazy panel mounting,
 * and keyboard arrow/Home/End navigation.
 */
const meta: Meta<typeof MagicTabs> = {
  title: 'Molecules/Tabs',
  component: MagicTabs,
  tags: ['autodocs', 'snapshot'],
  args: {
    items: SAMPLE_TABS,
    defaultActiveTabId: 'overview',
    orientation: 'horizontal',
    variant: 'primary',
    scrollable: false,
    lazy: false,
    color: 'primary',
    size: 'md',
    onTabChange: fn(),
  },
  argTypes: {
    orientation: {
      control: 'select',
      options: ['horizontal', 'vertical'],
      table: { category: 'Layout' },
    },
    variant: {
      control: 'select',
      options: ['primary', 'secondary'],
      table: { category: 'Appearance' },
    },
    color: {
      control: 'select',
      options: [
        'primary',
        'secondary',
        'tertiary',
        'success',
        'warning',
        'error',
        'neutral',
      ],
      table: { category: 'Appearance' },
    },
    size: {
      control: 'select',
      options: ['xs', 'sm', 'md', 'lg', 'xl'],
      table: { category: 'Appearance' },
    },
    scrollable: { control: 'boolean', table: { category: 'Behavior' } },
    lazy: { control: 'boolean', table: { category: 'Behavior' } },
    items: { control: 'object', table: { category: 'Content' } },
    onTabChange: { action: 'tabChanged', table: { category: 'Events' } },
  },
};

export default meta;
type Story = StoryObj<typeof MagicTabs>;

/**
 * Default primary horizontal tabs with interactive tab switching test.
 */
export const Default: Story = {
  args: {
    testId: 'story-tabs',
  },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const activityTab = canvas.getByRole('tab', { name: /Activity/ });
    await userEvent.click(activityTab);
    await expect(args.onTabChange).toHaveBeenCalledWith(
      'activity',
      SAMPLE_TABS[1]
    );
    await expect(activityTab).toHaveAttribute('aria-selected', 'true');
  },
};

/**
 * Vertical secondary tabs with custom panel renderer.
 */
export const VerticalSecondary: Story = {
  args: {
    orientation: 'vertical',
    variant: 'secondary',
    color: 'secondary',
  },
  render: (args) => (
    <MagicTabs
      {...args}
      renderPanel={(item) => (
        <View style={{ gap: 4 }}>
          <Text style={{ fontWeight: '600', fontSize: 16 }}>{item.label}</Text>
          <Text style={{ fontSize: 14, color: '#44474e' }}>{item.content}</Text>
        </View>
      )}
    />
  ),
};

/**
 * Size scale (`sm`, `md`, `lg`) and semantic color intents for tabs.
 */
export const SizesAndColors: Story = {
  render: () => (
    <View style={{ gap: 16 }}>
      <MagicTabs size="sm" color="primary" items={SAMPLE_TABS.slice(0, 2)} />
      <MagicTabs size="lg" color="tertiary" variant="secondary" items={SAMPLE_TABS.slice(0, 2)} />
    </View>
  ),
};

/**
 * Disabled tab strip preventing tab selection.
 */
export const DisabledAndLoading: Story = {
  render: () => (
    <MagicTabs
      items={SAMPLE_TABS.map((tab) => ({ ...tab, disabled: true }))}
      defaultActiveTabId="overview"
    />
  ),
};

/**
 * Edge cases: empty tab list and scrollable overflow strip with many tabs.
 */
export const ErrorAndEdgeCases: Story = {
  render: () => (
    <View style={{ gap: 16, maxWidth: 420 }}>
      <MagicTabs items={[]} />
      <MagicTabs
        scrollable
        color="error"
        items={[
          { id: 't1', label: 'Incidents', badgeContent: 9, content: 'Active error alerts.' },
          { id: 't2', label: 'Diagnostics', content: 'Stack traces and logs.' },
          { id: 't3', label: 'Performance', content: 'Latency metrics.' },
          { id: 't4', label: 'Compliance', content: 'Audit trails.' },
          { id: 't5', label: 'Governance', content: 'Policy rules.' },
        ]}
      />
    </View>
  ),
};

/**
 * Custom composition pairing icons, badge counters, and custom panel rendering.
 */
export const CustomSlotsAndComposition: Story = {
  render: () => (
    <MagicTabs
      items={SAMPLE_TABS}
      color="tertiary"
      renderPanel={(item) => (
        <View style={{ padding: 12, borderRadius: 8, backgroundColor: '#f3f4f8', gap: 4 }}>
          <Text style={{ fontWeight: '700' }}>{`Section: ${item.label}`}</Text>
          <Text>{item.content}</Text>
        </View>
      )}
    />
  ),
};

/**
 * Tabs rendered inside a dark Material 3 palette.
 */
export const DarkTheme: Story = {
  render: () => (
    <MagicPaperProvider palette="dark-theme">
      <View style={{ backgroundColor: '#121410', padding: 16, borderRadius: 12 }}>
        <MagicTabs items={SAMPLE_TABS} color="primary" />
      </View>
    </MagicPaperProvider>
  ),
};
