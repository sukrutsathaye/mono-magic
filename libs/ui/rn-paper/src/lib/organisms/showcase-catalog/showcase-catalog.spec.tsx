import { fireEvent, render, screen } from '@testing-library/react';
import { Text } from 'react-native-paper';
import { describe, expect, it, vi } from 'vitest';
import type { MagicShowcaseItem } from '@mono-magic/atomic-design-interfaces';
import { MagicPaperProvider } from '../../theme/paper-theme';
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
    primaryHref: 'https://example.com/react-mui',
    primaryLabel: 'Open Storybook',
    secondaryHref: 'https://example.com/coverage',
    secondaryLabel: 'Coverage',
    metrics: [
      { label: 'Lines', value: 93, threshold: 80 },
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
    description: 'Cross-platform Material 3 widgets.',
    tags: ['flutter', 'dart'],
    primaryLabel: 'Open Widgetbook',
    metrics: [{ label: 'Lines', value: 55, threshold: 80 }],
    status: 'warning',
  },
  {
    id: 'ts-core',
    title: 'TypeScript Core Utils',
    category: 'utils',
    description: 'Pure Result monads and guards.',
    primaryLabel: 'Inspect',
    status: 'failing',
  },
  {
    id: 'py-nlp',
    title: 'Python NLP Utils',
    category: 'utils',
    description: 'Tokenization helpers.',
    status: 'pending',
  },
];

function renderWithPaper(ui: React.ReactElement) {
  return render(<MagicPaperProvider>{ui}</MagicPaperProvider>);
}

describe('MagicShowcaseCatalog (rn-paper)', () => {
  it('renders header, cards, status badges, metrics, and actions', () => {
    renderWithPaper(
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
    expect(screen.getByText('93%')).toBeTruthy();
  });

  it('filters cards when clicking category chips and fires onCategoryChange', () => {
    const onCategoryChange = vi.fn();
    renderWithPaper(
      <MagicShowcaseCatalog
        items={SAMPLE_ITEMS}
        onCategoryChange={onCategoryChange}
      />,
    );

    fireEvent.click(screen.getByText('widgetbook'));
    expect(onCategoryChange).toHaveBeenCalledWith('widgetbook');
    expect(screen.getByTestId('showcase-card-fl-mat')).toBeTruthy();
    expect(screen.queryByTestId('showcase-card-react-mui')).toBeNull();

    fireEvent.click(screen.getByText('All'));
    expect(screen.getByTestId('showcase-card-react-mui')).toBeTruthy();
  });

  it('filters cards via MagicSearchBar and renders emptyMessage on zero matches', () => {
    const onSearchChange = vi.fn();
    renderWithPaper(
      <MagicShowcaseCatalog
        items={SAMPLE_ITEMS}
        searchable
        searchPlaceholder="Search packages..."
        emptyMessage="Nothing matched."
        onSearchChange={onSearchChange}
      />,
    );

    const input = screen.getByPlaceholderText('Search packages...');
    fireEvent.change(input, { target: { value: 'flutter' } });
    expect(onSearchChange).toHaveBeenCalledWith('flutter');
    expect(screen.getByTestId('showcase-card-fl-mat')).toBeTruthy();
    expect(screen.queryByTestId('showcase-card-react-mui')).toBeNull();

    fireEvent.change(input, { target: { value: 'no-match-xyz' } });
    expect(screen.getByTestId('showcase-catalog-empty').textContent).toContain(
      'Nothing matched.',
    );
  });

  it('invokes onSelectItem on primary press and renders loading, headerActions, and footer slots', () => {
    const onSelectItem = vi.fn();
    renderWithPaper(
      <MagicShowcaseCatalog
        items={[SAMPLE_ITEMS[2]]}
        loading
        onSelectItem={onSelectItem}
        headerActions={<Text testID="custom-header">Refresh</Text>}
        renderCardFooter={(item: MagicShowcaseItem) => (
          <Text testID={`footer-${item.id}`}>Footer {item.id}</Text>
        )}
      />,
    );

    expect(screen.getByTestId('showcase-catalog-loading')).toBeTruthy();
    expect(screen.getByTestId('custom-header')).toBeTruthy();
    expect(screen.getByTestId('footer-ts-core').textContent).toContain('Footer ts-core');

    fireEvent.click(screen.getByText('Inspect'));
    expect(onSelectItem).toHaveBeenCalledWith(SAMPLE_ITEMS[2]);
  });

  it('prevents interaction when disabled is true', () => {
    const onSelectItem = vi.fn();
    renderWithPaper(
      <MagicShowcaseCatalog
        items={[SAMPLE_ITEMS[2]]}
        disabled
        onSelectItem={onSelectItem}
      />,
    );

    fireEvent.click(screen.getByText('Inspect'));
    expect(onSelectItem).not.toHaveBeenCalled();
  });
});
