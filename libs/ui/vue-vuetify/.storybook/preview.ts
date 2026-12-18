import '@mdi/font/css/materialdesignicons.css';
import 'vuetify/styles';
import './preview.css';
import '../src/lib/styles/magic-theme.css';
import { setup, type Preview } from '@storybook/vue3-vite';
import { visAnnotations } from 'storybook-addon-vis';
import {
  createMagicVuetify,
  MAGIC_VUETIFY_THEME_TOKENS,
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
      description: 'Material 3 theme applied via Vuetify theme provider',
      toolbar: {
        icon: 'paintbrush',
        items: Object.entries(MAGIC_VUETIFY_THEME_TOKENS).map(
          ([value, tokens]) => ({ value, title: tokens.displayName }),
        ),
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
