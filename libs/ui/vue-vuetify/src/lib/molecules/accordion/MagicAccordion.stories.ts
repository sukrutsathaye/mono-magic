import { ref } from 'vue';
import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { expect, fn, userEvent, within } from 'storybook/test';
import type { AccordionItem } from '@mono-magic/atomic-design-interfaces';
import MagicButton from '../../atoms/button/MagicButton.vue';
import MagicAccordion from './MagicAccordion.vue';

const ITEMS: readonly AccordionItem[] = [
  {
    id: 'overview',
    title: 'Architecture',
    summary: 'Atomic Design',
    icon: 'layers-outline',
    content: 'Follows bottom-up tiers.',
    expanded: true,
  },
  {
    id: 'testing',
    title: 'Testing',
    summary: 'Vitest + Playwright',
    icon: 'check-decagram-outline',
    content: '80% coverage + visual baselines.',
  },
  {
    id: 'locked',
    title: 'Archived',
    summary: 'Read-only',
    icon: 'lock-outline',
    content: 'Disabled panel.',
    disabled: true,
  },
];

/**
 * `MagicAccordion` wraps Vuetify 3's `v-expansion-panels`, `v-expansion-panel`,
 * `v-expansion-panel-title`, `v-expansion-panel-text`, and `v-icon` to deliver
 * single- or multi-expandable collapsible disclosure sections.
 *
 * - **Appearances**: `outlined` (`default` flush stack) and `raised` (`popout` elevated cards).
 * - **State Management**: Supports uncontrolled (`defaultExpandedIds` / item `expanded`) and controlled (`v-model` / `v-model:expandedIds`) expansion.
 * - **Custom Projection**: Scoped `#panel="{ item }"` slot overrides body rendering per section.
 * - **References**:
 *   - [Material 3 Lists & Disclosure](https://m3.material.io/components/lists/overview)
 *   - [Vuetify 3 Expansion Panels (`v-expansion-panels`)](https://vuetifyjs.com/en/components/expansion-panels/)
 */
const meta: Meta<typeof MagicAccordion> = {
  title: 'Molecules/Accordion',
  component: MagicAccordion,
  tags: ['autodocs', 'snapshot'],
  parameters: {
    docs: {
      description: {
        component:
          '`MagicAccordion` organizes related disclosure sections on top of Vuetify 3 `v-expansion-panels` with leading MDI icons, optional header summaries, per-item disabled states, and two-way `v-model` / `v-model:expandedIds` synchronization.',
      },
    },
  },
  argTypes: {
    items: {
      control: 'object',
      description: 'Ordered collection of collapsible `AccordionItem` descriptors (`id`, `title`, `summary`, `content`, `icon`, `expanded`, `disabled`).',
      table: { category: 'Content' },
    },
    appearance: {
      control: 'select',
      options: ['outlined', 'raised'],
      description: 'Surface emphasis preset mapped to Vuetify `default` (`outlined`) or `popout` (`raised`) panels.',
      table: { category: 'Appearance' },
    },
    size: {
      control: 'select',
      options: ['xs', 'sm', 'md', 'lg', 'xl'],
      description: 'Standardized atomic size token.',
      table: { category: 'Appearance' },
    },
    multiple: {
      control: 'boolean',
      description: 'Allows multiple accordion panels to remain expanded simultaneously.',
      table: { category: 'Behavior' },
    },
    expandedIds: {
      control: 'object',
      description: 'Controlled list of expanded panel IDs (`v-model:expandedIds`).',
      table: { category: 'State' },
    },
    defaultExpandedIds: {
      control: 'object',
      description: 'Initial expanded panel IDs when operating in uncontrolled mode.',
      table: { category: 'State' },
    },
    modelValue: {
      control: 'object',
      description: 'Two-way `v-model` alias for `expandedIds`.',
      table: { category: 'State' },
    },
    id: {
      control: 'text',
      description: 'Optional root DOM element `id`.',
      table: { category: 'Accessibility' },
    },
    testId: {
      control: 'text',
      description: 'Deterministic `data-testid` attribute for automated testing.',
      table: { category: 'Accessibility' },
    },
    ariaLabel: {
      control: 'text',
      description: 'Accessible `aria-label` applied to the expansion panel group.',
      table: { category: 'Accessibility' },
    },
    onChange: {
      action: 'change',
      description: 'Emitted with the updated array of expanded panel IDs when a panel toggles.',
      table: { category: 'Events' },
    },
    'onUpdate:expandedIds': {
      action: 'update:expandedIds',
      description: 'Emitted to synchronize `v-model:expandedIds`.',
      table: { category: 'Events' },
    },
    'onUpdate:modelValue': {
      action: 'update:modelValue',
      description: 'Emitted to synchronize standard `v-model`.',
      table: { category: 'Events' },
    },
    panel: {
      control: false,
      description: 'Scoped slot (`{ item }`) overriding the body content of each expansion panel.',
      table: { category: 'Slots' },
    },
  },
  args: {
    items: ITEMS,
    appearance: 'outlined',
    multiple: false,
    size: 'md',
    onChange: fn(),
    'onUpdate:expandedIds': fn(),
    'onUpdate:modelValue': fn(),
  },
};

