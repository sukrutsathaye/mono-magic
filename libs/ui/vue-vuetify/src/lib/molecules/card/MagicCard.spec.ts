import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import { createMagicVuetify } from '../../vuetify';
import MagicCard from './MagicCard.vue';

function mountCard(props: InstanceType<typeof MagicCard>['$props'], slots = {}) {
  return mount(MagicCard, {
    props,
    slots,
    global: { plugins: [createMagicVuetify()] },
  });
}

describe('MagicCard', () => {
  it('renders title, subtitle, content, chips, and emits actionClick', async () => {
    const wrapper = mountCard({
      id: 'card-1',
      testId: 'magic-card',
      ariaLabel: 'Profile card',
      title: 'Material 3 Card',
      subtitle: 'Vue 3 + Vuetify',
      content: 'Card body copy',
      appearance: 'raised',
      elevation: 4,
      chips: [{ label: 'Design' }, { label: 'Vue' }],
      actions: [{ id: 'save', label: 'Save', color: 'primary' }],
    });

    const root = wrapper.find('[data-testid="magic-card"]');
    expect(root.exists()).toBe(true);
    expect(root.attributes('id')).toBe('card-1');
    expect(wrapper.text()).toContain('Material 3 Card');
    expect(wrapper.text()).toContain('Vue 3 + Vuetify');
    expect(wrapper.text()).toContain('Card body copy');
    expect(wrapper.text()).toContain('Design');

    await wrapper.find('button').trigger('click');
    expect(wrapper.emitted('actionClick')?.[0]?.[0]).toMatchObject({ id: 'save', label: 'Save' });
  });

  it('supports media, header, default, and footer slots plus start-aligned actions', () => {
    const wrapper = mountCard(
      {
        imageSrc: 'https://example.com/photo.png',
        imageSize: 'large',
        alignActions: 'start',
      },
      {
        default: '<p>Slotted Body</p>',
        footer: '<span data-testid="custom-footer">Footer</span>',
      },
    );

    expect(wrapper.text()).toContain('Slotted Body');
    expect(wrapper.find('[data-testid="custom-footer"]').exists()).toBe(true);
    expect(wrapper.find('.v-card-actions').classes()).toContain('justify-start');
  });
});
