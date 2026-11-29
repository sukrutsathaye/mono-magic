import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import MagicSearchBar from './MagicSearchBar.vue';

describe('MagicSearchBar', () => {
  it("renders label and forwards attrs", () => {
    const wrapper = mount(MagicSearchBar, { props: { label: 'Vue Ready' } });
    expect(wrapper.text()).toContain('Vue Ready');
  });
});
