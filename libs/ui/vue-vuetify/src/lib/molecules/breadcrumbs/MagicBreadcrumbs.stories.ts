import { computed, ref } from 'vue';
import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { expect, fn, userEvent, within } from 'storybook/test';
import type { BreadcrumbItem } from '@mono-magic/atomic-design-interfaces';
import MagicButton from '../../atoms/button/MagicButton.vue';
import MagicBreadcrumbs from './MagicBreadcrumbs.vue';

const ITEMS: readonly BreadcrumbItem[] = [
  { id: 'home', label: 'Home', href: '#/', icon: 'home' },
  { id: 'ui', label: 'UI', href: '#/ui' },
  { id: 'molecules', label: 'Molecules', href: '#/ui/molecules' },
  { id: 'current', label: 'Breadcrumbs', current: true },
];

const DEEP_ITEMS: readonly BreadcrumbItem[] = [
  { id: 'root', label: 'Workspace', href: '#/', icon: 'folder-home-outline' },
  { id: 'libs', label: 'libs', href: '#/libs' },
  { id: 'ui', label: 'ui', href: '#/libs/ui' },
  { id: 'vue', label: 'vue-vuetify', href: '#/libs/ui/vue-vuetify' },
  { id: 'molecules', label: 'molecules', href: '#/libs/ui/vue-vuetify/molecules' },
  { id: 'leaf', label: 'MagicBreadcrumbs.vue', icon: 'vuejs', current: true },
];

/**
 * `MagicBreadcrumbs` renders an accessible `<nav aria-label="Breadcrumb"><ol>` hierarchy
 * enhanced with Vuetify 3 `v-icon` glyphs, customizable separators, automatic ellipsis
 * truncation (`maxItems`), and polymorphic link/button navigation.
 *
 * - **Truncation**: Collapses middle segments into `&hellip;` when `items.length > maxItems`.
 * - **Accessibility**: Marks the active route with `aria-current="page"` and hides visual separators via `aria-hidden="true"`.
 * - **References**:
 *   - [Material 3 Navigation Guidelines](https://m3.material.io/components/navigation-bar/overview)
 *   - [Vuetify 3 Breadcrumbs (`v-breadcrumbs`)](https://vuetifyjs.com/en/components/breadcrumbs/)
 */
const meta: Meta<typeof MagicBreadcrumbs> = {
  title: 'Molecules/Breadcrumbs',
  component: MagicBreadcrumbs,
  tags: ['autodocs', 'snapshot'],
  parameters: {
    docs: {
      description: {
        component:
          '`MagicBreadcrumbs` provides semantic hierarchical trail navigation with Vuetify 3 `v-icon` support, configurable separators, `maxItems` ellipsis collapsing, and per-item or whole-trail disabled states.',
      },
    },
  },
  argTypes: {
    items: {
      control: 'object',
      description: 'Ordered trail of `BreadcrumbItem` descriptors (`id`, `label`, `href`, `icon`, `disabled`, `current`).',
      table: { category: 'Content' },
    },
    separator: {
      control: 'text',
      description: 'Visual delimiter character or string rendered between breadcrumb items.',
      table: { category: 'Content' },
    },
    color: {
      control: 'select',
      options: ['primary', 'secondary', 'tertiary', 'success', 'warning', 'error', 'neutral'],
      description: 'Semantic Material 3 link palette applied to interactive ancestor items.',
      table: { category: 'Appearance' },
    },
    size: {
      control: 'select',
      options: ['xs', 'sm', 'md', 'lg', 'xl'],
      description: 'Standardized atomic size token.',
      table: { category: 'Appearance' },
    },
    maxItems: {
      control: 'number',
      description: 'Maximum visible crumbs before middle items collapse into an ellipsis.',
      table: { category: 'Behavior' },
    },
    itemsBeforeCollapse: {
      control: 'number',
      description: 'Number of leading crumbs kept visible before the ellipsis.',
      table: { category: 'Behavior' },
    },
    itemsAfterCollapse: {
      control: 'number',
      description: 'Number of trailing crumbs kept visible after the ellipsis.',
      table: { category: 'Behavior' },
    },
    disabled: {
      control: 'boolean',
      description: 'Disables click navigation across the entire breadcrumb trail.',
      table: { category: 'State' },
    },
    id: {
      control: 'text',
      description: 'Optional DOM element `id` on the `<nav>` landmark.',
      table: { category: 'Accessibility' },
    },
    testId: {
      control: 'text',
      description: 'Deterministic `data-testid` selector.',
      table: { category: 'Accessibility' },
    },
    ariaLabel: {
      control: 'text',
      description: 'Accessible label for the `<nav>` landmark (defaults to `"Breadcrumb"`).',
      table: { category: 'Accessibility' },
    },
    onItemClick: {
      action: 'itemClick',
      description: 'Emitted with the clicked `BreadcrumbItem` when a non-current, enabled crumb is activated.',
      table: { category: 'Events' },
    },
  },
  args: {
    items: ITEMS,
    separator: '/',
    color: 'primary',
    size: 'md',
    disabled: false,
    onItemClick: fn(),
  },
};

