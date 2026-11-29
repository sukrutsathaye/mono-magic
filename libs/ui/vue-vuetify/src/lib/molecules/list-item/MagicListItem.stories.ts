import { ref } from 'vue';
import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { expect, fn, userEvent, within } from 'storybook/test';
import MagicButton from '../../atoms/button/MagicButton.vue';
import MagicAvatar from '../avatar/MagicAvatar.vue';
import MagicListItem from './MagicListItem.vue';

const ROW_AVATAR_SVG =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="72" height="72" viewBox="0 0 72 72"><rect width="72" height="72" rx="36" fill="#6750A4"/><circle cx="36" cy="27" r="12" fill="#FFFFFF"/><path d="M15 63c3-12 12-18 21-18s18 6 21 18" fill="#FFFFFF"/></svg>',
  );

/**
 * `MagicListItem` composes Vuetify 3's `v-list-item`, `v-list-item-title`,
 * `v-list-item-subtitle`, `v-avatar`, `v-badge`, `v-icon`, and `v-divider` into
 * a structured 1–3 line row for navigation menus, settings lists, and selection queues.
 *
 * - **Appearances**: `standard` (`text`), `outlined`, and `filled` (`tonal`).
 * - **Leading & Trailing Affordances**: Built-in leading icon/avatar (`leadingIcon`, `leadingAvatarSrc`, `leadingAvatarText`) and trailing metadata/badge/icon (`trailingText`, `trailingBadge`, `trailingIcon`) plus `#leading` and `#trailing` slots.
 * - **References**:
 *   - [Material 3 Lists](https://m3.material.io/components/lists/overview)
 *   - [Vuetify 3 Lists (`v-list-item`)](https://vuetifyjs.com/en/components/lists/)
 */
const meta: Meta<typeof MagicListItem> = {
  title: 'Molecules/ListItem',
  component: MagicListItem,
  tags: ['autodocs', 'snapshot'],
  parameters: {
    docs: {
      description: {
        component:
          '`MagicListItem` wraps Vuetify 3 `v-list-item` with overline/primary/secondary text hierarchy, leading avatars or MDI icons, trailing inline `v-badge` counters, optional bottom `v-divider`, and `interactive` / `selectable` modes.',
      },
    },
  },
  argTypes: {
    primaryText: {
      control: 'text',
      description: 'Required main row headline rendered inside `v-list-item-title`.',
      table: { category: 'Content' },
    },
    secondaryText: {
      control: 'text',
      description: 'Optional supporting subtitle rendered inside `v-list-item-subtitle`.',
      table: { category: 'Content' },
    },
    overlineText: {
      control: 'text',
      description: 'Optional uppercase category overline rendered above `primaryText`.',
      table: { category: 'Content' },
    },
    leadingIcon: {
      control: 'text',
      description: 'MDI icon name displayed in the prepend slot when no avatar is set.',
      table: { category: 'Content' },
    },
    leadingAvatarSrc: {
      control: 'text',
      description: 'Image URL or inline `data:image/...` URI rendered inside a 36px leading `v-avatar`.',
      table: { category: 'Content' },
    },
    leadingAvatarText: {
      control: 'text',
      description: 'Initials fallback rendered inside the leading `v-avatar` when `leadingAvatarSrc` is omitted.',
      table: { category: 'Content' },
    },
    trailingText: {
      control: 'text',
      description: 'Short metadata caption (e.g., timestamp or shortcut) in the append area.',
      table: { category: 'Content' },
    },
    trailingBadge: {
      control: 'text',
      description: 'Inline `v-badge` count or label rendered in the append area.',
      table: { category: 'Content' },
    },
    trailingIcon: {
      control: 'text',
      description: 'Trailing MDI icon name (e.g., `chevron_right`).',
      table: { category: 'Content' },
    },
    appearance: {
      control: 'select',
      options: ['standard', 'outlined', 'filled'],
      description: 'Surface emphasis (`standard` text, `outlined` border, or `filled` tonal).',
      table: { category: 'Appearance' },
    },
    color: {
      control: 'select',
      options: ['primary', 'secondary', 'tertiary', 'success', 'warning', 'error', 'neutral'],
      description: 'Semantic Material 3 accent applied to active state, avatar, and badge.',
      table: { category: 'Appearance' },
    },
    size: {
      control: 'select',
      options: ['xs', 'sm', 'md', 'lg', 'xl'],
      description: 'Atomic size token (`xs`/`sm` trigger compact density).',
      table: { category: 'Appearance' },
    },
    dense: {
      control: 'boolean',
      description: 'Forces compact vertical padding regardless of `size`.',
      table: { category: 'Layout' },
    },
    divider: {
      control: 'boolean',
      description: 'Appends a horizontal `v-divider` directly beneath the list item.',
      table: { category: 'Layout' },
    },
    interactive: {
      control: 'boolean',
      description: 'Enables hover/ripple link styling and emits `click` on activation.',
      table: { category: 'Behavior' },
    },
    selectable: {
      control: 'boolean',
      description: 'Enables toggleable selection behavior and emits `selectedChange`.',
      table: { category: 'Behavior' },
    },
    selected: {
      control: 'boolean',
      description: 'Marks the list item as currently active/selected.',
      table: { category: 'State' },
    },
    disabled: {
      control: 'boolean',
      description: 'Disables pointer/keyboard activation and dims the row.',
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
      description: 'Explicit `aria-label` override (defaults to `primaryText`).',
      table: { category: 'Accessibility' },
    },
    onClick: {
      action: 'click',
      description: 'Emitted when an enabled `interactive` or `selectable` row is clicked.',
      table: { category: 'Events' },
    },
    onSelectedChange: {
      action: 'selectedChange',
      description: 'Emitted with `!selected` when a `selectable` row is toggled.',
      table: { category: 'Events' },
    },
    leading: {
      control: false,
      description: 'Custom `#leading` prepend slot overriding built-in icon/avatar.',
      table: { category: 'Slots' },
    },
    trailing: {
      control: false,
      description: 'Custom `#trailing` append slot overriding built-in text/badge/icon.',
      table: { category: 'Slots' },
    },
  },
  args: {
    primaryText: 'Release Pipeline',
    secondaryText: 'Automated Storybook & coverage deploy',
    overlineText: 'CI/CD',
    leadingIcon: 'rocket-launch-outline',
    trailingBadge: 2,
    trailingIcon: 'chevron-right',
    appearance: 'standard',
    color: 'primary',
    size: 'md',
    interactive: true,
    selectable: false,
    selected: false,
    disabled: false,
    dense: false,
    divider: true,
    onClick: fn(),
    onSelectedChange: fn(),
  },
};

