import { computed, ref } from 'vue';
import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { expect, fn, userEvent, within } from 'storybook/test';
import type { CardActionItem } from '@mono-magic/atomic-design-interfaces';
import MagicAvatar from '../avatar/MagicAvatar.vue';
import MagicButton from '../../atoms/button/MagicButton.vue';
import MagicCard from './MagicCard.vue';

const CARD_BANNER_SVG =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="640" height="320" viewBox="0 0 640 320"><defs><linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#4F378B"/><stop offset="55%" stop-color="#6750A4"/><stop offset="100%" stop-color="#006A6A"/></linearGradient></defs><rect width="640" height="320" fill="url(#bg)"/><circle cx="520" cy="80" r="110" fill="#FFFFFF" fill-opacity="0.1"/><circle cx="120" cy="260" r="140" fill="#EADDFF" fill-opacity="0.14"/><rect x="48" y="212" width="180" height="14" rx="7" fill="#FFFFFF" fill-opacity="0.75"/><rect x="48" y="238" width="280" height="10" rx="5" fill="#FFFFFF" fill-opacity="0.45"/></svg>',
  );

/**
 * `MagicCard` composes Vuetify 3's `v-card`, `v-img`, `v-card-title`, `v-card-subtitle`,
 * `v-card-text`, and `v-card-actions` together with `MagicChip` and `MagicButton` atoms
 * into a versatile Material 3 content container.
 *
 * - **Appearances & Variants**: `outlined` vs `raised` (`elevated`), across `basic`, `with-actions`, and `with-chips` archetypes.
 * - **Media Scaling**: Responsive `imageSize` presets (`small` 120px .. `full` 360px).
 * - **Named Slots**: `#media`, `#header`, `#default`, and `#footer` for full structural customization.
 * - **References**:
 *   - [Material 3 Cards](https://m3.material.io/components/cards/overview)
 *   - [Vuetify 3 Cards (`v-card`)](https://vuetifyjs.com/en/components/cards/)
 */
const meta: Meta<typeof MagicCard> = {
  title: 'Molecules/Card',
  component: MagicCard,
  tags: ['autodocs', 'snapshot'],
  parameters: {
    docs: {
      description: {
        component:
          '`MagicCard` unifies Material 3 outlined and elevated cards on top of Vuetify 3 `v-card`, composing `v-img` media headers, `MagicChip` tag rows, and `MagicButton` action bars with four customizable slots.',
      },
    },
  },
  argTypes: {
    title: {
      control: 'text',
      description: 'Primary card heading rendered inside `v-card-title`.',
      table: { category: 'Content' },
    },
    subtitle: {
      control: 'text',
      description: 'Secondary supporting heading rendered inside `v-card-subtitle`.',
      table: { category: 'Content' },
    },
    content: {
      control: 'text',
      description: 'Body paragraph text rendered inside `v-card-text`.',
      table: { category: 'Content' },
    },
    imageSrc: {
      control: 'text',
      description: 'Optional header media URL or inline `data:image/...` URI rendered via `v-img`.',
      table: { category: 'Content' },
    },
    chips: {
      control: 'object',
      description: 'Optional list of `ChipItem` descriptors rendered via `MagicChip`.',
      table: { category: 'Content' },
    },
    actions: {
      control: 'object',
      description: 'Optional list of `CardActionItem` buttons rendered in `v-card-actions`.',
      table: { category: 'Content' },
    },
    appearance: {
      control: 'select',
      options: ['outlined', 'raised'],
      description: 'Surface treatment (`outlined` bordered vs `raised` elevated shadow).',
      table: { category: 'Appearance' },
    },
    variant: {
      control: 'select',
      options: ['basic', 'with-actions', 'with-chips'],
      description: 'Semantic card composition archetype.',
      table: { category: 'Appearance' },
    },
    elevation: {
      control: { type: 'number', min: 0, max: 24 },
      description: 'Vuetify shadow elevation (`0`..`24`) when `appearance` is `raised`.',
      table: { category: 'Appearance' },
    },
    imageSize: {
      control: 'select',
      options: ['small', 'medium', 'large', 'extra-large', 'full'],
      description: 'Preset pixel height (`120px`..`360px`) for the header `v-img`.',
      table: { category: 'Layout' },
    },
    width: {
      control: 'text',
      description: 'Optional CSS width constraint (e.g., `"320px"` or `"100%"`).',
      table: { category: 'Layout' },
    },
    alignActions: {
      control: 'select',
      options: ['start', 'end'],
      description: 'Horizontal alignment of footer action buttons.',
      table: { category: 'Layout' },
    },
    imageAlt: {
      control: 'text',
      description: 'Accessible `alt` description for the header media image.',
      table: { category: 'Accessibility' },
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
      description: 'Explicit `aria-label` applied to the card surface.',
      table: { category: 'Accessibility' },
    },
    onActionClick: {
      action: 'actionClick',
      description: 'Emitted with the activated `CardActionItem` when a footer button is clicked.',
      table: { category: 'Events' },
    },
    media: {
      control: false,
      description: 'Custom top media slot replacing the default `v-img`.',
      table: { category: 'Slots' },
    },
    header: {
      control: false,
      description: 'Custom header slot replacing the default `v-card-title` and `v-card-subtitle`.',
      table: { category: 'Slots' },
    },
    default: {
      control: false,
      description: 'Custom body content projected inside `v-card-text`.',
      table: { category: 'Slots' },
    },
    footer: {
      control: false,
      description: 'Custom footer slot replacing the default `MagicButton` action list.',
      table: { category: 'Slots' },
    },
  },
  args: {
    title: 'Material 3 Card',
    subtitle: 'Vue 3 + Vuetify 3',
    content: 'Composable surface for content, chips, and actions.',
    appearance: 'outlined',
    variant: 'with-actions',
    imageSize: 'medium',
    alignActions: 'end',
    elevation: 2,
    actions: [
      { id: 'learn', label: 'Learn More', variant: 'text', color: 'primary' },
      { id: 'apply', label: 'Apply', variant: 'filled', color: 'primary' },
    ],
    onActionClick: fn(),
  },
};

