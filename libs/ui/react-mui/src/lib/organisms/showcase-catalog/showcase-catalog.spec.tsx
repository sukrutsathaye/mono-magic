import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import type { MagicShowcaseItem } from '@mono-magic/atomic-design-interfaces';
import { MagicMuiThemeProvider } from '../../theme/mui-theme';
import {
  ALL_SHOWCASE_CATEGORY,
  clampMetricValue,
  deriveCatalogCategories,
  filterShowcaseItems,
  formatStatusLabel,
  resolveMetricColor,
  resolveStatusColor,
} from './showcase-catalog-helpers';
import { MagicShowcaseCatalog } from './showcase-catalog';

const SAMPLE_ITEMS: readonly MagicShowcaseItem[] = [
  {
    id: 'react-mui',
    title: 'React + MUI v9',
    packageName: '@mono-magic/react-mui',
    category: 'storybook',
    framework: 'React 19',
    description: 'Material 3 React component library.',
    tags: ['react', 'mui'],
    primaryHref: './react-mui/',
    primaryLabel: 'Open Storybook',
    secondaryHref: './coverage/react-mui/',
    secondaryLabel: 'Coverage',
    metrics: [
      { label: 'Lines', value: 92.4, threshold: 80 },
      { label: 'Branches', value: 72, threshold: 80 },
    ],
    status: 'passing',
  },
  {
    id: 'fl-mat',
    title: 'Flutter Material 3',
    packageName: '@mono-magic/fl-mat',
    category: 'widgetbook',
    framework: 'Flutter >=3.50',
    description: 'Cross-platform Material 3 widgets and Widgetbook.',
    tags: ['flutter', 'dart'],
    primaryHref: './fl-mat/',
    primaryLabel: 'Open Widgetbook',
    metrics: [{ label: 'Lines', value: 60, threshold: 80 }],
    status: 'warning',
  },
  {
    id: 'ts-core',
    title: 'TypeScript Core Utils',
    packageName: '@mono-magic/ts-core',
    category: 'utils',
    framework: 'TypeScript',
    description: 'Pure Result types and guards.',
    tags: ['utils', 'result'],
    primaryLabel: 'Inspect',
    status: 'failing',
  },
  {
    id: 'py-nlp',
    title: 'Python NLP Utils',
    category: 'utils',
    description: 'Tokenization and sentiment utilities.',
    status: 'pending',
  },
];

function renderWithTheme(ui: React.ReactElement) {
  return render(<MagicMuiThemeProvider>{ui}</MagicMuiThemeProvider>);
}

describe('showcase-catalog-helpers', () => {
  it('derives deduplicated categories starting with All', () => {
    expect(deriveCatalogCategories(SAMPLE_ITEMS)).toEqual([
      ALL_SHOWCASE_CATEGORY,
      'storybook',
      'widgetbook',
      'utils',
    ]);
    expect(
      deriveCatalogCategories(SAMPLE_ITEMS, ['All', ' ', 'storybook', 'Storybook', 'tools']),
    ).toEqual([ALL_SHOWCASE_CATEGORY, 'storybook', 'tools']);
  });

  it('filters items by category and free-text query across fields', () => {
    expect(filterShowcaseItems(SAMPLE_ITEMS, 'All', '')).toHaveLength(4);
    expect(filterShowcaseItems(SAMPLE_ITEMS, 'utils', '')).toHaveLength(2);
    expect(filterShowcaseItems(SAMPLE_ITEMS, 'All', 'dart')).toHaveLength(1);
    expect(filterShowcaseItems(SAMPLE_ITEMS, 'storybook', 'mui')).toHaveLength(1);
    expect(filterShowcaseItems(SAMPLE_ITEMS, 'storybook', 'dart')).toHaveLength(0);
  });

  it('clamps metric values and resolves threshold/status colors', () => {
    expect(clampMetricValue(Number.NaN)).toBe(0);
    expect(clampMetricValue(-10)).toBe(0);
    expect(clampMetricValue(125)).toBe(100);
    expect(clampMetricValue(84.5)).toBe(84.5);

    expect(resolveMetricColor({ label: 'Lines', value: 85, threshold: 80 })).toBe('success');
    expect(resolveMetricColor({ label: 'Lines', value: 70, threshold: 80 })).toBe('warning');
    expect(resolveMetricColor({ label: 'Lines', value: 50, threshold: 80 })).toBe('error');

    expect(resolveStatusColor('passing')).toBe('success');
    expect(resolveStatusColor('warning')).toBe('warning');
    expect(resolveStatusColor('failing')).toBe('error');
    expect(resolveStatusColor('pending')).toBe('neutral');
    expect(formatStatusLabel('passing')).toBe('Passing');
  });
});

