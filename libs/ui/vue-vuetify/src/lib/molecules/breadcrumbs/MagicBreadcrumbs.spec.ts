import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import { createMagicVuetify } from '../../vuetify';
import MagicBreadcrumbs from './MagicBreadcrumbs.vue';

function mountCrumbs(props: InstanceType<typeof MagicBreadcrumbs>['$props']) {
  return mount(MagicBreadcrumbs, {
    props,
    global: { plugins: [createMagicVuetify()] },
  });
}

describe('MagicBreadcrumbs', () => {
  it('renders crumbs, collapses with maxItems, and emits itemClick', async () => {
    const wrapper = mountCrumbs({
      id: 'bc-1',
      testId: 'magic-bc',
      maxItems: 3,
      items: [
        { id: 'home', label: 'Home', href: '#/', icon: 'home' },
        { id: 'libs', label: 'Libs', href: '#/libs' },
        { id: 'ui', label: 'UI', href: '#/libs/ui' },
        { id: 'cur', label: 'Vue', current: true },
      ],
    });

    expect(wrapper.find('[data-testid="magic-bc"]').exists()).toBe(true);
    expect(wrapper.text()).toContain('Home');
    expect(wrapper.text()).toContain('…');
    expect(wrapper.text()).toContain('Vue');

    await wrapper.find('a').trigger('click');
    expect(wrapper.emitted('itemClick')?.[0]?.[0]).toMatchObject({ id: 'home' });
  });

  it('prevents click on disabled or current items', async () => {
    const wrapper = mountCrumbs({
      items: [
        { id: 'a', label: 'Locked', disabled: true },
        { id: 'b', label: 'Current', current: true },
      ],
    });

    const buttons = wrapper.findAll('button');
    await buttons[0].trigger('click');
    await buttons[1].trigger('click');
    expect(wrapper.emitted('itemClick')).toBeUndefined();
  });
});
