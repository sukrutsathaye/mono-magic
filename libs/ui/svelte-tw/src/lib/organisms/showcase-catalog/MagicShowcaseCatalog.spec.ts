import { fireEvent, render, screen } from '@testing-library/svelte';
import { describe, expect, it, vi } from 'vitest';
import MagicShowcaseCatalog from './MagicShowcaseCatalog.svelte';

describe('MagicShowcaseCatalog', () => {
  const items = [
    {
      id: 'svelte-tw',
      title: 'Svelte TW',
      category: 'storybook',
      framework: 'Svelte 5',
      description: 'Tailwind v4 library',
      tags: ['Svelte', 'Tailwind'],
      status: 'passing' as const,
      primaryLabel: 'Open Storybook',
      secondaryLabel: 'Coverage',
      metrics: [
        { label: 'Lines', value: 94, threshold: 80 },
        { label: 'Branches', value: 75, threshold: 80 },
      ],
    },
    {
      id: 'fl-mat',
      title: 'Flutter Material',
      category: 'widgetbook',
      packageName: 'fl_mat',
      description: 'Material 3 widgets',
      status: 'warning' as const,
    },
  ];

  it('filters by category chip and search query, and renders empty state', async () => {
    const onCategoryChange = vi.fn();
    const onSearchChange = vi.fn();
    render(MagicShowcaseCatalog, {
      props: {
        title: 'Showcases',
        subtitle: 'All UI design systems',
        items,
        categories: ['All', 'storybook', 'widgetbook'],
        onCategoryChange,
        onSearchChange,
      },
    });

    expect(screen.getByText('All UI design systems')).toBeInTheDocument();

    await fireEvent.click(screen.getByTestId('magic-showcase-catalog-category-widgetbook'));
    expect(onCategoryChange).toHaveBeenCalledWith('widgetbook');
    expect(screen.getByTestId('showcase-card-fl-mat')).toBeInTheDocument();
    expect(screen.queryByTestId('showcase-card-svelte-tw')).not.toBeInTheDocument();

    // Switch back to All and search by description/framework
    await fireEvent.click(screen.getByTestId('magic-showcase-catalog-category-All'));
    const searchInput = screen.getByPlaceholderText('Search showcases...');
    await fireEvent.input(searchInput, { target: { value: 'Tailwind' } });
    expect(onSearchChange).toHaveBeenCalledWith('Tailwind');
    expect(screen.getByTestId('showcase-card-svelte-tw')).toBeInTheDocument();
    expect(screen.queryByTestId('showcase-card-fl-mat')).not.toBeInTheDocument();

    // Non-matching search triggers empty state
    await fireEvent.input(searchInput, { target: { value: 'nonexistent-xyz' } });
    expect(screen.getByTestId('magic-showcase-catalog-empty')).toHaveTextContent('No matching showcase items.');
    const form = searchInput.closest('form');
    if (form) {
      await fireEvent.submit(form);
    }
  });
});
