import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  MagicCard,
  MagicChip,
  MagicDatePicker,
  MagicMenu,
  MagicPaperProvider,
  MagicSelect,
} from '../index';

afterEach(cleanup);

describe('rn-paper contract parity gaps (onClick/onPress & inline/disablePortal)', () => {
  it('fires both onPress and onClick on MagicChip when activated and ignores when disabled', () => {
    const onPress = vi.fn();
    const onClick = vi.fn();

    const { rerender } = render(
      <MagicPaperProvider>
        <MagicChip
          testId="chip-parity"
          chips={[{ id: 'a', label: 'Alpha' }]}
          onPress={onPress}
          onClick={onClick}
        />
      </MagicPaperProvider>,
    );

    const chipItem = screen.getByTestId('chip-parity-item-0');
    fireEvent.click(chipItem);
    expect(onPress).toHaveBeenCalledTimes(1);
    expect(onPress).toHaveBeenCalledWith({ id: 'a', label: 'Alpha' });
    expect(onClick).toHaveBeenCalledTimes(1);
    expect(onClick).toHaveBeenCalledWith({ id: 'a', label: 'Alpha' });

    onPress.mockClear();
    onClick.mockClear();

    rerender(
      <MagicPaperProvider>
        <MagicChip
          testId="chip-parity"
          disabled
          chips={[{ id: 'a', label: 'Alpha' }]}
          onPress={onPress}
          onClick={onClick}
        />
      </MagicPaperProvider>,
    );

    fireEvent.click(screen.getByTestId('chip-parity-item-0'));
    expect(onPress).not.toHaveBeenCalled();
    expect(onClick).not.toHaveBeenCalled();
  });

  it('fires both onPress and onClick on MagicCard when interactive', () => {
    const onPress = vi.fn();
    const onClick = vi.fn();

    render(
      <MagicPaperProvider>
        <MagicCard
          testId="card-parity"
          title="Interactive Card"
          onPress={onPress}
          onClick={onClick}
        />
      </MagicPaperProvider>,
    );

    const card = screen.getByTestId('card-parity');
    expect(card.getAttribute('role')).toBe('button');
    fireEvent.click(card);
    expect(onPress).toHaveBeenCalledTimes(1);
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('supports inline and disablePortal on MagicMenu', () => {
    const { rerender } = render(
      <MagicPaperProvider>
        <MagicMenu
          testId="menu-parity"
          defaultOpen
          inline
          items={[{ id: '1', label: 'Edit' }]}
        />
      </MagicPaperProvider>,
    );

    expect(screen.queryByTestId('menu-parity-backdrop')).toBeNull();
    const inlinePanel = screen.getByTestId('menu-parity-panel');
    expect(inlinePanel.getAttribute('data-inline')).toBe('true');

    rerender(
      <MagicPaperProvider>
        <MagicMenu
          testId="menu-parity"
          defaultOpen
          disablePortal
          items={[{ id: '1', label: 'Edit' }]}
        />
      </MagicPaperProvider>,
    );

    expect(screen.getByTestId('menu-parity-backdrop')).toBeTruthy();
    const localPanel = screen.getByTestId('menu-parity-panel');
    expect(localPanel.getAttribute('data-inline')).toBe('false');
    expect(localPanel.getAttribute('data-disable-portal')).toBe('true');
  });

  it('supports inline and disablePortal on MagicSelect', () => {
    const { rerender } = render(
      <MagicPaperProvider>
        <MagicSelect
          testId="select-parity"
          label="Fruit"
          inline
          options={[{ label: 'Apple', value: 'apple' }]}
        />
      </MagicPaperProvider>,
    );

    fireEvent.click(screen.getByTestId('select-parity-trigger'));
    expect(screen.queryByTestId('select-parity-backdrop')).toBeNull();
    const inlinePanel = screen.getByTestId('select-parity-panel');
    expect(inlinePanel.getAttribute('data-inline')).toBe('true');

    rerender(
      <MagicPaperProvider>
        <MagicSelect
          testId="select-parity"
          label="Fruit"
          disablePortal
          options={[{ label: 'Apple', value: 'apple' }]}
        />
      </MagicPaperProvider>,
    );

    expect(screen.getByTestId('select-parity-backdrop')).toBeTruthy();
    const localPanel = screen.getByTestId('select-parity-panel');
    expect(localPanel.getAttribute('data-inline')).toBe('false');
    expect(localPanel.getAttribute('data-disable-portal')).toBe('true');
  });

  it('supports inline and disablePortal on MagicDatePicker', () => {
    const { rerender } = render(
      <MagicPaperProvider>
        <MagicDatePicker
          testId="dp-parity"
          label="Date"
          inline
          disablePortal
        />
      </MagicPaperProvider>,
    );

    fireEvent.click(screen.getByTestId('dp-parity-toggle'));
    const cal = screen.getByTestId('dp-parity-calendar');
    expect(cal.getAttribute('data-inline')).toBe('true');
    expect(cal.getAttribute('data-disable-portal')).toBe('true');

    rerender(
      <MagicPaperProvider>
        <MagicDatePicker
          testId="dp-parity"
          label="Date"
          inline={false}
          disablePortal={false}
        />
      </MagicPaperProvider>,
    );

    const calDefault = screen.getByTestId('dp-parity-calendar');
    expect(calDefault.getAttribute('data-inline')).toBe('false');
    expect(calDefault.getAttribute('data-disable-portal')).toBe('false');
  });
});
