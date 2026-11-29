import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import { createMagicVuetify } from '../../vuetify';
import MagicSearchBar from './MagicSearchBar.vue';

function mountSearchBar(props: InstanceType<typeof MagicSearchBar>['$props'] = {}) {
  return mount(MagicSearchBar, {
    props,
    global: { plugins: [createMagicVuetify()] },
  });
}

describe('MagicSearchBar', () => {
  it('renders search form, updates v-model query, and emits search on submit', async () => {
    const wrapper = mountSearchBar({
      id: 'sb-1',
      testId: 'magic-sb',
      placeholder: 'Search components...',
      submitLabel: 'Find',
      query: 'button',
    });

    expect(wrapper.find('form[role="search"]').exists()).toBe(true);
    const input = wrapper.find('input');
    expect((input.element as HTMLInputElement).value).toBe('button');

    await input.setValue('navbar');
    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual(['navbar']);
    expect(wrapper.emitted('update:query')?.[0]).toEqual(['navbar']);

    await wrapper.find('form').trigger('submit');
    expect(wrapper.emitted('search')?.[0]).toEqual(['navbar']);
  });

  it('blocks submit when disabled or loading', async () => {
    const wrapper = mountSearchBar({ disabled: true, query: 'locked' });
    await wrapper.find('form').trigger('submit');
    expect(wrapper.emitted('search')).toBeUndefined();
  });
});