export default meta;
type Story = StoryObj<typeof meta>;

/**
 * Interactive playground bound to Storybook Controls verifying footer action click emission.
 */
export const Default: Story = {
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('button', { name: 'Apply' }));
    await expect(args.onActionClick).toHaveBeenCalled();
  },
};

/**
 * Side-by-side comparison of `outlined` vs `raised` cards, inline SVG media headers, and chip-tagged cards.
 */
export const Variants: Story = {
  render: () => ({
    components: { MagicCard },
    setup: () => ({ bannerSvg: CARD_BANNER_SVG }),
    template: `
      <div class="d-flex flex-wrap ga-4 align-start">
        <MagicCard
          title="Outlined Basic"
          subtitle="Subtle border"
          content="Clean low-emphasis surface for dense dashboards."
          appearance="outlined"
          width="260px"
        />
        <MagicCard
          title="Raised Media"
          subtitle="Elevated shadow"
          content="Offline-safe inline SVG banner with footer actions."
          appearance="raised"
          :elevation="4"
          :image-src="bannerSvg"
          image-alt="Abstract purple teal gradient"
          image-size="small"
          width="280px"
          :actions="[{ id: 'open', label: 'Explore', variant: 'tonal', color: 'primary' }]"
        />
        <MagicCard
          title="Tagged Specification"
          subtitle="With Chips"
          content="Categorized metadata tags composed with MagicChip."
          variant="with-chips"
          width="260px"
          :chips="[{ label: 'Vue 3.5' }, { label: 'Vuetify 3' }, { label: 'M3' }]"
        />
      </div>
    `,
  }),
};

/**
 * Exercises `imageSize` height presets (`small`, `medium`, `large`), card widths, and semantic action colors.
 */
export const SizesAndColors: Story = {
  render: () => ({
    components: { MagicCard },
    setup: () => ({ bannerSvg: CARD_BANNER_SVG }),
    template: `
      <div class="d-flex flex-wrap ga-4 align-start">
        <MagicCard
          title="Compact Small Media"
          content="120px media header, 240px width."
          :image-src="bannerSvg"
          image-size="small"
          width="240px"
          :actions="[{ id: 'ok', label: 'Approve', variant: 'tonal', color: 'success' }]"
        />
        <MagicCard
          title="Wide Medium Media"
          content="180px media header, 320px width, start-aligned actions."
          :image-src="bannerSvg"
          image-size="medium"
          width="320px"
          align-actions="start"
          :actions="[
            { id: 'warn', label: 'Archive', variant: 'outlined', color: 'warning' },
            { id: 'del', label: 'Remove', variant: 'text', color: 'error' },
          ]"
        />
      </div>
    `,
  }),
};

/**
 * Stateful interactive card tracking bookmark toggles and deployment trigger counts via `@action-click`.
 */
