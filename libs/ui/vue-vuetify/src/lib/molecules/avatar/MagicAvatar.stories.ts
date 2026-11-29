import { ref } from 'vue';
import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { expect, within } from 'storybook/test';
import type { AvatarStatus } from '@mono-magic/atomic-design-interfaces';
import MagicButton from '../../atoms/button/MagicButton.vue';
import MagicAvatar from './MagicAvatar.vue';

const AVATAR_SVG_PRIMARY =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96" viewBox="0 0 96 96"><defs><linearGradient id="g1" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#6750A4"/><stop offset="100%" stop-color="#9A82DB"/></linearGradient></defs><rect width="96" height="96" fill="url(#g1)"/><circle cx="48" cy="36" r="16" fill="#FFFFFF" fill-opacity="0.92"/><path d="M20 84c4-16 16-24 28-24s24 8 28 24" fill="#FFFFFF" fill-opacity="0.92"/></svg>',
  );

const AVATAR_SVG_TEAL =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96" viewBox="0 0 96 96"><rect width="96" height="96" fill="#006A6A"/><circle cx="48" cy="36" r="15" fill="#E0F7FA"/><path d="M22 84c4-15 15-22 26-22s22 7 26 22" fill="#E0F7FA"/></svg>',
  );

/**
 * `MagicAvatar` composes Vuetify 3's `v-avatar`, `v-badge`, and `v-icon` to represent
 * people, teams, or workspaces with deterministic image/icon/initials fallbacks and
 * live presence indicators.
 *
 * - **Fallback Chain**: `src` image -> custom `#default` slot -> `icon` glyph -> explicit `initials` -> 2-letter initials derived from `name`.
 * - **Shapes & Sizes**: `circle`, `rounded`, and `square` across `xs` (`24px`) through `xl` (`64px`).
 * - **Presence Badges**: `online` (`success`), `busy` (`error`), and `offline` (`neutral`) status dots.
 * - **References**:
 *   - [Material 3 Badges](https://m3.material.io/components/badges/overview)
 *   - [Vuetify 3 Avatars (`v-avatar`)](https://vuetifyjs.com/en/components/avatars/)
 *   - [Vuetify 3 Badges (`v-badge`)](https://vuetifyjs.com/en/components/badges/)
 */
const meta: Meta<typeof MagicAvatar> = {
  title: 'Molecules/Avatar',
  component: MagicAvatar,
  tags: ['autodocs', 'snapshot'],
  parameters: {
    docs: {
      description: {
        component:
          '`MagicAvatar` wraps Vuetify 3 `v-avatar` and `v-badge` with automatic initials derivation, MDI icon fallbacks, Material 3 semantic colors, corner shapes, and accessible presence status badges.',
      },
    },
  },
  argTypes: {
    src: {
      control: 'text',
      description: 'Optional image URL or inline `data:image/...` URI rendered inside `v-avatar`.',
      table: { category: 'Content' },
    },
    name: {
      control: 'text',
      description: 'Full display name used to compute up to 2 uppercase initials and fallback `aria-label`.',
      table: { category: 'Content' },
    },
    initials: {
      control: 'text',
      description: 'Explicit 1–2 character initials override when `src` is omitted.',
      table: { category: 'Content' },
    },
    icon: {
      control: 'text',
      description: 'Fallback MDI icon name displayed when `src` is omitted.',
      table: { category: 'Content' },
    },
    size: {
      control: 'select',
      options: ['xs', 'sm', 'md', 'lg', 'xl'],
      description: 'Atomic size token (`xs`=24px, `sm`=32px, `md`=40px, `lg`=52px, `xl`=64px).',
      table: { category: 'Appearance' },
    },
    color: {
      control: 'select',
      options: ['primary', 'secondary', 'tertiary', 'success', 'warning', 'error', 'neutral'],
      description: 'Semantic Material 3 background palette when rendering initials or icons.',
      table: { category: 'Appearance' },
    },
    shape: {
      control: 'select',
      options: ['circle', 'rounded', 'square'],
      description: 'Geometric corner silhouette (`circle`, `rounded` lg, or `square`).',
      table: { category: 'Appearance' },
    },
    status: {
      control: 'select',
      options: [undefined, 'online', 'busy', 'offline'],
      description: 'Optional presence status dot rendered at the bottom-end corner.',
      table: { category: 'State' },
    },
    alt: {
      control: 'text',
      description: 'Accessible image description fallback for `aria-label`.',
      table: { category: 'Accessibility' },
    },
    statusLabel: {
      control: 'text',
      description: 'Explicit `aria-label` announced for the presence status badge.',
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
      description: 'Explicit `aria-label` override on the avatar element.',
      table: { category: 'Accessibility' },
    },
    default: {
      control: false,
      description: 'Custom content projected inside `v-avatar` when overriding initials/icon fallback.',
      table: { category: 'Slots' },
    },
  },
  args: {
    name: 'Sukrut Sathaye',
    size: 'md',
    color: 'primary',
    shape: 'circle',
    status: 'online',
  },
};

