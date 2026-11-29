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
  styles: [
    `
      :host {
        display: block;
        width: 100%;
      }
      .magic-showcase-catalog {
        display: flex;
        flex-direction: column;
        gap: var(--magic-catalog-gap, 20px);
        width: 100%;
      }
      .magic-showcase-catalog__header {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
      }
      .magic-showcase-catalog__title {
        margin: 0;
        font-size: 1.5rem;
        font-weight: 700;
        line-height: 1.25;
        color: var(--mat-sys-on-surface, #1d1b20);
      }
      .magic-showcase-catalog__subtitle {
        margin: 4px 0 0;
        font-size: 0.875rem;
        color: var(--mat-sys-on-surface-variant, #49454f);
      }
      .magic-showcase-catalog__toolbar {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: 16px;
      }
      .magic-showcase-catalog__search {
        min-width: 260px;
        flex: 0 1 320px;
      }
      .magic-showcase-catalog__empty {
        padding: 32px;
        text-align: center;
        border-radius: 12px;
        border: 1px dashed var(--mat-sys-outline-variant, #cac4d0);
        color: var(--mat-sys-on-surface-variant, #49454f);
        font-size: 0.95rem;
      }
      .magic-showcase-catalog__grid {
        display: grid;
        grid-template-columns: repeat(var(--magic-catalog-cols, 3), minmax(0, 1fr));
        gap: var(--magic-catalog-gap, 20px);
        align-items: stretch;
      }
      @media (max-width: 960px) {
        .magic-showcase-catalog__grid {
          grid-template-columns: repeat(min(2, var(--magic-catalog-cols, 3)), minmax(0, 1fr));
        }
      }
      @media (max-width: 600px) {
        .magic-showcase-catalog__grid {
          grid-template-columns: 1fr;
        }
      }
      .magic-showcase-catalog__card {
        display: flex;
        flex-direction: column;
        height: 100%;
      }
      .magic-showcase-catalog__card--disabled {
        opacity: 0.65;
      }
      .magic-showcase-catalog__card-header {
        display: flex;
        align-items: flex-start;
        justify-content: space-between;
        gap: 12px;
        width: 100%;
      }
      .magic-showcase-catalog__card-heading {
        min-width: 0;
        flex: 1;
      }
      .magic-showcase-catalog__card-title {
        margin: 0;
        font-size: 1.125rem;
        font-weight: 600;
        line-height: 1.3;
        color: var(--mat-sys-on-surface, #1d1b20);
      }
      .magic-showcase-catalog__card-meta {
        margin: 2px 0 0;
        font-size: 0.75rem;
        font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
        color: var(--mat-sys-on-surface-variant, #49454f);
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .magic-showcase-catalog__status {
        display: inline-flex;
        align-items: center;
        gap: 8px;
        padding: 4px 10px;
        border-radius: 999px;
        border: 1px solid var(--mat-sys-outline-variant, #cac4d0);
        background: var(--mat-sys-surface-container-low, #f7f2fa);
        flex-shrink: 0;
      }
      .magic-showcase-catalog__status-anchor {
        display: inline-block;
        width: 6px;
        height: 6px;
      }
      .magic-showcase-catalog__status-text {
        font-size: 0.75rem;
        font-weight: 600;
        line-height: 1;
        color: var(--mat-sys-on-surface, #1d1b20);
      }
      .magic-showcase-catalog__body {
        display: flex;
        flex-direction: column;
        gap: 12px;
      }
      .magic-showcase-catalog__description {
        margin: 0;
        font-size: 0.875rem;
        line-height: 1.5;
        color: var(--mat-sys-on-surface-variant, #49454f);
      }
      .magic-showcase-catalog__metrics {
        display: flex;
        flex-direction: column;
        gap: 8px;
        padding-top: 4px;
      }
      .magic-showcase-catalog__metric-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 4px;
        font-size: 0.75rem;
      }
      .magic-showcase-catalog__metric-label {
        color: var(--mat-sys-on-surface-variant, #49454f);
        font-weight: 500;
      }
      .magic-showcase-catalog__metric-value {
        font-weight: 700;
        color: var(--mat-sys-on-surface, #1d1b20);
      }
      .magic-showcase-catalog__actions {
        display: flex;
        flex-wrap: wrap;
        gap: 8px;
        align-items: center;
      }
      .magic-showcase-catalog__link {
        text-decoration: none;
        display: inline-flex;
      }
    `,
  ],
  template: `
    <section
      class="magic-showcase-catalog"
      [attr.id]="id() ?? null"
      [attr.data-testid]="testId() ?? 'magic-showcase-catalog'"
      [attr.aria-label]="ariaLabel() ?? title() ?? 'Showcase catalog'"
      [style.--magic-catalog-gap.px]="gapPx()"
      [style.--magic-catalog-cols]="columns()"
    >
      @if (title() || subtitle()) {
        <header class="magic-showcase-catalog__header">
          <div>
            @if (title()) {
              <h2 class="magic-showcase-catalog__title">{{ title() }}</h2>
            }
            @if (subtitle()) {
              <p class="magic-showcase-catalog__subtitle">{{ subtitle() }}</p>
            }
          </div>
          <ng-content select="[magicCatalogHeaderActions]"></ng-content>
        </header>
      }

      @if (resolvedCategories().length > 1 || searchable()) {
        <div class="magic-showcase-catalog__toolbar">
          @if (resolvedCategories().length > 1) {
            <magic-chip
              testId="showcase-catalog-categories"
              ariaLabel="Filter by category"
              variant="selectable"
              [multiple]="false"
              [color]="color()"
              size="sm"
              [disabled]="disabled()"
              [chips]="categoryChips()"
              (selectionChanged)="handleCategoryChipChanged($event)"
            />
          }

          @if (searchable()) {
            <div class="magic-showcase-catalog__search">
              <magic-search-bar
                testId="showcase-catalog-search"
                label=""
                [ariaLabel]="searchPlaceholder()"
                [placeholder]="searchPlaceholder()"
                [query]="searchQuery()"
                [disabled]="disabled()"
                [size]="searchBarSize()"
                [buttonColor]="color()"
                (queryChange)="handleSearchChange($event)"
                (searched)="handleSearchChange($event)"
              />
            </div>
          }
        </div>
      }

      @if (loading()) {
        <magic-progress-indicator
          testId="showcase-catalog-loading"
          type="bar"
          mode="indeterminate"
          [color]="color()"
          size="sm"
          ariaLabel="Loading showcase catalog"
        />
      }

      @if (filteredItems().length === 0) {
        <div
          class="magic-showcase-catalog__empty"
          data-testid="showcase-catalog-empty"
        >
          {{ emptyMessage() }}
        </div>
      } @else {
        <div
          class="magic-showcase-catalog__grid"
          data-testid="showcase-catalog-grid"
        >
          @for (item of filteredItems(); track item.id) {
            <magic-card
              class="magic-showcase-catalog__card"
              [class.magic-showcase-catalog__card--disabled]="disabled()"
              [testId]="'showcase-card-' + item.id"
              appearance="outlined"
            >
              <div magicCardHeader class="magic-showcase-catalog__card-header">
                <div class="magic-showcase-catalog__card-heading">
                  <h3 class="magic-showcase-catalog__card-title">
                    {{ item.title }}
                  </h3>
                  @if (item.packageName || item.framework) {
                    <p class="magic-showcase-catalog__card-meta">
                      {{ formatItemMeta(item) }}
                    </p>
                  }
                </div>

                @if (item.status) {
                  <span
                    class="magic-showcase-catalog__status"
                    [attr.data-testid]="'showcase-status-' + item.id"
                  >
                    <magic-badge
                      [color]="resolveStatusColor(item.status)"
                      size="sm"
                      [ariaLabel]="
                        item.title + ' status: ' + formatStatusLabel(item.status)
                      "
                    >
                      <span class="magic-showcase-catalog__status-anchor"></span>
                    </magic-badge>
                    <span class="magic-showcase-catalog__status-text">
                      {{ formatStatusLabel(item.status) }}
                    </span>
                  </span>
                }
              </div>

              <div class="magic-showcase-catalog__body">
                @if (item.description) {
                  <p class="magic-showcase-catalog__description">
                    {{ item.description }}
                  </p>
                }

                @if (item.tags && item.tags.length > 0) {
                  <magic-chip
                    variant="basic"
                    size="xs"
                    [disabled]="disabled()"
                    [chips]="toTagChips(item)"
                  />
                }

                @if (item.metrics && item.metrics.length > 0) {
                  <div class="magic-showcase-catalog__metrics">
                    @for (metric of item.metrics; track metric.label) {
                      <div>
                        <div class="magic-showcase-catalog__metric-header">
                          <span class="magic-showcase-catalog__metric-label">
                            {{ metric.label }}
                          </span>
                          <span class="magic-showcase-catalog__metric-value">
                            {{ roundMetric(metric.value) }}%
                          </span>
                        </div>
                        <magic-progress-indicator
                          type="bar"
                          mode="determinate"
                          [value]="clampMetric(metric.value)"
                          [color]="resolveMetricColor(metric)"
                          size="sm"
                          [ariaLabel]="
                            item.title +
                            ' ' +
                            metric.label +
                            ' ' +
                            roundMetric(metric.value) +
                            '%'
                          "
                        />
                      </div>
                    }
                  </div>
                }
              </div>

              @if (hasPrimaryAction(item) || hasSecondaryAction(item)) {
                <div magicCardFooter class="magic-showcase-catalog__actions">
                  @if (hasPrimaryAction(item)) {
                    @if (item.primaryHref && !disabled()) {
                      <a
                        class="magic-showcase-catalog__link"
                        [href]="item.primaryHref"
                        [attr.data-testid]="'showcase-primary-link-' + item.id"
                      >
                        <magic-button
                          [testId]="'showcase-primary-' + item.id"
                          variant="filled"
                          [color]="color()"
                          size="sm"
                          [disabled]="disabled()"
                          [label]="item.primaryLabel ?? 'Open'"
                          (clicked)="handleSelectItem(item)"
                        />
                      </a>
                    } @else {
                      <magic-button
                        [testId]="'showcase-primary-' + item.id"
                        variant="filled"
                        [color]="color()"
                        size="sm"
                        [disabled]="disabled()"
                        [label]="item.primaryLabel ?? 'Open'"
                        (clicked)="handleSelectItem(item)"
                      />
                    }
                  }

                  @if (hasSecondaryAction(item)) {
                    @if (item.secondaryHref && !disabled()) {
                      <a
                        class="magic-showcase-catalog__link"
                        [href]="item.secondaryHref"
                        [attr.data-testid]="'showcase-secondary-link-' + item.id"
                      >
                        <magic-button
                          [testId]="'showcase-secondary-' + item.id"
                          variant="outlined"
                          [color]="color()"
                          size="sm"
                          [disabled]="disabled()"
                          [label]="item.secondaryLabel ?? 'Details'"
                        />
                      </a>
                    } @else {
                      <magic-button
                        [testId]="'showcase-secondary-' + item.id"
                        variant="outlined"
                        [color]="color()"
                        size="sm"
                        [disabled]="disabled()"
                        [label]="item.secondaryLabel ?? 'Details'"
                      />
                    }
                  }
                </div>
              }
            </magic-card>
          }
        </div>
      }
    </section>
  `,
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
