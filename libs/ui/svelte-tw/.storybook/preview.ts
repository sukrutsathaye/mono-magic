import '../src/lib/styles/tailwind.css';
import type { Decorator, Preview } from '@storybook/svelte-vite';
import { visAnnotations } from 'storybook-addon-vis';
import DocumentationTemplate from './DocumentationTemplate.mdx';

const DARK_PALETTES = new Set([
  'dark',
  'dark-theme',
  'cyan-orange',
  'magenta-violet',
]);

const KNOWN_PALETTES = new Set([
  'azure-blue',
  'light-theme',
  'dark-theme',
  'rose-red',
  'cyan-orange',
  'orange-red',
  'magenta-violet',
]);

const withMagicSvelteTheme: Decorator = (storyFn, context) => {
  const rawTheme = context.globals['theme'];
  const isDark = typeof rawTheme === 'string' && DARK_PALETTES.has(rawTheme);
  const palette =
    typeof rawTheme === 'string' && KNOWN_PALETTES.has(rawTheme)
      ? rawTheme
      : isDark
        ? 'dark-theme'
        : 'azure-blue';

  const canvasEl = context.canvasElement as HTMLElement | undefined;
  if (canvasEl) {
    canvasEl.classList.toggle('dark', isDark);
    canvasEl.dataset['theme'] = isDark ? 'dark' : 'light';
    canvasEl.dataset['palette'] = palette;
    canvasEl.style.backgroundColor = isDark ? '#0f172a' : '#ffffff';
    canvasEl.style.color = isDark ? '#f1f5f9' : '#0f172a';
    canvasEl.style.padding = '16px';
    canvasEl.style.borderRadius = '8px';
  }

  return storyFn();
};

const preview: Preview = {
  tags: ['autodocs', 'snapshot'],
  beforeEach: visAnnotations.beforeEach,
  decorators: [withMagicSvelteTheme],
  initialGlobals: { theme: 'azure-blue' },
  globalTypes: {
    theme: {
      name: 'Theme',
      description: 'Material 3 palette & dark mode applied to Svelte stories',
      toolbar: {
        icon: 'paintbrush',
        items: [
          { value: 'azure-blue', right: '💙', title: 'Azure Blue (Light)' },
          { value: 'light-theme', right: '☀️', title: 'Violet / Orange (Light)' },
          { value: 'dark-theme', right: '🌙', title: 'Green / Orange (Dark)' },
          { value: 'rose-red', right: '🌹', title: 'Rose Red (Light)' },
          { value: 'cyan-orange', right: '🟦', title: 'Cyan Orange (Dark)' },
          { value: 'orange-red', right: '🟧', title: 'Orange Red (Light)' },
          {
            value: 'magenta-violet',
            right: '💜',
            title: 'Magenta Violet (Dark)',
          },
        ],
        dynamicTitle: true,
      },
    },
  },
  parameters: {
    a11y: {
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
