import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import { createMagicVuetify } from '../../vuetify';
import MagicSelect from './MagicSelect.vue';

function mountSelect(props: InstanceType<typeof MagicSelect>['$props']) {
  return mount(MagicSelect, {
    props,
    global: { plugins: [createMagicVuetify()] },
  });
}

describe('MagicSelect', () => {
  it('renders label, hint, errorText, and emits update:modelValue and change', async () => {
    const wrapper = mountSelect({
      id: 'sel-1',
      testId: 'magic-select',
      label: 'Framework',
      hint: 'Choose a UI framework',
      options: [
        { value: 'vue', label: 'Vue 3' },
        { value: 'svelte', label: 'Svelte 5' },
      ],
      value: 'vue',
    });

    expect(wrapper.find('[data-testid="magic-select"]').exists()).toBe(true);
    expect(wrapper.text()).toContain('Framework');
    expect(wrapper.text()).toContain('Choose a UI framework');

    const vSelect = wrapper.findComponent({ name: 'VSelect' });
    vSelect.vm.$emit('update:modelValue', 'svelte');
    await wrapper.vm.$nextTick();

    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual(['svelte']);
    expect(wrapper.emitted('change')?.[0]).toEqual(['svelte']);
  });

  it('supports optionGroups, multiple chips summary, and errorText', () => {
    const wrapper = mountSelect({
      label: 'Grouped',
      errorText: 'Selection required',
      appearance: 'filled',
      multiple: true,
      customTriggerSummary: true,
      optionGroups: [
        {
          label: 'Web',
          options: [{ value: 'react', label: 'React' }],
        },
      ],
    });

    expect(wrapper.text()).toContain('Selection required');
  });
});
