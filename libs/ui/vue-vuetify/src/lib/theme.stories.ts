import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { MAGIC_VUETIFY_THEME_COLORS } from './theme';

/**
 * Foundation theme palette stories showcasing the semantic Material 3 color tokens
 * mapped into Vuetify 3 (`MAGIC_VUETIFY_THEME_COLORS`) for both light and dark modes.
 *
 * - **Color Intents**: `primary`, `secondary`, `tertiary`, `success`, `warning`, `error`, `neutral`, plus surface tokens.
 * - **References**:
 *   - [Material 3 Color System](https://m3.material.io/styles/color/system/overview)
 *   - [Vuetify 3 Theme Configuration](https://vuetifyjs.com/en/features/theme/)
 */
const meta: Meta = {
  title: 'Foundation/ThemePalette',
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          'Displays the semantic Material 3 palette tokens registered on the Vuetify 3 theme provider (`MAGIC_VUETIFY_THEME_COLORS`) across `light-theme` and `dark-theme` modes.',
      },
    },
  },
  render: () => ({
    setup() {
      const swatches = Object.entries(MAGIC_VUETIFY_THEME_COLORS.light);
      return { swatches };
    },
    template: `
      <div class="d-flex flex-wrap ga-3">
        <v-chip
          v-for="[name, hex] in swatches"
          :key="name"
          :color="name"
          variant="flat"
        >
          {{ name }} ({{ hex }})
        </v-chip>
      </div>
    `,
  }),
};

export default meta;
type Story = StoryObj<typeof meta>;

/**
 * Semantic Vuetify 3 color swatches rendered against the default Material 3 light theme.
 */
export const LightPalette: Story = {};

/**
 * Semantic Vuetify 3 color swatches rendered against the Material 3 dark theme (`dark-theme`).
 */
export const DarkPalette: Story = {
  globals: { theme: 'dark-theme' },
  render: () => ({
    setup() {
      const swatches = Object.entries(MAGIC_VUETIFY_THEME_COLORS.dark);
      return { swatches };
    },
    template: `
      <div class="d-flex flex-wrap ga-3">
        <v-chip
          v-for="[name, hex] in swatches"
          :key="name"
          :color="name"
          variant="flat"
        >
          {{ name }} ({{ hex }})
        </v-chip>
      </div>
    `,
  }),
};
