import { ref } from 'vue';
import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { expect, fn, userEvent, within } from 'storybook/test';
import type { ChipItem } from '@mono-magic/atomic-design-interfaces';
import MagicChip from './MagicChip.vue';

const AVATAR_SVG_ALICE =
  "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='40' height='40'><rect width='40' height='40' fill='%236750A4'/><text x='50%25' y='55%25' dominant-baseline='middle' text-anchor='middle' fill='white' font-family='sans-serif' font-size='16'>AL</text></svg>";

const AVATAR_SVG_BEN =
  "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='40' height='40'><rect width='40' height='40' fill='%23006A60'/><text x='50%25' y='55%25' dominant-baseline='middle' text-anchor='middle' fill='white' font-family='sans-serif' font-size='16'>BN</text></svg>";

/**
 * `MagicChip` unifies Vuetify 3's `v-chip` and `v-chip-group` across standalone assist/status
 * pills, single/multi-select filter chip groups, inline tag-creation inputs, and drag-and-drop
 * reorderable chip lists.
 *
 * - **Variants**: `basic`, `selectable` (`v-chip-group` filter), `input` (tag entry), `draggable`.
 * - **Modes**: Standalone single chip (`label` / default slot) or collection mode (`chips` array).
 * - **Orientations & Sizes**: `horizontal` / `vertical` layout and `xs`..`xl` atomic sizes.
 * - **References**:
 *   - [Material 3 Chips](https://m3.material.io/components/chips/overview)
 *   - [Vuetify 3 Chips (`v-chip`)](https://vuetifyjs.com/en/components/chips/)
 *   - [Vuetify 3 Chip Groups (`v-chip-group`)](https://vuetifyjs.com/en/components/chip-groups/)
 */
const meta: Meta<typeof MagicChip> = {
  title: 'Atoms/Chip',
  component: MagicChip,
  tags: ['autodocs', 'snapshot'],
  parameters: {
    docs: {
      description: {
        component:
          '`MagicChip` wraps Vuetify 3 `v-chip` and `v-chip-group` to support standalone chips, filterable multi-select chip sets, keyboard tag entry (`Enter`), leading icons/avatars, and closable dismissal.',
      },
    },
  },
  argTypes: {
    label: {
      control: 'text',
      description: 'Standalone chip text when `chips` is not supplied.',
      table: { category: 'Content' },
    },
    chips: {
      control: 'object',
      description: 'Collection of `ChipItem` objects enabling group rendering.',
      table: { category: 'Content' },
    },
    inputPlaceholder: {
      control: 'text',
      description: 'Placeholder text for the inline tag input when `variant="input"`.',
      table: { category: 'Content' },
    },
    variant: {
      control: 'select',
      options: ['basic', 'selectable', 'input', 'draggable'],
      description: 'Polymorphic chip group archetype.',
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
      description: 'Semantic Material 3 palette intent.',
      table: { category: 'Appearance' },
    },
    size: {
      control: 'select',
      options: ['xs', 'sm', 'md', 'lg', 'xl'],
      description: 'Standardized atomic size token.',
      table: { category: 'Appearance' },
    },
    hideSelectionIndicator: {
      control: 'boolean',
      description: 'Hides the checkmark filter icon on selected chips in `selectable` mode.',
      table: { category: 'Appearance' },
    },
    orientation: {
      control: 'select',
      options: ['horizontal', 'vertical'],
      description: 'Arranges group chips in a wrapping row or stacked column.',
      table: { category: 'Layout' },
    },
    removable: {
      control: 'boolean',
      description: 'Renders a trailing close button to dismiss chips.',
      table: { category: 'Behavior' },
    },
    editable: {
      control: 'boolean',
      description: 'Marks chips as supporting label editing.',
      table: { category: 'Behavior' },
    },
    selectable: {
      control: 'boolean',
      description: 'Enables `v-chip-group` selection even when `variant` is `basic`.',
      table: { category: 'Behavior' },
    },
    multiple: {
      control: 'boolean',
      description: 'Allows selecting multiple filter chips simultaneously.',
      table: { category: 'Behavior' },
    },
    disableRipple: {
      control: 'boolean',
      description: 'Suppresses Vuetify press ripple feedback.',
      table: { category: 'Behavior' },
    },
    disabled: {
      control: 'boolean',
      description: 'Disables click, selection, close, and tag-entry interactions.',
      table: { category: 'State' },
    },
    id: {
      control: 'text',
      description: 'Optional DOM element `id`.',
      table: { category: 'Accessibility' },
    },
    testId: {
      control: 'text',
      description: 'Deterministic `data-testid` selector.',
      table: { category: 'Accessibility' },
    },
    ariaLabel: {
      control: 'text',
      description: 'Explicit `aria-label` override for screen readers.',
      table: { category: 'Accessibility' },
    },
    onClick: {
      action: 'click',
      description: 'Emitted with the clicked `ChipItem` when an enabled chip is activated.',
      table: { category: 'Events' },
    },
    onSelect: {
      action: 'select',
      description: 'Emitted with the array of selected chip labels in `selectable` mode.',
      table: { category: 'Events' },
    },
    onRemove: {
      action: 'remove',
      description: 'Emitted when a closable chip is dismissed.',
      table: { category: 'Events' },
    },
    onAdd: {
      action: 'add',
      description: 'Emitted when a new tag is entered in `input` mode.',
      table: { category: 'Events' },
    },
    onEdit: {
      action: 'edit',
      description: 'Emitted when an editable chip label changes.',
      table: { category: 'Events' },
    },
    onReorder: {
      action: 'reorder',
      description: 'Emitted with the updated `ChipItem[]` order after drag-and-drop.',
      table: { category: 'Events' },
    },
  },
  args: {
    label: 'Vuetify 3',
    variant: 'basic',
    color: 'primary',
    size: 'md',
    orientation: 'horizontal',
    removable: false,
    editable: false,
    selectable: false,
    multiple: false,
    hideSelectionIndicator: false,
    disableRipple: false,
    disabled: false,
    onClick: fn(),
    onSelect: fn(),
    onRemove: fn(),
    onAdd: fn(),
    onEdit: fn(),
    onReorder: fn(),
  },
};

