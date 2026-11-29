import type { Meta, StoryObj } from '@storybook/svelte-vite';
import ThemePreview from './ThemePreview.svelte';

/**
 * Material 3 semantic color palette and Tailwind CSS v4 design token showcase for `@mono-magic/svelte-tw`.
 *
 * - **Color Intents**: `primary`, `secondary`, `tertiary`, `success`, `warning`, `error`, `neutral`.
 * - **Surface Tokens**: `solid`, `soft` (tonal container), `outline`, `text`, and focus `ring` utilities.
 * - **References**:
 *   - [Material 3 Color System](https://m3.material.io/styles/color/system/overview)
 *   - [Tailwind CSS v4 Theme Variables](https://tailwindcss.com/docs/theme)
 */
const meta: Meta<typeof ThemePreview> = {
  title: 'Foundation/ThemePalette',
  component: ThemePreview,
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          '`ThemePreview` renders all 7 semantic `ColorIntent` palettes (`solid`, `soft`, `outline`, and `text` tokens) alongside atomic sizing tokens powered by Tailwind CSS v4 CSS custom properties.',
      },
    },
  },
};

export default meta;
type Story = StoryObj<typeof meta>;

/**
 * Light-mode token matrix displaying all 7 semantic Material 3 `ColorIntent` swatches and surface treatments.
 */
export const AllIntents: Story = {};

/**
 * Dark-mode token matrix verifying surface contrast and semantic token inversion under `dark-theme`.
 */
export const DarkPalette: Story = {
  globals: { theme: 'dark-theme' },
};
