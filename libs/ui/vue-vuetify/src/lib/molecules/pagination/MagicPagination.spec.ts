import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import { createMagicVuetify } from '../../vuetify';
import MagicPagination from './MagicPagination.vue';

function mountPagination(props: InstanceType<typeof MagicPagination>['$props']) {
  return mount(MagicPagination, {
    props,
    global: { plugins: [createMagicVuetify()] },
  });
}

describe('MagicPagination', () => {
  it('renders total count range and emits pageChange and pageSizeChange', async () => {
    const wrapper = mountPagination({
      id: 'pg-1',
      testId: 'magic-pg',
      totalItems: 45,
      pageSize: 10,
      page: 2,
      showTotalCount: true,
      showPageSizeSelector: true,
      showFirstLast: true,
    });

    expect(wrapper.find('[data-testid="magic-pg"]').exists()).toBe(true);
    expect(wrapper.text()).toContain('11-20 of 45');

    const vPagination = wrapper.findComponent({ name: 'VPagination' });
    vPagination.vm.$emit('update:modelValue', 3);
    await wrapper.vm.$nextTick();
    expect(wrapper.emitted('pageChange')?.[0]).toEqual([3]);
    expect(wrapper.emitted('update:page')?.[0]).toEqual([3]);

    const select = wrapper.find('select');
    await select.setValue('25');
    expect(wrapper.emitted('pageSizeChange')?.[0]).toEqual([25]);
  });

  it('handles empty totalItems gracefully', () => {
    const wrapper = mountPagination({ totalItems: 0, showTotalCount: true });
    expect(wrapper.text()).toContain('0 of 0');
  });
});
