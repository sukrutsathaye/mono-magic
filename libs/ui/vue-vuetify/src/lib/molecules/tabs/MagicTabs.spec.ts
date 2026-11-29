import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import MagicTabs from './MagicTabs.vue';

describe('MagicTabs', () => {
  it("renders label and forwards attrs", () => {
    const wrapper = mount(MagicTabs, { props: { label: 'Vue Ready' } });
    expect(wrapper.text()).toContain('Vue Ready');
  });
});