export default meta;
type Story = StoryObj<typeof meta>;

/**
 * Standalone chip playground wired to Storybook Controls and click spy verification.
 */
export const Default: Story = {
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const chipText = canvas.getByText('Vuetify 3');
    await expect(chipText).toBeInTheDocument();
    await userEvent.click(chipText);
    await expect(args.onClick).toHaveBeenCalledWith({ label: 'Vuetify 3' });
  },
};

/**
 * Side-by-side showcase of `basic`, `selectable` filter group, `input` tag bar,
 * `draggable` chips, and `vertical` orientation.
 */
export const Variants: Story = {
  render: () => ({
    components: { MagicChip },
    setup() {
      const filterChips: ChipItem[] = [
        { id: 'vue', label: 'Vue 3', selected: true, leadingIcon: 'vuejs' },
        { id: 'ts', label: 'TypeScript', leadingIcon: 'language-typescript' },
        { id: 'vite', label: 'Vite', leadingIcon: 'lightning-bolt' },
      ];
      const inputChips: ChipItem[] = [
        { id: 'm3', label: 'Material 3', removable: true },
        { id: 'a11y', label: 'WCAG AA', removable: true },
      ];
      const dragChips: ChipItem[] = [
        { id: 'p1', label: '1. Contracts', leadingIcon: 'drag' },
        { id: 'p2', label: '2. Utils', leadingIcon: 'drag' },
        { id: 'p3', label: '3. UI Libs', leadingIcon: 'drag' },
      ];
      return { filterChips, inputChips, dragChips };
    },
    template: `
      <div class="d-flex flex-column ga-4">
        <div class="d-flex flex-wrap ga-3 align-center">
          <MagicChip label="Basic Standalone" color="primary" />
          <MagicChip label="Removable" color="secondary" removable />
        </div>
        <div>
          <div class="text-caption mb-1">Selectable Filter Group (Multiple)</div>
          <MagicChip :chips="filterChips" variant="selectable" multiple color="primary" />
        </div>
        <div>
          <div class="text-caption mb-1">Tag Input Variant</div>
          <MagicChip :chips="inputChips" variant="input" color="tertiary" input-placeholder="Add tag..." />
        </div>
        <div class="d-flex flex-wrap ga-6 align-start">
          <div>
            <div class="text-caption mb-1">Draggable Horizontal</div>
            <MagicChip :chips="dragChips" variant="draggable" color="secondary" />
          </div>
          <div>
            <div class="text-caption mb-1">Vertical Stack</div>
            <MagicChip :chips="filterChips" orientation="vertical" color="neutral" />
          </div>
        </div>
      </div>
    `,
  }),
};

/**
 * Exercises all 5 `AtomicSize` tokens (`xs`..`xl`) and all 7 semantic `ColorIntent` palettes.
 */
export const SizesAndColors: Story = {
  render: () => ({
    components: { MagicChip },
    template: `
      <div class="d-flex flex-column ga-4">
        <div class="d-flex flex-wrap ga-3 align-center">
          <MagicChip label="XS" size="xs" />
          <MagicChip label="SM" size="sm" />
          <MagicChip label="MD" size="md" />
          <MagicChip label="LG" size="lg" />
          <MagicChip label="XL" size="xl" />
        </div>
        <div class="d-flex flex-wrap ga-3 align-center">
          <MagicChip label="Primary" color="primary" />
          <MagicChip label="Secondary" color="secondary" />
          <MagicChip label="Tertiary" color="tertiary" />
          <MagicChip label="Success" color="success" />
          <MagicChip label="Warning" color="warning" />
          <MagicChip label="Error" color="error" />
          <MagicChip label="Neutral" color="neutral" />
        </div>
      </div>
    `,
  }),
};

/**
 * Stateful tag-entry input demonstrating live chip creation via `{enter}` and chip removal.
 */