export default meta;
type Story = StoryObj<typeof meta>;

/**
 * Interactive playground bound to Storybook Controls verifying row click emission.
 */
export const Default: Story = {
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByText('Release Pipeline'));
    await expect(args.onClick).toHaveBeenCalled();
  },
};

/**
 * Side-by-side comparison of `standard`, `outlined`, and `filled` appearances across 1-line, 2-line, and 3-line rows.
 */
export const Variants: Story = {
  render: () => ({
    components: { MagicListItem },
    setup: () => ({ avatarSvg: ROW_AVATAR_SVG }),
    template: `
      <div class="d-flex flex-column ga-2" style="max-width: 440px;">
        <MagicListItem
          primary-text="Standard Single-Line Row"
          leading-icon="folder-outline"
          trailing-icon="chevron-right"
          appearance="standard"
          interactive
          divider
        />
        <MagicListItem
          primary-text="Outlined Two-Line Row"
          secondary-text="Includes inline SVG avatar and metadata"
          :leading-avatar-src="avatarSvg"
          trailing-text="2m ago"
          appearance="outlined"
          interactive
        />
        <MagicListItem
          overline-text="FEATURED"
          primary-text="Filled Three-Line Row"
          secondary-text="Tonal container with badge count"
          leading-icon="star-outline"
          :trailing-badge="5"
          appearance="filled"
          color="secondary"
          interactive
        />
      </div>
    `,
  }),
};

/**
 * Exercises `dense` / `AtomicSize` density tiers and semantic `ColorIntent` accents.
 */
export const SizesAndColors: Story = {
  render: () => ({
    components: { MagicListItem },
    template: `
      <div class="d-flex flex-column ga-2" style="max-width: 440px;">
        <MagicListItem primary-text="Compact XS Primary" size="xs" color="primary" leading-avatar-text="XS" :trailing-badge="1" selected selectable />
        <MagicListItem primary-text="Dense Secondary" dense color="secondary" leading-avatar-text="SE" :trailing-badge="3" appearance="outlined" />
        <MagicListItem primary-text="Standard MD Success" size="md" color="success" leading-icon="check-circle-outline" trailing-text="Healthy" appearance="filled" />
        <MagicListItem primary-text="Large LG Warning" size="lg" color="warning" leading-icon="alert-outline" :trailing-badge="'!'" appearance="outlined" />
        <MagicListItem primary-text="Error Alert Row" size="lg" color="error" leading-icon="close-octagon-outline" trailing-text="Failed" appearance="filled" />
      </div>
    `,
  }),
};

/**
 * Stateful multi-select list demonstrating live `selectable` + `selected` toggling via `@selected-change`.
 */
