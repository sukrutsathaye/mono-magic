import { useState } from 'react';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fireEvent, fn, within } from 'storybook/test';
import { MagicMuiThemeProvider } from '../../theme/mui-theme';
import { MagicRating } from './rating';

/**
 * `MagicRating` is the Material 3 rating molecule composing MUI v9 `Rating`
 * and `MagicIcon`.
 *
 * - **References**:
 *   - [MUI Rating](https://mui.com/material-ui/react-rating/)
 */
const meta: Meta<typeof MagicRating> = {
  title: 'Molecules/Rating',
  component: MagicRating,
  tags: ['autodocs', 'snapshot'],
  args: {
    defaultValue: 3,
    max: 5,
    precision: 1,
    readOnly: false,
    disabled: false,
    showValue: true,
    reviewCount: 42,
    icon: 'star',
    emptyIcon: 'star_border',
    color: 'warning',
    size: 'md',
    label: 'Satisfaction',
    onChange: fn(),
  },
  argTypes: {
    value: { control: 'number', table: { category: 'Value' } },
    defaultValue: { control: 'number', table: { category: 'Value' } },
    max: { control: 'number', table: { category: 'Behavior' } },
    precision: {
      control: 'select',
      options: [0.5, 1],
      table: { category: 'Behavior' },
    },
    readOnly: { control: 'boolean', table: { category: 'State' } },
    disabled: { control: 'boolean', table: { category: 'State' } },
    showValue: { control: 'boolean', table: { category: 'Content' } },
    reviewCount: { control: 'number', table: { category: 'Content' } },
    label: { control: 'text', table: { category: 'Content' } },
    icon: { control: 'text', table: { category: 'Appearance' } },
    emptyIcon: { control: 'text', table: { category: 'Appearance' } },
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
    onChange: { action: 'changed', table: { category: 'Events' } },
    onHoverChange: { action: 'hoverChanged', table: { category: 'Events' } },
    sx: { control: false, table: { category: 'Appearance' } },
    className: { control: 'text', table: { category: 'Appearance' } },
    ref: { control: false, table: { category: 'Accessibility' } },
  },
};

export default meta;
type Story = StoryObj<typeof MagicRating>;

function InteractiveRatingDemo() {
  const [fullRating, setFullRating] = useState(3);
  const [halfRating, setHalfRating] = useState(3.5);

  return (
    <Stack spacing={2}>
      <Stack spacing={0.5}>
        <MagicRating
          testId="full-rating"
          label="Overall Experience"
          value={fullRating}
          precision={1}
          showValue
          reviewCount={128}
          onChange={setFullRating}
        />
        <Typography variant="caption" color="text.secondary" data-testid="full-rating-text">
          Selected full rating: {fullRating} / 5
        </Typography>
      </Stack>

      <Stack spacing={0.5}>
        <MagicRating
          testId="half-rating"
          label="Precision Score"
          value={halfRating}
          precision={0.5}
          color="primary"
          showValue
          reviewCount={64}
          onChange={setHalfRating}
        />
        <Typography variant="caption" color="text.secondary" data-testid="half-rating-text">
          Selected half rating: {halfRating.toFixed(1)} / 5
        </Typography>
      </Stack>
    </Stack>
  );
}

/**
 * Stateful interactive full-star (`precision=1`) and half-star (`precision=0.5`) ratings.
 */
export const InteractiveFullAndHalfPrecision: Story = {
  render: () => <InteractiveRatingDemo />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const fullRoot = within(canvas.getByTestId('full-rating-control'));
    const fiveStarsRadio = fullRoot.getByRole('radio', { name: '5 Stars' });
    fireEvent.click(fiveStarsRadio);
    await expect(canvas.getByTestId('full-rating-text')).toHaveTextContent(
      'Selected full rating: 5 / 5',
    );
    await expect(canvas.getByTestId('full-rating-value')).toHaveTextContent('5');
  },
};

/**
 * Read-only, disabled, custom icon (`favorite`), and custom `max={10}` variants.
 */
