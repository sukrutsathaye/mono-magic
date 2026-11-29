import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  model,
  output,
} from '@angular/core';
import type {
  AtomicSize,
  ChipItem,
  ColorIntent,
  MagicShowcaseCatalogProps,
  MagicShowcaseColumns,
  MagicShowcaseItem,
  MagicShowcaseMetric,
  MagicShowcaseStatus,
} from '@mono-magic/atomic-design-interfaces';
import { MagicBadgeComponent } from '../../atoms/badge/badge.component';
import { MagicButtonComponent } from '../../atoms/button/button.component';
import { MagicChipComponent } from '../../atoms/chip/chip.component';
import { MagicProgressIndicatorComponent } from '../../atoms/progress-indicator/progress-indicator.component';
import type { SignalProps } from '../../core/signal-props';
import {
  MagicCardComponent,
  MagicCardFooterDirective,
  MagicCardHeaderDirective,
} from '../../molecules/card/card.component';
import { MagicSearchBarComponent } from '../../molecules/search-bar/search-bar.component';

export type {
  MagicShowcaseColumns,
  MagicShowcaseItem,
  MagicShowcaseMetric,
  MagicShowcaseStatus,
};

type ShowcaseCatalogSignalInputs = Omit<
  MagicShowcaseCatalogProps,
  'onCategoryChange' | 'onSearchChange' | 'onSelectItem'
>;

const ALL_CATEGORY = 'All';

/**
 * Angular 22 Material 3 standalone implementation of `MagicShowcaseCatalogComponent` (Organism).
 *
 * Composes `MagicCardComponent`, `MagicChipComponent`, `MagicBadgeComponent`,
 * `MagicProgressIndicatorComponent`, `MagicSearchBarComponent`, and `MagicButtonComponent`
 * into a responsive, filterable showcase catalog grid.
 */
