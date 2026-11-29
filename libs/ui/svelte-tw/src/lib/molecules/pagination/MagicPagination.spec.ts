import { fireEvent, render, screen } from '@testing-library/svelte';
import { describe, expect, it, vi } from 'vitest';
import MagicPagination from './MagicPagination.svelte';

describe('MagicPagination', () => {
  it('navigates pages and updates page size', async () => {
    const onpagechange = vi.fn();
    const onpagesizechange = vi.fn();

    render(MagicPagination, {
      props: {
        totalItems: 95,
        pageSize: 10,
        defaultPage: 1,
        showFirstLast: true,
        showTotalCount: true,
        showPageSizeSelector: true,
        onpagechange,
        onpagesizechange,
      },
    });

    expect(screen.getByTestId('magic-pagination-total')).toHaveTextContent('1-10 of 95');
    await fireEvent.click(screen.getByTestId('magic-pagination-next'));
    expect(onpagechange).toHaveBeenCalledWith(2);

    await fireEvent.change(screen.getByTestId('magic-pagination-page-size'), {
      target: { value: '25' },
    });
    expect(onpagesizechange).toHaveBeenCalledWith(25);
  });
});
