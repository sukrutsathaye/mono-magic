import { TestBed } from '@angular/core/testing';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { MagicShowcaseItem } from '@mono-magic/atomic-design-interfaces';
import { MagicShowcaseCatalogComponent } from './showcase-catalog.component';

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

describe('MagicShowcaseCatalogComponent (ng-mat)', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MagicShowcaseCatalogComponent],
      providers: [provideNoopAnimations()],
    }).compileComponents();
  });

  it('renders header, showcase cards, status badges, metrics, and action links', () => {
    const fixture = TestBed.createComponent(MagicShowcaseCatalogComponent);
    fixture.componentRef.setInput('title', 'Monorepo Showcases');
    fixture.componentRef.setInput('subtitle', 'Interactive component catalogs.');
    fixture.componentRef.setInput('items', SAMPLE_ITEMS);
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    expect(el.textContent).toContain('Monorepo Showcases');
    expect(el.textContent).toContain('Interactive component catalogs.');
    expect(el.querySelector('[data-testid="showcase-card-react-mui"]')).toBeTruthy();
    expect(el.querySelector('[data-testid="showcase-card-fl-mat"]')).toBeTruthy();
    expect(el.querySelector('[data-testid="showcase-status-react-mui"]')?.textContent).toContain(
      'Passing',
    );
    expect(el.querySelector('[data-testid="showcase-status-fl-mat"]')?.textContent).toContain(
      'Warning',
    );
    expect(el.querySelector('[data-testid="showcase-status-ts-core"]')?.textContent).toContain(
      'Failing',
    );
    expect(el.querySelector('[data-testid="showcase-status-py-nlp"]')?.textContent).toContain(
      'Pending',
    );
    expect(el.textContent).toContain('93%');
    expect(
      el.querySelector('[data-testid="showcase-primary-link-react-mui"]')?.getAttribute('href'),
    ).toBe('./react-mui/');
    expect(
      el.querySelector('[data-testid="showcase-secondary-link-react-mui"]')?.getAttribute('href'),
    ).toBe('./coverage/react-mui/');
  });

  it('filters cards when clicking category chips and emits categoryChange', () => {
    const fixture = TestBed.createComponent(MagicShowcaseCatalogComponent);
    const onCategory = vi.fn();
    fixture.componentInstance.categoryChange.subscribe(onCategory);
    fixture.componentRef.setInput('items', SAMPLE_ITEMS);
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    const chipButtons = Array.from(
      el.querySelectorAll<HTMLElement>('[data-testid="showcase-catalog-categories"] button'),
    );
    const widgetbookChip = chipButtons.find((btn) =>
      btn.textContent?.includes('widgetbook'),
    );
    expect(widgetbookChip).toBeTruthy();
    widgetbookChip?.click();
    fixture.detectChanges();

    expect(onCategory).toHaveBeenCalledWith('widgetbook');
    expect(el.querySelector('[data-testid="showcase-card-fl-mat"]')).toBeTruthy();
    expect(el.querySelector('[data-testid="showcase-card-react-mui"]')).toBeNull();
  });

  it('filters cards via MagicSearchBar and displays emptyMessage when zero match', () => {
    const fixture = TestBed.createComponent(MagicShowcaseCatalogComponent);
    const onSearch = vi.fn();
    fixture.componentInstance.searchChange.subscribe(onSearch);
    fixture.componentRef.setInput('items', SAMPLE_ITEMS);
    fixture.componentRef.setInput('searchable', true);
    fixture.componentRef.setInput('searchPlaceholder', 'Search packages...');
    fixture.componentRef.setInput('emptyMessage', 'Nothing matched.');
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    const input = el.querySelector<HTMLInputElement>(
      'input[placeholder="Search packages..."]',
    );
    expect(input).toBeTruthy();
    if (input) {
      input.value = 'flutter';
      input.dispatchEvent(new Event('input', { bubbles: true }));
    }
    fixture.detectChanges();

    expect(onSearch).toHaveBeenCalledWith('flutter');
    expect(el.querySelector('[data-testid="showcase-card-fl-mat"]')).toBeTruthy();
    expect(el.querySelector('[data-testid="showcase-card-react-mui"]')).toBeNull();

    if (input) {
      input.value = 'no-match-xyz';
      input.dispatchEvent(new Event('input', { bubbles: true }));
    }
    fixture.detectChanges();

    expect(el.querySelector('[data-testid="showcase-catalog-empty"]')?.textContent).toContain(
      'Nothing matched.',
    );
  });

  it('emits selectItem on primary button click and supports loading & disabled states', () => {
    const fixture = TestBed.createComponent(MagicShowcaseCatalogComponent);
    const onSelect = vi.fn();
    fixture.componentInstance.selectItem.subscribe(onSelect);
    fixture.componentRef.setInput('items', [SAMPLE_ITEMS[2]]);
    fixture.componentRef.setInput('loading', true);
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('[data-testid="showcase-catalog-loading"]')).toBeTruthy();

    const primaryBtn = el.querySelector<HTMLButtonElement>(
      '[data-testid="showcase-primary-ts-core"] button, button[data-testid="showcase-primary-ts-core"]',
    );
    expect(primaryBtn).toBeTruthy();
    primaryBtn?.click();
    fixture.detectChanges();

    expect(onSelect).toHaveBeenCalledWith(SAMPLE_ITEMS[2]);

    fixture.componentRef.setInput('disabled', true);
    fixture.detectChanges();
    expect(
      el.querySelector('.magic-showcase-catalog__card--disabled'),
    ).toBeTruthy();
  });
});
