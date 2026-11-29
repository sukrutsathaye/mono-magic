import { fireEvent, render, screen } from '@testing-library/svelte';
import { describe, expect, it, vi } from 'vitest';
import MagicCard from './MagicCard.svelte';

describe('MagicCard', () => {
  it('renders title, subtitle, content, image, actions, and chips', async () => {
    const onactionclick = vi.fn();
    const onchipclick = vi.fn();

    render(MagicCard, {
      props: {
        title: 'Design System',
        subtitle: 'Svelte 5 + Tailwind',
        content: 'Contract-first UI card.',
        imageSrc: 'https://example.com/banner.png',
        imageAlt: 'Banner',
        imageSize: 'large',
        appearance: 'outlined',
        variant: 'with-actions',
        width: '360px',
        actions: [
          { label: 'Approve', variant: 'filled', color: 'primary' },
          { label: 'Disabled', disabled: true },
        ],
        chips: [{ label: 'Svelte', selected: true }],
        onactionclick,
        onchipclick,
      },
    });

    const card = screen.getByTestId('magic-card');
    expect(card).toHaveAttribute('data-appearance', 'outlined');
    expect(screen.getByText('Design System')).toBeInTheDocument();
    expect(screen.getByText('Svelte 5 + Tailwind')).toBeInTheDocument();
    expect(screen.getByText('Contract-first UI card.')).toBeInTheDocument();
    expect(screen.getByTestId('magic-card-image')).toHaveAttribute('alt', 'Banner');

    await fireEvent.click(screen.getByTestId('magic-card-action-0'));
    expect(onactionclick).toHaveBeenCalledTimes(1);

    await fireEvent.click(screen.getByTestId('magic-card-chip-0'));
    expect(onchipclick).toHaveBeenCalledWith('Svelte', 0);
  });
});
