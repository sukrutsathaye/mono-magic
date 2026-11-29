import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import { createMagicVuetify } from '../../vuetify';
import MagicAvatar from './MagicAvatar.vue';

function mountAvatar(props: InstanceType<typeof MagicAvatar>['$props'] = {}) {
  return mount(MagicAvatar, {
    props,
    global: { plugins: [createMagicVuetify()] },
  });
}

describe('MagicAvatar', () => {
  it('derives initials from name and renders status badge', () => {
    const wrapper = mountAvatar({
      id: 'av-1',
      testId: 'magic-avatar',
      name: 'Sukrut Sathaye',
      status: 'online',
      statusLabel: 'Online',
      size: 'lg',
      shape: 'rounded',
    });

    expect(wrapper.find('[data-testid="magic-avatar"]').exists()).toBe(true);
    expect(wrapper.text()).toContain('SS');
    expect(wrapper.find('.magic-avatar__status').exists()).toBe(true);
  });

  it('renders explicit initials, icon fallback, or image src', () => {
    const explicit = mountAvatar({ initials: 'ab', shape: 'square' });
    expect(explicit.text()).toContain('AB');

    const icon = mountAvatar({ icon: 'person', status: 'busy' });
    expect(icon.find('.v-icon').exists()).toBe(true);

    const img = mountAvatar({ src: 'https://example.com/a.png', alt: 'User' });
    expect(img.find('.v-avatar').attributes('aria-label')).toBe('User');
  });
});
