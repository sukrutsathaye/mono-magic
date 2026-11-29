import { fireEvent, render, screen } from '@testing-library/svelte';
import { describe, expect, it, vi } from 'vitest';
import MagicDialog from './MagicDialog.svelte';

describe('MagicDialog', () => {
  it('renders dialog, triggers action, and closes on close button', async () => {
    const onopenchange = vi.fn();
    const onactionclick = vi.fn();

    render(MagicDialog, {
      props: {
        open: true,
        title: 'Confirm Delete',
        subtitle: 'This cannot be undone',
        content: 'Are you sure?',
        scrollable: true,
        size: 'lg',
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

  it('closes on Escape key and backdrop click when dismissible, and blocks when non-dismissible', async () => {
    const onopenchange = vi.fn();
    render(MagicDialog, {
      props: {
        testId: 'esc-dialog',
        open: true,
        content: 'Press escape',
        onopenchange,
      },
    });

    await fireEvent.keyDown(window, { key: 'Escape' });
    expect(onopenchange).toHaveBeenCalledWith(false);

    const onBackdropClose = vi.fn();
    render(MagicDialog, {
      props: {
        testId: 'backdrop-dialog',
        open: true,
        content: 'Click backdrop',
        onopenchange: onBackdropClose,
      },
    });

    await fireEvent.click(screen.getByTestId('backdrop-dialog-backdrop'));
    expect(onBackdropClose).toHaveBeenCalledWith(false);

    const onPersistent = vi.fn();
    render(MagicDialog, {
      props: {
        testId: 'persistent-dialog',
        open: true,
        dismissible: false,
        content: 'Cannot dismiss',
        onopenchange: onPersistent,
      },
    });

    expect(screen.queryByTestId('persistent-dialog-close')).not.toBeInTheDocument();
    await fireEvent.keyDown(window, { key: 'Escape' });
    await fireEvent.click(screen.getByTestId('persistent-dialog-backdrop'));
    expect(onPersistent).not.toHaveBeenCalled();
  });
});
