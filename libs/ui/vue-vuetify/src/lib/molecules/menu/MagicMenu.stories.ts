import { ref, watch } from 'vue';
import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { expect, fn, within } from 'storybook/test';
import type { MenuItem } from '@mono-magic/atomic-design-interfaces';
import MagicButton from '../../atoms/button/MagicButton.vue';
import MagicMenu from './MagicMenu.vue';

const SAMPLE_ITEMS: MenuItem[] = [
  { id: 'edit', label: 'Edit', icon: 'edit' },
  { id: 'duplicate', label: 'Duplicate', icon: 'content_copy' },
  {
    id: 'export',
    label: 'Export As',
    icon: 'download',
    children: [{ id: 'json', label: 'JSON' }],
  },
  { id: 'archive', label: 'Archive', icon: 'archive', disabled: true },
];

/**
 * `MagicMenu` is an action-menu molecule built on Vuetify 3's `v-menu`, `v-list`,
 * `v-list-item`, and `v-icon`, composing `MagicButton` as its default accessible
 * button or icon-only activator.
 *
 * - **Composed Atoms**: `MagicButton` (outlined button or icon activator).
 * - **Vuetify Primitives**: `v-menu`, `v-list`, `v-list-item`, `v-icon`.
 * - **Placements & Scrim**: `xPosition` (`before` / `after`), `yPosition` (`above` / `below`), `overlapTrigger`, and `hasBackdrop`.
 * - **References**:
 *   - [Material 3 Menus](https://m3.material.io/components/menus/overview)
 *   - [Vuetify 3 Menus (`v-menu`)](https://vuetifyjs.com/en/components/menus/)
 *   - [Vuetify 3 Lists (`v-list`)](https://vuetifyjs.com/en/components/lists/)
 */
const meta: Meta<typeof MagicMenu> = {
  title: 'Molecules/Menu',
  component: MagicMenu,
  tags: ['autodocs', 'snapshot'],
  parameters: {
    docs: {
      description: {
        component:
          '`MagicMenu` pairs Vuetify 3 `v-menu` overlay positioning and `v-list` keyboard navigation with `MagicButton` triggers, `v-model:open` visibility control, nested item chevrons, and custom `#trigger` activator slots.',
      },
    },
  },
  argTypes: {
    items: {
      control: 'object',
      description: 'Ordered list of menu items with optional icons, links, children indicators, and disabled flags.',
      table: { category: 'Content' },
    },
    triggerLabel: {
      control: 'text',
      description: 'Visible label for button triggers (and fallback `aria-label` for icon triggers).',
      table: { category: 'Content' },
    },
    triggerIcon: {
      control: 'text',
      description: 'MDI icon glyph used when `triggerType="icon"`.',
      table: { category: 'Content' },
    },
    triggerType: {
      control: 'select',
      options: ['button', 'icon'],
      description: 'Default activator presentation (`button` or `icon`).',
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
      description: 'Semantic Material 3 palette intent applied to the trigger and list.',
      table: { category: 'Appearance' },
    },
    size: {
      control: 'select',
      options: ['xs', 'sm', 'md', 'lg', 'xl'],
      description: 'Atomic size preset controlling trigger size and menu list density.',
      table: { category: 'Appearance' },
    },
    xPosition: {
      control: 'select',
      options: ['before', 'after'],
      description: 'Horizontal menu alignment relative to the activator.',
      table: { category: 'Layout' },
    },
    yPosition: {
      control: 'select',
      options: ['above', 'below'],
      description: 'Vertical menu placement relative to the activator.',
      table: { category: 'Layout' },
    },
    overlapTrigger: {
      control: 'boolean',
      description: 'Removes the 4px activator offset so the menu overlaps its trigger.',
      table: { category: 'Layout' },
    },
    hasBackdrop: {
      control: 'boolean',
      description: 'Renders a modal scrim behind the open menu.',
      table: { category: 'Behavior' },
    },
    open: {
      control: 'boolean',
      description: 'Controlled open state (`v-model:open`).',
      table: { category: 'State' },
    },
    disabled: {
      control: 'boolean',
      description: 'Disables menu opening and mutes the default activator.',
      table: { category: 'State' },
    },
    id: {
      control: 'text',
      description: 'Optional DOM `id` forwarded to the default activator.',
      table: { category: 'Accessibility' },
    },
    testId: {
      control: 'text',
      description: 'Deterministic `data-testid` selector on the default activator.',
      table: { category: 'Accessibility' },
    },
    ariaLabel: {
      control: 'text',
      description: 'Explicit `aria-label` override for the default trigger button.',
      table: { category: 'Accessibility' },
    },
    onItemClick: {
      action: 'itemClick',
      description: 'Emitted when an enabled `MenuItem` is selected.',
      table: { category: 'Events' },
    },
    trigger: {
      control: false,
      description: 'Scoped slot (`{ activatorProps }`) replacing the default `MagicButton` trigger.',
      table: { category: 'Slots' },
    },
  },
  args: {
    triggerLabel: 'Actions',
    triggerIcon: 'more_vert',
    triggerType: 'button',
    items: SAMPLE_ITEMS,
    xPosition: 'after',
    yPosition: 'below',
    overlapTrigger: false,
    hasBackdrop: false,
    disabled: false,
    color: 'primary',
    size: 'md',
    onItemClick: fn(),
  },
};

