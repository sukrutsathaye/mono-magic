import { createApp } from 'vue';
import 'vuetify/styles';
import '@mdi/font/css/materialdesignicons.css';
import '../src/lib/styles/magic-theme.css';
import { createMagicVuetify } from '../src';
import App from './App.vue';
import './style.css';

createApp(App)
  .use(createMagicVuetify())
  .mount('#app');
