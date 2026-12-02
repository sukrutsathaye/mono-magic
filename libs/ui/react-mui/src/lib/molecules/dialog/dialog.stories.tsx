import { useEffect, useState } from 'react';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, screen, userEvent, waitFor, within } from 'storybook/test';
import { MagicButton } from '../../atoms/button/button';
import { MagicMuiThemeProvider } from '../../theme/mui-theme';
import { MagicDialog } from './dialog';

function StatefulDialogDemo(args: React.ComponentProps<typeof MagicDialog>) {
  const [open, setOpen] = useState(Boolean(args.open));

  useEffect(() => {
    setOpen(Boolean(args.open));
  }, [args.open]);

  return (
    <Stack spacing={2} sx={{ alignItems: 'flex-start' }}>
      {!open && (
        <MagicButton
          label={args.disablePortal === false ? 'Open Confirmation Dialog' : 'Reopen Dialog'}
          variant={args.disablePortal === false ? 'filled' : 'tonal'}
          leadingIcon="open_in_new"
          onClick={() => setOpen(true)}
        />
      )}
      <MagicDialog
        {...args}
        open={open}
        onClose={(reason) => {
          args.onClose?.(reason);
          setOpen(false);
        }}
        onActionClick={(action) => {
          args.onActionClick?.(action);
          setOpen(false);
        }}
      />
    </Stack>
  );
}

/**
 * `MagicDialog` is the Material 3 modal dialog molecule composing MUI v9 `Dialog`,
 * title/subtitle header with optional close button, scrollable body content, and
 * `MagicButton` footer actions.
 *
 * - **References**:
 *   - [Material 3 Dialogs](https://m3.material.io/components/dialogs/overview)
 *   - [MUI Dialog](https://mui.com/material-ui/react-dialog/)
 */
const meta: Meta<typeof MagicDialog> = {
  title: 'Molecules/Dialog',
  component: MagicDialog,
  tags: ['autodocs', 'snapshot'],
  args: {
    open: true,
    title: 'Publish Design Tokens',
    subtitle: 'Release v2.4.0 to workspace packages',
    content:
      'Publishing will regenerate Material 3 color variables and notify dependent libraries.',
    size: 'md',
    dismissible: true,
    closeOnBackdropClick: true,
    closeOnEscape: true,
    showCloseButton: true,
    scrollable: false,
    alignActions: 'end',
    disablePortal: true,
    actions: [
      { id: 'cancel', label: 'Cancel', variant: 'text', color: 'neutral' },
      {
        id: 'publish',
        label: 'Publish',
        variant: 'filled',
        color: 'primary',
        icon: 'rocket_launch',
      },
    ],
    onClose: fn(),
    onActionClick: fn(),
  },
  argTypes: {
    open: { control: 'boolean', table: { category: 'State' } },
    title: { control: 'text', table: { category: 'Content' } },
    subtitle: { control: 'text', table: { category: 'Content' } },
    content: { control: 'text', table: { category: 'Content' } },
    size: {
      control: 'select',
      options: ['sm', 'md', 'lg', 'fullscreen'],
      table: { category: 'Appearance' },
    },
    dismissible: { control: 'boolean', table: { category: 'Behavior' } },
    closeOnBackdropClick: {
      control: 'boolean',
      table: { category: 'Behavior' },
    },
    closeOnEscape: { control: 'boolean', table: { category: 'Behavior' } },
    showCloseButton: { control: 'boolean', table: { category: 'Behavior' } },
    scrollable: { control: 'boolean', table: { category: 'Layout' } },
    actions: { control: 'object', table: { category: 'Content' } },
    alignActions: {
      control: 'select',
      options: ['start', 'end'],
      table: { category: 'Layout' },
    },
    disablePortal: { control: 'boolean', table: { category: 'Layout' } },
    onClose: { action: 'closed', table: { category: 'Events' } },
    onActionClick: { action: 'actionClicked', table: { category: 'Events' } },
    headerSlot: { control: false, table: { category: 'Slots' } },
    footerSlot: { control: false, table: { category: 'Slots' } },
    children: { control: false, table: { category: 'Slots' } },
    container: { control: false, table: { category: 'Layout' } },
    sx: { control: false, table: { category: 'Appearance' } },
    className: { control: 'text', table: { category: 'Appearance' } },
    ref: { control: false, table: { category: 'Accessibility' } },
  },
  decorators: [
    (Story) => (
      <Box
        sx={{
          position: 'relative',
          minHeight: 360,
          '& .MuiDialog-root': { position: 'relative' },
          '& .MuiBackdrop-root': { position: 'absolute' },
          '& .MuiDialog-container': {
            position: 'relative',
            minHeight: 340,
          },
        }}
      >
        <Story />
      </Box>
    ),
  ],
  render: (args) => <StatefulDialogDemo {...args} />,
};

export default meta;
type Story = StoryObj<typeof MagicDialog>;

/**
 * Default inline-contained dialog snapshot verifying action button, close state, and reopen flow.
 */
export const Default: Story = {
  args: {
    testId: 'default-dialog',
  },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole('dialog')).toBeInTheDocument();
    await userEvent.click(canvas.getByRole('button', { name: /Publish/i }));
    await expect(args.onActionClick).toHaveBeenCalledWith(
      expect.objectContaining({ id: 'publish', label: 'Publish' }),
    );
    await waitFor(() =>
      expect(canvas.queryByRole('dialog')).not.toBeInTheDocument(),
    );
    await userEvent.click(
      canvas.getByRole('button', { name: 'Reopen Dialog' }),
    );
    await expect(canvas.getByRole('dialog')).toBeInTheDocument();
  },
};

