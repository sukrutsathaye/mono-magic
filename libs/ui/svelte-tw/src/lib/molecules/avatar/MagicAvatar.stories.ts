import type { Meta, StoryObj } from '@storybook/svelte-vite';
import { expect, fn, userEvent, within } from 'storybook/test';
import StoryMatrix from '../../../../.storybook/StoryMatrix.svelte';
import MagicAvatar from './MagicAvatar.svelte';

const AVATAR_SVG_INDIGO = `data:image/svg+xml;utf8,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" fill="#4f46e5"/><circle cx="32" cy="24" r="12" fill="#e0e7ff"/><path d="M14 56c2-11 11-18 18-18s16 7 18 18" fill="#e0e7ff"/></svg>',
)}`;

const AVATAR_SVG_TEAL = `data:image/svg+xml;utf8,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" fill="#0d9488"/><circle cx="32" cy="24" r="12" fill="#ccfbf1"/><path d="M14 56c2-11 11-18 18-18s16 7 18 18" fill="#ccfbf1"/></svg>',
)}`;

/**
 * `MagicAvatar` displays user or workspace identity with a deterministic fallback cascade
 * (`src` image → explicit `initials` → two-letter initials derived from `name` → `icon` glyph → `'👤'`),
 * optional live presence indicators (`online`, `busy`, `offline`), and Material 3 color intents.
 *
 * - **Shapes**: `circle`, `rounded`, `square`.
 * - **Sizes**: `xs` (24px), `sm` (32px), `md` (40px), `lg` (48px), `xl` (64px).
 * - **Colors**: `primary`, `secondary`, `tertiary`, `success`, `warning`, `error`, `neutral` via Tailwind CSS v4 tokens.
 * - **References**:
 *   - [Material 3 Badges & Presence Indicators](https://m3.material.io/components/badges/overview)
 *   - [Svelte 5 `$derived` Rune](https://svelte.dev/docs/svelte/$derived)
 */
const meta: Meta<typeof MagicAvatar> = {
  title: 'Molecules/Avatar',
  component: MagicAvatar,
  tags: ['autodocs', 'snapshot'],
  parameters: {
    docs: {
      description: {
        component:
          '`MagicAvatar` renders accessible `role="img"` identity badges with image fallback handling, automatic initials derivation, 3 corner shapes, 5 atomic sizes, and presence status dots.',
      },
    },
  },
  argTypes: {
    src: {
      control: 'text',
      description: 'Image URL or inline `data:image/svg+xml` URI; falls back automatically on load error.',
      table: { category: 'Content' },
    },
    name: {
      control: 'text',
      description: 'Full display name used for accessible labeling and automatic 2-letter initials derivation.',
      table: { category: 'Content' },
    },
    initials: {
      control: 'text',
      description: 'Explicit initials override (up to 2 uppercase characters) when `src` is absent.',
      table: { category: 'Content' },
    },
    icon: {
      control: 'text',
      description: 'Fallback glyph rendered when neither `src` nor initials are provided.',
      table: { category: 'Content' },
    },
    shape: {
      control: 'select',
      options: ['circle', 'rounded', 'square'],
      description: 'Avatar frame geometry (`circle`, `rounded` 12px radius, or sharp `square`).',
      table: { category: 'Appearance' },
    },
    size: {
      control: 'select',
      options: ['xs', 'sm', 'md', 'lg', 'xl'],
      description: 'Standardized atomic dimension scale (`xs` 24px through `xl` 64px).',
      table: { category: 'Appearance' },
    },
    color: {
      control: 'select',
      options: ['primary', 'secondary', 'tertiary', 'success', 'warning', 'error', 'neutral'],
      description: 'Semantic Material 3 background palette applied to initials/icon fallbacks.',
      table: { category: 'Appearance' },
    },
    status: {
      control: 'select',
      options: ['online', 'busy', 'offline'],
      description: 'Optional bottom-right presence badge indicator.',
      table: { category: 'State' },
    },
    alt: {
      control: 'text',
      description: 'Alternative text forwarded to the inner `<img>` and `aria-label` fallback.',
      table: { category: 'Accessibility' },
    },
    statusLabel: {
      control: 'text',
      description: 'Accessible `aria-label` describing the `status` presence dot.',
      table: { category: 'Accessibility' },
    },
    id: {
      control: 'text',
      description: 'Optional root DOM element `id`.',
      table: { category: 'Accessibility' },
    },
    testId: {
      control: 'text',
      description: 'Deterministic `data-testid` prefix for root, image, initials, icon, and status elements.',
      table: { category: 'Accessibility' },
    },
    ariaLabel: {
      control: 'text',
      description: 'Explicit `aria-label` override on the root `role="img"` element.',
      table: { category: 'Accessibility' },
    },
  },
  args: {
    name: 'Ada Lovelace',
    size: 'md',
    color: 'primary',
    shape: 'circle',
    status: 'online',
    statusLabel: 'Online',
  },
};