export default meta;
type Story = StoryObj<typeof meta>;

/**
 * Interactive playground bound to Storybook Controls verifying ancestor click emission.
 */
export const Default: Story = {
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByText('Home'));
    await expect(args.onItemClick).toHaveBeenCalled();
  },
};

/**
 * Side-by-side comparison of standard slash trails, chevron separators, icon-enriched crumbs,
 * and `maxItems` ellipsis collapsing.
 */
export const Variants: Story = {
  render: () => ({
    components: { MagicBreadcrumbs },
    setup: () => ({ items: ITEMS, deepItems: DEEP_ITEMS }),
    template: `
      <div class="d-flex flex-column ga-4">
        <MagicBreadcrumbs :items="items" separator="/" />
        <MagicBreadcrumbs :items="items" separator="›" />
        <MagicBreadcrumbs :items="deepItems" :max-items="3" :items-before-collapse="1" :items-after-collapse="2" separator="›" />
      </div>
    `,
  }),
};

/**
 * Exercises semantic `ColorIntent` link palettes and `AtomicSize` presets.
 */
export const SizesAndColors: Story = {
  render: () => ({
    components: { MagicBreadcrumbs },
    setup: () => ({ items: ITEMS }),
    template: `
      <div class="d-flex flex-column ga-3">
        <MagicBreadcrumbs :items="items" color="primary" size="sm" />
        <MagicBreadcrumbs :items="items" color="secondary" size="md" />
        <MagicBreadcrumbs :items="items" color="tertiary" size="lg" />
        <MagicBreadcrumbs :items="items" color="neutral" size="xl" />
      </div>
    `,
  }),
};

/**
 * Stateful interactive drill-down/up trail where clicking any ancestor updates the active route.
 */
export const InteractiveStates: Story = {
  render: () => ({
    components: { MagicBreadcrumbs, MagicButton },
    setup() {
      const segments = ['Catalog', 'Frameworks', 'Vue 3', 'Molecules', 'Breadcrumbs'];
      const activeDepth = ref(segments.length - 1);
      const dynamicItems = computed<BreadcrumbItem[]>(() =>
        segments.slice(0, activeDepth.value + 1).map((label, idx) => ({
          id: `seg-${idx}`,
          label,
          icon: idx === 0 ? 'compass-outline' : undefined,
          current: idx === activeDepth.value,
        })),
      );
      const onNavigate = (item: BreadcrumbItem) => {
        const idx = Number(item.id.replace('seg-', ''));
        if (!Number.isNaN(idx)) activeDepth.value = idx;
      };
      const resetTrail = () => {
        activeDepth.value = segments.length - 1;
      };
      return { dynamicItems, activeDepth, segments, onNavigate, resetTrail };
    },
    template: `
      <div class="d-flex flex-column ga-3 align-start">
        <MagicBreadcrumbs :items="dynamicItems" separator="›" @item-click="onNavigate" />
        <div class="d-flex align-center ga-3">
          <span class="text-caption text-medium-emphasis">Current page: {{ segments[activeDepth] }}</span>
          <MagicButton
            v-if="activeDepth < segments.length - 1"
            label="Restore Full Trail"
            size="xs"
            variant="tonal"
            @click="resetTrail"
          />
        </div>
      </div>
    `,
  }),
};

