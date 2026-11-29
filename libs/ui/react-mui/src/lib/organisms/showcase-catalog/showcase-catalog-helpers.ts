import type {
  ColorIntent,
  MagicShowcaseItem,
  MagicShowcaseMetric,
  MagicShowcaseStatus,
} from '@mono-magic/atomic-design-interfaces';

/** Default category label representing unfiltered catalog items. */
export const ALL_SHOWCASE_CATEGORY = 'All';

/**
 * Builds the deduplicated list of category filter labels starting with `'All'`.
 */
export function deriveCatalogCategories(
  items: readonly MagicShowcaseItem[],
  explicitCategories?: readonly string[],
): string[] {
  const source =
    explicitCategories && explicitCategories.length > 0
      ? explicitCategories
      : items.map((item) => item.category);
  const seen = new Set<string>([ALL_SHOWCASE_CATEGORY.toLowerCase()]);
  const result: string[] = [ALL_SHOWCASE_CATEGORY];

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

/**
 * Filters showcase catalog items by active category and free-text query.
 */
export function filterShowcaseItems(
  items: readonly MagicShowcaseItem[],
  selectedCategory: string,
  searchQuery: string,
): MagicShowcaseItem[] {
  const normalizedCategory = selectedCategory.trim().toLowerCase();
  const normalizedQuery = searchQuery.trim().toLowerCase();

  return items.filter((item) => {
    if (
      normalizedCategory &&
      normalizedCategory !== ALL_SHOWCASE_CATEGORY.toLowerCase() &&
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

/** Clamps a metric percentage value to the inclusive `[0, 100]` range. */
export function clampMetricValue(value: number): number {
  if (!Number.isFinite(value)) {
    return 0;
  }
  return Math.min(100, Math.max(0, value));
}

/** Resolves semantic `ColorIntent` for a showcase metric based on its threshold. */
export function resolveMetricColor(metric: MagicShowcaseMetric): ColorIntent {
  const threshold = metric.threshold ?? 80;
  const clamped = clampMetricValue(metric.value);
  if (clamped >= threshold) {
    return 'success';
  }
  if (clamped >= Math.max(0, threshold - 15)) {
    return 'warning';
  }
  return 'error';
}

/** Resolves semantic `ColorIntent` for a showcase item status badge. */
export function resolveStatusColor(status: MagicShowcaseStatus): ColorIntent {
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

/** Formats a `MagicShowcaseStatus` into a concise human-readable label. */
export function formatStatusLabel(status: MagicShowcaseStatus): string {
  return status.charAt(0).toUpperCase() + status.slice(1);
}
