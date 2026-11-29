import { fireEvent, render, screen } from '@testing-library/svelte';
import { describe, expect, it } from 'vitest';
import MagicAvatar from './MagicAvatar.svelte';

describe('MagicAvatar', () => {
  it('derives initials from name and renders status badge', () => {
    render(MagicAvatar, {
      props: {
        name: 'Ada Lovelace',
        status: 'online',
        shape: 'rounded',
        size: 'lg',
      },
    });

    expect(screen.getByTestId('magic-avatar-initials')).toHaveTextContent('AL');
    expect(screen.getByTestId('magic-avatar-status')).toHaveAttribute('aria-label', 'online');
  });

  it('falls back to initials when image fails to load', async () => {
    render(MagicAvatar, {
      props: {
        src: 'https://invalid.example/avatar.png',
        name: 'Grace Hopper',
      },
    });

    const img = screen.getByTestId('magic-avatar-img');
    await fireEvent.error(img);
    expect(screen.getByTestId('magic-avatar-initials')).toHaveTextContent('GH');
  });
});
