import '@mdi/font/css/materialdesignicons.css';
import 'vuetify/styles';
import './preview.css';
import { setup, type Preview } from '@storybook/vue3-vite';
import { visAnnotations } from 'storybook-addon-vis';
import {
  createMagicVuetify,
  resolveMagicVuetifyTheme,
} from '../src/lib/vuetify';
import DocumentationTemplate from './DocumentationTemplate.mdx';

const vuetify = createMagicVuetify();

setup((app) => {
  app.use(vuetify);
});

const preview: Preview = {
  tags: ['autodocs', 'snapshot'],
  beforeEach: visAnnotations.beforeEach,
  initialGlobals: { theme: 'azure-blue' },
  globalTypes: {
    theme: {
      name: 'Theme',
      description: 'Material 3 palette applied via Vuetify theme provider',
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
  decorators: [
    (story, context) => {
      const themeName = resolveMagicVuetifyTheme(context.globals['theme']);
      return {
        components: { story },
        setup() {
          return { themeName };
        },
        template:
          '<v-app :theme="themeName" class="magic-storybook-app"><div class="pa-4"><story /></div></v-app>',
      };
    },
  ],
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
