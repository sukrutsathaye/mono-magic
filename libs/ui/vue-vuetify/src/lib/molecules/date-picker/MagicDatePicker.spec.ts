import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import { createMagicVuetify } from '../../vuetify';
import MagicDatePicker from './MagicDatePicker.vue';

function mountPicker(props: InstanceType<typeof MagicDatePicker>['$props'] = {}) {
  return mount(MagicDatePicker, {
    props,
    global: { plugins: [createMagicVuetify()] },
  });
}

describe('MagicDatePicker', () => {
  it('renders single date input and emits update:modelValue and change', async () => {
    const wrapper = mountPicker({
      id: 'dp-1',
      testId: 'magic-dp',
      label: 'Due Date',
      value: '2026-11-29',
    });

    expect(wrapper.find('[data-testid="magic-dp"]').exists()).toBe(true);
    const input = wrapper.find('input');
    await input.setValue('2026-12-01');
    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual(['2026-12-01']);
    expect(wrapper.emitted('change')?.[0]).toEqual(['2026-12-01']);
  });

  it('supports range mode and emits rangeChange', async () => {
    const wrapper = mountPicker({
      mode: 'range',
      startPlaceholder: 'From',
      endPlaceholder: 'To',
      rangeValue: { start: '2026-11-01', end: '2026-11-10' },
    });

    const inputs = wrapper.findAll('input');
    expect(inputs).toHaveLength(2);
    await inputs[1].setValue('2026-11-20');
    expect(wrapper.emitted('rangeChange')?.[0]?.[0]).toEqual({
      start: '2026-11-01',
      end: '2026-11-20',
    });
  });
});