export default meta;
type Story = StoryObj<typeof meta>;

/**
 * Interactive playground bound to `v-model:open` with deterministic activator verification.
 */
export const Default: Story = {
  render: (args) => ({
    components: { MagicMenu },
    setup() {
      const open = ref(Boolean(args.open));
      const lastSelected = ref<string>('None');
      watch(
        () => args.open,
        (next) => {
          if (next !== undefined) open.value = next;
        },
      );
      const handleSelect = (item: MenuItem) => {
        lastSelected.value = item.label;
        args.onItemClick?.(item);
      };
      return { args, open, lastSelected, handleSelect };
    },
    template: `
      <div class="d-flex align-center ga-4">
        <MagicMenu v-bind="args" v-model:open="open" @item-click="handleSelect" />
        <span class="text-caption text-medium-emphasis">Last action: {{ lastSelected }}</span>
      </div>
    `,
  }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole('button', { name: 'Actions' })).toBeEnabled();
  },
};

/**
 * Side-by-side comparison of `button` vs `icon` triggers, anchor placement presets,
 * `overlapTrigger`, and `hasBackdrop` scrim configurations.
 */
export const Variants: Story = {
  render: () => ({
    components: { MagicMenu },
    setup: () => ({ items: SAMPLE_ITEMS }),
    template: `
      <div class="d-flex flex-wrap ga-4 align-center">
        <MagicMenu trigger-label="Button Menu" trigger-type="button" :items="items" />
        <MagicMenu trigger-label="More Options" trigger-type="icon" trigger-icon="more_vert" :items="items" />
        <MagicMenu trigger-label="Align Before" x-position="before" :items="items" color="secondary" />
        <MagicMenu trigger-label="Open Above" y-position="above" :items="items" color="tertiary" />
        <MagicMenu trigger-label="Overlap + Scrim" overlap-trigger has-backdrop :items="items" color="neutral" />
      </div>
    `,
  }),
};

/**
 * Exercises all 5 `AtomicSize` presets (`xs`..`xl`) and all 7 semantic `ColorIntent` tokens.
 */
export const SizesAndColors: Story = {
  render: () => ({
    components: { MagicMenu },
    setup: () => ({ items: SAMPLE_ITEMS }),
    template: `
      <div class="d-flex flex-column ga-4">
        <div class="d-flex flex-wrap ga-3 align-center">
          <MagicMenu trigger-label="XS" size="xs" :items="items" />
          <MagicMenu trigger-label="SM" size="sm" :items="items" />
          <MagicMenu trigger-label="MD" size="md" :items="items" />
          <MagicMenu trigger-label="LG" size="lg" :items="items" />
          <MagicMenu trigger-label="XL" size="xl" :items="items" />
        </div>
        <div class="d-flex flex-wrap ga-3 align-center">
          <MagicMenu trigger-label="Primary" color="primary" :items="items" />
          <MagicMenu trigger-label="Secondary" color="secondary" :items="items" />
          <MagicMenu trigger-label="Tertiary" color="tertiary" :items="items" />
          <MagicMenu trigger-label="Success" color="success" :items="items" />
          <MagicMenu trigger-label="Warning" color="warning" :items="items" />
          <MagicMenu trigger-label="Error" color="error" :items="items" />
          <MagicMenu trigger-label="Neutral" color="neutral" :items="items" />
        </div>
      </div>
    `,
  }),
};

/**
 * Stateful controlled `v-model:open` demonstration with programmatic toggle and selection log.
 */
