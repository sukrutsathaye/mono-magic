import '../src/lib/styles/tailwind.css';
import type { Decorator, Preview } from '@storybook/svelte-vite';
import { visAnnotations } from 'storybook-addon-vis';
import DocumentationTemplate from './DocumentationTemplate.mdx';

const DARK_PALETTES = new Set([
  'dark',
  'dark-theme',
  'cyan-orange',
  'magenta-violet',
  'midnight-violet',
  'amber-copper',
]);

const KNOWN_PALETTES = new Set([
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
]);

const ensureThemeFonts = (): void => {
  if (typeof document === 'undefined') {
    return;
  }
  const id = 'magic-theme-fonts';
  if (!document.getElementById(id)) {
    const link = document.createElement('link');
    link.id = id;
    link.rel = 'stylesheet';
    link.href =
      'https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,100..900&family=Inter:wght@100..900&family=Plus+Jakarta+Sans:wght@200..800&family=Roboto:wght@100..900&family=Space+Grotesk:wght@300..700&display=swap';
    document.head.appendChild(link);
  }
};

const withMagicSvelteTheme: Decorator = (storyFn, context) => {
  ensureThemeFonts();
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
      description: 'Material 3 theme & dark mode applied to Svelte stories',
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