export const StatesAndCustomIcons: Story = {
  render: () => (
    <Stack spacing={1.75}>
      <MagicRating
        label="Read-Only Average"
        value={4.5}
        precision={0.5}
        readOnly
        showValue
        reviewCount={2410}
      />
      <MagicRating
        label="Heart Sentiment"
        defaultValue={4}
        icon="favorite"
        emptyIcon="favorite_border"
        color="error"
        showValue
      />
      <MagicRating
        label="NPS Scale (Max 10)"
        defaultValue={8}
        max={10}
        color="tertiary"
        showValue
      />
      <MagicRating
        label="Disabled Rating"
        value={2}
        disabled
        showValue
      />
    </Stack>
  ),
};

/**
 * Comparison across all 5 atomic sizes (`xs`..`xl`).
 */
export const Sizes: Story = {
  render: () => (
    <Stack spacing={1.5}>
      {(['xs', 'sm', 'md', 'lg', 'xl'] as const).map((size) => (
        <MagicRating
          key={size}
          size={size}
          label={size.toUpperCase()}
          defaultValue={4}
          showValue
        />
      ))}
    </Stack>
  ),
};

/**
 * Default star rating control wired to Storybook Controls.
 */
export const Default: Story = {};

/**
 * Full-star (`precision=1`), half-star (`precision=0.5`), and custom heart icon variants.
 */
export const Variants: Story = {
  render: () => (
    <Stack spacing={1.5}>
      <MagicRating label="Full Stars" defaultValue={4} precision={1} showValue />
      <MagicRating label="Half Stars" defaultValue={3.5} precision={0.5} color="primary" showValue />
      <MagicRating label="Hearts" defaultValue={4} icon="favorite" emptyIcon="favorite_border" color="error" showValue />
    </Stack>
  ),
};

/**
 * Combined atomic sizes (`xs`..`xl`) across semantic palette color intents.
 */
export const SizesAndColors: Story = {
  render: () => (
    <Stack spacing={1.5}>
      <MagicRating size="xs" color="primary" label="XS Primary" defaultValue={4} />
      <MagicRating size="sm" color="secondary" label="SM Secondary" defaultValue={4} />
      <MagicRating size="md" color="tertiary" label="MD Tertiary" defaultValue={4} />
      <MagicRating size="lg" color="success" label="LG Success" defaultValue={4} />
      <MagicRating size="xl" color="error" label="XL Error" defaultValue={4} />
    </Stack>
  ),
};

/**
 * Read-only and disabled rating states.
 */
export const DisabledAndLoading: Story = {
  render: () => (
    <Stack spacing={1.5}>
      <MagicRating label="Read-Only Rating" value={4.5} precision={0.5} readOnly showValue reviewCount={312} />
      <MagicRating label="Disabled Rating" value={2} disabled showValue />
    </Stack>
  ),
};

/**
 * Edge cases: zero rating, extended `max={10}` scale, and zero reviews.
 */
export const ErrorAndEdgeCases: Story = {
  render: () => (
    <Stack spacing={1.5}>
      <MagicRating label="Unrated (0)" value={0} showValue reviewCount={0} color="neutral" />
      <MagicRating label="Critical Low Score" value={1} color="error" showValue reviewCount={19} />
      <MagicRating label="10-Point Scale" defaultValue={9} max={10} color="tertiary" showValue />
    </Stack>
  ),
};

/**
 * Rating composed with custom sentiment icons, numeric value badge, and review count.
 */
export const CustomSlotsAndComposition: Story = {
  args: {
    label: 'Code Quality Sentiment',
    defaultValue: 4.5,
    precision: 0.5,
    icon: 'thumb_up',
    emptyIcon: 'thumb_up_off_alt',
    color: 'success',
    showValue: true,
    reviewCount: 84,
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
        <MagicRating {...args} defaultValue={4.5} precision={0.5} />
      </Box>
    </MagicMuiThemeProvider>
  ),
};

