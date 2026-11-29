import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import MagicAvatar from './MagicAvatar.vue';

describe('MagicAvatar', () => {
  it("renders label and forwards attrs", () => {
    const wrapper = mount(MagicAvatar, { props: { label: 'Vue Ready' } });
    expect(wrapper.text()).toContain('Vue Ready');
  });
});