export const InteractiveStates: Story = {
  render: () => ({
    components: { MagicListItem },
    setup() {
      const checks = ref<Record<string, boolean>>({
        lint: true,
        test: true,
        vis: false,
      });
      const toggle = (key: string, next: boolean) => {
        checks.value = { ...checks.value, [key]: next };
      };
      return { checks, toggle };
    },
    template: `
      <div class="d-flex flex-column ga-2" style="max-width: 440px;">
        <MagicListItem
          primary-text="ESLint Module Boundaries"
          secondary-text="Enforce 4-domain scope & type tags"
          :leading-icon="checks.lint ? 'checkbox-marked' : 'checkbox-blank-outline'"
          selectable
          :selected="checks.lint"
          appearance="outlined"
          @selected-change="(v) => toggle('lint', v)"
        />
        <MagicListItem
          primary-text="Vitest Unit Suite"
          secondary-text=">= 80% statement & branch coverage"
          :leading-icon="checks.test ? 'checkbox-marked' : 'checkbox-blank-outline'"
          selectable
          :selected="checks.test"
          appearance="outlined"
          @selected-change="(v) => toggle('test', v)"
        />
        <MagicListItem
          primary-text="Playwright Visual Snapshots"
          secondary-text="Chromium baseline comparison"
          :leading-icon="checks.vis ? 'checkbox-marked' : 'checkbox-blank-outline'"
          selectable
          :selected="checks.vis"
          appearance="outlined"
          @selected-change="(v) => toggle('vis', v)"
        />
        <span class="text-caption text-medium-emphasis mt-1">
          Selected gates: {{ Object.entries(checks).filter(([, v]) => v).map(([k]) => k).join(', ') || 'none' }}
        </span>
      </div>
    `,
  }),
};

/**
 * Showcases `disabled` interactive and selectable rows locked during background processing.
 */
export const DisabledAndLoading: Story = {
  render: () => ({
    components: { MagicListItem },
    template: `
      <div class="d-flex flex-column ga-2" style="max-width: 440px;">
        <MagicListItem
          primary-text="Syncing Coverage Portal..."
          secondary-text="Row locked while artifacts upload"
          leading-icon="sync"
          trailing-text="Pending"
          interactive
          disabled
          divider
        />
        <MagicListItem
          primary-text="Enterprise Audit Settings"
          secondary-text="Requires Owner permission"
          leading-icon="lock-outline"
          appearance="outlined"
          selectable
          selected
          disabled
        />
      </div>
    `,
  }),
};

/**
 * Exercises avatar initials fallback (`leadingAvatarText`), zero-valued `trailingBadge` (`0`),
 * minimal `primaryText`-only row, and long overflowing text truncation.
 */
export const ErrorAndEdgeCases: Story = {
  render: () => ({
    components: { MagicListItem },
    template: `
      <div class="d-flex flex-column ga-2" style="max-width: 360px;">
        <MagicListItem
          primary-text="Fallback Initials & Zero Badge"
          secondary-text="Omits leadingAvatarSrc and renders badge 0"
          leading-avatar-text="SS"
          :trailing-badge="0"
          divider
        />
        <MagicListItem primary-text="Minimal Primary-Only Row" divider />
        <MagicListItem
          overline-text="LOCALIZATION OVERFLOW CHECK"
          primary-text="Extremely Long List Item Primary Headline Testing Clean Ellipsis Truncation Inside Narrow Containers"
          secondary-text="Long secondary subtitle verifying single-line or multi-line truncation alignment alongside trailing icons."
          leading-icon="translate"
          trailing-icon="chevron-right"
          appearance="outlined"
        />
      </div>
    `,
  }),
};

/**
 * Demonstrates custom `#leading` (`MagicAvatar` with presence dot) and `#trailing` (`MagicButton`) slots.
 */
export const CustomSlotsAndComposition: Story = {
  render: () => ({
    components: { MagicListItem, MagicAvatar, MagicButton },
    setup: () => ({ avatarSvg: ROW_AVATAR_SVG }),
    template: `
      <div style="max-width: 460px;">
        <MagicListItem
          primary-text="Sukrut Sathaye"
          secondary-text="Principal Architect • Online"
          appearance="outlined"
        >
          <template #leading>
            <MagicAvatar :src="avatarSvg" name="Sukrut Sathaye" size="sm" status="online" class="me-3" />
          </template>
          <template #trailing>
            <MagicButton label="Message" size="xs" variant="tonal" leading-icon="message-text-outline" />
          </template>
        </MagicListItem>
      </div>
    `,
  }),
};

/**
 * Verifies `standard`, `outlined`, `filled`, selected states, and dividers under the dark theme palette.
 */
export const DarkTheme: Story = {
  globals: { theme: 'dark-theme' },
  render: () => ({
    components: { MagicListItem },
    template: `
      <div class="d-flex flex-column ga-2" style="max-width: 440px;">
        <MagicListItem
          overline-text="CI/CD"
          primary-text="Release Pipeline"
          secondary-text="Dark standard row with divider"
          leading-icon="rocket-launch-outline"
          :trailing-badge="2"
          trailing-icon="chevron-right"
          interactive
          divider
        />
        <MagicListItem
          primary-text="Selected Outlined Gate"
          secondary-text="Active selection contrast"
          leading-icon="shield-check-outline"
          appearance="outlined"
          color="secondary"
          selectable
          selected
        />
        <MagicListItem
          primary-text="Filled Tonal Summary"
          secondary-text="Dark tonal surface"
          leading-avatar-text="V3"
          trailing-text="Synced"
          appearance="filled"
          color="tertiary"
        />
      </div>
    `,
  }),
};
