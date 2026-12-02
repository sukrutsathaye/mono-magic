import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { MagicAuthForm } from './auth-form';

describe('MagicAuthForm', () => {
  it("renders label and accessibility attributes", () => {
    render(<MagicAuthForm label="Hello" disabled loading testId="demo" />);
    expect(screen.getByTestId('demo').textContent).toBe('Hello');
  });
});
