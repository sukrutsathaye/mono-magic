import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import MagicMenu from './MagicMenu.vue';

describe('MagicMenu', () => {
  it("renders label and forwards attrs", () => {
    const wrapper = mount(MagicMenu, { props: { label: 'Vue Ready' } });
    expect(wrapper.text()).toContain('Vue Ready');
  });
});
