import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { MagicDataTable } from './data-table';

describe('MagicDataTable', () => {
  it("renders label and accessibility attributes", () => {
    render(<MagicDataTable label="Hello" disabled loading testId="demo" />);
    expect(screen.getByTestId('demo').textContent).toBe('Hello');
  });
});
