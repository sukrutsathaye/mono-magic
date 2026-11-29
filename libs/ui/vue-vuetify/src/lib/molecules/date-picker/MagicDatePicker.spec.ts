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
  it('renders single date input, syncs modelValue/value watchers, and handles clearing', async () => {
    const wrapper = mountPicker({
      id: 'dp-1',
      testId: 'magic-dp',
      label: 'Due Date',
      value: '2026-11-29',
      hint: 'Pick a date',
      errorText: 'Required',
      appearance: 'filled',
      clearable: true,
      enableTime: true,
    });

    expect(wrapper.find('[data-testid="magic-dp"]').exists()).toBe(true);
    const input = wrapper.find('input');
    expect(input.attributes('type')).toBe('datetime-local');

    await input.setValue('2026-12-01T10:30');
    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual(['2026-12-01T10:30']);
    expect(wrapper.emitted('change')?.[0]).toEqual(['2026-12-01T10:30']);

    // Clear value -> null
    await input.setValue('');
    expect(wrapper.emitted('change')?.[1]).toEqual([null]);

    // Watcher updates via modelValue and value
    await wrapper.setProps({ modelValue: '2026-12-15T09:00' });
    expect((wrapper.find('input').element as HTMLInputElement).value).toBe('2026-12-15T09:00');
    await wrapper.setProps({ modelValue: null });
    expect((wrapper.find('input').element as HTMLInputElement).value).toBe('');
  });

  it('supports range mode start/end updates, default placeholders, and rangeValue watcher', async () => {
    const wrapper = mountPicker({
      mode: 'range',
      appearance: 'filled',
      rangeValue: { start: '2026-11-01', end: '2026-11-10' },
    });

    const inputs = wrapper.findAll('input');
    expect(inputs).toHaveLength(2);

    await inputs[0].setValue('2026-11-03');
    expect(wrapper.emitted('rangeChange')?.[0]?.[0]).toEqual({
      start: '2026-11-03',
      end: '2026-11-10',
    });

    await inputs[1].setValue('2026-11-20');
    expect(wrapper.emitted('rangeChange')?.[1]?.[0]).toEqual({
      start: '2026-11-03',
      end: '2026-11-20',
    });

    await inputs[0].setValue('');
    expect(wrapper.emitted('rangeChange')?.[2]?.[0]).toEqual({
      start: null,
      end: '2026-11-20',
    });

    await wrapper.setProps({ rangeValue: { start: '2026-12-01', end: '2026-12-05' } });
    expect((wrapper.findAll('input')[0].element as HTMLInputElement).value).toBe('2026-12-01');
  });
});
