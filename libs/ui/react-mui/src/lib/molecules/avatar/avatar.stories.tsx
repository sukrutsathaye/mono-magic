import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, userEvent, within } from 'storybook/test';
import { MagicMuiThemeProvider } from '../../theme/mui-theme';
import { MagicAvatar, MagicAvatarGroup } from './avatar';

const SAMPLE_AVATAR_BLUE =
  'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64"><rect width="64" height="64" fill="%231976d2"/><circle cx="32" cy="24" r="11" fill="%23ffffff"/><path d="M14 54c3-10 33-10 36 0" fill="%23ffffff"/></svg>';

const SAMPLE_AVATAR_VIOLET =
  'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64"><rect width="64" height="64" fill="%236750a4"/><circle cx="32" cy="24" r="11" fill="%23ffffff"/><path d="M14 54c3-10 33-10 36 0" fill="%23ffffff"/></svg>';

/**
 * `MagicAvatar` and `MagicAvatarGroup` provide Material 3 user/workspace identity
 * badges with deterministic image -> initials -> icon fallback, status dots,
 * shape variants, and stacked `+N` overflow groups.
 *
 * - **References**:
 *   - [MUI Avatar](https://mui.com/material-ui/react-avatar/)
 */
const meta: Meta<typeof MagicAvatar> = {
  title: 'Molecules/Avatar',
  component: MagicAvatar,
  tags: ['autodocs', 'snapshot'],
  args: {
    name: 'Ada Lovelace',
    size: 'md',
    color: 'primary',
    shape: 'circle',
    status: 'online',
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
      options: ['online', 'busy', 'offline'],
      table: { category: 'Status' },
    },
    statusLabel: { control: 'text', table: { category: 'Status' } },
    onImageError: { action: 'imageErrored', table: { category: 'Events' } },
    children: { control: false, table: { category: 'Slots' } },
    sx: { control: false, table: { category: 'Appearance' } },
    className: { control: 'text', table: { category: 'Appearance' } },
    ref: { control: false, table: { category: 'Accessibility' } },
  },
};

export default meta;
type Story = StoryObj<typeof MagicAvatar>;

/**
 * Default avatar with derived initials and online status badge.
 */
export const Default: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText('AL')).toBeInTheDocument();
    await expect(
      canvas.getByRole('img', { name: 'Status: online' }),
    ).toBeInTheDocument();
  },
};

/**
 * Fallback hierarchy: inline SVG image -> derived initials -> custom icon -> default person icon.
 */
export const FallbackChain: Story = {
  render: () => (
    <Stack direction="row" spacing={2} sx={{ alignItems: 'center' }}>
      <MagicAvatar
        src={SAMPLE_AVATAR_BLUE}
        alt="Ada Lovelace"
        name="Ada Lovelace"
        status="online"
      />
      <MagicAvatar name="Grace Hopper" color="secondary" status="busy" />
      <MagicAvatar icon="engineering" color="tertiary" status="offline" />
      <MagicAvatar color="neutral" />
    </Stack>
  ),
};

/**
 * Comparison of all 5 sizes (`xs`..`xl`) and 3 geometric shapes (`circle`, `rounded`, `square`).
 */
export const SizesAndShapes: Story = {
  render: () => (
    <Stack spacing={2}>
      <Stack direction="row" spacing={2} sx={{ alignItems: 'center' }}>
        {(['xs', 'sm', 'md', 'lg', 'xl'] as const).map((size) => (
          <MagicAvatar
            key={size}
            size={size}
            name="Design System"
            color="primary"
          />
        ))}
      </Stack>
      <Stack direction="row" spacing={2} sx={{ alignItems: 'center' }}>
        {(['circle', 'rounded', 'square'] as const).map((shape) => (
          <MagicAvatar
            key={shape}
            shape={shape}
            size="lg"
            name={shape}
            color="secondary"
          />
        ))}
      </Stack>
    </Stack>
  ),
};

/**
 * Stacked `MagicAvatarGroup` with `max` overflow `+N` indicator and click callback.
 */
export const GroupWithOverflow: Story = {
  render: () => {
    const onAvatarClick = fn();
    return (
      <Stack spacing={2} sx={{ alignItems: 'flex-start' }}>
        <MagicAvatarGroup
          testId="story-avatar-group"
          max={3}
          size="md"
          spacing="normal"
          onAvatarClick={onAvatarClick}
          items={[
            {
              id: 'ada',
              name: 'Ada Lovelace',
              src: SAMPLE_AVATAR_BLUE,
              status: 'online',
            },
            {
              id: 'grace',
              name: 'Grace Hopper',
              src: SAMPLE_AVATAR_VIOLET,
              status: 'busy',
            },
            { id: 'alan', name: 'Alan Turing', color: 'tertiary' },
            { id: 'tim', name: 'Tim Berners', color: 'secondary' },
            { id: 'margaret', name: 'Margaret Hamilton', color: 'success' },
          ]}
        />
      </Stack>
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText('+2')).toBeInTheDocument();
    await userEvent.click(canvas.getByTestId('story-avatar-group-item-ada'));
  },
};

