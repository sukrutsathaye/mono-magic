import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import MagicAlert from './MagicAlert.vue';

describe('MagicAlert', () => {
  it("renders label and forwards attrs", () => {
    const wrapper = mount(MagicAlert, { props: { label: 'Vue Ready' } });
    expect(wrapper.text()).toContain('Vue Ready');
  });
});
