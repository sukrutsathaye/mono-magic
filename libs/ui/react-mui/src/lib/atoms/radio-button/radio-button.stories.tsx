import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, userEvent, within } from 'storybook/test';
import { MagicMuiThemeProvider } from '../../theme/mui-theme';
import { MagicRadioButton } from './radio-button';

/**
 * `MagicRadioButton` wraps MUI's `RadioGroup` and `Radio` with controlled and
 * uncontrolled state, generic option values, horizontal/vertical layout, and
 * `disabledInteractive` (`aria-disabled="true"`).
 *
 * - **Sizes**: `xs`, `sm`, `md`, `lg`, `xl`.
 * - **Colors**: All 7 Material 3 semantic intents (`primary`..`neutral`).
 * - **References**:
 *   - [MUI Radio Group](https://mui.com/material-ui/react-radio-button/)
 *   - [Material 3 Radio Button](https://m3.material.io/components/radio-button/overview)
 */
const meta: Meta<typeof MagicRadioButton> = {
  title: 'Atoms/RadioButton',
  component: MagicRadioButton,
  tags: ['autodocs', 'snapshot'],
  args: {
    ariaLabel: 'Subscription tier',
    options: [
      { value: 'starter', label: 'Starter' },
      { value: 'pro', label: 'Pro' },
      { value: 'enterprise', label: 'Enterprise (disabled)', disabled: true },
    ],
    defaultValue: 'starter',
    labelPosition: 'after',
    vertical: false,
    disabled: false,
    disabledInteractive: false,
    disableRipple: false,
    required: false,
    color: 'primary',
    size: 'md',
    onChange: fn(),
  },
  argTypes: {
    options: { control: 'object', table: { category: 'Content' } },
    value: { control: 'text', table: { category: 'Content' } },
    defaultValue: { control: 'text', table: { category: 'Content' } },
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
    size: {
      control: 'select',
      options: ['xs', 'sm', 'md', 'lg', 'xl'],
      table: { category: 'Appearance' },
    },
    vertical: { control: 'boolean', table: { category: 'Layout' } },
    labelPosition: {
      control: 'select',
      options: ['before', 'after'],
      table: { category: 'Layout' },
    },
    disabled: { control: 'boolean', table: { category: 'State' } },
    disabledInteractive: { control: 'boolean', table: { category: 'State' } },
    required: { control: 'boolean', table: { category: 'State' } },
    disableRipple: { control: 'boolean', table: { category: 'Behavior' } },
    name: { control: 'text', table: { category: 'Behavior' } },
    onChange: { action: 'changed', table: { category: 'Behavior' } },
    id: { control: 'text', table: { category: 'Accessibility' } },
    testId: { control: 'text', table: { category: 'Accessibility' } },
    ariaLabel: { control: 'text', table: { category: 'Accessibility' } },
    sx: { control: false, table: { category: 'Appearance' } },
    className: { control: 'text', table: { category: 'Appearance' } },
    ref: { control: false, table: { category: 'Accessibility' } },
  },
};

export default meta;
type Story = StoryObj<typeof MagicRadioButton>;

/**
 * Default horizontal radio group with an initially selected option and one disabled item.
 */
export const Default: Story = {
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const proRadio = canvas.getByRole('radio', { name: 'Pro' });
    await expect(proRadio).not.toBeChecked();
    await userEvent.click(proRadio);
    await expect(proRadio).toBeChecked();
    await expect(args.onChange).toHaveBeenCalledWith('pro');
  },
};

/**
 * Vertically stacked radio options.
 */
export const Vertical: Story = {
  args: {
    vertical: true,
    defaultValue: 'pro',
  },
};

/**
 * Radio buttons with labels placed before the radio circles.
 */
export const LabelBefore: Story = {
  args: {
    labelPosition: 'before',
    vertical: true,
  },
};

/**
 * All seven semantic color intents rendered with selected options.
 */
export const Colors: Story = {
  render: () => {
    const colors = [
      'primary',
      'secondary',
      'tertiary',
      'success',
      'warning',
      'error',
      'neutral',
    ] as const;

    return (
      <Stack direction="row" spacing={2} useFlexGap sx={{ flexWrap: 'wrap' }}>
        {colors.map((color) => (
          <MagicRadioButton
            key={color}
            color={color}
            defaultValue="a"
            ariaLabel={`${color} radio`}
            options={[{ value: 'a', label: color }]}
          />
        ))}
      </Stack>
    );
  },
};

/**
 * Comparison of all five atomic size tokens (`xs`..`xl`).
 */
export const Sizes: Story = {
  render: () => (
    <Stack spacing={1.5}>
      {(['xs', 'sm', 'md', 'lg', 'xl'] as const).map((size) => (
        <MagicRadioButton
          key={size}
          size={size}
          defaultValue="a"
          ariaLabel={`${size} radio`}
          options={[
            { value: 'a', label: `${size.toUpperCase()} selected` },
            { value: 'b', label: `${size.toUpperCase()} unselected` },
          ]}
        />
      ))}
    </Stack>
  ),
};

