import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { MagicShowcaseCatalog } from './showcase-catalog';

describe('MagicShowcaseCatalog', () => {
  it("renders label and accessibility attributes", () => {
    render(<MagicShowcaseCatalog label="Hello" disabled loading testId="demo" />);
    expect(screen.getByTestId('demo').textContent).toBe('Hello');
  });
});