export const InteractiveStates: Story = {
  render: () => ({
    components: { MagicChip },
    setup() {
      const tags = ref<ChipItem[]>([
        { id: '1', label: 'Atomic Design', removable: true },
        { id: '2', label: 'Polyglot', removable: true },
      ]);
      const onAdd = (label: string) => {
        tags.value = [
          ...tags.value,
          { id: String(Date.now()), label, removable: true },
        ];
      };
      const onRemove = (_chip: ChipItem, index: number) => {
        tags.value = tags.value.filter((_, idx) => idx !== index);
      };
      return { tags, onAdd, onRemove };
    },
    template: `
      <div class="d-flex flex-column ga-3">
        <MagicChip
          :chips="tags"
          variant="input"
          color="secondary"
          input-placeholder="Type & press Enter..."
          @add="onAdd"
          @remove="onRemove"
        />
        <div class="text-caption">
          Tag count: {{ tags.length }} ({{ tags.map((t) => t.label).join(', ') }})
        </div>
      </div>
    `,
  }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText(/Tag count: 2/)).toBeInTheDocument();
    const input = canvas.getByPlaceholderText('Type & press Enter...');
    await userEvent.type(input, 'Vuetify{enter}');
    await expect(canvas.getByText(/Tag count: 3/)).toBeInTheDocument();
  },
};

/**
 * Demonstrates standalone `disabled`, group-level `disabled`, and individual per-chip `disabled` states.
 */
export const DisabledAndLoading: Story = {
  render: () => ({
    components: { MagicChip },
    setup() {
      const mixedChips: ChipItem[] = [
        { id: 'core', label: 'Core (Locked)', selected: true, disabled: true },
        { id: 'ui', label: 'UI Components', selected: true },
        { id: 'legacy', label: 'Deprecated', disabled: true, removable: true },
      ];
      return { mixedChips };
    },
    template: `
      <div class="d-flex flex-wrap ga-4 align-center">
        <MagicChip label="Disabled Standalone" disabled />
        <MagicChip label="Disabled Removable" removable disabled color="error" />
        <MagicChip :chips="mixedChips" variant="selectable" multiple color="primary" />
      </div>
    `,
  }),
};

/**
 * Exercises empty `chips` array in `input` mode, `hideSelectionIndicator`, and long chip text labels.
 */
export const ErrorAndEdgeCases: Story = {
  render: () => ({
    components: { MagicChip },
    setup() {
      const emptyChips: ChipItem[] = [];
      const noIndicatorChips: ChipItem[] = [
        { id: 'p0', label: 'P0 Blocker', selected: true },
        { id: 'p1', label: 'P1 Critical', selected: false },
      ];
      return { emptyChips, noIndicatorChips };
    },
    template: `
      <div class="d-flex flex-column ga-3 align-start" style="max-width: 440px;">
        <MagicChip
          :chips="emptyChips"
          variant="input"
          color="primary"
          input-placeholder="Empty list — add first tag..."
        />
        <MagicChip
          :chips="noIndicatorChips"
          variant="selectable"
          hide-selection-indicator
          color="error"
        />
        <MagicChip
          label="Long Localization Tag Label Describing Cross-Region Failover Status"
          color="warning"
          removable
        />
      </div>
    `,
  }),
};

/**
 * Showcases custom default `<slot>` markup on standalone chips alongside inline SVG `avatarSrc`
 * and `leadingIcon` reviewer chips.
 */
export const CustomSlotsAndComposition: Story = {
  render: () => ({
    components: { MagicChip },
    setup() {
      const reviewers: ChipItem[] = [
        {
          id: 'alice',
          label: 'Alice Lovelace',
          avatarSrc: AVATAR_SVG_ALICE,
          avatarAlt: 'Alice avatar',
          removable: true,
        },
        {
          id: 'ben',
          label: 'Ben Nguyen',
          avatarSrc: AVATAR_SVG_BEN,
          avatarAlt: 'Ben avatar',
          removable: true,
        },
        {
          id: 'bot',
          label: 'CI Verifier',
          leadingIcon: 'robot-outline',
        },
      ];
      return { reviewers };
    },
    template: `
      <div class="d-flex flex-wrap ga-4 align-center">
        <MagicChip color="success" aria-label="Build passing">
          <v-icon start icon="mdi-check-decagram" size="small" />
          <span class="font-weight-medium">Build #412</span>
          <span class="ml-1 text-caption">(100%)</span>
        </MagicChip>
        <MagicChip :chips="reviewers" color="primary" aria-label="Assigned reviewers" />
      </div>
    `,
  }),
};

/**
 * Verifies chip tonal fills, close icons, and selection indicators under the Material 3 dark theme.
 */
export const DarkTheme: Story = {
  globals: { theme: 'dark-theme' },
  render: () => ({
    components: { MagicChip },
    setup() {
      const darkChips: ChipItem[] = [
        { id: '1', label: 'Active Filter', selected: true, leadingIcon: 'tune' },
        { id: '2', label: 'Archived', leadingIcon: 'archive-outline' },
      ];
      return { darkChips };
    },
    template: `
      <div class="d-flex flex-wrap ga-3 align-center">
        <MagicChip label="Primary" color="primary" />
        <MagicChip label="Error Removable" color="error" removable />
        <MagicChip :chips="darkChips" variant="selectable" color="secondary" />
      </div>
    `,
  }),
};
