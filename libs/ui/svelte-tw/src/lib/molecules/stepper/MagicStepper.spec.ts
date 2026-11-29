import { fireEvent, render, screen } from '@testing-library/svelte';
import { describe, expect, it, vi } from 'vitest';
import MagicStepper from './MagicStepper.svelte';

describe('MagicStepper', () => {
  const steps = [
    { id: 'account', label: 'Account', description: 'Basic info' },
    { id: 'plan', label: 'Plan', optional: true },
    { id: 'review', label: 'Review', error: true, errorMessage: 'Missing billing' },
  ];

  it('advances steps in linear mode and fires onstepchange', async () => {
    const onstepchange = vi.fn();
    render(MagicStepper, {
      props: { steps, linear: true, defaultActiveStep: 0, onstepchange },
    });

    expect(screen.getByTestId('magic-stepper-trigger-review')).toBeDisabled();
    await fireEvent.click(screen.getByTestId('magic-stepper-trigger-plan'));
    expect(onstepchange).toHaveBeenCalledWith(1, steps[1]);
  });
});
