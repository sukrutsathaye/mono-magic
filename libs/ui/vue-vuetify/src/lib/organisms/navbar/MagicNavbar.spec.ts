import { mount } from '@vue/test-utils';
import { describe, expect, it, vi } from 'vitest';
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
    const onNavigate = vi.fn();
    const onSearchChange = vi.fn();
    const onThemeModeChange = vi.fn();
    const onNotificationClick = vi.fn();
    const onUserMenuSelect = vi.fn();

    const wrapper = mountNavbar({
      id: 'nav-1',
      testId: 'magic-navbar',
      brandTitle: 'mono-magic',
      searchable: true,
      searchQuery: 'init',
      themeMode: 'light',
      notificationCount: 3,
      userName: 'Sukrut',
      sticky: true,
      elevated: false,
      userMenuItems: [
        { id: 'profile', label: 'Profile' },
        { id: 'logout', label: 'Sign out' },
      ],
      items: [
        { id: 'home', label: 'Home', active: true },
        { id: 'docs', label: 'Docs', badgeCount: 2 },
        { id: 'locked', label: 'Locked', disabled: true },
      ],
      onNavigate,
      onSearchChange,
      onThemeModeChange,
      onNotificationClick,
      onUserMenuSelect,
    });

    expect(wrapper.find('[data-testid="magic-navbar"]').exists()).toBe(true);
    expect(wrapper.text()).toContain('mono-magic');

    // Click active nav item, badged nav item, and disabled nav item
    const navButtons = wrapper.findAll('nav button');
    await navButtons[0].trigger('click');
    expect(wrapper.emitted('navigate')?.[0]?.[0]).toMatchObject({ id: 'home' });
    expect(onNavigate).toHaveBeenCalledWith(expect.objectContaining({ id: 'home' }));

    await navButtons[1].trigger('click');
    expect(wrapper.emitted('navigate')?.[1]?.[0]).toMatchObject({ id: 'docs' });

    // Disabled item guard
    const lockedBtn = wrapper.findAllComponents({ name: 'MagicButton' }).find((b) => b.props('label') === 'Locked');
    lockedBtn?.vm.$emit('click', new MouseEvent('click'));
    await wrapper.vm.$nextTick();
    expect(wrapper.emitted('navigate')).toHaveLength(2);

    // Theme mode cycle
    await wrapper.find('[aria-label="Theme: light"]').trigger('click');
    expect(wrapper.emitted('themeModeChange')?.[0]).toEqual(['dark']);
    expect(onThemeModeChange).toHaveBeenCalledWith('dark');

    // Notifications click
    await wrapper.find('[aria-label="Notifications"]').trigger('click');
    expect(wrapper.emitted('notificationClick')).toHaveLength(1);
    expect(onNotificationClick).toHaveBeenCalled();

    // Search events & watcher
    const searchBar = wrapper.findComponent({ name: 'MagicSearchBar' });
    searchBar.vm.$emit('update:query', 'buttons');
    await wrapper.vm.$nextTick();
    expect(wrapper.emitted('searchChange')?.[0]).toEqual(['buttons']);
    expect(onSearchChange).toHaveBeenCalledWith('buttons');

    searchBar.vm.$emit('search', 'cards');
    await wrapper.vm.$nextTick();
    expect(wrapper.emitted('searchChange')?.[1]).toEqual(['cards']);

    await wrapper.setProps({ searchQuery: 'updated' });
    expect(searchBar.props('query')).toBe('updated');

    // User menu item selection
    const userMenu = wrapper.findComponent({ name: 'MagicMenu' });
    userMenu.vm.$emit('itemClick', { id: 'profile', label: 'Profile' });
    await wrapper.vm.$nextTick();
    expect(wrapper.emitted('userMenuSelect')?.[0]?.[0]).toMatchObject({ id: 'profile' });
    expect(onUserMenuSelect).toHaveBeenCalledWith({ id: 'profile', label: 'Profile' });
  });

  it('handles fallback ariaLabel, system theme default, zero notifications, and standalone avatar', async () => {
    const onThemeModeChange = vi.fn();
    const wrapper = mountNavbar({
      onThemeModeChange,
      notificationCount: 0,
      userAvatarSrc: 'https://example.com/avatar.png',
    });

    expect(wrapper.find('header').attributes('aria-label')).toBe('Navigation bar');
    await wrapper.find('[aria-label="Theme: system"]').trigger('click');
    expect(onThemeModeChange).toHaveBeenCalledWith('light');
    expect(wrapper.findComponent({ name: 'MagicAvatar' }).exists()).toBe(true);
  });
});