@Component({
  selector: 'magic-showcase-catalog',
  standalone: true,
  imports: [
    MagicCardComponent,
    MagicCardHeaderDirective,
    MagicCardFooterDirective,
    MagicChipComponent,
    MagicBadgeComponent,
    MagicProgressIndicatorComponent,
    MagicSearchBarComponent,
    MagicButtonComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[attr.id]': 'null',
    '[class]': 'hostClasses()',
  },
  templateUrl: './showcase-catalog.component.html',
  styleUrl: './showcase-catalog.component.scss',
})
export class MagicShowcaseCatalogComponent
  implements SignalProps<ShowcaseCatalogSignalInputs>
{
  readonly id = input<string | undefined>(undefined);
  readonly testId = input<string | undefined>(undefined);
  readonly ariaLabel = input<string | undefined>(undefined);

  readonly title = input<string | undefined>(undefined);
  readonly subtitle = input<string | undefined>(undefined);
  readonly items = input<readonly MagicShowcaseItem[]>([]);
  readonly categories = input<readonly string[] | undefined>(undefined);
  readonly selectedCategory = model<string>(ALL_CATEGORY);
  readonly searchable = input<boolean>(false);
  readonly searchQuery = model<string>('');
  readonly searchPlaceholder = input<string>('Search showcases...');
  readonly columns = input<MagicShowcaseColumns>(3);
  readonly emptyMessage = input<string>('No showcase items found.');
  readonly loading = input<boolean>(false);
  readonly disabled = input<boolean>(false);
  readonly color = input<ColorIntent>('primary');
  readonly size = input<AtomicSize>('md');

  /** Emits the selected category label when the user activates a filter chip. */
  readonly categoryChange = output<string>();

  /** Emits the updated query string when the user filters via the search bar. */
  readonly searchChange = output<string>();

  /** Emits the activated showcase item when a card's primary action is triggered. */
  readonly selectItem = output<MagicShowcaseItem>();

  protected readonly hostClasses = computed(
    () => `magic-showcase-catalog-host magic-showcase-catalog-host--${this.size()}`,
  );

  protected readonly gapPx = computed(() => {
    switch (this.size()) {
      case 'xs':
        return 12;
      case 'sm':
        return 16;
      case 'md':
        return 20;
      case 'lg':
        return 24;
      case 'xl':
        return 28;
    }
  });

  protected readonly searchBarSize = computed<AtomicSize>(() =>
    this.size() === 'xl' ? 'lg' : this.size(),
  );

  protected readonly resolvedCategories = computed<string[]>(() => {
    const explicit = this.categories();
    const source =
      explicit && explicit.length > 0
        ? explicit
        : this.items().map((item) => item.category);
    const seen = new Set<string>([ALL_CATEGORY.toLowerCase()]);
    const result = [ALL_CATEGORY];
    for (const raw of source) {
      const trimmed = raw.trim();
      if (!trimmed) {
        continue;
      }
      const key = trimmed.toLowerCase();
      if (!seen.has(key)) {
        seen.add(key);
        result.push(trimmed);
      }
    }
    return result;
  });

  protected readonly categoryChips = computed<ChipItem[]>(() => {
    const current = (this.selectedCategory() || ALL_CATEGORY)
      .trim()
      .toLowerCase();
    return this.resolvedCategories().map((category) => ({
      id: category,
      label: category,
      selected: category.toLowerCase() === current,
    }));
  });

  protected readonly filteredItems = computed<MagicShowcaseItem[]>(() => {
    const normalizedCategory = (this.selectedCategory() || ALL_CATEGORY)
      .trim()
      .toLowerCase();
    const normalizedQuery = this.searchQuery().trim().toLowerCase();

    return this.items().filter((item) => {
      if (
        normalizedCategory &&
        normalizedCategory !== ALL_CATEGORY.toLowerCase() &&
        item.category.trim().toLowerCase() !== normalizedCategory
      ) {
        return false;
      }
      if (!normalizedQuery) {
        return true;
      }
      const haystack = [
        item.title,
        item.packageName,
        item.category,
        item.framework,
        item.description,
        ...(item.tags ?? []),
      ]
        .filter((value): value is string => Boolean(value))
        .join(' ')
        .toLowerCase();
      return haystack.includes(normalizedQuery);
    });
  });

  protected handleCategoryChipChanged(event: {
    chip: ChipItem;
    selected: boolean;
  }): void {
    if (this.disabled()) {
      return;
    }
    const next = event.selected
      ? (event.chip.id ?? event.chip.label)
      : ALL_CATEGORY;
    this.selectedCategory.set(next);
    this.categoryChange.emit(next);
  }

  protected handleSearchChange(nextQuery: string): void {
    if (this.disabled()) {
      return;
    }
    this.searchQuery.set(nextQuery);
    this.searchChange.emit(nextQuery);
  }

  protected handleSelectItem(item: MagicShowcaseItem): void {
    if (this.disabled()) {
      return;
    }
    this.selectItem.emit(item);
  }

  protected hasPrimaryAction(item: MagicShowcaseItem): boolean {
    return Boolean(item.primaryHref || item.primaryLabel);
  }

  protected hasSecondaryAction(item: MagicShowcaseItem): boolean {
    return Boolean(item.secondaryHref || item.secondaryLabel);
  }

  protected formatItemMeta(item: MagicShowcaseItem): string {
    return [item.packageName, item.framework].filter(Boolean).join(' • ');
  }

  protected toTagChips(item: MagicShowcaseItem): ChipItem[] {
    return (item.tags ?? []).map((tag) => ({
      id: `${item.id}-${tag}`,
      label: tag,
    }));
  }

  protected clampMetric(value: number): number {
    if (!Number.isFinite(value)) {
      return 0;
    }
    return Math.min(100, Math.max(0, value));
  }

  protected roundMetric(value: number): number {
    return Math.round(this.clampMetric(value));
  }

  protected resolveMetricColor(metric: MagicShowcaseMetric): ColorIntent {
    const threshold = metric.threshold ?? 80;
    const clamped = this.clampMetric(metric.value);
    if (clamped >= threshold) {
      return 'success';
    }
    if (clamped >= Math.max(0, threshold - 15)) {
      return 'warning';
    }
    return 'error';
  }

  protected resolveStatusColor(status: MagicShowcaseStatus): ColorIntent {
    switch (status) {
      case 'passing':
        return 'success';
      case 'warning':
        return 'warning';
      case 'failing':
        return 'error';
      case 'pending':
        return 'neutral';
    }
  }

  protected formatStatusLabel(status: MagicShowcaseStatus): string {
    return status.charAt(0).toUpperCase() + status.slice(1);
  }
}