export default meta;
type Story = StoryObj<typeof meta>;

/**
 * Interactive playground bound to Storybook Controls verifying derived initials (`SS`).
 */
export const Default: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText('SS')).toBeTruthy();
  },
};

/**
 * Side-by-side comparison of inline SVG image, derived initials, explicit initials,
 * fallback MDI icon, and all 3 `AvatarShape` presets (`circle`, `rounded`, `square`).
 */
export const Variants: Story = {
  render: () => ({
    components: { MagicAvatar },
    setup: () => ({ avatarSvg: AVATAR_SVG_PRIMARY, tealSvg: AVATAR_SVG_TEAL }),
    template: `
      <div class="d-flex flex-wrap ga-4 align-center">
        <MagicAvatar :src="avatarSvg" name="Inline SVG User" shape="circle" status="online" />
        <MagicAvatar :src="tealSvg" name="Rounded Image" shape="rounded" />
        <MagicAvatar name="Circle Avatar" shape="circle" color="primary" />
        <MagicAvatar name="Rounded Avatar" shape="rounded" color="secondary" />
        <MagicAvatar name="Square Avatar" shape="square" color="tertiary" />
        <MagicAvatar icon="account" color="neutral" aria-label="Generic profile" />
      </div>
    `,
  }),
};

/**
 * Exercises all 5 `AtomicSize` tokens (`xs`..`xl`) and all 7 semantic `ColorIntent` palettes.
 */
export const SizesAndColors: Story = {
  render: () => ({
    components: { MagicAvatar },
    template: `
      <div class="d-flex flex-column ga-4">
        <div class="d-flex flex-wrap ga-3 align-center">
          <MagicAvatar initials="XS" size="xs" color="primary" />
          <MagicAvatar initials="SM" size="sm" color="secondary" />
          <MagicAvatar initials="MD" size="md" color="tertiary" />
          <MagicAvatar initials="LG" size="lg" color="success" />
          <MagicAvatar initials="XL" size="xl" color="warning" />
        </div>
        <div class="d-flex flex-wrap ga-3 align-center">
          <MagicAvatar initials="PR" color="primary" />
          <MagicAvatar initials="SE" color="secondary" />
          <MagicAvatar initials="TE" color="tertiary" />
          <MagicAvatar initials="SU" color="success" />
          <MagicAvatar initials="WA" color="warning" />
          <MagicAvatar initials="ER" color="error" />
          <MagicAvatar initials="NE" color="neutral" />
        </div>
      </div>
    `,
  }),
};

/**
 * Stateful presence switcher demonstrating live `online`, `busy`, and `offline` badge transitions.
 */
