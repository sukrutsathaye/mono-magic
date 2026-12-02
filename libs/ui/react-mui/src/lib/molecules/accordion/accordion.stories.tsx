import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, userEvent, within } from 'storybook/test';
import type { AccordionItem } from '@mono-magic/atomic-design-interfaces';
import { MagicMuiThemeProvider } from '../../theme/mui-theme';
import { MagicAccordion } from './accordion';

const DEFAULT_ITEMS: readonly AccordionItem[] = [
  {
    id: 'tokens',
    title: 'Material 3 Design Tokens',
    summary: '7 built-in themes and semantic color intents',
    content:
      'Every component resolves surface, outline, primary, secondary, tertiary, success, warning, error, and neutral roles.',
    icon: 'palette',
    expanded: true,
  },
  {
    id: 'a11y',
    title: 'Accessibility & Keyboard Support',
    summary: 'WCAG 2.1 AA ARIA landmarks',
    content:
      'Headers and regions wire aria-controls and aria-labelledby automatically.',
    icon: 'accessibility_new',
  },
  {
    id: 'testing',
    title: 'Visual Snapshot Testing',
    summary: 'Chromium visual regression baselines',
    content:
      'Stories tagged with snapshot are verified on every change via storybook-addon-vis.',
    icon: 'verified',
  },
  {
    id: 'archived',
    title: 'Deprecated Legacy Panel',
    content: 'Unavailable in current workspace.',
    icon: 'lock',
    disabled: true,
  },
];

/**
 * `MagicAccordion` is the Material 3 collapsible panel group molecule composing
 * MUI v9 `Accordion`, `AccordionSummary`, `AccordionDetails`, and `MagicIcon`.
 *
 * - **References**:
 *   - [MUI Accordion](https://mui.com/material-ui/react-accordion/)
 */
const meta: Meta<typeof MagicAccordion> = {
  title: 'Molecules/Accordion',
  component: MagicAccordion,
  tags: ['autodocs', 'snapshot'],
  args: {
    items: DEFAULT_ITEMS,
    multiple: false,
    appearance: 'outlined',
    size: 'md',
    onExpandedChange: fn(),
  },
  argTypes: {
    items: { control: 'object', table: { category: 'Content' } },
    multiple: { control: 'boolean', table: { category: 'Behavior' } },
    expandedIds: { control: 'object', table: { category: 'State' } },
    defaultExpandedIds: { control: 'object', table: { category: 'State' } },
    appearance: {
      control: 'select',
      options: ['outlined', 'raised'],
      table: { category: 'Appearance' },
    },
    size: {
      control: 'select',
      options: ['xs', 'sm', 'md', 'lg', 'xl'],
      table: { category: 'Appearance' },
    },
    onExpandedChange: { action: 'expandedChanged', table: { category: 'Events' } },
    renderItemContent: { control: false, table: { category: 'Slots' } },
    sx: { control: false, table: { category: 'Appearance' } },
    className: { control: 'text', table: { category: 'Appearance' } },
    ref: { control: false, table: { category: 'Accessibility' } },
  },
  render: (args) => (
    <Stack sx={{ maxWidth: 620 }}>
      <MagicAccordion {...args} />
    </Stack>
  ),
};

export default meta;
type Story = StoryObj<typeof MagicAccordion>;

/**
 * Default single-expansion outlined accordion verifying panel toggling.
 */
export const Default: Story = {
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const a11yHeader = canvas.getByRole('button', {
      name: /Accessibility & Keyboard Support/i,
    });
    await userEvent.click(a11yHeader);
    await expect(args.onExpandedChange).toHaveBeenCalledWith(
      ['a11y'],
      expect.objectContaining({ id: 'a11y' }),
    );
  },
};

/**
 * Multi-expansion raised accordion allowing multiple sections open together.
 */
export const MultipleRaised: Story = {
  args: {
    multiple: true,
    appearance: 'raised',
    defaultExpandedIds: ['tokens', 'a11y'],
  },
};

/**
 * Comparison of compact (`xs`) and spacious (`lg`) accordion density presets.
 */
export const Sizes: Story = {
  render: () => (
    <Stack spacing={3} sx={{ maxWidth: 620 }}>
      <MagicAccordion
        size="xs"
        items={DEFAULT_ITEMS.slice(0, 2)}
        defaultExpandedIds={['tokens']}
      />
      <MagicAccordion
        size="lg"
        appearance="raised"
        items={DEFAULT_ITEMS.slice(0, 2)}
        defaultExpandedIds={['a11y']}
      />
    </Stack>
  ),
};

/**
 * Outlined vs. raised accordion appearance variants.
 */
export const Variants: Story = {
  render: () => (
    <Stack spacing={2.5} sx={{ maxWidth: 620 }}>
      <MagicAccordion appearance="outlined" items={DEFAULT_ITEMS.slice(0, 2)} defaultExpandedIds={['tokens']} />
      <MagicAccordion appearance="raised" multiple items={DEFAULT_ITEMS.slice(0, 2)} defaultExpandedIds={['tokens', 'a11y']} />
    </Stack>
  ),
};

/**
 * Atomic size scale (`xs`..`xl`) comparison across accordion panels.
 */
export const SizesAndColors: Story = {
  render: () => (
    <Stack spacing={2} sx={{ maxWidth: 620 }}>
      {(['xs', 'sm', 'md', 'lg', 'xl'] as const).map((size) => (
        <MagicAccordion
          key={size}
          size={size}
          items={[{ id: size, title: `Accordion Size ${size.toUpperCase()}`, content: `Density preset ${size}.` }]}
          defaultExpandedIds={[size]}
        />
      ))}
    </Stack>
  ),
};

/**
 * Disabled accordion items preventing expansion interaction.
 */
export const DisabledAndLoading: Story = {
  args: {
    items: [
      { id: 'locked-1', title: 'Locked Section', summary: 'Requires admin role', content: 'Hidden', icon: 'lock', disabled: true },
      { id: 'locked-2', title: 'Archived Policy', content: 'Unavailable', icon: 'archive', disabled: true },
    ],
  },
};

/**
 * Edge cases: empty item list and long wrapping title/content overflow.
 */
export const ErrorAndEdgeCases: Story = {
  render: () => (
    <Stack spacing={2} sx={{ maxWidth: 420 }}>
      <MagicAccordion items={[]} />
      <MagicAccordion
        items={[
          {
            id: 'long',
            title: 'An exceptionally long accordion header title verifying wrapping and icon alignment across narrow containers',
            summary: 'Error diagnostic details',
            icon: 'error',
            content: 'Detailed stack trace or validation summary text that wraps cleanly inside the expanded region.',
            expanded: true,
          },
        ]}
      />
    </Stack>
  ),
};

/**
 * Custom panel body rendering via `renderItemContent` slot callback.
 */
export const CustomSlotsAndComposition: Story = {
  args: {
    items: DEFAULT_ITEMS.slice(0, 2),
    defaultExpandedIds: ['tokens'],
    renderItemContent: (item) => (
      <Stack spacing={1}>
        <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
          Custom Slot — {item.title}
        </Typography>
        <Typography variant="body2" color="text.secondary">
          {item.content}
        </Typography>
      </Stack>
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
      <Box sx={{ bgcolor: 'background.default', color: 'text.primary', p: 2, borderRadius: 1, maxWidth: 640 }}>
        <MagicAccordion {...args} appearance="raised" defaultExpandedIds={['tokens']} />
      </Box>
    </MagicMuiThemeProvider>
  ),
};

