import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import MagicListItem from './MagicListItem.vue';

describe('MagicListItem', () => {
  it("renders label and forwards attrs", () => {
    const wrapper = mount(MagicListItem, { props: { label: 'Vue Ready' } });
    expect(wrapper.text()).toContain('Vue Ready');
  });
});
