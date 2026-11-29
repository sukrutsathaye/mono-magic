import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import { createMagicVuetify } from '../../vuetify';
import MagicStepper from './MagicStepper.vue';

function mountStepper(props: InstanceType<typeof MagicStepper>['$props']) {
  return mount(MagicStepper, {
    props,
    global: { plugins: [createMagicVuetify()] },
  });
}

describe('MagicStepper', () => {
  it('renders steps, enforces linear mode, and emits stepChange', async () => {
    const wrapper = mountStepper({
      id: 'st-1',
      testId: 'magic-stepper',
      linear: true,
      steps: [
        { id: 's1', label: 'Account', completed: true },
        { id: 's2', label: 'Profile', optional: true },
        { id: 's3', label: 'Confirm', error: true, errorMessage: 'Missing field' },
      ],
    });

    expect(wrapper.find('[data-testid="magic-stepper"]').exists()).toBe(true);
    expect(wrapper.text()).toContain('(Optional)');
    expect(wrapper.text()).toContain('Missing field');

    const buttons = wrapper.findAll('button');
    // Linear mode blocks jumping from 0 -> 2
    await buttons[2].trigger('click');
    expect(wrapper.emitted('stepChange')).toBeUndefined();

    // Adjacent step 0 -> 1 succeeds
    await buttons[1].trigger('click');
    expect(wrapper.emitted('stepChange')?.[0]).toEqual([1]);
    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual([1]);
  });

  it('supports vertical orientation and blocks disabled steps', async () => {
    const wrapper = mountStepper({
      orientation: 'vertical',
      steps: [
        { id: 'a', label: 'Step A', icon: 'flag' },
        { id: 'b', label: 'Step B', disabled: true },
      ],
    });

    expect(wrapper.find('.magic-stepper').classes()).toContain('flex-column');
    await wrapper.findAll('button')[1].trigger('click');
    expect(wrapper.emitted('stepChange')).toBeUndefined();
  });
});
