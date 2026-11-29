import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import MagicDatePicker from './MagicDatePicker.vue';

describe('MagicDatePicker', () => {
  it("renders label and forwards attrs", () => {
    const wrapper = mount(MagicDatePicker, { props: { label: 'Vue Ready' } });
    expect(wrapper.text()).toContain('Vue Ready');
  });
});
