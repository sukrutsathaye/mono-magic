import { fireEvent, render, screen } from '@testing-library/svelte';
import { describe, expect, it, vi } from 'vitest';
import MagicAlert from './MagicAlert.svelte';

describe('MagicAlert', () => {
  it('renders severity, title, message, action, and dismiss button', async () => {
    const onaction = vi.fn();
    const ondismiss = vi.fn();

    render(MagicAlert, {
      props: {
        severity: 'warning',
        variant: 'filled',
        title: 'Quota Warning',
        message: 'You are nearing the threshold.',
        actionLabel: 'Upgrade',
        dismissible: true,
        onaction,
        ondismiss,
      },
    });

    expect(screen.getByRole('alert')).toHaveAttribute('data-severity', 'warning');
    expect(screen.getByText('Quota Warning')).toBeInTheDocument();

    await fireEvent.click(screen.getByTestId('magic-alert-action'));
    expect(onaction).toHaveBeenCalledTimes(1);

    await fireEvent.click(screen.getByTestId('magic-alert-dismiss'));
    expect(ondismiss).toHaveBeenCalledTimes(1);
  });
});
