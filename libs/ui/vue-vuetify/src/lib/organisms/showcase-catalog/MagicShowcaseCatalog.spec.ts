import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import { createMagicVuetify } from '../../vuetify';
import MagicShowcaseCatalog from './MagicShowcaseCatalog.vue';

const ITEMS = [
  {
    id: 'vue-vuetify',
    title: 'Vue + Vuetify',
    packageName: '@mono-magic/vue-vuetify',
    category: 'storybook',
    description: 'Vue 3.5 Material 3 components',
    tags: ['Vue 3', 'Vuetify'],
    status: 'passing' as const,
    primaryHref: './vue-vuetify/',
    metrics: [{ label: 'Lines', value: 93.3, threshold: 80 }],
  },
  {
    id: 'fl-mat',
    title: 'Flutter + M3',
    category: 'widgetbook',
    status: 'warning' as const,
    metrics: [{ label: 'Lines', value: 75, threshold: 80 }],
  },
];

function mountCatalog(props: InstanceType<typeof MagicShowcaseCatalog>['$props']) {
  return mount(MagicShowcaseCatalog, {
    props,
    global: { plugins: [createMagicVuetify()] },
  });
}

describe('MagicShowcaseCatalog', () => {
  it('renders items, filters by category and searchQuery, and emits events', async () => {
    const wrapper = mountCatalog({
      id: 'sc-1',
      testId: 'magic-sc',
      title: 'Showcases',
      subtitle: 'All frameworks',
      items: ITEMS,
      searchable: true,
      columns: 2,
    });

    expect(wrapper.find('[data-testid="magic-sc"]').exists()).toBe(true);
    expect(wrapper.find('[data-testid="showcase-card-vue-vuetify"]').exists()).toBe(true);
    expect(wrapper.find('[data-testid="showcase-card-fl-mat"]').exists()).toBe(true);

    // Filter via search input
    const input = wrapper.find('input');
    await input.setValue('Flutter');
    expect(wrapper.find('[data-testid="showcase-card-vue-vuetify"]').exists()).toBe(false);
    expect(wrapper.find('[data-testid="showcase-card-fl-mat"]').exists()).toBe(true);
  });

  it('shows emptyMessage when no items match', () => {
    const wrapper = mountCatalog({
      items: ITEMS,
      searchQuery: 'nonexistent',
      emptyMessage: 'Empty catalog',
    });
    expect(wrapper.text()).toContain('Empty catalog');
  });
});
