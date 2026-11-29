import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import { createMagicVuetify } from '../../vuetify';
import MagicDialog from './MagicDialog.vue';

function mountDialog(props: InstanceType<typeof MagicDialog>['$props']) {
  return mount(MagicDialog, {
    props,
    attachTo: document.body,
    global: { plugins: [createMagicVuetify()] },
  });
}

describe('MagicDialog', () => {
  it('renders open dialog with title, content, actions, and emits actionClick + close', async () => {
    const wrapper = mountDialog({
      id: 'dlg-1',
      testId: 'magic-dialog',
      open: true,
      title: 'Confirm Delete',
      subtitle: 'Irreversible action',
      content: 'Are you sure?',
      size: 'sm',
      actions: [{ id: 'confirm', label: 'Delete', color: 'error', variant: 'filled' }],
    });

    await wrapper.vm.$nextTick();
    expect(document.body.textContent).toContain('Confirm Delete');
    expect(document.body.textContent).toContain('Are you sure?');

    const deleteBtn = Array.from(document.body.querySelectorAll('button')).find((b) =>
      b.textContent?.includes('Delete'),
    );
    deleteBtn?.click();
    await wrapper.vm.$nextTick();
    expect(wrapper.emitted('actionClick')?.[0]?.[0]).toMatchObject({ id: 'confirm' });

    const closeBtn = document.body.querySelector('[aria-label="Close dialog"]') as HTMLElement;
    closeBtn?.click();
    await wrapper.vm.$nextTick();
    expect(wrapper.emitted('close')).toHaveLength(1);
    expect(wrapper.emitted('update:open')?.[0]).toEqual([false]);
    wrapper.unmount();
  });

  it('prevents closing when dismissible is false', async () => {
    const wrapper = mountDialog({
      open: true,
      title: 'Locked',
      dismissible: false,
      size: 'fullscreen',
    });
    await wrapper.vm.$nextTick();
    expect(document.body.querySelector('[aria-label="Close dialog"]')).toBeNull();
    wrapper.unmount();
  });
});