/**
 * Comparison of natively disabled radio group vs. focusable `disabledInteractive`.
 */
export const DisabledAndDisabledInteractive: Story = {
  args: {
    onChange: fn(),
  },
  render: (args) => (
    <Stack spacing={2}>
      <MagicRadioButton
        ariaLabel="Natively disabled"
        disabled
        defaultValue="a"
        options={[
          { value: 'a', label: 'Native A' },
          { value: 'b', label: 'Native B' },
        ]}
        onChange={args.onChange}
      />
      <MagicRadioButton
        ariaLabel="Disabled interactive"
        disabled
        disabledInteractive
        defaultValue="a"
        options={[
          { value: 'a', label: 'Interactive A' },
          { value: 'b', label: 'Interactive B' },
        ]}
        onChange={args.onChange}
      />
    </Stack>
  ),
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const nativeB = canvas.getByRole('radio', { name: 'Native B' });
    const interactiveB = canvas.getByRole('radio', { name: 'Interactive B' });
    await expect(nativeB).toBeDisabled();
    await expect(interactiveB).not.toBeDisabled();
    await expect(interactiveB).toHaveAttribute('aria-disabled', 'true');
    await userEvent.click(interactiveB);
    await expect(args.onChange).not.toHaveBeenCalled();
  },
};

/**
 * Horizontal, vertical, and before/after label position variants.
 */
export const Variants: Story = {
  render: () => (
    <Stack spacing={2}>
      <MagicRadioButton
        ariaLabel="Horizontal"
        defaultValue="a"
        options={[{ value: 'a', label: 'Horizontal A' }, { value: 'b', label: 'Horizontal B' }]}
      />
      <MagicRadioButton
        ariaLabel="Vertical label before"
        vertical
        labelPosition="before"
        defaultValue="a"
        options={[{ value: 'a', label: 'Vertical A' }, { value: 'b', label: 'Vertical B' }]}
      />
    </Stack>
  ),
};

/**
 * Combined atomic sizes (`xs`..`xl`) across semantic palette color intents.
 */
export const SizesAndColors: Story = {
  render: () => (
    <Stack spacing={1.5}>
      <MagicRadioButton size="xs" color="primary" defaultValue="a" ariaLabel="XS Primary" options={[{ value: 'a', label: 'XS Primary' }]} />
      <MagicRadioButton size="sm" color="secondary" defaultValue="a" ariaLabel="SM Secondary" options={[{ value: 'a', label: 'SM Secondary' }]} />
      <MagicRadioButton size="md" color="tertiary" defaultValue="a" ariaLabel="MD Tertiary" options={[{ value: 'a', label: 'MD Tertiary' }]} />
      <MagicRadioButton size="lg" color="success" defaultValue="a" ariaLabel="LG Success" options={[{ value: 'a', label: 'LG Success' }]} />
      <MagicRadioButton size="xl" color="error" defaultValue="a" ariaLabel="XL Error" options={[{ value: 'a', label: 'XL Error' }]} />
    </Stack>
  ),
};

/**
 * Natively disabled and `disabledInteractive` radio groups.
 */
export const DisabledAndLoading: Story = {
  render: () => (
    <Stack spacing={1.5}>
      <MagicRadioButton disabled defaultValue="a" ariaLabel="Disabled" options={[{ value: 'a', label: 'Disabled A' }, { value: 'b', label: 'Disabled B' }]} />
      <MagicRadioButton disabled disabledInteractive defaultValue="a" ariaLabel="Disabled interactive" options={[{ value: 'a', label: 'Interactive A' }, { value: 'b', label: 'Interactive B' }]} />
    </Stack>
  ),
};

/**
 * Edge cases: required error intent, empty options array, and long wrapping labels.
 */
export const ErrorAndEdgeCases: Story = {
  render: () => (
    <Stack spacing={2} sx={{ maxWidth: 320 }}>
      <MagicRadioButton
        required
        color="error"
        vertical
        ariaLabel="Required error radio group"
        options={[
          { value: 'err', label: 'Required selection with error color intent and extended description text' },
          { value: 'alt', label: 'Alternative option' },
        ]}
      />
      <MagicRadioButton ariaLabel="Empty options" options={[]} />
    </Stack>
  ),
};

/**
 * Composed radio group with mixed enabled and individually disabled options.
 */
export const CustomSlotsAndComposition: Story = {
  args: {
    vertical: true,
    color: 'tertiary',
    defaultValue: 'standard',
    ariaLabel: 'Shipping speed',
    options: [
      { value: 'standard', label: 'Standard (3-5 business days — Free)' },
      { value: 'express', label: 'Express (1-2 business days — $12)' },
      { value: 'overnight', label: 'Overnight (Temporarily unavailable)', disabled: true },
    ],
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
        <MagicRadioButton {...args} vertical defaultValue="pro" />
      </Box>
    </MagicMuiThemeProvider>
  ),
};

