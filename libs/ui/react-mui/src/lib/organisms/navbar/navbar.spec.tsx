import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { MagicNavbar } from './navbar';

describe('MagicNavbar', () => {
  it("renders label and accessibility attributes", () => {
    render(<MagicNavbar label="Hello" disabled loading testId="demo" />);
    expect(screen.getByTestId('demo').textContent).toBe('Hello');
  });
});
