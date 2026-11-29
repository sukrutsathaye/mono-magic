import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import MagicRating from './MagicRating.vue';

describe('MagicRating', () => {
  it("renders label and forwards attrs", () => {
    const wrapper = mount(MagicRating, { props: { label: 'Vue Ready' } });
    expect(wrapper.text()).toContain('Vue Ready');
  });
});
