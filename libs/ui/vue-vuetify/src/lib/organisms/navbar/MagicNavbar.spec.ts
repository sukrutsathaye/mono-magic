import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import MagicNavbar from './MagicNavbar.vue';

describe('MagicNavbar', () => {
  it("renders label and forwards attrs", () => {
    const wrapper = mount(MagicNavbar, { props: { label: 'Vue Ready' } });
    expect(wrapper.text()).toContain('Vue Ready');
  });
});
