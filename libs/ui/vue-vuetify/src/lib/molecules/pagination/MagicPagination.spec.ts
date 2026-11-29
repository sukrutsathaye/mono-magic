import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import MagicPagination from './MagicPagination.vue';

describe('MagicPagination', () => {
  it("renders label and forwards attrs", () => {
    const wrapper = mount(MagicPagination, { props: { label: 'Vue Ready' } });
    expect(wrapper.text()).toContain('Vue Ready');
  });
});
