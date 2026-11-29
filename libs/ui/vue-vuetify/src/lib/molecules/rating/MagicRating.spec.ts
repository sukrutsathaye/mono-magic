import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import { createMagicVuetify } from '../../vuetify';
import MagicRating from './MagicRating.vue';

function mountRating(props: InstanceType<typeof MagicRating>['$props'] = {}) {
  return mount(MagicRating, {
    props,
    global: { plugins: [createMagicVuetify()] },
  });
}

describe('MagicRating', () => {
  it('renders label, value, reviewCount, and emits change on update', async () => {
    const wrapper = mountRating({
      id: 'rt-1',
      testId: 'magic-rating',
      label: 'Quality',
      value: 4.5,
      precision: 0.5,
      showValue: true,
      reviewCount: 128,
    });

    expect(wrapper.find('[data-testid="magic-rating"]').exists()).toBe(true);
    expect(wrapper.text()).toContain('Quality');
    expect(wrapper.text()).toContain('4.5');
    expect(wrapper.text()).toContain('(128)');

    const vRating = wrapper.findComponent({ name: 'VRating' });
    vRating.vm.$emit('update:modelValue', 5);
    await wrapper.vm.$nextTick();
    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual([5]);
    expect(wrapper.emitted('change')?.[0]).toEqual([5]);

    // Non-numeric update falls back to 0
    vRating.vm.$emit('update:modelValue', '');
    await wrapper.vm.$nextTick();
    expect(wrapper.emitted('change')?.[1]).toEqual([0]);

    // Reactive prop sync
    await wrapper.setProps({ modelValue: 3.5 });
    expect(wrapper.text()).toContain('3.5');
  });

  it('renders default ariaLabel and integer precision formatting', () => {
    const wrapper = mountRating({
      defaultValue: 3,
      precision: 1,
      showValue: true,
      readOnly: true,
    });

    expect(wrapper.find('.magic-rating').attributes('aria-label')).toBe('Rating');
    expect(wrapper.text()).toContain('3');
  });
});
