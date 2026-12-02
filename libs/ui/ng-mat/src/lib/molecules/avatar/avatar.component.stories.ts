import type { Meta, StoryObj } from '@storybook/angular';
import { moduleMetadata } from '@storybook/angular';
import { expect, fireEvent, within } from 'storybook/test';
import {
  MagicAvatarComponent,
  MagicAvatarGroupComponent,
} from './avatar.component';

const AVATAR_IMAGE =
  'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><defs><linearGradient id="av" x1="0" y1="0" x2="1" y2="1"><stop offset="0%25" stop-color="%236750a4"/><stop offset="100%25" stop-color="%23d0bcff"/></linearGradient></defs><rect width="64" height="64" fill="url(%23av)"/><circle cx="32" cy="24" r="10" fill="%23ffffff"/><path d="M16 54c0-9 7-15 16-15s16 6 16 15" fill="%23ffffff"/></svg>';

/**
 * `MagicAvatarComponent` and `MagicAvatarGroupComponent` display user
 * identities with image -> initials -> Material icon fallback, presence
 * status dots (`online`, `busy`, `offline`), `circle`/`rounded`/`square`
 * shapes, and overlapping `+N` avatar stacks.
 */
const meta: Meta<MagicAvatarComponent> = {
  title: 'Molecules/Avatar',
  component: MagicAvatarComponent,
  args: {
    name: 'Ada Lovelace',
    size: 'md',
    color: 'primary',
    shape: 'circle',
  },
  argTypes: {
    src: { control: 'text', table: { category: 'Media' } },
    alt: { control: 'text', table: { category: 'Media' } },
    name: { control: 'text', table: { category: 'Content' } },
    initials: { control: 'text', table: { category: 'Content' } },
    icon: { control: 'text', table: { category: 'Content' } },
    size: {
      control: 'select',
      options: ['xs', 'sm', 'md', 'lg', 'xl'],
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
    shape: {
      control: 'select',
      options: ['circle', 'rounded', 'square'],
      table: { category: 'Appearance' },
    },
    status: {
      control: 'select',
      options: [undefined, 'online', 'busy', 'offline'],
      table: { category: 'Status' },
    },
    statusLabel: { control: 'text', table: { category: 'Status' } },
    id: { control: 'text', table: { category: 'Accessibility' } },
    testId: { control: 'text', table: { category: 'Accessibility' } },
    ariaLabel: { control: 'text', table: { category: 'Accessibility' } },
  },
};

export default meta;
type Story = StoryObj<MagicAvatarComponent>;

/**
 * Default avatar rendering an inline SVG portrait with an online status indicator.
 *
 * Inputs: `src`, `name="Ada Lovelace"`, `status="online"`.
 */
export const Default: Story = {
  args: {
    src: AVATAR_IMAGE,
    alt: 'Ada Lovelace',
    status: 'online',
    statusLabel: 'Online',
    testId: 'default-avatar',
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const portrait = canvas.getByRole('img', { name: 'Ada Lovelace' });
    await expect(portrait).toBeInTheDocument();
    const statusDot = canvas.getByRole('status', { name: 'Online' });
    await expect(statusDot).toBeInTheDocument();
  },
};

/**
 * Comparison of image, derived initials, explicit initials, and icon fallbacks across shapes and sizes.
 *
 * Inputs: `size="xs" | "sm" | "md" | "lg" | "xl"`, `shape="circle" | "rounded" | "square"`, `status`.
 */
export const FallbacksShapesAndSizes: Story = {
  render: (args) => ({
    props: { ...args, sampleImg: AVATAR_IMAGE },
    template: `
      <div style="display: flex; flex-wrap: wrap; gap: 16px; align-items: center;">
        <magic-avatar [src]="sampleImg" alt="Portrait" size="xl" shape="circle" status="online" />
        <magic-avatar name="Grace Hopper" size="lg" color="secondary" shape="rounded" status="busy" />
        <magic-avatar initials="ML" size="md" color="tertiary" shape="square" status="offline" />
        <magic-avatar icon="smart_toy" size="sm" color="success" />
        <magic-avatar name="Zoe" size="xs" color="neutral" />
      </div>
    `,
  }),
};

/**
 * Overlapping avatar stack collapsing excess members into a `+N` overflow badge.
 *
 * Inputs: `items` (5 users), `max=3`, `spacing="normal"`.
 */
export const GroupOverflow: Story = {
  decorators: [
    moduleMetadata({
      imports: [MagicAvatarGroupComponent],
    }),
  ],
  render: (args) => ({
    props: {
      ...args,
      groupItems: [
        { id: '1', src: AVATAR_IMAGE, name: 'Ada Lovelace', status: 'online' },
        { id: '2', name: 'Alan Turing', color: 'secondary', status: 'busy' },
        { id: '3', name: 'Grace Hopper', color: 'tertiary' },
        { id: '4', name: 'Margaret Hamilton', color: 'success' },
        { id: '5', name: 'Linus Torvalds', color: 'neutral' },
      ],
    },
    template: `
      <div style="display: grid; gap: 16px;">
        <magic-avatar-group [items]="groupItems" [max]="3" size="md" spacing="normal" ariaLabel="Core maintainers" />
        <magic-avatar-group [items]="groupItems" [max]="4" size="lg" spacing="tight" ariaLabel="Reviewers" />
      </div>
    `,
  }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText('+2')).toBeInTheDocument();
    await expect(canvas.getByText('+1')).toBeInTheDocument();
  },
};

