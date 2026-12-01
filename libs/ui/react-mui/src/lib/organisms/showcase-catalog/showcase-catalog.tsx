import { useMemo, type HTMLAttributes, type ReactNode, type Ref } from 'react';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import {
  alpha,
  useTheme,
  type SxProps,
  type Theme,
} from '@mui/material/styles';
import type {
  AtomicSize,
  ChipItem,
  MagicShowcaseCatalogProps as BaseMagicShowcaseCatalogProps,
  MagicShowcaseItem,
} from '@mono-magic/atomic-design-interfaces';
import { MagicBadge } from '../../atoms/badge/badge';
import { MagicButton } from '../../atoms/button/button';
import { MagicChip } from '../../atoms/chip/chip';
import { MagicProgressIndicator } from '../../atoms/progress-indicator/progress-indicator';
import { useControllableState } from '../../core/use-controllable-state';
import { MagicCard } from '../../molecules/card/card';
import { MagicSearchBar } from '../../molecules/search-bar/search-bar';
import { resolveMagicIntentColors } from '../../theme/mui-theme';
import {
  ALL_SHOWCASE_CATEGORY,
  clampMetricValue,
  deriveCatalogCategories,
  filterShowcaseItems,
  formatStatusLabel,
  resolveMetricColor,
  resolveStatusColor,
} from './showcase-catalog-helpers';

/**
 * Slot-level HTML prop overrides for {@link MagicShowcaseCatalog}.
 */
export interface MagicShowcaseCatalogSlotProps {
  /** Additional native attributes applied to the root `<section>` element. */
  root?: Omit<HTMLAttributes<HTMLElement>, 'color'>;
}

/** React 19 / MUI v9 props for {@link MagicShowcaseCatalog}. */
export interface MagicShowcaseCatalogProps extends BaseMagicShowcaseCatalogProps {
  /** Optional custom action node placed in the catalog header bar. */
  headerActions?: ReactNode;
  /** Optional custom footer renderer appended inside each showcase card. */
  renderCardFooter?: (item: MagicShowcaseItem) => ReactNode;
  /** Optional MUI `sx` overrides applied to the root container. */
  sx?: SxProps<Theme>;
  /** Optional slot-level attribute overrides forwarded to the root `<section>` element. */
  slotProps?: MagicShowcaseCatalogSlotProps;
  /** Optional CSS class name applied to the root container. */
  className?: string;
  /** React 19 ref forwarded directly to the outer section element. */
  ref?: Ref<HTMLElement>;
}

const GAP_BY_SIZE: Record<AtomicSize, number> = {
  xs: 1.5,
  sm: 2,
  md: 2.5,
  lg: 3,
  xl: 3.5,
};

