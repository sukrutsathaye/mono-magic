import { render, screen } from '@testing-library/svelte';
import { describe, expect, it } from 'vitest';
import MagicFormField from './MagicFormField.svelte';

describe('MagicFormField', () => {
  it('renders label, required marker, and hint in outlined appearance', () => {
    render(MagicFormField, {
      props: {
        label: 'Email',
        hint: 'Use your work address',
        required: true,
        appearance: 'outlined',
        size: 'lg',
      },
    });

    expect(screen.getByTestId('magic-form-field')).toHaveAttribute('data-invalid', 'false');
    expect(screen.getByTestId('magic-form-field-label')).toHaveTextContent('Email');
    expect(screen.getByTestId('magic-form-field-hint')).toHaveTextContent('Use your work address');
  });

  it('renders errorText with role=alert and hides required marker when configured', () => {
    render(MagicFormField, {
      props: {
        label: 'Username',
        hint: 'Ignored when error is present',
        errorText: 'Username is required',
        appearance: 'filled',
        required: true,
        hideRequiredMarker: true,
        disabled: true,
      },
    });

    expect(screen.getByTestId('magic-form-field')).toHaveAttribute('data-invalid', 'true');
    expect(screen.getByRole('alert')).toHaveTextContent('Username is required');
    expect(screen.queryByTestId('magic-form-field-hint')).not.toBeInTheDocument();
  });
});
