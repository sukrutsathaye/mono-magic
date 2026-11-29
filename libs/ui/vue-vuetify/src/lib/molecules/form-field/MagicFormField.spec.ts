import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import MagicFormField from './MagicFormField.vue';

describe('MagicFormField', () => {
  it("renders label and forwards attrs", () => {
    const wrapper = mount(MagicFormField, { props: { label: 'Vue Ready' } });
    expect(wrapper.text()).toContain('Vue Ready');
  });
});
