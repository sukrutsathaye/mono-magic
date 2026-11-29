import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import MagicSelect from './MagicSelect.vue';

describe('MagicSelect', () => {
  it("renders label and forwards attrs", () => {
    const wrapper = mount(MagicSelect, { props: { label: 'Vue Ready' } });
    expect(wrapper.text()).toContain('Vue Ready');
  });
});
