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
      status: 'passing' as const,
      metrics: [{ label: 'Lines', value: 94, threshold: 80 }],
    },
    {
      id: 'fl-mat',
      title: 'Flutter Material',
      category: 'widgetbook',
      framework: 'Flutter 3',
      description: 'Material 3 widgets',
      status: 'passing' as const,
    },
  ];

  it('filters by category chip and search query', async () => {
    const onCategoryChange = vi.fn();
    render(MagicShowcaseCatalog, {
      props: {
        title: 'Showcases',
        items,
        onCategoryChange,
      },
    });

    await fireEvent.click(screen.getByTestId('magic-showcase-catalog-category-widgetbook'));
    expect(onCategoryChange).toHaveBeenCalledWith('widgetbook');
    expect(screen.getByTestId('showcase-card-fl-mat')).toBeInTheDocument();
    expect(screen.queryByTestId('showcase-card-svelte-tw')).not.toBeInTheDocument();
  });
});
