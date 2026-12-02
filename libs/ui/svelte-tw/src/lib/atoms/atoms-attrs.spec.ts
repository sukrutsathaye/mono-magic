import { render, screen } from '@testing-library/svelte';
import type { Component } from 'svelte';
import { describe, expect, it } from 'vitest';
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
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  component: Component<any>;
  props: Record<string, unknown>;
  testId: string;
}

const ATOM_CASES: readonly AtomCase[] = [
  {
    name: 'MagicBadge',
    component: MagicBadge,
    props: { content: 5, label: 'Inbox', testId: 'badge-superset' },
    testId: 'badge-superset',
  },
  {
    name: 'MagicButton',
    component: MagicButton,
    props: { label: 'Submit', testId: 'button-superset' },
    testId: 'button-superset',
  },
  {
    name: 'MagicButtonToggle',
    component: MagicButtonToggle,
    props: {
      options: [
        { value: 'a', label: 'A' },
        { value: 'b', label: 'B' },
      ],
      testId: 'button-toggle-superset',
    },
    testId: 'button-toggle-superset',
  },
  {
    name: 'MagicCheckBox',
    component: MagicCheckBox,
    props: { label: 'Accept', testId: 'check-box-superset' },
    testId: 'check-box-superset',
  },
  {
    name: 'MagicChip',
    component: MagicChip,
    props: { label: 'Svelte', testId: 'chip-superset' },
    testId: 'chip-superset',
  },
  {
    name: 'MagicProgressIndicator (bar)',
    component: MagicProgressIndicator,
    props: { type: 'bar', value: 40, testId: 'progress-bar-superset' },
    testId: 'progress-bar-superset',
  },
  {
    name: 'MagicProgressIndicator (spinner)',
    component: MagicProgressIndicator,
    props: { type: 'spinner', value: 40, testId: 'progress-spinner-superset' },
    testId: 'progress-spinner-superset',
  },
  {
    name: 'MagicRadioButton',
    component: MagicRadioButton,
    props: {
      options: [
        { value: 'one', label: 'One' },
        { value: 'two', label: 'Two' },
      ],
      testId: 'radio-button-superset',
    },
    testId: 'radio-button-superset',
  },
  {
    name: 'MagicSlideToggle',
    component: MagicSlideToggle,
    props: { label: 'Notifications', testId: 'slide-toggle-superset' },
    testId: 'slide-toggle-superset',
  },
  {
    name: 'MagicSlider',
    component: MagicSlider,
    props: { value: 50, testId: 'slider-superset' },
    testId: 'slider-superset',
  },
  {
    name: 'MagicTextInput',
    component: MagicTextInput,
    props: { label: 'Email', testId: 'text-input-superset' },
    testId: 'text-input-superset',
  },
  {
    name: 'MagicToolTip',
    component: MagicToolTip,
    props: { message: 'Helpful tip', label: 'Info', testId: 'tool-tip-superset' },
    testId: 'tool-tip-superset',
  },
];

describe('svelte-tw atoms Root Framework Superset attribute forwarding', () => {
  it.each(ATOM_CASES)(
    '$name forwards custom HTML, ARIA, data, and class attributes to its root element',
    ({ component, props, testId }) => {
      render(component, {
        props: {
          ...props,
          'data-analytics': 'track-atom',
          'aria-describedby': 'external-desc',
          title: 'Forwarded tooltip title',
          class: 'custom-superset-class',
        },
      });

      const root = screen.getByTestId(testId);
      expect(root).toHaveAttribute('data-analytics', 'track-atom');
      expect(root).toHaveAttribute('aria-describedby', 'external-desc');
      expect(root).toHaveAttribute('title', 'Forwarded tooltip title');
      expect(root).toHaveClass('custom-superset-class');
    },
  );
});
