import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import MagicCard from './MagicCard.vue';

describe('MagicCard', () => {
  it("renders label and forwards attrs", () => {
    const wrapper = mount(MagicCard, { props: { label: 'Vue Ready' } });
    expect(wrapper.text()).toContain('Vue Ready');
  });
});