/**
 * Geometric shape variants (`circle`, `rounded`, `square`) with image, initials, and icon modes.
 */
export const Variants: Story = {
  render: () => (
    <Stack direction="row" spacing={2} sx={{ alignItems: 'center' }}>
      <MagicAvatar shape="circle" src={SAMPLE_AVATAR_BLUE} name="Ada Lovelace" status="online" />
      <MagicAvatar shape="rounded" name="Grace Hopper" color="secondary" status="busy" />
      <MagicAvatar shape="square" icon="engineering" color="tertiary" status="offline" />
    </Stack>
  ),
};

/**
 * Combined atomic sizes (`xs`..`xl`) across semantic palette color intents.
 */
export const SizesAndColors: Story = {
  render: () => (
    <Stack direction="row" spacing={2} useFlexGap sx={{ alignItems: 'center', flexWrap: 'wrap' }}>
      <MagicAvatar size="xs" color="primary" name="Primary User" />
      <MagicAvatar size="sm" color="secondary" name="Secondary User" />
      <MagicAvatar size="md" color="tertiary" name="Tertiary User" />
      <MagicAvatar size="lg" color="success" name="Success User" />
      <MagicAvatar size="xl" color="warning" name="Warning User" />
      <MagicAvatar size="md" color="error" name="Error User" />
      <MagicAvatar size="md" color="neutral" name="Neutral User" />
    </Stack>
  ),
};

/**
 * Offline and neutral inactive presence states.
 */
export const DisabledAndLoading: Story = {
  render: () => (
    <Stack direction="row" spacing={2} sx={{ alignItems: 'center' }}>
      <MagicAvatar name="Offline Member" color="neutral" status="offline" statusLabel="Offline" />
      <MagicAvatar icon="hourglass_empty" color="neutral" ariaLabel="Loading profile" />
    </Stack>
  ),
};

/**
 * Edge cases: empty fallback (default person icon), single-word initials, and `+N` group overflow.
 */
export const ErrorAndEdgeCases: Story = {
  render: () => (
    <Stack direction="row" spacing={2} sx={{ alignItems: 'center' }}>
      <MagicAvatar color="error" ariaLabel="Unassigned user" />
      <MagicAvatar name="Z" color="warning" />
      <MagicAvatarGroup
        max={2}
        items={[
          { id: '1', name: 'One' },
          { id: '2', name: 'Two' },
          { id: '3', name: 'Three' },
          { id: '4', name: 'Four' },
        ]}
      />
    </Stack>
  ),
};

/**
 * Composed `MagicAvatarGroup` mixing portrait images, initials, icons, and presence dots.
 */
export const CustomSlotsAndComposition: Story = {
  render: () => (
    <MagicAvatarGroup
      max={4}
      size="lg"
      spacing="tight"
      items={[
        { id: 'a', name: 'Ada Lovelace', src: SAMPLE_AVATAR_BLUE, status: 'online' },
        { id: 'g', name: 'Grace Hopper', src: SAMPLE_AVATAR_VIOLET, status: 'busy' },
        { id: 'b', icon: 'smart_toy', color: 'tertiary' },
        { id: 'c', name: 'Alan Turing', color: 'success' },
        { id: 'd', name: 'Linus Torvalds', color: 'neutral' },
      ]}
    />
  ),
};

/**
 * Dark theme contrast verification using `cyan-orange` dark palette.
 */
export const DarkTheme: Story = {
  globals: { theme: 'cyan-orange' },
  parameters: { backgrounds: { default: 'dark' } },
  render: () => (
    <MagicMuiThemeProvider palette="cyan-orange">
      <Box sx={{ bgcolor: 'background.default', color: 'text.primary', p: 2, borderRadius: 1 }}>
        <Stack direction="row" spacing={2} sx={{ alignItems: 'center' }}>
          <MagicAvatar src={SAMPLE_AVATAR_BLUE} name="Ada Lovelace" status="online" />
          <MagicAvatar name="Grace Hopper" color="secondary" shape="rounded" status="busy" />
          <MagicAvatar icon="person" color="tertiary" shape="square" status="offline" />
        </Stack>
      </Box>
    </MagicMuiThemeProvider>
  ),
};

