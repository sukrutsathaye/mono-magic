import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import { createMagicVuetify } from '../../vuetify';
import MagicTabs from './MagicTabs.vue';

function mountTabs(props: InstanceType<typeof MagicTabs>['$props']) {
  return mount(MagicTabs, {
    props,
    global: { plugins: [createMagicVuetify()] },
  });
}

describe('MagicTabs', () => {
  it('renders tabs with badges, selects default tab, and emits change on click', async () => {
    const wrapper = mountTabs({
      id: 'tabs-1',
      testId: 'magic-tabs',
      defaultActiveTabId: 'overview',
      items: [
        { id: 'overview', label: 'Overview', content: 'Overview panel', badgeContent: 3 },
        { id: 'specs', label: 'Specs', content: 'Specs panel', icon: 'code' },
        { id: 'locked', label: 'Locked', content: 'Hidden', disabled: true },
      ],
    });

    expect(wrapper.find('[data-testid="magic-tabs"]').exists()).toBe(true);
    expect(wrapper.text()).toContain('Overview panel');

    const tabButtons = wrapper.findAll('.v-tab');
    await tabButtons[1].trigger('click');
    expect(wrapper.emitted('update:activeTabId')?.[0]).toEqual(['specs']);
    expect(wrapper.emitted('change')?.[0]).toEqual(['specs']);
  });

  it('supports vertical orientation and scrollable arrows', () => {
    const wrapper = mountTabs({
      orientation: 'vertical',
      scrollable: true,
      items: [{ id: 'a', label: 'Tab A', content: 'Content A' }],
    });
    expect(wrapper.find('.magic-tabs').classes()).toContain('flex-row');
  });
});
