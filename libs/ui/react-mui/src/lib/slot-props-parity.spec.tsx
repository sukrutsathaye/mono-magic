import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import {
  MagicAccordion,
  MagicAlert,
  MagicBreadcrumbs,
  MagicButtonToggle,
  MagicCard,
  MagicChip,
  MagicFormField,
  MagicMuiThemeProvider,
  MagicPagination,
  MagicProgressIndicator,
  MagicRating,
  MagicSearchBar,
  MagicShowcaseCatalog,
  MagicSlider,
  MagicStepper,
  MagicTabs,
  MagicToast,
  type MagicAccordionSlotProps,
  type MagicAlertSlotProps,
  type MagicBreadcrumbsSlotProps,
  type MagicButtonToggleSlotProps,
  type MagicCardSlotProps,
  type MagicChipSlotProps,
  type MagicFormFieldSlotProps,
  type MagicPaginationSlotProps,
  type MagicProgressIndicatorSlotProps,
  type MagicRatingSlotProps,
  type MagicSearchBarSlotProps,
  type MagicShowcaseCatalogSlotProps,
  type MagicSliderSlotProps,
  type MagicStepperSlotProps,
  type MagicTabsSlotProps,
  type MagicToastSlotProps,
} from '../index';

afterEach(cleanup);

