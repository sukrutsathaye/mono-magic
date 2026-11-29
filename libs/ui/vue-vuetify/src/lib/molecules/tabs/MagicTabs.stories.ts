import { ref, watch } from 'vue';
import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { expect, fn, userEvent, within } from 'storybook/test';
import type { TabItem } from '@mono-magic/atomic-design-interfaces';
import MagicButton from '../../atoms/button/MagicButton.vue';
import MagicTabs from './MagicTabs.vue';

const ITEMS: TabItem[] = [
  { id: 'overview', label: 'Overview', content: 'Overview tab panel', badgeContent: 4 },
  { id: 'api', label: 'API', content: 'API reference panel', icon: 'code' },
  { id: 'disabled', label: 'Disabled', content: 'Locked', disabled: true },
];

/**
 * `MagicTabs` pairs Vuetify 3's `v-tabs` (`v-tab`, `v-icon`, inline `v-badge`) with
 * `v-window` / `v-window-item` content panels across horizontal and vertical layouts.
 *
 * - **Vuetify Primitives**: `v-tabs`, `v-tab`, `v-window`, `v-window-item`, `v-icon`, `v-badge`.
 * - **Two-Way Binding**: Supports both `v-model` (`modelValue`) and `v-model:activeTabId`.
 * - **Custom Panels**: Scoped `#panel="{ item }"` slot for rich per-tab Vue templates.
 * - **References**:
 *   - [Material 3 Tabs](https://m3.material.io/components/tabs/overview)
 *   - [Vuetify 3 Tabs (`v-tabs`)](https://vuetifyjs.com/en/components/tabs/)
 */
const meta: Meta<typeof MagicTabs> = {
  title: 'Molecules/Tabs',
  component: MagicTabs,
  tags: ['autodocs', 'snapshot'],
  parameters: {
    docs: {
      description: {
        component:
          '`MagicTabs` coordinates Vuetify 3 `v-tabs` navigation headers and `v-window` content panels with automatic fallback to the first enabled tab, inline count badges, MDI icons, scrollable arrows, and custom `#panel` slots.',
      },
    },
  },
  argTypes: {
    items: {
      control: 'object',
      description: 'Ordered array of `TabItem` definitions (required).',
      table: { category: 'Content' },
    },
    variant: {
      control: 'select',
      options: ['primary', 'secondary'],
      description: 'Material 3 tab hierarchy variant.',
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
      description: 'Semantic Material 3 active tab & indicator color.',
      table: { category: 'Appearance' },
    },
    size: {
      control: 'select',
      options: ['xs', 'sm', 'md', 'lg', 'xl'],
      description: 'Atomic density preset mapped to `v-tabs` density.',
      table: { category: 'Appearance' },
    },
    orientation: {
      control: 'select',
      options: ['horizontal', 'vertical'],
      description: 'Tab strip layout direction (`horizontal` or `vertical`).',
      table: { category: 'Layout' },
    },
    activeTabId: {
      control: 'text',
      description: 'Controlled active tab identifier (`v-model:activeTabId`).',
      table: { category: 'State' },
    },
    defaultActiveTabId: {
      control: 'text',
      description: 'Initial active tab identifier when uncontrolled.',
      table: { category: 'State' },
    },
    modelValue: {
      control: 'text',
      description: 'Two-way `v-model` alias for `activeTabId`.',
      table: { category: 'State' },
    },
    scrollable: {
      control: 'boolean',
      description: 'Displays pagination arrows when tabs overflow horizontally.',
      table: { category: 'Behavior' },
    },
    lazy: {
      control: 'boolean',
      description: 'Defers tab content rendering when supported.',
      table: { category: 'Behavior' },
    },
    id: {
      control: 'text',
      description: 'Optional DOM `id` attribute.',
      table: { category: 'Accessibility' },
    },
    testId: {
      control: 'text',
      description: 'Deterministic `data-testid` selector.',
      table: { category: 'Accessibility' },
    },
    ariaLabel: {
      control: 'text',
      description: 'Accessible label for the tabs container.',
      table: { category: 'Accessibility' },
    },
    onChange: {
      action: 'change',
      description: 'Emitted with the newly selected `tabId` when the active tab changes.',
      table: { category: 'Events' },
    },
    panel: {
      control: false,
      description: 'Scoped slot (`{ item }`) overriding the default text content inside `v-window-item`.',
      table: { category: 'Slots' },
    },
  },
  args: {
    items: ITEMS,
    defaultActiveTabId: 'overview',
    orientation: 'horizontal',
    variant: 'primary',
    scrollable: false,
    lazy: false,
    color: 'primary',
    size: 'md',
    onChange: fn(),
  },
};

export default meta;
type Story = StoryObj<typeof meta>;

/**
 * Reactive `v-model` playground verifying tab switching and `v-window` panel updates.
 */
export const Default: Story = {
  render: (args) => ({
    components: { MagicTabs },
    setup() {
      const active = ref<string>(args.activeTabId ?? args.defaultActiveTabId ?? 'overview');
      watch(
        () => args.activeTabId,
        (next) => {
          if (next !== undefined) active.value = next;
        },
      );
      return { args, active };
    },
    template: `<MagicTabs v-bind="args" v-model="active" />`,
  }),
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('tab', { name: /API/i }));
    await expect(canvas.getByText('API reference panel')).toBeTruthy();
    await expect(args.onChange).toHaveBeenCalledWith('api');
  },
};

/**
 * Compares `horizontal` vs `vertical` orientations alongside leading icons and inline badges.
 */
