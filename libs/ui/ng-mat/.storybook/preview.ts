import { provideNativeDateAdapter } from '@angular/material/core';
import { provideAnimationsAsync } from '@angular/platform-browser/animations/async';
import {
  applicationConfig,
  type Decorator,
  type Preview,
} from '@storybook/angular-vite';
import { visAnnotations } from 'storybook-addon-vis';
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

const PALETTE_CLASSES = [
  'azure-blue',
  'light-theme',
  'dark-theme',
  'rose-red',
  'cyan-orange',
  'orange-red',
  'magenta-violet',
  'emerald-forest',
  'midnight-violet',
  'nordic-slate',
  'amber-copper',
] as const;

const withTheme: Decorator = (storyFn, context) => {
  ensureMaterialIconsFont();
  const selectedTheme =
    (context.globals['theme'] as string | undefined) ?? 'azure-blue';
  if (typeof document !== 'undefined') {
    document.body.classList.remove(...PALETTE_CLASSES);
    document.body.classList.add(selectedTheme);
  }
  return storyFn();
};

const preview: Preview = {
  tags: ['autodocs', 'snapshot'],
  beforeEach: visAnnotations.beforeEach,
  decorators: [
    applicationConfig({
      providers: [provideAnimationsAsync(), provideNativeDateAdapter()],
    }),
    withTheme,
  ],
  initialGlobals: { theme: 'azure-blue' },
  globalTypes: {
    theme: {
      name: 'Theme',
      description: 'Material 3 theme class applied to document.body',
      toolbar: {
        icon: 'paintbrush',
        items: [
          { value: 'azure-blue', right: '💙', title: 'Azure (Light)' },
          { value: 'light-theme', right: '🪻', title: 'Iris (Light)' },
          { value: 'dark-theme', right: '🖥️', title: 'Terminal (Dark)' },
          { value: 'rose-red', right: '🌹', title: 'Rosewood (Light)' },
          { value: 'cyan-orange', right: '🌊', title: 'Deep Sea (Dark)' },
          { value: 'orange-red', right: '🏺', title: 'Terracotta (Light)' },
          { value: 'magenta-violet', right: '🌌', title: 'Nebula (Dark)' },
          { value: 'emerald-forest', right: '🌲', title: 'Emerald Forest (Light)' },
          { value: 'midnight-violet', right: '🔮', title: 'Midnight Violet (Dark)' },
          { value: 'nordic-slate', right: '🧊', title: 'Nordic Slate (Light)' },
          { value: 'amber-copper', right: '☕', title: 'Amber Copper (Dark)' },
        ],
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
