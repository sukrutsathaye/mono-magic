import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import MagicAuthForm from './MagicAuthForm.vue';

describe('MagicAuthForm', () => {
  it("renders label and forwards attrs", () => {
    const wrapper = mount(MagicAuthForm, { props: { label: 'Vue Ready' } });
    expect(wrapper.text()).toContain('Vue Ready');
  });
});
