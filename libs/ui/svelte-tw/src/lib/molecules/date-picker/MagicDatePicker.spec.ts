import { fireEvent, render, screen } from '@testing-library/svelte';
import { describe, expect, it, vi } from 'vitest';
import MagicDatePicker from './MagicDatePicker.svelte';

describe('MagicDatePicker', () => {
  it('updates single date value and clears it', async () => {
    const onchange = vi.fn();
    render(MagicDatePicker, {
      props: { label: 'Start Date', clearable: true, value: '2026-11-29', onchange },
    });

    const input = screen.getByTestId('magic-date-picker-input') as HTMLInputElement;
    await fireEvent.input(input, { target: { value: '2026-12-01' } });
    expect(onchange).toHaveBeenCalledWith('2026-12-01');

    await fireEvent.click(screen.getByTestId('magic-date-picker-clear'));
    expect(onchange).toHaveBeenCalledWith(null);
  });

  it('supports range mode', async () => {
    const onrangechange = vi.fn();
    render(MagicDatePicker, {
      props: { mode: 'range', label: 'Window', onrangechange },
    });

    await fireEvent.input(screen.getByTestId('magic-date-picker-start'), {
      target: { value: '2026-11-01' },
    });
    expect(onrangechange).toHaveBeenCalledWith({ start: '2026-11-01', end: null });
  });
});