export default meta;
type Story = StoryObj<typeof meta>;

/**
 * Interactive playground bound to Storybook Controls with automated panel toggle verification.
 */
export const Default: Story = {
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByText('Testing'));
    await expect(canvas.getByText('80% coverage + visual baselines.')).toBeTruthy();
    await expect(args.onChange).toHaveBeenCalled();
  },
};

/**
 * Side-by-side comparison of `outlined` (`default`) vs `raised` (`popout`) appearances
 * and single vs `multiple` expansion modes.
 */
export const Variants: Story = {
  render: () => ({
    components: { MagicAccordion },
    setup: () => ({ items: ITEMS }),
    template: `
      <div class="d-flex flex-column ga-6">
        <div>
          <div class="text-caption text-medium-emphasis mb-2">Outlined (Single Expansion)</div>
          <MagicAccordion appearance="outlined" :items="items" />
        </div>
        <div>
          <div class="text-caption text-medium-emphasis mb-2">Raised / Popout (Multiple Expansion)</div>
          <MagicAccordion
            appearance="raised"
            multiple
            :default-expanded-ids="['overview', 'testing']"
            :items="items"
          />
        </div>
      </div>
    `,
  }),
};

/**
 * Demonstrates `AtomicSize` scale configurations (`xs` through `xl`) with leading icons and summaries.
 */
export const SizesAndColors: Story = {
  render: () => ({
    components: { MagicAccordion },
    setup: () => ({
      compactItems: [
        { id: 'xs-1', title: 'Compact XS Section', summary: 'xs', icon: 'tune', content: 'Dense metadata panel.', expanded: true },
        { id: 'xs-2', title: 'Secondary XS Section', summary: 'sm', icon: 'information-outline', content: 'Compact details.' },
      ],
      spaciousItems: [
        { id: 'xl-1', title: 'Spacious XL Section', summary: 'xl', icon: 'rocket-launch-outline', content: 'Expanded editorial guidance.', expanded: true },
        { id: 'xl-2', title: 'Release Checklist', summary: 'Ready', icon: 'shield-check-outline', content: 'All gates verified.' },
      ],
    }),
    template: `
      <div class="d-flex flex-column ga-5">
        <MagicAccordion size="xs" appearance="outlined" :items="compactItems" />
        <MagicAccordion size="md" appearance="outlined" :items="compactItems" />
        <MagicAccordion size="xl" appearance="raised" :items="spaciousItems" />
      </div>
    `,
  }),
};

/**
 * Stateful `v-model` demonstration with external Expand All / Collapse All controls
 * and live expanded ID tracking.
 */