export const InteractiveStates: Story = {
  render: () => ({
    components: { MagicMenu, MagicButton },
    setup() {
      const isOpen = ref(false);
      const selectedItem = ref('None selected');
      const onSelect = (item: MenuItem) => {
        selectedItem.value = `${item.label} (${item.id})`;
      };
      return { items: SAMPLE_ITEMS, isOpen, selectedItem, onSelect };
    },
    template: `
      <div class="d-flex flex-column ga-3 align-start">
        <div class="d-flex flex-wrap ga-3 align-center">
          <MagicMenu
            v-model:open="isOpen"
            trigger-label="Workspace Menu"
            :items="items"
            @item-click="onSelect"
          />
          <MagicButton
            :label="isOpen ? 'Close Externally' : 'Open Externally'"
            variant="tonal"
            color="secondary"
            size="sm"
            @click="isOpen = !isOpen"
          />
        </div>
        <span class="text-caption">Menu open: <strong>{{ isOpen }}</strong> · Selected: <strong>{{ selectedItem }}</strong></span>
      </div>
    `,
  }),
};

/**
 * Showcases whole-menu `disabled` states (`button` and `icon`) alongside individual disabled items.
 */
export const DisabledAndLoading: Story = {
  render: () => ({
    components: { MagicMenu },
    setup: () => ({
      lockedItems: [
        { id: 'view', label: 'View Details', icon: 'visibility' },
        { id: 'delete', label: 'Delete Project (Locked)', icon: 'delete', disabled: true },
      ],
    }),
    template: `
      <div class="d-flex flex-wrap ga-4 align-center">
        <MagicMenu trigger-label="Disabled Button Menu" disabled :items="lockedItems" />
        <MagicMenu trigger-label="Disabled Icon Menu" trigger-type="icon" disabled :items="lockedItems" />
        <MagicMenu trigger-label="Partially Locked Items" color="warning" :items="lockedItems" />
      </div>
    `,
  }),
};

/**
 * Exercises 0-item empty menu lists, external link items, and long localization labels.
 */
export const ErrorAndEdgeCases: Story = {
  render: () => ({
    components: { MagicMenu },
    setup: () => ({
      emptyItems: [] as MenuItem[],
      longItems: [
        {
          id: 'long-action',
          label: 'Export Complete Multi-Region Audit Trail Snapshot Archive',
          icon: 'file_download',
        },
        {
          id: 'docs-link',
          label: 'Open Security Documentation',
          icon: 'open_in_new',
          link: '#security-docs',
        },
      ] as MenuItem[],
    }),
    template: `
      <div class="d-flex flex-wrap ga-4 align-center">
        <MagicMenu trigger-label="Empty Menu (0 Items)" :items="emptyItems" color="neutral" />
        <MagicMenu
          trigger-label="Destructive & Long Labels"
          :items="longItems"
          color="error"
        />
      </div>
    `,
  }),
};

/**
 * Demonstrates custom `#trigger` scoped slots receiving Vuetify `activatorProps`.
 */
export const CustomSlotsAndComposition: Story = {
  render: () => ({
    components: { MagicMenu, MagicButton },
    setup: () => ({ items: SAMPLE_ITEMS }),
    template: `
      <div class="d-flex flex-wrap ga-4 align-center">
        <MagicMenu :items="items">
          <template #trigger="{ activatorProps }">
            <MagicButton
              v-bind="activatorProps"
              label="Quick Create"
              leading-icon="plus"
              trailing-icon="chevron-down"
              variant="filled"
              shape="pill"
              color="primary"
            />
          </template>
        </MagicMenu>

        <MagicMenu :items="items" x-position="before">
          <template #trigger="{ activatorProps }">
            <button
              type="button"
              class="px-3 py-2 rounded border bg-surface text-body-2 font-weight-medium cursor-pointer"
              v-bind="activatorProps"
            >
              Custom Native Activator ▾
            </button>
          </template>
        </MagicMenu>
      </div>
    `,
  }),
};

/**
 * Verifies contrast and surface elevation across menu triggers under the dark theme palette.
 */
export const DarkTheme: Story = {
  globals: { theme: 'dark-theme' },
  render: () => ({
    components: { MagicMenu },
    setup: () => ({ items: SAMPLE_ITEMS }),
    template: `
      <div class="d-flex flex-wrap ga-4 align-center">
        <MagicMenu trigger-label="Primary Menu" color="primary" :items="items" />
        <MagicMenu trigger-label="Secondary Menu" color="secondary" :items="items" />
        <MagicMenu trigger-label="Error Actions" color="error" :items="items" />
        <MagicMenu trigger-label="Icon Actions" trigger-type="icon" color="tertiary" :items="items" />
      </div>
    `,
  }),
};