export const InteractiveStates: Story = {
  render: () => ({
    components: { MagicCard },
    setup() {
      const saved = ref(false);
      const deploys = ref(0);
      const actions = computed<CardActionItem[]>(() => [
        {
          id: 'save',
          label: saved.value ? 'Bookmarked' : 'Bookmark',
          icon: saved.value ? 'bookmark' : 'bookmark-outline',
          variant: saved.value ? 'tonal' : 'text',
          color: 'secondary',
        },
        {
          id: 'deploy',
          label: `Deploy (${deploys.value})`,
          icon: 'rocket-launch-outline',
          variant: 'filled',
          color: 'primary',
        },
      ]);
      const handleAction = (action: CardActionItem) => {
        if (action.id === 'save') saved.value = !saved.value;
        if (action.id === 'deploy') deploys.value += 1;
      };
      return { saved, deploys, actions, handleAction };
    },
    template: `
      <MagicCard
        title="Showcase Portal Preview"
        :subtitle="saved ? 'Saved to Starred Services' : 'Not yet bookmarked'"
        :content="'Production deployments triggered this session: ' + deploys"
        width="360px"
        :actions="actions"
        @action-click="handleAction"
      />
    `,
  }),
};

/**
 * Showcases locked/disabled footer actions while an asynchronous operation is running.
 */
export const DisabledAndLoading: Story = {
  render: () => ({
    components: { MagicCard },
    template: `
      <MagicCard
        title="Publishing Artifact"
        subtitle="Syncing visual baselines..."
        content="Card actions remain disabled while upstream CI verification is active."
        width="340px"
        :actions="[
          { id: 'cancel', label: 'Cancel', variant: 'text', color: 'neutral', disabled: true },
          { id: 'submit', label: 'Publishing...', icon: 'cloud-upload-outline', variant: 'filled', disabled: true },
        ]"
      />
    `,
  }),
};

/**
 * Exercises minimal header-only configuration and long overflowing copy inside constrained card widths.
 */
export const ErrorAndEdgeCases: Story = {
  render: () => ({
    components: { MagicCard },
    template: `
      <div class="d-flex flex-wrap ga-4 align-start">
        <MagicCard title="Minimal Header-Only Card" width="240px" />
        <MagicCard
          title="Long Localization Card Heading Testing Multi-Line Wrapping Inside Narrow Surface"
          subtitle="Edge case overflow check"
          content="Continuous descriptive copy ensuring card text, chips, and action bars wrap gracefully without clipping."
          width="280px"
          :chips="[{ label: 'Overflow-Safe' }, { label: 'Narrow-280px' }]"
          :actions="[{ id: 'retry', label: 'Retry Validation', variant: 'outlined', color: 'error' }]"
        />
      </div>
    `,
  }),
};

/**
 * Demonstrates composing `#media`, `#header`, `#default`, and `#footer` slots with `MagicAvatar` and `MagicButton`.
 */
export const CustomSlotsAndComposition: Story = {
  render: () => ({
    components: { MagicCard, MagicAvatar, MagicButton },
    setup: () => ({ bannerSvg: CARD_BANNER_SVG }),
    template: `
      <MagicCard appearance="raised" :elevation="3" width="360px">
        <template #media>
          <img :src="bannerSvg" alt="Custom slotted banner" style="width: 100%; height: 110px; object-fit: cover; display: block;" />
        </template>
        <template #header>
          <div class="d-flex align-center ga-3 px-4 pt-3">
            <MagicAvatar name="Sukrut Sathaye" size="sm" status="online" />
            <div>
              <div class="text-subtitle-1 font-weight-bold">Slotted Contributor Card</div>
              <div class="text-caption text-medium-emphasis">Custom #header, #media &amp; #footer</div>
            </div>
          </div>
        </template>
        <p class="mb-0">Projected body content inside the default slot with full Vuetify typography support.</p>
        <template #footer>
          <div class="d-flex align-center justify-space-between w-100 px-2">
            <span class="text-caption text-medium-emphasis">Updated 2m ago</span>
            <MagicButton label="Inspect PR" size="xs" variant="tonal" trailing-icon="arrow-right" />
          </div>
        </template>
      </MagicCard>
    `,
  }),
};

/**
 * Verifies outlined borders, raised elevation shadows, chips, and inline SVG media under the dark theme palette.
 */
export const DarkTheme: Story = {
  globals: { theme: 'dark-theme' },
  render: () => ({
    components: { MagicCard },
    setup: () => ({ bannerSvg: CARD_BANNER_SVG }),
    template: `
      <div class="d-flex flex-wrap ga-4 align-start">
        <MagicCard
          title="Dark Outlined"
          subtitle="Surface contrast"
          content="Crisp border delineation on dark backgrounds."
          appearance="outlined"
          width="280px"
          :chips="[{ label: 'Dark Mode' }, { label: 'M3' }]"
          :actions="[{ id: 'details', label: 'Details', variant: 'tonal', color: 'primary' }]"
        />
        <MagicCard
          title="Dark Raised Media"
          subtitle="Elevated container"
          content="Inline SVG media + filled primary action."
          appearance="raised"
          :elevation="4"
          :image-src="bannerSvg"
          image-size="small"
          width="280px"
          :actions="[{ id: 'launch', label: 'Launch', variant: 'filled', color: 'secondary' }]"
        />
      </div>
    `,
  }),
};