export const InteractiveStates: Story = {
  render: () => ({
    components: { MagicAccordion, MagicButton },
    setup() {
      const interactiveItems: AccordionItem[] = [
        { id: 'schema', title: '1. Protobuf Contracts', summary: 'buf', content: 'Define wire DTOs first.' },
        { id: 'ui', title: '2. Polyglot UI', summary: '6 frameworks', content: 'Implement 1:1 parity across UI libraries.' },
        { id: 'qa', title: '3. Visual Baselines', summary: 'Playwright', content: 'Capture deterministic snapshots.' },
      ];
      const expanded = ref<string[]>(['schema']);
      const expandAll = () => {
        expanded.value = interactiveItems.map((i) => i.id);
      };
      const collapseAll = () => {
        expanded.value = [];
      };
      return { interactiveItems, expanded, expandAll, collapseAll };
    },
    template: `
      <div class="d-flex flex-column ga-3">
        <div class="d-flex flex-wrap ga-2 align-center">
          <MagicButton label="Expand All" size="sm" variant="tonal" @click="expandAll" />
          <MagicButton label="Collapse All" size="sm" variant="outlined" color="secondary" @click="collapseAll" />
          <span class="text-caption text-medium-emphasis ms-2">
            Active IDs: {{ expanded.length ? expanded.join(', ') : 'none' }}
          </span>
        </div>
        <MagicAccordion v-model="expanded" multiple :items="interactiveItems" />
      </div>
    `,
  }),
};

/**
 * Showcases individual locked items alongside a completely disabled accordion group.
 */
export const DisabledAndLoading: Story = {
  render: () => ({
    components: { MagicAccordion },
    setup: () => ({
      lockedItems: [
        { id: 'd1', title: 'Locked Compliance Audit', summary: 'Syncing...', icon: 'sync', content: 'Unavailable while report generates.', disabled: true },
        { id: 'd2', title: 'Archived Milestone', summary: 'Read-only', icon: 'archive-lock-outline', content: 'Historical record.', disabled: true },
      ],
    }),
    template: `
      <MagicAccordion :items="lockedItems" aria-label="Disabled accordion sections" />
    `,
  }),
};

/**
 * Exercises empty `items` array handling alongside long wrapping header titles and rich multi-line content.
 */
export const ErrorAndEdgeCases: Story = {
  render: () => ({
    components: { MagicAccordion },
    setup: () => ({
      emptyItems: [] as AccordionItem[],
      longItems: [
        {
          id: 'overflow',
          title: 'Extremely Long Localization Accordion Header Title Testing Flex Wrapping Without Breaking Icon Alignment',
          summary: 'Overflow check',
          icon: 'alert-circle-outline',
          content:
            'Long multi-sentence disclosure copy verifying that Vuetify expansion panel text wraps cleanly inside narrow viewports without horizontal scrollbars.',
          expanded: true,
        },
      ],
    }),
    template: `
      <div class="d-flex flex-column ga-4" style="max-width: 440px;">
        <MagicAccordion :items="emptyItems" aria-label="Empty accordion" />
        <MagicAccordion :items="longItems" />
      </div>
    `,
  }),
};

/**
 * Demonstrates custom body rendering via the scoped `#panel="{ item }"` slot.
 */
export const CustomSlotsAndComposition: Story = {
  render: () => ({
    components: { MagicAccordion, MagicButton },
    setup: () => ({ items: ITEMS.slice(0, 2) }),
    template: `
      <MagicAccordion :items="items" multiple :default-expanded-ids="['overview']">
        <template #panel="{ item }">
          <div class="d-flex flex-column ga-2 py-1">
            <div>
              <strong>Custom Slot ({{ item.summary }}):</strong> {{ item.content }}
            </div>
            <div>
              <MagicButton label="Open Runbook" size="xs" variant="tonal" trailing-icon="open-in-new" />
            </div>
          </div>
        </template>
      </MagicAccordion>
    `,
  }),
};

/**
 * Verifies contrast, divider borders, and popout elevation under the dark theme palette.
 */
export const DarkTheme: Story = {
  globals: { theme: 'dark-theme' },
  render: () => ({
    components: { MagicAccordion },
    setup: () => ({ items: ITEMS }),
    template: `
      <div class="d-flex flex-column ga-5">
        <MagicAccordion appearance="outlined" :items="items" />
        <MagicAccordion appearance="raised" :items="items" />
      </div>
    `,
  }),
};
