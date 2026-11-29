import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import { createMagicVuetify } from '../../vuetify';
import MagicMenu from './MagicMenu.vue';

function mountMenu(props: InstanceType<typeof MagicMenu>['$props']) {
  return mount(MagicMenu, {
    props,
    attachTo: document.body,
    global: { plugins: [createMagicVuetify()] },
  });
}

describe('MagicMenu', () => {
  it('renders button and icon triggers with id, testId, and disabled state', () => {
    const btnWrapper = mountMenu({
      id: 'menu-1',
      testId: 'magic-menu',
      triggerLabel: 'Actions',
      items: [{ id: 'edit', label: 'Edit' }],
    });
    expect(btnWrapper.find('[data-testid="magic-menu"]').text()).toContain('Actions');
    btnWrapper.unmount();

    const iconWrapper = mountMenu({
      triggerType: 'icon',
      triggerIcon: 'more_vert',
      ariaLabel: 'More actions',
      disabled: true,
      items: [{ id: 'del', label: 'Delete', disabled: true }],
    });
    expect(iconWrapper.find('button').attributes('aria-label')).toBe('More actions');
    expect(iconWrapper.find('button').attributes('disabled')).toBeDefined();
    iconWrapper.unmount();
  });

  it('opens controlled menu and emits itemClick + update:open when selecting an item', async () => {
    const wrapper = mountMenu({
      open: true,
      xPosition: 'before',
      yPosition: 'above',
      overlapTrigger: true,
      hasBackdrop: true,
      items: [
        { id: 'copy', label: 'Copy', icon: 'content_copy' },
        { id: 'sub', label: 'More', children: [{ label: 'Nested' }] },
      ],
    });

    await wrapper.vm.$nextTick();
    const listItems = document.body.querySelectorAll('.v-list-item');
    expect(listItems.length).toBeGreaterThanOrEqual(2);
    (listItems[0] as HTMLElement).click();
    await wrapper.vm.$nextTick();

    expect(wrapper.emitted('itemClick')?.[0]?.[0]).toMatchObject({ id: 'copy', label: 'Copy' });
    expect(wrapper.emitted('update:open')?.[0]).toEqual([false]);
    wrapper.unmount();
  });
});
