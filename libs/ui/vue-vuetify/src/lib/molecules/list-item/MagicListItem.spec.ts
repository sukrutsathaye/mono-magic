import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import { createMagicVuetify } from '../../vuetify';
import MagicListItem from './MagicListItem.vue';

function mountListItem(props: InstanceType<typeof MagicListItem>['$props']) {
  return mount(MagicListItem, {
    props,
    global: { plugins: [createMagicVuetify()] },
  });
}

describe('MagicListItem', () => {
  it('renders primaryText, secondaryText, overline, trailing badge, divider, and emits selection', async () => {
    const wrapper = mountListItem({
      id: 'li-1',
      testId: 'magic-li',
      primaryText: 'Notifications',
      secondaryText: 'Manage alerts',
      overlineText: 'Preferences',
      leadingIcon: 'notifications',
      trailingText: 'On',
      trailingBadge: 3,
      trailingIcon: 'chevron_right',
      selectable: true,
      selected: false,
      divider: true,
    });

    const item = wrapper.find('[data-testid="magic-li"]');
    expect(item.exists()).toBe(true);
    expect(wrapper.text()).toContain('Notifications');
    expect(wrapper.text()).toContain('Manage alerts');
    expect(wrapper.text()).toContain('Preferences');
    expect(wrapper.find('.v-divider').exists()).toBe(true);

    await item.trigger('click');
    expect(wrapper.emitted('click')).toHaveLength(1);
    expect(wrapper.emitted('selectedChange')?.[0]).toEqual([true]);
  });

  it('ignores clicks when disabled', async () => {
    const wrapper = mountListItem({
      primaryText: 'Locked',
      interactive: true,
      disabled: true,
      leadingAvatarText: 'LK',
    });

    await wrapper.find('.v-list-item').trigger('click');
    expect(wrapper.emitted('click')).toBeUndefined();
  });
});
