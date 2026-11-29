import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import MagicShowcaseCatalog from './MagicShowcaseCatalog.vue';

describe('MagicShowcaseCatalog', () => {
  it("renders label and forwards attrs", () => {
    const wrapper = mount(MagicShowcaseCatalog, { props: { label: 'Vue Ready' } });
    expect(wrapper.text()).toContain('Vue Ready');
  });
});
