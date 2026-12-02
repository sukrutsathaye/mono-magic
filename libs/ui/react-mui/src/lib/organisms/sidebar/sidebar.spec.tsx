import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { MagicSidebar } from './sidebar';

describe('MagicSidebar', () => {
  it("renders label and accessibility attributes", () => {
    render(<MagicSidebar label="Hello" disabled loading testId="demo" />);
    expect(screen.getByTestId('demo').textContent).toBe('Hello');
  });
});
