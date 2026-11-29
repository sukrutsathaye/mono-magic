import { fireEvent, render, screen } from '@testing-library/svelte';
import { describe, expect, it, vi } from 'vitest';
import MagicAccordion from './MagicAccordion.svelte';

describe('MagicAccordion', () => {
  const items = [
    { id: 'one', title: 'Overview', summary: 'Summary', content: 'Overview body' },
    { id: 'two', title: 'Details', content: 'Details body' },
    { id: 'three', title: 'Locked', content: 'Locked body', disabled: true },
  ];

  it('expands single panel by default and toggles panels', async () => {
    const onexpandedchange = vi.fn();
    render(MagicAccordion, {
      props: { items, defaultExpandedIds: ['one'], onexpandedchange },
    });

    expect(screen.getByTestId('magic-accordion-panel-one')).toBeInTheDocument();
    await fireEvent.click(screen.getByTestId('magic-accordion-trigger-two'));
    expect(onexpandedchange).toHaveBeenCalledWith(['two']);
    expect(screen.getByTestId('magic-accordion-panel-two')).toBeInTheDocument();
    expect(screen.queryByTestId('magic-accordion-panel-one')).not.toBeInTheDocument();
  });

  it('supports multiple mode and ignores disabled panels', async () => {
    const onexpandedchange = vi.fn();
    render(MagicAccordion, {
      props: { items, multiple: true, appearance: 'raised', defaultExpandedIds: ['one'], onexpandedchange },
    });

    await fireEvent.click(screen.getByTestId('magic-accordion-trigger-two'));
    expect(onexpandedchange).toHaveBeenCalledWith(['one', 'two']);

    await fireEvent.click(screen.getByTestId('magic-accordion-trigger-three'));
    expect(onexpandedchange).toHaveBeenCalledTimes(1);
  });
});
