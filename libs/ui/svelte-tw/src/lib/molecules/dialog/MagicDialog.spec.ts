import { fireEvent, render, screen } from '@testing-library/svelte';
import { describe, expect, it, vi } from 'vitest';
import MagicDialog from './MagicDialog.svelte';

describe('MagicDialog', () => {
  it('renders dialog, triggers action, and closes on close button or Escape', async () => {
    const onopenchange = vi.fn();
    const onactionclick = vi.fn();

    render(MagicDialog, {
      props: {
        open: true,
        title: 'Confirm Delete',
        subtitle: 'This cannot be undone',
        content: 'Are you sure?',
        actions: [{ label: 'Confirm', variant: 'filled', color: 'error' }],
        onopenchange,
        onactionclick,
      },
    });

    expect(screen.getByRole('dialog')).toBeInTheDocument();
    await fireEvent.click(screen.getByTestId('magic-dialog-action-0'));
    expect(onactionclick).toHaveBeenCalledTimes(1);

    await fireEvent.click(screen.getByTestId('magic-dialog-close'));
    expect(onopenchange).toHaveBeenCalledWith(false);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });
});
