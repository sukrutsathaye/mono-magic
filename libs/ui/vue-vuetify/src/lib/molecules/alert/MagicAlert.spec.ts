import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import { createMagicVuetify } from '../../vuetify';
import MagicAlert from './MagicAlert.vue';

function mountAlert(props: InstanceType<typeof MagicAlert>['$props']) {
  return mount(MagicAlert, {
    props,
    global: { plugins: [createMagicVuetify()] },
  });
}

describe('MagicAlert', () => {
  it('renders severity, title, message, action button, and emits actionClick and close', async () => {
    const wrapper = mountAlert({
      id: 'al-1',
      testId: 'magic-alert',
      severity: 'warning',
      variant: 'filled',
      title: 'Warning',
      message: 'Check configuration',
      actionLabel: 'Fix Now',
      dismissible: true,
    });

    expect(wrapper.find('[data-testid="magic-alert"]').exists()).toBe(true);
    expect(wrapper.text()).toContain('Warning');
    expect(wrapper.text()).toContain('Check configuration');

    await wrapper.find('button').trigger('click');
    expect(wrapper.emitted('actionClick')).toHaveLength(1);

    const closeBtn = wrapper.find('.v-alert__close button');
    await closeBtn.trigger('click');
    expect(wrapper.emitted('close')).toHaveLength(1);
  });

  it('supports hideIcon and outlined variant', () => {
    const wrapper = mountAlert({
      severity: 'success',
      variant: 'outlined',
      message: 'Saved',
      hideIcon: true,
    });

    expect(wrapper.find('.v-alert__prepend').exists()).toBe(false);
    expect(wrapper.text()).toContain('Saved');
  });
});