export default meta;
type Story = StoryObj<typeof meta>;

/**
 * Default avatar deriving `'AL'` initials from `'Ada Lovelace'` with an online presence indicator.
 */
export const Default: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByTestId('magic-avatar-initials')).toHaveTextContent('AL');
    await expect(canvas.getByTestId('magic-avatar-status')).toHaveAttribute('aria-label', 'Online');
  },
};

/**
 * Side-by-side comparison of `circle`, `rounded`, and `square` avatar shapes across image, initials, and icon content.
 */
export const Variants: Story = {
  render: () => ({
    Component: StoryMatrix,
    props: {
      component: MagicAvatar,
      layout: 'row',
      items: [
        {
          label: 'Circle Image',
          props: {
            testId: 'avatar-circle-img',
            src: AVATAR_SVG_INDIGO,
            name: 'Ada Lovelace',
            shape: 'circle',
            status: 'online',
          },
        },
        {
          label: 'Rounded Initials',
          props: {
            testId: 'avatar-rounded-initials',
            name: 'Grace Hopper',
            shape: 'rounded',
            color: 'secondary',
            status: 'busy',
          },
        },
        {
          label: 'Square Workspace',
          props: {
            testId: 'avatar-square-initials',
            initials: 'MM',
            name: 'Mono Magic',
            shape: 'square',
            color: 'tertiary',
          },
        },
        {
          label: 'Icon Fallback',
          props: {
            testId: 'avatar-icon',
            icon: '🤖',
            ariaLabel: 'Automation Bot',
            shape: 'circle',
            color: 'neutral',
            status: 'online',
          },
        },
      ],
    },
  }),
};

/**
 * Exercises all 5 `AtomicSize` dimensions (`xs`..`xl`) alongside all 7 semantic `ColorIntent` palettes.
 */
export const SizesAndColors: Story = {
  render: () => ({
    Component: StoryMatrix,
    props: {
      component: MagicAvatar,
      layout: 'row',
      items: [
        { props: { testId: 'avatar-xs', name: 'XS', initials: 'XS', size: 'xs', color: 'primary' } },
        { props: { testId: 'avatar-sm', name: 'SM', initials: 'SM', size: 'sm', color: 'secondary' } },
        { props: { testId: 'avatar-md', name: 'MD', initials: 'MD', size: 'md', color: 'tertiary' } },
        { props: { testId: 'avatar-lg', name: 'LG', initials: 'LG', size: 'lg', color: 'success' } },
        { props: { testId: 'avatar-xl', name: 'XL', initials: 'XL', size: 'xl', color: 'warning' } },
        { props: { testId: 'avatar-error', name: 'Error', initials: 'ER', size: 'md', color: 'error' } },
        { props: { testId: 'avatar-neutral', name: 'Neutral', initials: 'NT', size: 'md', color: 'neutral' } },
      ],
    },
  }),
};

const avatarClickSpy = fn();

/**
 * Interactive focusable profile trigger verifying click forwarding and live presence status labeling.
 */
export const InteractiveStates: Story = {
  args: {
    testId: 'avatar-interactive',
    name: 'Grace Hopper',
    size: 'lg',
    color: 'secondary',
    status: 'busy',
    statusLabel: 'In deep-work session',
    tabindex: 0,
    class: 'cursor-pointer ring-offset-2 transition-shadow hover:ring-2 hover:ring-indigo-500',
    onclick: avatarClickSpy,
  },
  play: async ({ canvasElement }) => {
    avatarClickSpy.mockClear();
    const canvas = within(canvasElement);
    const avatar = canvas.getByTestId('avatar-interactive');
    await userEvent.click(avatar);
    await expect(avatarClickSpy).toHaveBeenCalledTimes(1);
    await expect(canvas.getByTestId('avatar-interactive-status')).toHaveAttribute(
      'aria-label',
      'In deep-work session',
    );
  },
};

/**
 * Showcases `offline` presence states and muted/deactivated member avatars.
 */