/**
 * Material 3 React 19 showcase catalog organism composing `MagicCard`,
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
  sx,
  slotProps,
  className,
  ref,
}: MagicShowcaseCatalogProps) {
  const theme = useTheme();
  const [activeCategory, setActiveCategory] = useControllableState<string>({
    value: selectedCategory,
    defaultValue: ALL_SHOWCASE_CATEGORY,
    onChange: onCategoryChange,
  });

  const [activeQuery, setActiveQuery] = useControllableState<string>({
    value: searchQuery,
    defaultValue: '',
    onChange: onSearchChange,
  });

  const resolvedCategories = useMemo(
    () => deriveCatalogCategories(items, categories),
    [items, categories],
  );

  const filteredItems = useMemo(
    () => filterShowcaseItems(items, activeCategory, activeQuery),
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
    const next = selectedIds[0] ?? ALL_SHOWCASE_CATEGORY;
    setActiveCategory(next);
  };

  const handleSearchUpdate = (nextQuery: string) => {
    if (disabled) {
      return;
    }
    setActiveQuery(nextQuery);
  };

  const gridGap = GAP_BY_SIZE[size];
  const smCols = Math.min(2, columns);
  const mdCols = Math.min(3, columns);

  return (
    <Box
      {...slotProps?.root}
      ref={ref}
      component="section"
      id={id}
      data-testid={testId ?? 'magic-showcase-catalog'}
      aria-label={ariaLabel ?? title ?? 'Showcase catalog'}
      className={className}
      sx={[
        {
          display: 'flex',
          flexDirection: 'column',
          gap: gridGap,
          width: '100%',
        },
        ...(Array.isArray(sx) ? sx : sx ? [sx] : []),
      ]}
    >
      {(title || subtitle || headerActions) && (
        <Stack
          direction={{ xs: 'column', sm: 'row' }}
          spacing={1.5}
          sx={{
            alignItems: { xs: 'flex-start', sm: 'center' },
            justifyContent: 'space-between',
          }}
        >
          <Box>
            {title && (
              <Typography variant="h5" component="h2" sx={{ fontWeight: 700 }}>
                {title}
              </Typography>
            )}
            {subtitle && (
              <Typography
                variant="body2"
                color="text.secondary"
                sx={{ mt: 0.5 }}
              >
                {subtitle}
              </Typography>
            )}
          </Box>
          {headerActions && <Box>{headerActions}</Box>}
        </Stack>
      )}

      {(resolvedCategories.length > 1 || searchable) && (
        <Stack
          direction={{ xs: 'column', md: 'row' }}
          spacing={2}
          sx={{
            alignItems: { xs: 'stretch', md: 'center' },
            justifyContent: 'space-between',
          }}
        >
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
            <Box sx={{ minWidth: { xs: '100%', md: 300 }, flexShrink: 0 }}>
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
            </Box>
          )}
        </Stack>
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
        <Box
          data-testid="showcase-catalog-empty"
          sx={{
            p: 4,
            textAlign: 'center',
            borderRadius: 2,
            border: `1px dashed ${theme.palette.divider}`,
            backgroundColor: alpha(theme.palette.action.hover, 0.04),
          }}
        >
          <Typography variant="body1" color="text.secondary">
            {emptyMessage}
          </Typography>
        </Box>
      ) : (
        <Box
          data-testid="showcase-catalog-grid"
          sx={{
            display: 'grid',
            gridTemplateColumns: {
              xs: 'repeat(1, minmax(0, 1fr))',
              sm: `repeat(${smCols}, minmax(0, 1fr))`,
              md: `repeat(${mdCols}, minmax(0, 1fr))`,
              lg: `repeat(${columns}, minmax(0, 1fr))`,
            },
            gap: gridGap,
            alignItems: 'stretch',
          }}
        >
          {filteredItems.map((item) => {
            const statusColor = item.status
              ? resolveStatusColor(item.status)
              : undefined;
            const statusIntent = statusColor
              ? resolveMagicIntentColors(theme, statusColor)
              : undefined;
            const hasPrimaryAction = Boolean(
              item.primaryHref || item.primaryLabel || onSelectItem,
            );
            const hasSecondaryAction = Boolean(
              item.secondaryHref || item.secondaryLabel,
            );

            return (
              <MagicCard
                key={item.id}
                testId={`showcase-card-${item.id}`}
                appearance="outlined"
                sx={{
                  height: '100%',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  opacity: disabled ? 0.65 : 1,
                }}
                headerSlot={
                  <Box sx={{ px: 2, pt: 2, pb: 0.5 }}>
                    <Stack
                      direction="row"
                      spacing={1}
                      sx={{
                        alignItems: 'flex-start',
                        justifyContent: 'space-between',
                      }}
                    >
                      <Box sx={{ minWidth: 0, flex: 1 }}>
                        <Typography
                          variant="h6"
                          component="h3"
                          sx={{ fontWeight: 600, lineHeight: 1.3 }}
                        >
                          {item.title}
                        </Typography>
                        {(item.packageName || item.framework) && (
                          <Typography
                            variant="caption"
                            color="text.secondary"
                            sx={{
                              display: 'block',
                              mt: 0.25,
                              fontFamily: item.packageName
                                ? 'monospace'
                                : undefined,
                              overflow: 'hidden',
                              textOverflow: 'ellipsis',
                              whiteSpace: 'nowrap',
                            }}
                          >
                            {[item.packageName, item.framework]
                              .filter(Boolean)
                              .join(' • ')}
                          </Typography>
                        )}
                      </Box>

                      {item.status && statusColor && statusIntent && (
                        <Box
                          data-testid={`showcase-status-${item.id}`}
                          sx={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: 1,
                            px: 1.25,
                            py: 0.375,
                            borderRadius: 999,
                            backgroundColor: alpha(statusIntent.main, 0.12),
                            border: `1px solid ${alpha(statusIntent.main, 0.35)}`,
                            flexShrink: 0,
                          }}
                        >
                          <MagicBadge
                            color={statusColor}
                            size="sm"
                            ariaLabel={`${item.title} status: ${formatStatusLabel(item.status)}`}
                          >
                            <Box sx={{ width: 6, height: 6 }} />
                          </MagicBadge>
                          <Typography
                            variant="caption"
                            sx={{
                              fontWeight: 600,
                              color: statusIntent.main,
                              lineHeight: 1,
                            }}
                          >
                            {formatStatusLabel(item.status)}
                          </Typography>
                        </Box>
                      )}
                    </Stack>
                  </Box>
                }
                footerSlot={
                  hasPrimaryAction || hasSecondaryAction || renderCardFooter ? (
                    <Box sx={{ px: 2, pb: 2, pt: 1 }}>
                      <Stack
                        direction="row"
                        spacing={1}
                        useFlexGap
                        sx={{ flexWrap: 'wrap' }}
                      >
                        {hasPrimaryAction && (
                          <MagicButton
                            testId={`showcase-primary-${item.id}`}
                            variant="filled"
                            color={color}
                            size="sm"
                            disabled={disabled}
                            href={item.primaryHref}
                            label={item.primaryLabel ?? 'Open'}
                            onClick={
                              onSelectItem
                                ? () => onSelectItem(item)
                                : undefined
                            }
                          />
                        )}
                        {hasSecondaryAction && (
                          <MagicButton
                            testId={`showcase-secondary-${item.id}`}
                            variant="outlined"
                            color={color}
                            size="sm"
                            disabled={disabled}
                            href={item.secondaryHref}
                            label={item.secondaryLabel ?? 'Details'}
                          />
                        )}
                      </Stack>
                      {renderCardFooter?.(item)}
                    </Box>
                  ) : undefined
                }
              >
                <Stack spacing={1.5}>
                  {item.description && (
                    <Typography variant="body2" color="text.secondary">
                      {item.description}
                    </Typography>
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
                    <Stack spacing={1} sx={{ pt: 0.5 }}>
                      {item.metrics.map((metric) => {
                        const clamped = clampMetricValue(metric.value);
                        const metricColor = resolveMetricColor(metric);
                        return (
                          <Box key={`${item.id}-${metric.label}`}>
                            <Stack
                              direction="row"
                              sx={{
                                justifyContent: 'space-between',
                                alignItems: 'center',
                                mb: 0.375,
                              }}
                            >
                              <Typography
                                variant="caption"
                                color="text.secondary"
                                sx={{ fontWeight: 500 }}
                              >
                                {metric.label}
                              </Typography>
                              <Typography
                                variant="caption"
                                sx={{ fontWeight: 700 }}
                              >
                                {Math.round(clamped)}%
                              </Typography>
                            </Stack>
                            <MagicProgressIndicator
                              type="bar"
                              mode="determinate"
                              value={clamped}
                              color={metricColor}
                              size="sm"
                              ariaLabel={`${item.title} ${metric.label} ${Math.round(clamped)}%`}
                            />
                          </Box>
                        );
                      })}
                    </Stack>
                  )}
                </Stack>
              </MagicCard>
            );
          })}
        </Box>
      )}
    </Box>
  );
}
