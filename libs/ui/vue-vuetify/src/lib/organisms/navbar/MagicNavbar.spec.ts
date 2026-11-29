import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import { createMagicVuetify } from '../../vuetify';
import MagicNavbar from './MagicNavbar.vue';

function mountNavbar(props: InstanceType<typeof MagicNavbar>['$props']) {
  return mount(MagicNavbar, {
    props,
    global: { plugins: [createMagicVuetify()] },
  });
}

describe('MagicNavbar', () => {
  it('renders brandTitle, nav items, theme toggle, notifications, and emits events', async () => {
    const wrapper = mountNavbar({
      id: 'nav-1',
      testId: 'magic-navbar',
      brandTitle: 'mono-magic',
      searchable: true,
      themeMode: 'light',
      notificationCount: 3,
      userName: 'Sukrut',
      items: [
        { id: 'home', label: 'Home', active: true },
        { id: 'docs', label: 'Docs', badgeCount: 2 },
        { id: 'locked', label: 'Locked', disabled: true },
      ],
    });

    expect(wrapper.find('[data-testid="magic-navbar"]').exists()).toBe(true);
    expect(wrapper.text()).toContain('mono-magic');

    await wrapper.find('button').trigger('click');
    expect(wrapper.emitted('navigate')?.[0]?.[0]).toMatchObject({ id: 'home' });

    await wrapper.find('[aria-label="Theme: light"]').trigger('click');
    expect(wrapper.emitted('themeModeChange')?.[0]).toEqual(['dark']);

    await wrapper.find('[aria-label="Notifications"]').trigger('click');
    expect(wrapper.emitted('notificationClick')).toHaveLength(1);
  });
});
