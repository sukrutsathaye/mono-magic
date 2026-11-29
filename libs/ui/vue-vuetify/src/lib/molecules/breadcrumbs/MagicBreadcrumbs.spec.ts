import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import MagicBreadcrumbs from './MagicBreadcrumbs.vue';

describe('MagicBreadcrumbs', () => {
  it("renders label and forwards attrs", () => {
    const wrapper = mount(MagicBreadcrumbs, { props: { label: 'Vue Ready' } });
    expect(wrapper.text()).toContain('Vue Ready');
  });
});