export const DisabledAndLoading: Story = {
  render: () => ({
    Component: StoryMatrix,
    props: {
      component: MagicAvatar,
      layout: 'row',
      items: [
        {
          label: 'Offline Member',
          props: {
            testId: 'avatar-offline',
            name: 'Alan Turing',
            color: 'neutral',
            status: 'offline',
            statusLabel: 'Offline',
          },
        },
        {
          label: 'Deactivated Account',
          props: {
            testId: 'avatar-deactivated',
            src: AVATAR_SVG_TEAL,
            name: 'Archived User',
            status: 'offline',
            class: 'opacity-45 grayscale',
          },
        },
        {
          label: 'Pending Invite Placeholder',
          props: {
            testId: 'avatar-pending',
            icon: '⏳',
            ariaLabel: 'Pending invitation',
            color: 'neutral',
            shape: 'rounded',
            class: 'opacity-65',
          },
        },
      ],
    },
  }),
};

/**
 * Exercises single-word names, multi-part names, >2 character `initials` clamping, `icon` fallback, and empty-prop default `'👤'`.
 */
export const ErrorAndEdgeCases: Story = {
  render: () => ({
    Component: StoryMatrix,
    props: {
      component: MagicAvatar,
      layout: 'row',
      items: [
        {
          label: 'Single Name ("Plato")',
          props: { testId: 'avatar-single-name', name: 'Plato', color: 'primary' },
        },
        {
          label: '3-Part Name ("Mary Lou Jepsen")',
          props: { testId: 'avatar-multi-name', name: 'Mary Lou Jepsen', color: 'secondary' },
        },
        {
          label: 'Clamped Initials ("ABCD" -> "AB")',
          props: { testId: 'avatar-clamped', initials: 'abcd', ariaLabel: 'Clamped', color: 'warning' },
        },
        {
          label: 'Icon Only',
          props: { testId: 'avatar-icon-only', icon: '⚡', ariaLabel: 'System', color: 'error' },
        },
        {
          label: 'Zero Props Default',
          props: { testId: 'avatar-zero-props', color: 'neutral' },
        },
      ],
    },
  }),
};

/**
 * Demonstrates inline SVG portraits composed with `online`, `busy`, and `offline` rings across all 3 shapes.
 */
export const CustomSlotsAndComposition: Story = {
  render: () => ({
    Component: StoryMatrix,
    props: {
      component: MagicAvatar,
      layout: 'row',
      items: [
        {
          label: 'Portrait + Online',
          props: {
            testId: 'avatar-comp-1',
            src: AVATAR_SVG_INDIGO,
            name: 'Margaret Hamilton',
            size: 'lg',
            shape: 'circle',
            status: 'online',
            statusLabel: 'Available for review',
          },
        },
        {
          label: 'Rounded + Busy',
          props: {
            testId: 'avatar-comp-2',
            src: AVATAR_SVG_TEAL,
            name: 'Katherine Johnson',
            size: 'lg',
            shape: 'rounded',
            status: 'busy',
            statusLabel: 'Presenting',
          },
        },
        {
          label: 'Square Team Badge',
          props: {
            testId: 'avatar-comp-3',
            initials: 'UI',
            name: 'UI Platform Guild',
            size: 'lg',
            shape: 'square',
            color: 'tertiary',
          },
        },
      ],
    },
  }),
};

/**
 * Verifies dark-mode `dark:ring-slate-900` presence badge cutouts and semantic color contrast.
 */
export const DarkTheme: Story = {
  globals: { theme: 'dark-theme' },
  render: () => ({
    Component: StoryMatrix,
    props: {
      component: MagicAvatar,
      layout: 'row',
      items: [
        {
          props: {
            testId: 'avatar-dark-img',
            src: AVATAR_SVG_INDIGO,
            name: 'Ada Lovelace',
            size: 'lg',
            status: 'online',
          },
        },
        {
          props: {
            testId: 'avatar-dark-primary',
            name: 'Grace Hopper',
            size: 'lg',
            color: 'primary',
            status: 'busy',
          },
        },
        {
          props: {
            testId: 'avatar-dark-tertiary',
            initials: 'MM',
            size: 'lg',
            shape: 'rounded',
            color: 'tertiary',
            status: 'offline',
          },
        },
        {
          props: {
            testId: 'avatar-dark-error',
            icon: '🛡️',
            ariaLabel: 'Security Bot',
            size: 'lg',
            shape: 'square',
            color: 'error',
          },
        },
      ],
    },
  }),
};
