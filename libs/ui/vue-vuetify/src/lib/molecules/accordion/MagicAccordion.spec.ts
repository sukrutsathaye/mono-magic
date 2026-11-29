import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import { createMagicVuetify } from '../../vuetify';
import MagicAccordion from './MagicAccordion.vue';

function mountAccordion(props: InstanceType<typeof MagicAccordion>['$props']) {
  return mount(MagicAccordion, {
    props,
    global: { plugins: [createMagicVuetify()] },
  });
}

describe('MagicAccordion', () => {
  it('renders items, initial expanded item, and emits update:expandedIds on toggle', async () => {
    const wrapper = mountAccordion({
      id: 'acc-1',
      testId: 'magic-accordion',
      items: [
        { id: 'one', title: 'Section 1', summary: 'Intro', content: 'Body 1', expanded: true },
        { id: 'two', title: 'Section 2', content: 'Body 2', icon: 'info' },
      ],
    });

    expect(wrapper.find('[data-testid="magic-accordion"]').exists()).toBe(true);
    expect(wrapper.text()).toContain('Section 1');
    expect(wrapper.text()).toContain('Intro');
    expect(wrapper.text()).toContain('Body 1');

    const buttons = wrapper.findAll('.v-expansion-panel-title');
    await buttons[1].trigger('click');
    expect(wrapper.emitted('update:expandedIds')?.[0]).toEqual([['two']]);
    expect(wrapper.emitted('change')?.[0]).toEqual([['two']]);
  });

  it('supports multiple expansion mode and raised appearance', async () => {
    const wrapper = mountAccordion({
      multiple: true,
      appearance: 'raised',
      defaultExpandedIds: ['a'],
      items: [
        { id: 'a', title: 'Alpha', content: 'A' },
        { id: 'b', title: 'Beta', content: 'B', disabled: true },
      ],
    });

    expect(wrapper.find('.v-expansion-panels--variant-popout').exists()).toBe(true);
    expect(wrapper.text()).toContain('A');
  });
});