describe('MagicShowcaseCatalog (react-mui)', () => {
  it('renders header, cards, status badges, metrics, and actions', () => {
    renderWithTheme(
      <MagicShowcaseCatalog
        title="Monorepo Showcases"
        subtitle="Explore interactive component catalogs."
        items={SAMPLE_ITEMS}
      />,
    );

    expect(screen.getByText('Monorepo Showcases')).toBeTruthy();
    expect(screen.getByText('Explore interactive component catalogs.')).toBeTruthy();
    expect(screen.getByTestId('showcase-card-react-mui')).toBeTruthy();
    expect(screen.getByTestId('showcase-card-fl-mat')).toBeTruthy();
    expect(screen.getByTestId('showcase-status-react-mui').textContent).toContain('Passing');
    expect(screen.getByTestId('showcase-status-fl-mat').textContent).toContain('Warning');
    expect(screen.getByTestId('showcase-status-ts-core').textContent).toContain('Failing');
    expect(screen.getByTestId('showcase-status-py-nlp').textContent).toContain('Pending');
    expect(screen.getByText('92%')).toBeTruthy();
    expect(screen.getByTestId('showcase-primary-react-mui').getAttribute('href')).toBe(
      './react-mui/',
    );
    expect(screen.getByTestId('showcase-secondary-react-mui').getAttribute('href')).toBe(
      './coverage/react-mui/',
    );
  });

  it('filters cards when selecting category chips and fires onCategoryChange', () => {
    const onCategoryChange = vi.fn();
    renderWithTheme(
      <MagicShowcaseCatalog
        items={SAMPLE_ITEMS}
        onCategoryChange={onCategoryChange}
      />,
    );

    fireEvent.click(screen.getByRole('option', { name: 'widgetbook' }));
    expect(onCategoryChange).toHaveBeenCalledWith('widgetbook');
    expect(screen.getByTestId('showcase-card-fl-mat')).toBeTruthy();
    expect(screen.queryByTestId('showcase-card-react-mui')).toBeNull();

    fireEvent.click(screen.getByRole('option', { name: 'All' }));
    expect(screen.getByTestId('showcase-card-react-mui')).toBeTruthy();
  });

  it('filters cards via MagicSearchBar and displays emptyMessage on zero matches', () => {
    const onSearchChange = vi.fn();
    renderWithTheme(
      <MagicShowcaseCatalog
        items={SAMPLE_ITEMS}
        searchable
        searchPlaceholder="Search packages..."
        emptyMessage="Nothing matched."
        onSearchChange={onSearchChange}
      />,
    );

    const searchInput = screen.getByPlaceholderText('Search packages...');
    fireEvent.change(searchInput, { target: { value: 'flutter' } });
    expect(onSearchChange).toHaveBeenCalledWith('flutter');
    expect(screen.getByTestId('showcase-card-fl-mat')).toBeTruthy();
    expect(screen.queryByTestId('showcase-card-react-mui')).toBeNull();

    fireEvent.change(searchInput, { target: { value: 'non-existent-xyz' } });
    expect(screen.getByTestId('showcase-catalog-empty').textContent).toContain(
      'Nothing matched.',
    );
  });

  it('invokes onSelectItem when primary action is clicked and supports loading/disabled/slots', () => {
    const onSelectItem = vi.fn();
    renderWithTheme(
      <MagicShowcaseCatalog
        items={[SAMPLE_ITEMS[2]]}
        loading
        onSelectItem={onSelectItem}
        headerActions={<span data-testid="custom-header-action">Export</span>}
        renderCardFooter={(item: MagicShowcaseItem) => (
          <span data-testid={`footer-${item.id}`}>Footer for {item.id}</span>
        )}
      />,
    );

    expect(screen.getByTestId('showcase-catalog-loading')).toBeTruthy();
    expect(screen.getByTestId('custom-header-action')).toBeTruthy();
    expect(screen.getByTestId('footer-ts-core').textContent).toContain('Footer for ts-core');

    fireEvent.click(screen.getByTestId('showcase-primary-ts-core'));
    expect(onSelectItem).toHaveBeenCalledWith(SAMPLE_ITEMS[2]);
  });

  it('prevents interaction when disabled is true', () => {
    const onSelectItem = vi.fn();
    renderWithTheme(
      <MagicShowcaseCatalog
        items={[SAMPLE_ITEMS[2]]}
        disabled
        onSelectItem={onSelectItem}
      />,
    );

    const btn = screen.getByTestId('showcase-primary-ts-core');
    expect(btn.hasAttribute('disabled')).toBe(true);
    fireEvent.click(btn);
    expect(onSelectItem).not.toHaveBeenCalled();
  });
});
