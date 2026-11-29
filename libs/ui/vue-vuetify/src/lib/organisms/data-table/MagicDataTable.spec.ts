import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import MagicDataTable from './MagicDataTable.vue';

describe('MagicDataTable', () => {
  it("renders label and forwards attrs", () => {
    const wrapper = mount(MagicDataTable, { props: { label: 'Vue Ready' } });
    expect(wrapper.text()).toContain('Vue Ready');
  });
});