describe('react-mui slotProps parity (16 components)', () => {
  it('forwards slotProps.root on MagicButtonToggle', () => {
    const slotProps: MagicButtonToggleSlotProps = {
      root: { title: 'toggle-root', 'aria-describedby': 'toggle-desc' },
    };
    render(
      <MagicMuiThemeProvider>
        <MagicButtonToggle
          testId="bt"
          options={[{ label: 'A', value: 'a' }]}
          slotProps={slotProps}
        />
      </MagicMuiThemeProvider>,
    );
    const el = screen.getByTestId('bt');
    expect(el.getAttribute('title')).toBe('toggle-root');
    expect(el.getAttribute('aria-describedby')).toBe('toggle-desc');
  });

  it('forwards slotProps.root on MagicChip', () => {
    const slotProps: MagicChipSlotProps = {
      root: { title: 'chip-root', 'aria-describedby': 'chip-desc' },
    };
    render(
      <MagicMuiThemeProvider>
        <MagicChip testId="chip" label="Alpha" slotProps={slotProps} />
      </MagicMuiThemeProvider>,
    );
    const el = screen.getByTestId('chip');
    expect(el.getAttribute('title')).toBe('chip-root');
    expect(el.getAttribute('aria-describedby')).toBe('chip-desc');
  });

  it('forwards slotProps.root on MagicProgressIndicator', () => {
    const slotProps: MagicProgressIndicatorSlotProps = {
      root: { title: 'progress-root', 'aria-describedby': 'progress-desc' },
    };
    render(
      <MagicMuiThemeProvider>
        <MagicProgressIndicator testId="pi" value={50} slotProps={slotProps} />
      </MagicMuiThemeProvider>,
    );
    const el = screen.getByTestId('pi');
    expect(el.getAttribute('title')).toBe('progress-root');
    expect(el.getAttribute('aria-describedby')).toBe('progress-desc');
  });

  it('forwards slotProps.root on MagicSlider', () => {
    const slotProps: MagicSliderSlotProps = {
      root: { title: 'slider-root', 'aria-describedby': 'slider-desc' },
    };
    render(
      <MagicMuiThemeProvider>
        <MagicSlider testId="slider" defaultValue={30} slotProps={slotProps} />
      </MagicMuiThemeProvider>,
    );
    const el = screen.getByTestId('slider');
    expect(el.getAttribute('title')).toBe('slider-root');
    expect(el.getAttribute('aria-describedby')).toBe('slider-desc');
  });

  it('forwards slotProps.root on MagicAccordion', () => {
    const slotProps: MagicAccordionSlotProps = {
      root: { title: 'acc-root', 'aria-describedby': 'acc-desc' },
    };
    render(
      <MagicMuiThemeProvider>
        <MagicAccordion
          testId="acc"
          items={[{ id: '1', title: 'One', content: 'Body' }]}
          slotProps={slotProps}
        />
      </MagicMuiThemeProvider>,
    );
    const el = screen.getByTestId('acc');
    expect(el.getAttribute('title')).toBe('acc-root');
    expect(el.getAttribute('aria-describedby')).toBe('acc-desc');
  });

  it('forwards slotProps.root on MagicAlert', () => {
    const slotProps: MagicAlertSlotProps = {
      root: { title: 'alert-root', 'aria-describedby': 'alert-desc' },
    };
    render(
      <MagicMuiThemeProvider>
        <MagicAlert testId="alert" message="Notice" slotProps={slotProps} />
      </MagicMuiThemeProvider>,
    );
    const el = screen.getByTestId('alert');
    expect(el.getAttribute('title')).toBe('alert-root');
    expect(el.getAttribute('aria-describedby')).toBe('alert-desc');
  });

  it('forwards slotProps.root on MagicBreadcrumbs', () => {
    const slotProps: MagicBreadcrumbsSlotProps = {
      root: { title: 'bc-root', 'aria-describedby': 'bc-desc' },
    };
    render(
      <MagicMuiThemeProvider>
        <MagicBreadcrumbs
          testId="bc"
          items={[{ id: 'home', label: 'Home' }]}
          slotProps={slotProps}
        />
      </MagicMuiThemeProvider>,
    );
    const el = screen.getByTestId('bc');
    expect(el.getAttribute('title')).toBe('bc-root');
    expect(el.getAttribute('aria-describedby')).toBe('bc-desc');
  });

  it('forwards slotProps.root on MagicCard', () => {
    const slotProps: MagicCardSlotProps = {
      root: { title: 'card-root', 'aria-describedby': 'card-desc' },
    };
    render(
      <MagicMuiThemeProvider>
        <MagicCard testId="card" title="Card" slotProps={slotProps} />
      </MagicMuiThemeProvider>,
    );
    const el = screen.getByTestId('card');
    expect(el.getAttribute('title')).toBe('card-root');
    expect(el.getAttribute('aria-describedby')).toBe('card-desc');
  });

  it('forwards slotProps.root on MagicFormField', () => {
    const slotProps: MagicFormFieldSlotProps = {
      root: { title: 'ff-root', 'aria-describedby': 'ff-desc' },
    };
    render(
      <MagicMuiThemeProvider>
        <MagicFormField testId="ff" label="Name" slotProps={slotProps}>
          <input />
        </MagicFormField>
      </MagicMuiThemeProvider>,
    );
    const el = screen.getByTestId('ff');
    expect(el.getAttribute('title')).toBe('ff-root');
    expect(el.getAttribute('aria-describedby')).toBe('ff-desc');
  });

  it('forwards slotProps.root on MagicPagination', () => {
    const slotProps: MagicPaginationSlotProps = {
      root: { title: 'pg-root', 'aria-describedby': 'pg-desc' },
    };
    render(
      <MagicMuiThemeProvider>
        <MagicPagination testId="pg" totalItems={50} slotProps={slotProps} />
      </MagicMuiThemeProvider>,
    );
    const el = screen.getByTestId('pg');
    expect(el.getAttribute('title')).toBe('pg-root');
    expect(el.getAttribute('aria-describedby')).toBe('pg-desc');
  });

  it('forwards slotProps.root on MagicRating', () => {
    const slotProps: MagicRatingSlotProps = {
      root: { title: 'rating-root', 'aria-describedby': 'rating-desc' },
    };
    render(
      <MagicMuiThemeProvider>
        <MagicRating testId="rating" defaultValue={3} slotProps={slotProps} />
      </MagicMuiThemeProvider>,
    );
    const el = screen.getByTestId('rating');
    expect(el.getAttribute('title')).toBe('rating-root');
    expect(el.getAttribute('aria-describedby')).toBe('rating-desc');
  });

  it('forwards slotProps.root on MagicSearchBar', () => {
    const slotProps: MagicSearchBarSlotProps = {
      root: { title: 'sb-root', 'aria-describedby': 'sb-desc' },
    };
    render(
      <MagicMuiThemeProvider>
        <MagicSearchBar testId="sb" slotProps={slotProps} />
      </MagicMuiThemeProvider>,
    );
    const el = screen.getByTestId('sb');
    expect(el.getAttribute('title')).toBe('sb-root');
    expect(el.getAttribute('aria-describedby')).toBe('sb-desc');
  });

  it('forwards slotProps.root on MagicStepper', () => {
    const slotProps: MagicStepperSlotProps = {
      root: { title: 'step-root', 'aria-describedby': 'step-desc' },
    };
    render(
      <MagicMuiThemeProvider>
        <MagicStepper
          testId="step"
          steps={[{ id: '1', label: 'Step 1' }]}
          slotProps={slotProps}
        />
      </MagicMuiThemeProvider>,
    );
    const el = screen.getByTestId('step');
    expect(el.getAttribute('title')).toBe('step-root');
    expect(el.getAttribute('aria-describedby')).toBe('step-desc');
  });

  it('forwards slotProps.root on MagicTabs', () => {
    const slotProps: MagicTabsSlotProps = {
      root: { title: 'tabs-root', 'aria-describedby': 'tabs-desc' },
    };
    render(
      <MagicMuiThemeProvider>
        <MagicTabs
          testId="tabs"
          items={[{ id: 't1', label: 'Tab 1', content: 'Body' }]}
          slotProps={slotProps}
        />
      </MagicMuiThemeProvider>,
    );
    const el = screen.getByTestId('tabs');
    expect(el.getAttribute('title')).toBe('tabs-root');
    expect(el.getAttribute('aria-describedby')).toBe('tabs-desc');
  });

  it('forwards slotProps.root on MagicToast (inline and snackbar)', () => {
    const slotProps: MagicToastSlotProps = {
      root: { title: 'toast-root', 'aria-describedby': 'toast-desc' },
    };
    const { rerender } = render(
      <MagicMuiThemeProvider>
        <MagicToast
          testId="toast-inline"
          open
          inline
          message="Saved"
          slotProps={slotProps}
        />
      </MagicMuiThemeProvider>,
    );
    const inlineEl = screen.getByTestId('toast-inline');
    expect(inlineEl.getAttribute('title')).toBe('toast-root');
    expect(inlineEl.getAttribute('aria-describedby')).toBe('toast-desc');

    rerender(
      <MagicMuiThemeProvider>
        <MagicToast
          testId="toast-snackbar"
          open
          message="Saved"
          slotProps={slotProps}
        />
      </MagicMuiThemeProvider>,
    );
    const snackbarEl = screen.getByTestId('toast-snackbar');
    expect(snackbarEl.getAttribute('title')).toBe('toast-root');
    expect(snackbarEl.getAttribute('aria-describedby')).toBe('toast-desc');
  });

  it('forwards slotProps.root on MagicShowcaseCatalog', () => {
    const slotProps: MagicShowcaseCatalogSlotProps = {
      root: { title: 'sc-root', 'aria-describedby': 'sc-desc' },
    };
    render(
      <MagicMuiThemeProvider>
        <MagicShowcaseCatalog
          testId="sc"
          title="Catalog"
          items={[]}
          slotProps={slotProps}
        />
      </MagicMuiThemeProvider>,
    );
    const el = screen.getByTestId('sc');
    expect(el.getAttribute('title')).toBe('sc-root');
    expect(el.getAttribute('aria-describedby')).toBe('sc-desc');
  });
});
