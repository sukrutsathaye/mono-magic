import { fireEvent, render, screen } from '@testing-library/svelte';
import { describe, expect, it, vi } from 'vitest';
import MagicSelect from './MagicSelect.svelte';

describe('MagicSelect', () => {
  const options = [
    { value: 'svelte', label: 'Svelte 5' },
    { value: 'vue', label: 'Vue 3' },
    { value: 'locked', label: 'Locked', disabled: true },
  ];

  it('opens listbox and selects a single option', async () => {
    const onchange = vi.fn();
    render(MagicSelect, {
      props: {
        label: 'Framework',
        options,
        onchange,
      },
    });

    const trigger = screen.getByRole('combobox');
    await fireEvent.click(trigger);
    expect(screen.getByRole('listbox')).toBeInTheDocument();

    await fireEvent.click(screen.getByTestId('magic-select-option-svelte'));
    expect(onchange).toHaveBeenCalledWith('svelte');
    expect(trigger).toHaveTextContent('Svelte 5');
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
  });

  it('supports multiple selection, optionGroups, and customTriggerSummary', async () => {
    const onchange = vi.fn();
    render(MagicSelect, {
      props: {
        label: 'Stack',
        multiple: true,
        customTriggerSummary: true,
        value: ['svelte'],
        optionGroups: [
          {
            label: 'Frontend',
            options: [
              { value: 'svelte', label: 'Svelte 5' },
              { value: 'angular', label: 'Angular 22' },
            ],
          },
        ],
        onchange,
      },
    });

    const trigger = screen.getByRole('combobox');
    await fireEvent.click(trigger);
    await fireEvent.click(screen.getByTestId('magic-select-option-angular'));
    expect(onchange).toHaveBeenCalledWith(['svelte', 'angular']);
    expect(trigger).toHaveTextContent('Svelte 5 (+1 more)');
  });
});
