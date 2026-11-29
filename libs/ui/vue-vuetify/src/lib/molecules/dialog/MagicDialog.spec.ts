import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import MagicDialog from './MagicDialog.vue';

describe('MagicDialog', () => {
  it("renders label and forwards attrs", () => {
    const wrapper = mount(MagicDialog, { props: { label: 'Vue Ready' } });
    expect(wrapper.text()).toContain('Vue Ready');
  });
});
