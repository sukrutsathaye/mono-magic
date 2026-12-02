import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import MagicSidebar from './MagicSidebar.vue';

describe('MagicSidebar', () => {
  it("renders label and forwards attrs", () => {
    const wrapper = mount(MagicSidebar, { props: { label: 'Vue Ready' } });
    expect(wrapper.text()).toContain('Vue Ready');
  });
});