export const InteractiveStates: Story = {
  render: () => ({
    components: { MagicAvatar, MagicButton },
    setup() {
      const status = ref<AvatarStatus>('online');
      const setStatus = (next: AvatarStatus) => {
        status.value = next;
      };
      return { status, setStatus, avatarSvg: AVATAR_SVG_PRIMARY };
    },
    template: `
      <div class="d-flex flex-column ga-3 align-start">
        <div class="d-flex ga-4 align-center">
          <MagicAvatar :src="avatarSvg" name="Active Engineer" size="lg" :status="status" :status-label="'Status: ' + status" />
          <div>
            <div class="font-weight-medium">Sukrut Sathaye</div>
            <div class="text-caption text-medium-emphasis">Current presence: {{ status }}</div>
          </div>
        </div>
        <div class="d-flex flex-wrap ga-2">
          <MagicButton label="Online" size="xs" color="success" :variant="status === 'online' ? 'filled' : 'outlined'" @click="setStatus('online')" />
          <MagicButton label="Busy" size="xs" color="error" :variant="status === 'busy' ? 'filled' : 'outlined'" @click="setStatus('busy')" />
          <MagicButton label="Offline" size="xs" color="neutral" :variant="status === 'offline' ? 'filled' : 'outlined'" @click="setStatus('offline')" />
        </div>
      </div>
    `,
  }),
};

/**
 * Showcases muted offline/deactivated user representations and pending placeholder silhouettes.
 */
export const DisabledAndLoading: Story = {
  render: () => ({
    components: { MagicAvatar },
    template: `
      <div class="d-flex flex-wrap ga-4 align-center">
        <MagicAvatar name="Offline Reviewer" status="offline" color="neutral" />
        <MagicAvatar icon="account-off-outline" color="neutral" shape="rounded" aria-label="Deactivated account" />
        <MagicAvatar icon="timer-sand" color="secondary" aria-label="Pending invitation" />
      </div>
    `,
  }),
};

/**
 * Exercises fallback initials truncation (`>2` words or `>2` chars), single-letter names, and omitted `src`.
 */
export const ErrorAndEdgeCases: Story = {
  render: () => ({
    components: { MagicAvatar },
    template: `
      <div class="d-flex flex-wrap ga-4 align-center">
        <MagicAvatar name="Ada Lovelace Byron" color="primary" />
        <MagicAvatar initials="ABCD" color="secondary" />
        <MagicAvatar name="A" color="tertiary" />
        <MagicAvatar color="neutral" aria-label="Anonymous empty avatar" />
      </div>
    `,
  }),
};

/**
 * Demonstrates custom `#default` slot content and overlapping team avatar stack composition.
 */
export const CustomSlotsAndComposition: Story = {
  render: () => ({
    components: { MagicAvatar },
    setup: () => ({ avatarSvg: AVATAR_SVG_PRIMARY, tealSvg: AVATAR_SVG_TEAL }),
    template: `
      <div class="d-flex flex-wrap ga-6 align-center">
        <MagicAvatar color="secondary" shape="rounded" size="lg" aria-label="VIP member">
          <span class="text-caption font-weight-bold">VIP</span>
        </MagicAvatar>
        <div class="d-inline-flex align-center">
          <MagicAvatar :src="avatarSvg" name="Member One" size="sm" />
          <MagicAvatar :src="tealSvg" name="Member Two" size="sm" class="ms-n2" />
          <MagicAvatar initials="KL" color="tertiary" size="sm" class="ms-n2" />
          <MagicAvatar color="neutral" size="sm" class="ms-n2" aria-label="3 more members">
            <span class="text-caption font-weight-bold">+3</span>
          </MagicAvatar>
        </div>
      </div>
    `,
  }),
};

/**
 * Verifies avatar surface contrast, inline SVG rendering, and status dots under the dark theme palette.
 */
export const DarkTheme: Story = {
  globals: { theme: 'dark-theme' },
  render: () => ({
    components: { MagicAvatar },
    setup: () => ({ avatarSvg: AVATAR_SVG_PRIMARY }),
    template: `
      <div class="d-flex flex-wrap ga-4 align-center">
        <MagicAvatar :src="avatarSvg" name="Dark Image" status="online" />
        <MagicAvatar name="Sukrut Sathaye" color="primary" status="online" />
        <MagicAvatar name="Build Bot" color="secondary" shape="rounded" status="busy" />
        <MagicAvatar icon="robot-outline" color="tertiary" shape="square" status="offline" />
      </div>
    `,
  }),
};
