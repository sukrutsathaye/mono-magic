import { fireEvent, render, screen } from '@testing-library/svelte';
import { describe, expect, it, vi } from 'vitest';
import MagicToast from './MagicToast.svelte';

describe('MagicToast', () => {
  it('renders toast notification, triggers action, and dismisses', async () => {
    const onaction = vi.fn();
    const ondismiss = vi.fn();

    render(MagicToast, {
      props: {
        open: true,
        severity: 'success',
        title: 'Saved',
        message: 'Settings updated.',
        actionLabel: 'Undo',
        onaction,
        ondismiss,
      },
    });

    expect(screen.getByRole('status')).toHaveTextContent('Settings updated.');
    await fireEvent.click(screen.getByTestId('magic-toast-action'));
    expect(onaction).toHaveBeenCalledTimes(1);

    await fireEvent.click(screen.getByTestId('magic-toast-dismiss'));
    expect(ondismiss).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
  });
});
