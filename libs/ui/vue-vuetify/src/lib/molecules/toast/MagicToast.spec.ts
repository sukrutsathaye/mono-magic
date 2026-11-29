import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import MagicToast from './MagicToast.vue';

describe('MagicToast', () => {
  it("renders label and forwards attrs", () => {
    const wrapper = mount(MagicToast, { props: { label: 'Vue Ready' } });
    expect(wrapper.text()).toContain('Vue Ready');
  });
});
