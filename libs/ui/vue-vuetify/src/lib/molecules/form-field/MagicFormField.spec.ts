import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import { createMagicVuetify } from '../../vuetify';
import MagicFormField from './MagicFormField.vue';

function mountField(props: InstanceType<typeof MagicFormField>['$props'], slots = {}) {
  return mount(MagicFormField, {
    props,
    slots,
    global: { plugins: [createMagicVuetify()] },
  });
}

describe('MagicFormField', () => {
  it('renders label, required asterisk, hint, and slotted control', () => {
    const wrapper = mountField(
      {
        id: 'ff-1',
        testId: 'magic-ff',
        label: 'Email Address',
        hint: 'Use your work email',
        required: true,
        appearance: 'outlined',
        size: 'md',
      },
      { default: '<input type="email" />' },
    );

    const root = wrapper.find('[data-testid="magic-ff"]');
    expect(root.attributes('id')).toBe('ff-1');
    expect(wrapper.find('label').text()).toContain('Email Address');
    expect(wrapper.find('label').text()).toContain('*');
    expect(wrapper.text()).toContain('Use your work email');
    expect(wrapper.find('input[type="email"]').exists()).toBe(true);
  });

  it('shows errorText with role="alert" instead of hint and respects hideRequiredMarker', () => {
    const wrapper = mountField({
      label: 'Username',
      hint: 'Pick a unique handle',
      errorText: 'Username is already taken',
      required: true,
      hideRequiredMarker: true,
      subscriptSizing: 'dynamic',
    });

    expect(wrapper.find('label').text()).not.toContain('*');
    expect(wrapper.find('[role="alert"]').text()).toBe('Username is already taken');
    expect(wrapper.text()).not.toContain('Pick a unique handle');
    expect(wrapper.classes()).toContain('magic-form-field--error');
  });
});
