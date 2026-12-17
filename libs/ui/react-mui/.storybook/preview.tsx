import Box from '@mui/material/Box';
import type { Decorator, Preview } from '@storybook/react-vite';
import { visAnnotations } from 'storybook-addon-vis';
import {
  MAGIC_PALETTE_DEFINITIONS,
  MagicMuiThemeProvider,
  type MagicPaletteName,
} from '../src/lib/theme/mui-theme';
import DocumentationTemplate from './DocumentationTemplate.mdx';

const MAGIC_FONT_STYLESHEETS: Readonly<Record<string, string>> = {
  'magic-material-icons-font':
    'https://fonts.googleapis.com/icon?family=Material+Icons|Material+Icons+Outlined|Material+Icons+Round|Material+Icons+Sharp',
  'magic-theme-fonts':
    'https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,100..900&family=Inter:wght@100..900&family=Plus+Jakarta+Sans:wght@200..800&family=Roboto:wght@100..900&family=Space+Grotesk:wght@300..700&display=swap',
};

/** Loads every icon family and typeface the Magic themes reference. */
const ensureMaterialIconsFont = (): void => {
  if (typeof document === 'undefined') {
    return;
  }
  for (const [id, href] of Object.entries(MAGIC_FONT_STYLESHEETS)) {
    if (!document.getElementById(id)) {
      const link = document.createElement('link');
      link.id = id;
      link.rel = 'stylesheet';
      link.href = href;
      document.head.appendChild(link);
    }
  }
};

const isMagicPaletteName = (value: unknown): value is MagicPaletteName =>
  typeof value === 'string' && value in MAGIC_PALETTE_DEFINITIONS;

const withMagicTheme: Decorator = (Story, context) => {
  ensureMaterialIconsFont();
  const rawTheme = context.globals['theme'];
  const selectedPalette: MagicPaletteName = isMagicPaletteName(rawTheme)
    ? rawTheme
    : 'azure-blue';
  const paletteDef = MAGIC_PALETTE_DEFINITIONS[selectedPalette];

  if (typeof document !== 'undefined') {
    document.body.style.backgroundColor = paletteDef.surface;
    document.body.style.color = paletteDef.onSurface;
  }

  return (
    <MagicMuiThemeProvider palette={selectedPalette}>
      <Box
        sx={{
          bgcolor: 'background.default',
          color: 'text.primary',
          p: 2,
          borderRadius: 1,
        }}
      >
        <Story />
      </Box>
    </MagicMuiThemeProvider>
  );
};

const preview: Preview = {
  tags: ['autodocs', 'snapshot'],
  beforeEach: visAnnotations.beforeEach,
  decorators: [withMagicTheme],
  initialGlobals: { theme: 'azure-blue' },
  globalTypes: {
    theme: {
      name: 'Theme',
      description: 'Material 3 theme applied via MagicMuiThemeProvider',
      toolbar: {
        icon: 'paintbrush',
        items: Object.values(MAGIC_PALETTE_DEFINITIONS).map((definition) => ({
          value: definition.id,
          title: definition.displayName,
        })),
        dynamicTitle: true,
      },
    },
  },
  parameters: {
    a11y: {
      // Switch to 'error' once existing component axe-core violations are resolved
      test: 'todo',
    },
    controls: {
      expanded: true,
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/,
      },
    },
    docs: {
      toc: true,
      page: DocumentationTemplate,
    },
  },
};

export default preview;
