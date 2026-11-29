import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import { createMagicVuetify } from '../../vuetify';
import MagicToast from './MagicToast.vue';

function mountToast(props: InstanceType<typeof MagicToast>['$props']) {
  return mount(MagicToast, {
    props,
    attachTo: document.body,
    global: { plugins: [createMagicVuetify()] },
  });
}

describe('MagicToast', () => {
  it('renders open toast with title, message, action button, and dismisses', async () => {
    const wrapper = mountToast({
      id: 'tst-1',
      testId: 'magic-toast',
      open: true,
      severity: 'success',
      title: 'Published',
      message: 'Changes deployed',
      actionLabel: 'Undo',
      duration: null,
      position: 'top-right',
    });

    await wrapper.vm.$nextTick();
    expect(document.body.textContent).toContain('Published');
    expect(document.body.textContent).toContain('Changes deployed');

    const undoBtn = Array.from(document.body.querySelectorAll('button')).find((b) =>
      b.textContent?.includes('Undo'),
    );
    undoBtn?.click();
    await wrapper.vm.$nextTick();
    expect(wrapper.emitted('actionClick')).toHaveLength(1);

    const dismissBtn = document.body.querySelector('[aria-label="Dismiss notification"]') as HTMLElement;
    dismissBtn?.click();
    await wrapper.vm.$nextTick();
    expect(wrapper.emitted('close')).toHaveLength(1);
    expect(wrapper.emitted('update:open')?.[0]).toEqual([false]);
    wrapper.unmount();
  });
});
