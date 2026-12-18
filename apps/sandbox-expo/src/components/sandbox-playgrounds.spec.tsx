import { fireEvent, render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { AtomsPlayground } from './atoms-playground';
import { MoleculesPlayground } from './molecules-playground';
import { SandboxThemeProvider } from './theme-context';
import { ThemeSettings } from './theme-settings';

describe('sandbox-expo playgrounds', () => {
  it('renders AtomsPlayground and updates tap counter and interactive controls', () => {
    const { getByText } = render(
      <SandboxThemeProvider>
        <AtomsPlayground />
      </SandboxThemeProvider>
    );

    expect(getByText(/Atoms Playground/i)).toBeTruthy();
    expect(getByText(/0 taps/i)).toBeTruthy();

    fireEvent.click(getByText('Primary Action'));
    expect(getByText(/1 taps/i)).toBeTruthy();

    fireEvent.click(getByText('Reset'));
    expect(getByText(/0 taps/i)).toBeTruthy();

    fireEvent.click(getByText('Filter Chip'));
    expect(getByText('Selected Chip')).toBeTruthy();

    fireEvent.click(getByText('Live Telemetry: OFF'));
    expect(getByText('Live Telemetry: ON')).toBeTruthy();
  });

  it('renders MoleculesPlayground with card, search bar, rating, and dismissible alert', () => {
    const { getByLabelText, getByPlaceholderText, getByText, queryByText } =
      render(
        <SandboxThemeProvider>
          <MoleculesPlayground />
        </SandboxThemeProvider>
      );

    expect(getByText(/Molecules Playground/i)).toBeTruthy();
    expect(getByText('Expo Router Active')).toBeTruthy();
    expect(getByText('Material 3 Card')).toBeTruthy();

    fireEvent.change(getByPlaceholderText('Search molecules...'), {
      target: { value: 'avatar' },
    });
    expect(getByText('Filter: avatar')).toBeTruthy();

    fireEvent.click(getByLabelText(/dismiss/i));
    expect(queryByText('Expo Router Active')).toBeNull();
  });

  it('switches Material 3 Light and Dark palettes in ThemeSettings', () => {
    const { getByText } = render(
      <SandboxThemeProvider initialPalette="azure-blue">
        <ThemeSettings />
      </SandboxThemeProvider>
    );

    expect(getByText(/Current: azure-blue \(Light\)/i)).toBeTruthy();

    fireEvent.click(getByText(/Green \/ Orange \(Dark\)/i));
    expect(getByText(/Current: dark-theme \(Dark\)/i)).toBeTruthy();

    // Clicking the active chip again keeps the current palette intact
    fireEvent.click(getByText(/Green \/ Orange \(Dark\)/i));
    expect(getByText(/Current: dark-theme \(Dark\)/i)).toBeTruthy();
  });

  it('keeps the palette chip wrapper a column so MagicChip can wrap at phone width', () => {
    const { getByTestId } = render(
      <SandboxThemeProvider initialPalette="azure-blue">
        <ThemeSettings />
      </SandboxThemeProvider>
    );

    // A row parent lets MagicChip grow to fit every chip on one line
    // (flexShrink defaults to 0), overflowing the card on narrow screens.
    expect(getComputedStyle(getByTestId('palette-chips')).flexDirection).not.toBe('row');
  });
});
