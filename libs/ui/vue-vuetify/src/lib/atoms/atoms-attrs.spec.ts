import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import type { Component } from 'vue';
import { createMagicVuetify } from '../vuetify';
import {
  MagicBadge,
  MagicButton,
  MagicButtonToggle,
  MagicCheckBox,
  MagicChip,
  MagicProgressIndicator,
  MagicRadioButton,
  MagicSlideToggle,
  MagicSlider,
  MagicTextInput,
  MagicToolTip,
} from './index';

interface AtomCase {
  name: string;
  component: Component;
  props: Record<string, unknown>;
}

const ATOM_CASES: readonly AtomCase[] = [
  {
    name: 'MagicBadge',
    component: MagicBadge,
    props: { content: 3, label: 'Inbox' },
  },
  {
    name: 'MagicButton',
    component: MagicButton,
    props: { label: 'Submit' },
  },
  {
    name: 'MagicButtonToggle',
    component: MagicButtonToggle,
    props: {
      options: [
        { value: 'a', label: 'A' },
        { value: 'b', label: 'B' },
      ],
    },
  },
  {
    name: 'MagicCheckBox (standalone)',
    component: MagicCheckBox,
    props: { label: 'Accept terms' },
  },
  {
    name: 'MagicCheckBox (task tree)',
    component: MagicCheckBox,
    props: {
      label: 'Checklist',
      tasks: [{ id: 't1', name: 'Task 1', checked: false }],
    },
  },
  {
    name: 'MagicChip (standalone)',
    component: MagicChip,
    props: { label: 'Vue' },
  },
  {
    name: 'MagicChip (group)',
    component: MagicChip,
    props: { chips: [{ id: 'c1', label: 'TypeScript' }] },
  },
  {
    name: 'MagicProgressIndicator (bar)',
    component: MagicProgressIndicator,
    props: { type: 'bar', value: 45 },
  },
  {
    name: 'MagicProgressIndicator (spinner)',
    component: MagicProgressIndicator,
    props: { type: 'spinner', value: 45 },
  },
  {
    name: 'MagicRadioButton',
    component: MagicRadioButton,
    props: {
      options: [
        { value: 'one', label: 'One' },
        { value: 'two', label: 'Two' },
      ],
    },
  },
  {
    name: 'MagicSlideToggle',
    component: MagicSlideToggle,
    props: { label: 'Enable notifications' },
  },
  {
    name: 'MagicSlider (single)',
    component: MagicSlider,
    props: { value: 50 },
  },
  {
    name: 'MagicSlider (range)',
    component: MagicSlider,
    props: { range: true, startValue: 20, endValue: 80 },
  },
  {
    name: 'MagicTextInput',
    component: MagicTextInput,
    props: { label: 'Email' },
  },
  {
    name: 'MagicToolTip',
    component: MagicToolTip,
    props: { message: 'Helpful tip', label: 'Info' },
  },
];

describe('vue-vuetify atoms Root Framework Superset attribute forwarding', () => {
  it.each(ATOM_CASES)(
    '$name declares inheritAttrs: false and forwards custom HTML, ARIA, data, and class attributes',
    ({ component, props }) => {
      expect((component as { inheritAttrs?: boolean }).inheritAttrs).toBe(false);

      const wrapper = mount(component, {
        props,
        attrs: {
          'data-testid': 'forwarded-testid',
          'data-analytics': 'track-atom',
          'aria-label': 'Forwarded accessible label',
          title: 'Forwarded tooltip title',
          class: 'custom-superset-class',
        },
        global: {
          plugins: [createMagicVuetify()],
        },
      });

      const root = wrapper.element as HTMLElement;
      const readForwardedAttr = (attr: string) =>
        root.getAttribute(attr) ?? root.querySelector(`[${attr}]`)?.getAttribute(attr) ?? null;

      expect(readForwardedAttr('data-testid')).toBe('forwarded-testid');
      expect(readForwardedAttr('data-analytics')).toBe('track-atom');
      expect(readForwardedAttr('aria-label')).toBe('Forwarded accessible label');
      expect(readForwardedAttr('title')).toBe('Forwarded tooltip title');
      expect(root.classList.contains('custom-superset-class')).toBe(true);
    },
  );
});
