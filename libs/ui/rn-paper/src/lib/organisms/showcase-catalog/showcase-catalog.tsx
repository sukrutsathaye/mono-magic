import { useMemo, type ReactNode, type Ref } from 'react';
import {
  Linking,
  StyleSheet,
  useWindowDimensions,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { Text } from 'react-native-paper';
import type {
  AtomicSize,
  ChipItem,
  ColorIntent,
  MagicShowcaseCatalogProps as BaseMagicShowcaseCatalogProps,
  MagicShowcaseItem,
  MagicShowcaseMetric,
  MagicShowcaseStatus,
} from '@mono-magic/atomic-design-interfaces';
import { MagicBadge } from '../../atoms/badge/badge';
import { MagicButton } from '../../atoms/button/button';
import { MagicChip } from '../../atoms/chip/chip';
import { MagicProgressIndicator } from '../../atoms/progress-indicator/progress-indicator';
import { useControllableState } from '../../core/use-controllable-state';
import { MagicCard } from '../../molecules/card/card';
import { MagicSearchBar } from '../../molecules/search-bar/search-bar';
import { useMagicPaperColors } from '../../theme/paper-theme';

/** React Native Paper v5 props for {@link MagicShowcaseCatalog}. */
export interface MagicShowcaseCatalogProps extends BaseMagicShowcaseCatalogProps {
  /** Optional custom action node placed in the catalog header bar. */
  headerActions?: ReactNode;
  /** Optional custom footer renderer appended inside each showcase card. */
  renderCardFooter?: (item: MagicShowcaseItem) => ReactNode;
  /** Optional style override applied to the outer container `View`. */
  style?: StyleProp<ViewStyle>;
  /** React 19 ref forwarded to the outer container `View`. */
  ref?: Ref<View>;
}

const ALL_CATEGORY = 'All';

const GAP_BY_SIZE: Record<AtomicSize, number> = {
  xs: 10,
  sm: 14,
  md: 18,
  lg: 22,
  xl: 26,
};

function deriveCategories(
  items: readonly MagicShowcaseItem[],
  explicitCategories?: readonly string[],
): string[] {
  const source =
    explicitCategories && explicitCategories.length > 0
      ? explicitCategories
      : items.map((item) => item.category);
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
}

function filterItems(
  items: readonly MagicShowcaseItem[],
  selectedCategory: string,
  searchQuery: string,
): MagicShowcaseItem[] {
  const normalizedCategory = selectedCategory.trim().toLowerCase();
  const normalizedQuery = searchQuery.trim().toLowerCase();

  return items.filter((item) => {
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
}

function clampMetric(value: number): number {
  if (!Number.isFinite(value)) {
    return 0;
  }
  return Math.min(100, Math.max(0, value));
}

function resolveMetricColor(metric: MagicShowcaseMetric): ColorIntent {
  const threshold = metric.threshold ?? 80;
  const clamped = clampMetric(metric.value);
  if (clamped >= threshold) {
    return 'success';
  }
  if (clamped >= Math.max(0, threshold - 15)) {
    return 'warning';
  }
  return 'error';
}

function resolveStatusColor(status: MagicShowcaseStatus): ColorIntent {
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

function formatStatusLabel(status: MagicShowcaseStatus): string {
  return status.charAt(0).toUpperCase() + status.slice(1);
}

const styles = StyleSheet.create({
  root: {
    width: '100%',
  },
  header: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  headerText: {
    flexShrink: 1,
  },
  title: {
    fontWeight: '700',
  },
  subtitle: {
    marginTop: 4,
  },
  toolbar: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  searchWrap: {
    minWidth: 240,
    flexGrow: 1,
    maxWidth: 360,
  },
  empty: {
    padding: 28,
    borderRadius: 12,
    borderWidth: 1,
    borderStyle: 'dashed',
    alignItems: 'center',
    justifyContent: 'center',
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'stretch',
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 10,
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 6,
  },
  cardHeading: {
    flex: 1,
    minWidth: 0,
  },
  cardTitle: {
    fontWeight: '700',
  },
  cardMeta: {
    marginTop: 2,
    fontSize: 12,
  },
  statusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    borderWidth: 1,
  },
  statusAnchor: {
    width: 6,
    height: 6,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
  },
  body: {
    gap: 10,
  },
  metrics: {
    gap: 8,
    paddingTop: 4,
  },
  metricHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  metricValue: {
    fontWeight: '700',
  },
  footer: {
    paddingHorizontal: 16,
    paddingBottom: 14,
    paddingTop: 8,
    gap: 8,
  },
  actions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    alignItems: 'center',
  },
});

/**
 * React Native Paper v5 showcase catalog organism composing `MagicCard`,
 * `MagicChip`, `MagicBadge`, `MagicProgressIndicator`, `MagicSearchBar`,
 * and `MagicButton` into a responsive, filterable grid.
 */
export function MagicShowcaseCatalog({
  id,
  testId,
  ariaLabel,
  title,
  subtitle,
  items,
  categories,
  selectedCategory,
  onCategoryChange,
  searchable = false,
  searchQuery,
  searchPlaceholder = 'Search showcases...',
  onSearchChange,
  columns = 3,
  emptyMessage = 'No showcase items found.',
  loading = false,
  disabled = false,
  color = 'primary',
  size = 'md',
  onSelectItem,
  headerActions,
  renderCardFooter,
  style,
  ref,
}: MagicShowcaseCatalogProps) {
  const { colors: palette } = useMagicPaperColors();
  const { width } = useWindowDimensions();

  const [activeCategory, setActiveCategory] = useControllableState<string>({
    value: selectedCategory,
    defaultValue: ALL_CATEGORY,
    onChange: onCategoryChange,
  });

  const [activeQuery, setActiveQuery] = useControllableState<string>({
    value: searchQuery,
    defaultValue: '',
    onChange: onSearchChange,
  });

  const resolvedCategories = useMemo(
    () => deriveCategories(items, categories),
    [items, categories],
  );

  const filteredItems = useMemo(
    () => filterItems(items, activeCategory, activeQuery),
    [items, activeCategory, activeQuery],
  );

  const categoryChips = useMemo<ChipItem[]>(
    () =>
      resolvedCategories.map((category) => ({
        id: category,
        label: category,
        selected:
          category.toLowerCase() === activeCategory.trim().toLowerCase(),
      })),
    [resolvedCategories, activeCategory],
  );

  const handleCategorySelection = (selectedIds: string[]) => {
    if (disabled) {
      return;
    }
    const next = selectedIds[0] ?? ALL_CATEGORY;
    setActiveCategory(next);
  };

  const handleSearchUpdate = (nextQuery: string) => {
    if (disabled) {
      return;
    }
    setActiveQuery(nextQuery);
  };

  const openHref = (href?: string) => {
    if (href && typeof Linking.openURL === 'function') {
      void Linking.openURL(href).catch(() => undefined);
    }
  };

  const gap = GAP_BY_SIZE[size];
  const effectiveCols =
    width < 600 ? 1 : width < 960 ? Math.min(2, columns) : columns;
  const colWidthPercent =
    effectiveCols === 1
      ? '100%'
      : effectiveCols === 2
        ? '48%'
        : effectiveCols === 3
          ? '31.5%'
          : '23.5%';

  return (
    <View
      ref={ref}
      nativeID={id}
      testID={testId ?? 'magic-showcase-catalog'}
      accessibilityLabel={ariaLabel ?? title ?? 'Showcase catalog'}
      style={[styles.root, { gap }, style]}
    >
      {(title || subtitle || headerActions) && (
        <View style={styles.header}>
          <View style={styles.headerText}>
            {title && (
              <Text
                variant="headlineSmall"
                style={[styles.title, { color: palette.onSurface }]}
              >
                {title}
              </Text>
            )}
            {subtitle && (
              <Text
                variant="bodyMedium"
                style={[styles.subtitle, { color: palette.onSurfaceVariant }]}
              >
                {subtitle}
              </Text>
            )}
          </View>
          {headerActions}
        </View>
      )}

      {(resolvedCategories.length > 1 || searchable) && (
        <View style={styles.toolbar}>
          {resolvedCategories.length > 1 && (
            <MagicChip
              testId="showcase-catalog-categories"
              ariaLabel="Filter by category"
              variant="selectable"
              multiple={false}
              color={color}
              size="sm"
              disabled={disabled}
              chips={categoryChips}
              onSelectionChange={handleCategorySelection}
            />
          )}

          {searchable && (
            <View style={styles.searchWrap}>
              <MagicSearchBar
                testId="showcase-catalog-search"
                label=""
                ariaLabel={searchPlaceholder}
                placeholder={searchPlaceholder}
                query={activeQuery}
                onQueryChange={handleSearchUpdate}
                onSearch={handleSearchUpdate}
                size={size === 'xl' ? 'lg' : size}
                disabled={disabled}
                buttonColor={color}
              />
            </View>
          )}
        </View>
      )}

      {loading && (
        <MagicProgressIndicator
          testId="showcase-catalog-loading"
          type="bar"
          mode="indeterminate"
          color={color}
          size="sm"
          ariaLabel="Loading showcase catalog"
        />
      )}

      {filteredItems.length === 0 ? (
        <View
          testID="showcase-catalog-empty"
          style={[
            styles.empty,
            {
              borderColor: palette.outlineVariant,
              backgroundColor: palette.surfaceVariant,
            },
          ]}
        >
          <Text variant="bodyMedium" style={{ color: palette.onSurfaceVariant }}>
            {emptyMessage}
          </Text>
        </View>
      ) : (
        <View testID="showcase-catalog-grid" style={[styles.grid, { gap }]}>
          {filteredItems.map((item) => {
            const statusColor = item.status
              ? resolveStatusColor(item.status)
              : undefined;
            const hasPrimaryAction = Boolean(
              item.primaryHref || item.primaryLabel || onSelectItem,
            );
            const hasSecondaryAction = Boolean(
              item.secondaryHref || item.secondaryLabel,
            );

            return (
              <View
                key={item.id}
                style={{
                  width: colWidthPercent,
                  flexGrow: effectiveCols === 1 ? 1 : 0,
                  opacity: disabled ? 0.65 : 1,
                }}
              >
                <MagicCard
                  testId={`showcase-card-${item.id}`}
                  appearance="outlined"
                  headerSlot={
                    <View style={styles.cardHeader}>
                      <View style={styles.cardHeading}>
                        <Text
                          variant="titleMedium"
                          style={[
                            styles.cardTitle,
                            { color: palette.onSurface },
                          ]}
                        >
                          {item.title}
                        </Text>
                        {(item.packageName || item.framework) && (
                          <Text
                            variant="bodySmall"
                            numberOfLines={1}
                            style={[
                              styles.cardMeta,
                              { color: palette.onSurfaceVariant },
                            ]}
                          >
                            {[item.packageName, item.framework]
                              .filter(Boolean)
                              .join(' • ')}
                          </Text>
                        )}
                      </View>

                      {item.status && statusColor && (
                        <View
                          testID={`showcase-status-${item.id}`}
                          style={[
                            styles.statusPill,
                            {
                              borderColor: palette.outlineVariant,
                              backgroundColor: palette.surfaceVariant,
                            },
                          ]}
                        >
                          <MagicBadge
                            color={statusColor}
                            size="sm"
                            ariaLabel={`${item.title} status: ${formatStatusLabel(item.status)}`}
                          >
                            <View style={styles.statusAnchor} />
                          </MagicBadge>
                          <Text
                            style={[
                              styles.statusText,
                              { color: palette.onSurface },
                            ]}
                          >
                            {formatStatusLabel(item.status)}
                          </Text>
                        </View>
                      )}
                    </View>
                  }
                  footerSlot={
                    hasPrimaryAction || hasSecondaryAction || renderCardFooter ? (
                      <View style={styles.footer}>
                        <View style={styles.actions}>
                          {hasPrimaryAction && (
                            <MagicButton
                              testId={`showcase-primary-${item.id}`}
                              variant="filled"
                              color={color}
                              size="sm"
                              disabled={disabled}
                              label={item.primaryLabel ?? 'Open'}
                              onPress={() => {
                                if (disabled) {
                                  return;
                                }
                                onSelectItem?.(item);
                                openHref(item.primaryHref);
                              }}
                            />
                          )}
                          {hasSecondaryAction && (
                            <MagicButton
                              testId={`showcase-secondary-${item.id}`}
                              variant="outlined"
                              color={color}
                              size="sm"
                              disabled={disabled}
                              label={item.secondaryLabel ?? 'Details'}
                              onPress={() => {
                                if (!disabled) {
                                  openHref(item.secondaryHref);
                                }
                              }}
                            />
                          )}
                        </View>
                        {renderCardFooter?.(item)}
                      </View>
                    ) : undefined
                  }
                >
                  <View style={styles.body}>
                    {item.description && (
                      <Text
                        variant="bodySmall"
                        style={{ color: palette.onSurfaceVariant }}
                      >
                        {item.description}
                      </Text>
                    )}

                    {item.tags && item.tags.length > 0 && (
                      <MagicChip
                        variant="basic"
                        size="xs"
                        disabled={disabled}
                        chips={item.tags.map((tag) => ({
                          id: `${item.id}-${tag}`,
                          label: tag,
                        }))}
                      />
                    )}

                    {item.metrics && item.metrics.length > 0 && (
                      <View style={styles.metrics}>
                        {item.metrics.map((metric) => {
                          const clamped = clampMetric(metric.value);
                          return (
                            <View key={`${item.id}-${metric.label}`}>
                              <View style={styles.metricHeader}>
                                <Text
                                  variant="labelSmall"
                                  style={{ color: palette.onSurfaceVariant }}
                                >
                                  {metric.label}
                                </Text>
                                <Text
                                  variant="labelSmall"
                                  style={[
                                    styles.metricValue,
                                    { color: palette.onSurface },
                                  ]}
                                >
                                  {Math.round(clamped)}%
                                </Text>
                              </View>
                              <MagicProgressIndicator
                                type="bar"
                                mode="determinate"
                                value={clamped}
                                color={resolveMetricColor(metric)}
                                size="sm"
                                ariaLabel={`${item.title} ${metric.label} ${Math.round(clamped)}%`}
                              />
                            </View>
                          );
                        })}
                      </View>
                    )}
                  </View>
                </MagicCard>
              </View>
            );
          })}
        </View>
      )}
    </View>
  );
}