/**
 * Triggered modal dialog rendering through a real React portal to `document.body`.
 */
export const InteractivePortal: Story = {
  args: {
    open: false,
    disablePortal: false,
  },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(
      canvas.getByRole('button', { name: 'Open Confirmation Dialog' }),
    );
    const dialog = await screen.findByRole('dialog');
    await expect(dialog).toBeInTheDocument();
    const closeBtn = within(dialog).getByRole('button', {
      name: 'Close dialog',
    });
    await userEvent.click(closeBtn);
    await expect(args.onClose).toHaveBeenCalledWith('closeButton');
  },
};

/**
 * Scrollable dialog body with divider borders and long content.
 */
export const ScrollableContent: Story = {
  args: {
    scrollable: true,
    title: 'Terms & Architecture Notes',
    subtitle: 'Scrollable body container',
    content: undefined,
    children: (
      <Stack spacing={1.5} sx={{ maxHeight: 160 }}>
        {Array.from({ length: 6 }, (_, index) => (
          <Typography key={index} variant="body2" color="text.secondary">
            Section {index + 1}: Material 3 design tokens synchronize spacing,
            elevation, and accessible color contrast across React, Angular,
            React Native, and Flutter implementations.
          </Typography>
        ))}
      </Stack>
    ),
  },
};

/**
 * Non-dismissible confirmation dialog requiring an explicit action choice.
 */
export const NonDismissible: Story = {
  args: {
    dismissible: false,
    title: 'Required Security Update',
    subtitle: 'Action required before continuing',
    content:
      'Your workspace session needs re-authentication to preserve encrypted local state.',
    alignActions: 'start',
    actions: [
      { id: 'reauth', label: 'Sign In Now', variant: 'filled', color: 'error' },
    ],
  },
};

/**
 * Scrollable vs. compact confirmation dialog variants.
 */
export const Variants: Story = {
  args: {
    size: 'sm',
    title: 'Compact Confirmation',
    subtitle: 'Small inline dialog variant',
    content: 'Apply Material 3 token updates across all connected libraries?',
    actions: [
      { id: 'no', label: 'Not Now', variant: 'text', color: 'neutral' },
      { id: 'yes', label: 'Apply', variant: 'tonal', color: 'secondary' },
    ],
  },
};

/**
 * Large dialog size with semantic action button color intents.
 */
export const SizesAndColors: Story = {
  args: {
    size: 'lg',
    title: 'Large Multi-Action Dialog',
    subtitle: 'Showcasing semantic action colors',
    content: 'Choose the target environment for the upcoming release.',
    actions: [
      { id: 'cancel', label: 'Cancel', variant: 'text', color: 'neutral' },
      { id: 'stage', label: 'Stage', variant: 'tonal', color: 'tertiary' },
      { id: 'prod', label: 'Deploy', variant: 'filled', color: 'success' },
    ],
  },
};

/**
 * Dialog with disabled actions and non-dismissible state during async work.
 */
export const DisabledAndLoading: Story = {
  args: {
    dismissible: false,
    showCloseButton: false,
    title: 'Publishing Package...',
    subtitle: 'Please wait while artifacts are signed',
    content: 'Closing is temporarily disabled until publication completes.',
    actions: [
      { id: 'cancel', label: 'Cancel', variant: 'text', disabled: true },
      { id: 'busy', label: 'Publishing...', variant: 'filled', disabled: true },
    ],
  },
};

/**
 * Destructive error confirmation dialog with long wrapping title and warning text.
 */
export const ErrorAndEdgeCases: Story = {
  args: {
    title: 'Delete Workspace Permanently — Irreversible Action',
    subtitle: 'All visual baselines and history will be lost',
    content:
      'Deleting this repository removes all branches, Storybook snapshots, and release tags immediately. Type confirmation is required in production environments.',
    actions: [
      { id: 'keep', label: 'Keep Workspace', variant: 'outlined', color: 'neutral' },
      { id: 'delete', label: 'Delete Forever', variant: 'filled', color: 'error', icon: 'delete' },
    ],
  },
};

/**
 * Dialog composed with custom `headerSlot`, projected children, and `footerSlot`.
 */
export const CustomSlotsAndComposition: Story = {
  args: {
    headerSlot: (
      <Typography variant="overline" color="primary">
        CUSTOM HEADER SLOT
      </Typography>
    ),
    footerSlot: (
      <Typography variant="caption" color="text.secondary">
        Custom footer metadata • Press Esc to close
      </Typography>
    ),
    content: undefined,
    children: (
      <Typography variant="body2">
        Custom projected JSX body inside <strong>MagicDialog</strong>.
      </Typography>
    ),
  },
};

/**
 * Dark theme contrast verification using `cyan-orange` dark palette.
 */
export const DarkTheme: Story = {
  globals: { theme: 'cyan-orange' },
  parameters: { backgrounds: { default: 'dark' } },
  render: (args) => (
    <MagicMuiThemeProvider palette="cyan-orange">
      <Box sx={{ bgcolor: 'background.default', color: 'text.primary', p: 2, borderRadius: 1 }}>
        <StatefulDialogDemo {...args} />
      </Box>
    </MagicMuiThemeProvider>
  ),
};

