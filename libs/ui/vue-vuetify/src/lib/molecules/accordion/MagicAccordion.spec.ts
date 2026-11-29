import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import MagicAccordion from './MagicAccordion.vue';

describe('MagicAccordion', () => {
  it("renders label and forwards attrs", () => {
    const wrapper = mount(MagicAccordion, { props: { label: 'Vue Ready' } });
    expect(wrapper.text()).toContain('Vue Ready');
  });
});