export const Variants: Story = {
  render: () => ({
    components: { MagicTabs },
    setup: () => ({
      items: [
        { id: 'overview', label: 'Overview', icon: 'dashboard', badgeContent: 4, content: 'Horizontal / vertical overview metrics.' },
        { id: 'api', label: 'Props & Emits', icon: 'code', content: 'Full TypeScript contract details.' },
        { id: 'a11y', label: 'Accessibility', icon: 'verified', badgeContent: 'AA', content: 'WCAG 2.2 keyboard & ARIA checks.' },
      ] as TabItem[],
    }),
    template: `
      <div class="d-flex flex-column ga-6">
        <MagicTabs orientation="horizontal" :items="items" />
        <MagicTabs orientation="vertical" color="secondary" :items="items" />
      </div>
    `,
  }),
};

/**
 * Exercises compact-to-spacious `AtomicSize` presets and semantic `ColorIntent` indicators.
 */
export const SizesAndColors: Story = {
  render: () => ({
    components: { MagicTabs },
    setup: () => ({ items: ITEMS.slice(0, 2) }),
    template: `
      <div class="d-flex flex-column ga-5">
        <MagicTabs size="xs" color="primary" :items="items" />
        <MagicTabs size="md" color="tertiary" :items="items" />
        <MagicTabs size="xl" color="success" :items="items" />
      </div>
    `,
  }),
};

/**
 * Stateful controlled tab switcher with external jump buttons and active tab state readout.
 */
export const InteractiveStates: Story = {
  render: () => ({
    components: { MagicTabs, MagicButton },
    setup() {
      const activeTab = ref('tokens');
      const tabs: TabItem[] = [
        { id: 'tokens', label: 'Tokens', icon: 'palette', content: 'Material 3 color & typography tokens.' },
        { id: 'stories', label: 'Stories', icon: 'auto_stories', badgeContent: 8, content: '8 canonical interactive stories.' },
        { id: 'tests', label: 'Specs', icon: 'check_circle', content: 'Vitest unit & Playwright visual specs.' },
      ];
      return { activeTab, tabs };
    },
    template: `
      <div class="d-flex flex-column ga-3">
        <div class="d-flex flex-wrap align-center ga-2">
          <MagicButton label="Jump to Stories" size="xs" variant="tonal" @click="activeTab = 'stories'" />
          <MagicButton label="Jump to Specs" size="xs" variant="outlined" color="secondary" @click="activeTab = 'tests'" />
          <span class="text-caption text-medium-emphasis">Active tab ID: <strong>{{ activeTab }}</strong></span>
        </div>
        <MagicTabs v-model="activeTab" :items="tabs" />
      </div>
    `,
  }),
};

/**
 * Demonstrates disabled/locked tabs and automatic selection of the first enabled tab.
 */
export const DisabledAndLoading: Story = {
  render: () => ({
    components: { MagicTabs },
    setup: () => ({
      items: [
        { id: 'locked-first', label: 'Restricted (Locked)', disabled: true, content: 'Hidden' },
        { id: 'public', label: 'Public Summary', content: 'Automatically selected first enabled tab.' },
        { id: 'billing', label: 'Billing (Admin Only)', disabled: true, content: 'Hidden' },
      ] as TabItem[],
    }),
    template: `<MagicTabs :items="items" />`,
  }),
};

/**
 * Exercises single-tab edge case and `scrollable` overflow strip with many long tab labels.
 */
export const ErrorAndEdgeCases: Story = {
  render: () => ({
    components: { MagicTabs },
    setup: () => ({
      singleTab: [{ id: 'only', label: 'Single Tab', content: 'Standalone single-panel view.' }] as TabItem[],
      manyTabs: Array.from({ length: 7 }, (_, i) => ({
        id: `region-${i + 1}`,
        label: `Deployment Region #${i + 1}`,
        content: `Telemetry panel for region #${i + 1}.`,
      })) as TabItem[],
    }),
    template: `
      <div class="d-flex flex-column ga-6" style="max-width: 480px;">
        <MagicTabs :items="singleTab" />
        <MagicTabs :items="manyTabs" scrollable color="warning" />
      </div>
    `,
  }),
};

/**
 * Demonstrates the `#panel="{ item }"` scoped slot rendering custom structured content per tab.
 */
export const CustomSlotsAndComposition: Story = {
  render: () => ({
    components: { MagicTabs },
    setup: () => ({
      items: [
        { id: 'react', label: 'React + MUI', badgeContent: '96%' },
        { id: 'vue', label: 'Vue + Vuetify', badgeContent: '93%' },
      ] as TabItem[],
    }),
    template: `
      <MagicTabs :items="items" color="primary">
        <template #panel="{ item }">
          <div class="pa-4 border rounded d-flex justify-space-between align-center">
            <div>
              <div class="text-subtitle-2 font-weight-bold">{{ item.label }} Adapter</div>
              <div class="text-caption text-medium-emphasis">Custom #panel scoped slot content</div>
            </div>
            <span class="text-body-2 font-weight-bold">Coverage: {{ item.badgeContent }}</span>
          </div>
        </template>
      </MagicTabs>
    `,
  }),
};

/**
 * Verifies tab indicator, icon, and inline badge contrast under the dark theme palette.
 */
export const DarkTheme: Story = {
  globals: { theme: 'dark-theme' },
  render: () => ({
    components: { MagicTabs },
    setup: () => ({ items: ITEMS }),
    template: `
      <div class="d-flex flex-column ga-5">
        <MagicTabs :items="items" color="primary" />
        <MagicTabs :items="items" orientation="vertical" color="secondary" />
      </div>
    `,
  }),
};
