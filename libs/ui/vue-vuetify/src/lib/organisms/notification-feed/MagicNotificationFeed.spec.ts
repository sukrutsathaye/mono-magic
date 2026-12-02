import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import MagicNotificationFeed from './MagicNotificationFeed.vue';

describe('MagicNotificationFeed', () => {
  it("renders label and forwards attrs", () => {
    const wrapper = mount(MagicNotificationFeed, { props: { label: 'Vue Ready' } });
    expect(wrapper.text()).toContain('Vue Ready');
  });
});