/**
 * Showcases whole-trail `disabled` state alongside individual restricted ancestor crumbs.
 */
export const DisabledAndLoading: Story = {
  render: () => ({
    components: { MagicBreadcrumbs },
    setup: () => ({
      items: ITEMS,
      partiallyDisabled: [
        { id: 'org', label: 'Organization', icon: 'domain' },
        { id: 'admin', label: 'Restricted Admin', disabled: true, icon: 'lock-outline' },
        { id: 'audit', label: 'Audit Log', current: true },
      ] as BreadcrumbItem[],
    }),
    template: `
      <div class="d-flex flex-column ga-3">
        <MagicBreadcrumbs :items="items" disabled aria-label="Disabled breadcrumb trail" />
        <MagicBreadcrumbs :items="partiallyDisabled" separator="/" aria-label="Partially restricted breadcrumb trail" />
      </div>
    `,
  }),
};

/**
 * Exercises empty `items`, single root-only item, and long wrapping path segments.
 */
export const ErrorAndEdgeCases: Story = {
  render: () => ({
    components: { MagicBreadcrumbs },
    setup: () => ({
      emptyItems: [] as BreadcrumbItem[],
      singleItem: [{ id: 'only', label: 'Root Dashboard', icon: 'home', current: true }] as BreadcrumbItem[],
      longItems: [
        { id: 'l1', label: 'Enterprise Multi-Region Cloud Infrastructure' },
        { id: 'l2', label: 'Observability & Distributed Tracing Pipelines' },
        { id: 'l3', label: 'Real-Time Anomaly Detection Rules', current: true },
      ] as BreadcrumbItem[],
    }),
    template: `
      <div class="d-flex flex-column ga-3" style="max-width: 440px;">
        <MagicBreadcrumbs :items="emptyItems" aria-label="Empty breadcrumb" />
        <MagicBreadcrumbs :items="singleItem" aria-label="Single item breadcrumb" />
        <MagicBreadcrumbs :items="longItems" separator="/" aria-label="Wrapping breadcrumb" />
      </div>
    `,
  }),
};

/**
 * Demonstrates composing `MagicBreadcrumbs` inside an application page header bar with custom arrow separators and trailing actions.
 */
export const CustomSlotsAndComposition: Story = {
  render: () => ({
    components: { MagicBreadcrumbs, MagicButton },
    setup: () => ({ deepItems: DEEP_ITEMS }),
    template: `
      <div class="d-flex flex-wrap align-center justify-space-between ga-3 pa-3 rounded border">
        <MagicBreadcrumbs :items="deepItems" :max-items="4" separator="→" color="secondary" />
        <MagicButton label="Copy Path" size="xs" variant="outlined" leading-icon="content-copy" />
      </div>
    `,
  }),
};

/**
 * Verifies link contrast, separator emphasis, and active page weight under the dark theme palette.
 */
export const DarkTheme: Story = {
  globals: { theme: 'dark-theme' },
  render: () => ({
    components: { MagicBreadcrumbs },
    setup: () => ({ items: ITEMS, deepItems: DEEP_ITEMS }),
    template: `
      <div class="d-flex flex-column ga-3">
        <MagicBreadcrumbs :items="items" color="primary" separator="/" />
        <MagicBreadcrumbs :items="deepItems" :max-items="4" color="secondary" separator="›" />
      </div>
    `,
  }),
};