/**
 * Geometric shape variants (`circle`, `rounded`, `square`) with image, initials, and icon modes.
 */
export const Variants: Story = {
  render: () => ({
    props: { sampleImg: AVATAR_IMAGE },
    template: `
      <div style="display: flex; gap: 16px; align-items: center;">
        <magic-avatar shape="circle" [src]="sampleImg" name="Ada Lovelace" status="online" />
        <magic-avatar shape="rounded" name="Grace Hopper" color="secondary" status="busy" />
        <magic-avatar shape="square" icon="engineering" color="tertiary" status="offline" />
      </div>
    `,
  }),
};

/**
 * Combined atomic sizes (`xs`..`xl`) across semantic palette color intents.
 */
export const SizesAndColors: Story = {
  render: () => ({
    template: `
      <div style="display: flex; gap: 16px; flex-wrap: wrap; align-items: center;">
        <magic-avatar size="xs" color="primary" name="Primary User" />
        <magic-avatar size="sm" color="secondary" name="Secondary User" />
        <magic-avatar size="md" color="tertiary" name="Tertiary User" />
        <magic-avatar size="lg" color="success" name="Success User" />
        <magic-avatar size="xl" color="warning" name="Warning User" />
        <magic-avatar size="md" color="error" name="Error User" />
        <magic-avatar size="md" color="neutral" name="Neutral User" />
      </div>
    `,
  }),
};

/**
 * Offline and neutral inactive presence states.
 */
export const DisabledAndLoading: Story = {
  render: () => ({
    template: `
      <div style="display: flex; gap: 16px; align-items: center;">
        <magic-avatar name="Offline Member" color="neutral" status="offline" statusLabel="Offline" />
        <magic-avatar icon="hourglass_empty" color="neutral" ariaLabel="Loading profile" />
      </div>
    `,
  }),
};

/**
 * Edge cases: broken image falling back to derived initials, default person icon, and single-letter name.
 */
export const ErrorAndEdgeCases: Story = {
  render: () => ({
    props: { sampleImg: AVATAR_IMAGE },
    template: `
      <div style="display: flex; gap: 16px; align-items: center;">
        <magic-avatar [src]="sampleImg" alt="Fallback test" name="Ada Lovelace" color="error" testId="fallback-avatar" />
        <magic-avatar color="error" ariaLabel="Unassigned user" />
        <magic-avatar name="Z" color="warning" />
      </div>
    `,
  }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const img = canvas.getByRole('img', { name: 'Fallback test' });
    fireEvent.error(img);
    await expect(await canvas.findByText('AL')).toBeInTheDocument();
  },
};

/**
 * Composed `<magic-avatar-group>` mixing portrait images, initials, icons, and presence dots.
 */
export const CustomSlotsAndComposition: Story = {
  decorators: [
    moduleMetadata({
      imports: [MagicAvatarGroupComponent],
    }),
  ],
  render: () => ({
    props: {
      groupItems: [
        { id: '1', src: AVATAR_IMAGE, name: 'Ada Lovelace', status: 'online' },
        { id: '2', name: 'Grace Hopper', color: 'secondary', status: 'busy' },
        { id: '3', icon: 'smart_toy', color: 'tertiary' },
        { id: '4', name: 'Alan Turing', color: 'success' },
      ],
    },
    template: `<magic-avatar-group [items]="groupItems" [max]="3" size="lg" spacing="tight" ariaLabel="Composite team" />`,
  }),
};

/**
 * Dark theme contrast verification using `dark-theme` palette.
 */
export const DarkTheme: Story = {
  globals: { theme: 'dark-theme' },
  parameters: { backgrounds: { default: 'dark' } },
  render: () => ({
    props: { sampleImg: AVATAR_IMAGE },
    template: `
      <div style="display: flex; gap: 16px; align-items: center;">
        <magic-avatar [src]="sampleImg" name="Ada Lovelace" status="online" />
        <magic-avatar name="Grace Hopper" color="secondary" shape="rounded" status="busy" />
        <magic-avatar icon="person" color="tertiary" shape="square" status="offline" />
      </div>
    `,
  }),
};

