import {
  useMemo,
  type HTMLAttributes,
  type ReactNode,
  type Ref,
} from 'react';
import Box from '@mui/material/Box';
import Divider from '@mui/material/Divider';
import Drawer from '@mui/material/Drawer';
import List from '@mui/material/List';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import {
  alpha,
  useTheme,
  type SxProps,
  type Theme,
} from '@mui/material/styles';
import type {
  AccordionItem,
  AtomicSize,
  MagicSidebarGroup,
  MagicSidebarItem,
  MagicSidebarPosition,
  MagicSidebarVariant,
  SidebarOrganismProps,
} from '@mono-magic/atomic-design-interfaces';
import { MagicBadge } from '../../atoms/badge/badge';
import { MagicButton } from '../../atoms/button/button';
import { MagicProgressIndicator } from '../../atoms/progress-indicator/progress-indicator';
import { MagicToolTip } from '../../atoms/tool-tip/tool-tip';
import { MagicIcon } from '../../core/icon';
import { useControllableState } from '../../core/use-controllable-state';
import { MagicAccordion } from '../../molecules/accordion/accordion';
import { MagicListItem } from '../../molecules/list-item/list-item';
import { resolveMagicIntentColors } from '../../theme/mui-theme';

export type {
  MagicSidebarGroup,
  MagicSidebarItem,
  MagicSidebarPosition,
  MagicSidebarVariant,
};

/**
 * Slot-level HTML prop overrides for {@link MagicSidebar}.
 */
export interface MagicSidebarSlotProps {
  /** Additional native attributes applied to the root `<nav>` element. */
  root?: Omit<HTMLAttributes<HTMLElement>, 'color'>;
}

/**
 * Props for {@link MagicSidebar}, extending {@link SidebarOrganismProps} with
 * React 19 / MUI v9 ergonomics (`headerLogo`, `footerContent`, `sx`,
 * `slotProps`, `className`, and direct `ref` prop).
 */
export interface MagicSidebarProps
  extends Omit<SidebarOrganismProps, 'headerLogo' | 'footerContent'> {
  /** Optional brand logo React node or Material Icons name rendered in the header. */
  headerLogo?: ReactNode;
  /** Optional custom React node rendered in the bottom footer section. */
  footerContent?: ReactNode;
  /** Optional MUI `sx` overrides applied to the outer container. */
  sx?: SxProps<Theme>;
  /** Optional slot-level attribute overrides forwarded to the root element. */
  slotProps?: MagicSidebarSlotProps;
  /** Optional CSS class name applied to the outer container. */
  className?: string;
  /** React 19 ref forwarded directly to the underlying `<nav>` element. */
  ref?: Ref<HTMLElement>;
}

interface FlattenedSidebarEntry {
  readonly item: MagicSidebarItem;
  readonly depth: number;
  readonly key: string;
}

const MAX_NESTING_DEPTH = 4;

const SIDEBAR_SIZE_METRICS: Record<
  AtomicSize,
  { headerPy: number; itemSize: AtomicSize; titleSize: number; subtitleSize: number }
> = {
  xs: { headerPy: 1, itemSize: 'xs', titleSize: 13, subtitleSize: 11 },
  sm: { headerPy: 1.25, itemSize: 'sm', titleSize: 14, subtitleSize: 12 },
  md: { headerPy: 1.5, itemSize: 'md', titleSize: 16, subtitleSize: 12 },
  lg: { headerPy: 2, itemSize: 'lg', titleSize: 18, subtitleSize: 13 },
  xl: { headerPy: 2.25, itemSize: 'xl', titleSize: 20, subtitleSize: 14 },
};

function toCssLength(value: number | string): string {
  return typeof value === 'number' ? `${value}px` : value;
}

function flattenSidebarItems(
  items: readonly MagicSidebarItem[],
  depth = 0,
  visited = new Set<string>(),
  pathPrefix = '',
): readonly FlattenedSidebarEntry[] {
  if (depth > MAX_NESTING_DEPTH) {
    return [];
  }
  const result: FlattenedSidebarEntry[] = [];
  for (const item of items) {
    if (visited.has(item.id)) {
      continue;
    }
    const nextVisited = new Set(visited);
    nextVisited.add(item.id);
    const key = pathPrefix ? `${pathPrefix}/${item.id}` : item.id;
    result.push({ item, depth, key });
    if (item.children && item.children.length > 0 && depth < MAX_NESTING_DEPTH) {
      result.push(
        ...flattenSidebarItems(item.children, depth + 1, nextVisited, key),
      );
    }
  }
  return result;
}

/**
 * Material 3 React 19 implementation of `MagicSidebar` (Organism).
 *
 * Composes `MagicListItem`, `MagicBadge`, `MagicAccordion`, `MagicButton`,
 * `MagicToolTip`, and `MagicProgressIndicator` to deliver persistent,
 * collapsible mini-rail, and modal navigation drawers with nested items,
 * collapsible groups, and active route highlighting.
 *
 * @see https://m3.material.io/components/navigation-drawer/overview
 */
export function MagicSidebar({
  id,
  testId,
  ariaLabel = 'Sidebar navigation',
  variant = 'persistent',
  position = 'left',
  open,
  collapsed,
  defaultCollapsed,
  width = 260,
  collapsedWidth = 72,
  headerTitle,
  headerSubtitle,
  headerLogo,
  footerContent,
  items = [],
  groups = [],
  activeItemId,
  expandedGroupIds,
  showCollapseToggle = false,
  disablePortal = false,
  color = 'primary',
  size = 'md',
  disabled = false,
  loading = false,
  onOpenChange,
  onCollapsedChange,
  onSelect,
  onExpandedGroupsChange,
  sx,
  slotProps,
  className,
  ref,
}: MagicSidebarProps) {
  const theme = useTheme();
  const intent = resolveMagicIntentColors(theme, color);
  const metrics = SIDEBAR_SIZE_METRICS[size];

  const [isOpen, setIsOpen] = useControllableState<boolean>({
    value: open,
    defaultValue: variant !== 'modal',
    onChange: onOpenChange,
  });

  const [isCollapsed, setIsCollapsed] = useControllableState<boolean>({
    value: collapsed,
    defaultValue: defaultCollapsed ?? variant === 'mini',
    onChange: onCollapsedChange,
  });

  const defaultExpandedIds = useMemo(
    () =>
      groups
        .filter((group) => group.collapsible && group.defaultExpanded !== false)
        .map((group) => group.id),
    [groups],
  );

  const [currentExpandedGroupIds, setCurrentExpandedGroupIds] =
    useControllableState<readonly string[]>({
      value: expandedGroupIds,
      defaultValue: defaultExpandedIds,
      onChange: (nextIds) => onExpandedGroupsChange?.([...nextIds]),
    });

  const effectiveCollapsed = variant !== 'modal' && isCollapsed;
  const resolvedWidth = effectiveCollapsed
    ? toCssLength(collapsedWidth)
    : toCssLength(width);

  const flattenedTopItems = useMemo(() => flattenSidebarItems(items), [items]);

  const isItemActive = (item: MagicSidebarItem): boolean =>
    activeItemId !== undefined
      ? item.id === activeItemId
      : Boolean(item.active);

  const handleSelectItem = (item: MagicSidebarItem) => {
    if (disabled || item.disabled) {
      return;
    }
    onSelect?.(item);
    if (variant === 'modal') {
      setIsOpen(false);
    }
  };

  const handleToggleCollapse = () => {
    if (disabled) {
      return;
    }
    setIsCollapsed(!isCollapsed);
  };

  const handleCloseModal = () => {
    if (disabled) {
      return;
    }
    setIsOpen(false);
  };

  const renderNavItem = (entry: FlattenedSidebarEntry) => {
    const { item, depth, key } = entry;
    const active = isItemActive(item);
    const itemDisabled = disabled || Boolean(item.disabled);
    const hasBadge =
      item.badgeCount !== undefined && item.badgeCount > 0;

    if (effectiveCollapsed) {
      const iconButton = (
        <MagicButton
          kind="icon"
          variant={active ? 'tonal' : 'text'}
          color={active ? color : 'neutral'}
          size={metrics.itemSize}
          label={item.label}
          leadingIcon={item.icon ?? 'circle'}
          ariaLabel={item.label}
          disabled={itemDisabled}
          onClick={() => handleSelectItem(item)}
          testId={testId ? `${testId}-item-${item.id}` : undefined}
        />
      );

      return (
        <Box
          key={key}
          component="li"
          sx={{
            listStyle: 'none',
            display: 'flex',
            justifyContent: 'center',
            py: 0.5,
          }}
        >
          <MagicToolTip
            message={item.tooltip ?? item.label}
            position={position === 'left' ? 'right' : 'left'}
          >
            <span>
              {hasBadge ? (
                <MagicBadge
                  content={item.badgeCount}
                  color={item.badgeColor ?? color}
                  size="xs"
                >
                  {iconButton}
                </MagicBadge>
              ) : (
                iconButton
              )}
            </span>
          </MagicToolTip>
        </Box>
      );
    }

    const trailingNode = hasBadge ? (
      <MagicBadge
        content={item.badgeCount}
        color={item.badgeColor ?? color}
        size="sm"
        overlap={false}
      >
        <span />
      </MagicBadge>
    ) : undefined;

    return (
      <MagicListItem
        key={key}
        primaryText={item.label}
        leadingIcon={item.icon}
        selected={active}
        selectable
        interactive={!itemDisabled}
        disabled={itemDisabled}
        color={color}
        size={metrics.itemSize}
        trailingSlot={trailingNode}
        testId={testId ? `${testId}-item-${item.id}` : undefined}
        onClick={() => handleSelectItem(item)}
        sx={{
          pl: depth > 0 ? depth * 2 : 0,
          borderRadius: 1.5,
          ...(active && {
            bgcolor: alpha(intent.main, 0.12),
            color: intent.main,
          }),
        }}
      />
    );
  };

  const renderGroup = (group: MagicSidebarGroup) => {
    const groupEntries = flattenSidebarItems(group.items);

    if (effectiveCollapsed) {
      return (
        <Box key={group.id} sx={{ py: 0.5 }}>
          <Divider sx={{ my: 0.5 }} />
          <List disablePadding>{groupEntries.map(renderNavItem)}</List>
        </Box>
      );
    }

    if (group.collapsible) {
      const accordionItems: readonly AccordionItem[] = [
        {
          id: group.id,
          title: group.title ?? group.id,
          icon: group.icon,
          disabled,
        },
      ];

      const isGroupExpanded = currentExpandedGroupIds.includes(group.id);

      return (
        <Box key={group.id} sx={{ px: 0.5, py: 0.25 }}>
          <MagicAccordion
            items={accordionItems}
            multiple
            appearance="outlined"
            size={metrics.itemSize}
            expandedIds={isGroupExpanded ? [group.id] : []}
            onExpandedChange={(next) => {
              const expandedNow = next.includes(group.id);
              const updated = expandedNow
                ? Array.from(new Set([...currentExpandedGroupIds, group.id]))
                : currentExpandedGroupIds.filter((gid) => gid !== group.id);
              setCurrentExpandedGroupIds(updated);
            }}
            renderItemContent={() => (
              <List disablePadding>{groupEntries.map(renderNavItem)}</List>
            )}
          />
        </Box>
      );
    }

    return (
      <Box key={group.id} sx={{ py: 0.75 }}>
        {group.title && (
          <Stack
            direction="row"
            spacing={1}
            sx={{ alignItems: 'center', px: 2, pb: 0.5 }}
          >
            {group.icon && <MagicIcon icon={group.icon} size="xs" />}
            <Typography
              variant="overline"
              color="text.secondary"
              sx={{ fontWeight: 700, letterSpacing: 0.8 }}
            >
              {group.title}
            </Typography>
          </Stack>
        )}
        <List disablePadding>{groupEntries.map(renderNavItem)}</List>
      </Box>
    );
  };

  const showHeader =
    Boolean(headerTitle) ||
    Boolean(headerSubtitle) ||
    Boolean(headerLogo) ||
    showCollapseToggle ||
    variant === 'modal';

  const extraSx = Array.isArray(sx) ? sx : sx ? [sx] : [];

  const sidebarSurface = (
    <Box
      component="nav"
      ref={ref}
      id={id}
      data-testid={testId}
      aria-label={ariaLabel}
      aria-disabled={disabled || undefined}
      aria-busy={loading || undefined}
      className={className}
      {...slotProps?.root}
      sx={[
        {
          width: resolvedWidth,
          minWidth: resolvedWidth,
          maxWidth: '100%',
          display: 'flex',
          flexDirection: 'column',
          bgcolor: theme.palette.background.paper,
          color: theme.palette.text.primary,
          borderRight:
            position === 'left'
              ? `1px solid ${theme.palette.divider}`
              : undefined,
          borderLeft:
            position === 'right'
              ? `1px solid ${theme.palette.divider}`
              : undefined,
          transition: theme.transitions.create('width', {
            duration: theme.transitions.duration.shorter,
          }),
          overflow: 'hidden',
          opacity: disabled ? 0.65 : 1,
        },
        ...extraSx,
      ]}
    >
      {loading && (
        <MagicProgressIndicator
          type="bar"
          mode="indeterminate"
          color={color}
          size="xs"
        />
      )}

      {showHeader && (
        <Box
          sx={{
            px: effectiveCollapsed ? 1 : 2,
            py: metrics.headerPy,
            display: 'flex',
            alignItems: 'center',
            justifyContent: effectiveCollapsed ? 'center' : 'space-between',
            gap: 1,
            borderBottom: `1px solid ${theme.palette.divider}`,
          }}
        >
          <Stack
            direction="row"
            spacing={1.25}
            sx={{ alignItems: 'center', minWidth: 0 }}
          >
            {headerLogo !== undefined && (
              <Box
                sx={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  color: intent.main,
                  flexShrink: 0,
                }}
              >
                {typeof headerLogo === 'string' ? (
                  <MagicIcon icon={headerLogo} size={metrics.itemSize} />
                ) : (
                  headerLogo
                )}
              </Box>
            )}
            {!effectiveCollapsed && (headerTitle || headerSubtitle) && (
              <Box sx={{ minWidth: 0 }}>
                {headerTitle && (
                  <Typography
                    variant="subtitle1"
                    noWrap
                    sx={{ fontWeight: 700, fontSize: metrics.titleSize }}
                  >
                    {headerTitle}
                  </Typography>
                )}
                {headerSubtitle && (
                  <Typography
                    variant="caption"
                    color="text.secondary"
                    noWrap
                    sx={{ display: 'block', fontSize: metrics.subtitleSize }}
                  >
                    {headerSubtitle}
                  </Typography>
                )}
              </Box>
            )}
          </Stack>

          {showCollapseToggle && variant !== 'modal' && (
            <MagicButton
              kind="icon"
              variant="text"
              color="neutral"
              size="sm"
              label={effectiveCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              leadingIcon={
                effectiveCollapsed
                  ? position === 'left'
                    ? 'chevron_right'
                    : 'chevron_left'
                  : position === 'left'
                    ? 'chevron_left'
                    : 'chevron_right'
              }
              ariaLabel={
                effectiveCollapsed ? 'Expand sidebar' : 'Collapse sidebar'
              }
              disabled={disabled}
              onClick={handleToggleCollapse}
              testId={testId ? `${testId}-collapse-toggle` : undefined}
            />
          )}

          {variant === 'modal' && (
            <MagicButton
              kind="icon"
              variant="text"
              color="neutral"
              size="sm"
              label="Close sidebar"
              leadingIcon="close"
              ariaLabel="Close sidebar"
              disabled={disabled}
              onClick={handleCloseModal}
              testId={testId ? `${testId}-close` : undefined}
            />
          )}
        </Box>
      )}

      <Box sx={{ flex: 1, overflowY: 'auto', px: effectiveCollapsed ? 0.5 : 1, py: 1 }}>
        {flattenedTopItems.length > 0 && (
          <List disablePadding>{flattenedTopItems.map(renderNavItem)}</List>
        )}
        {groups.map(renderGroup)}
      </Box>

      {footerContent !== undefined && !effectiveCollapsed && (
        <Box
          sx={{
            px: 2,
            py: 1.5,
            borderTop: `1px solid ${theme.palette.divider}`,
          }}
        >
          {footerContent}
        </Box>
      )}
    </Box>
  );

  if (variant === 'modal') {
    if (!isOpen) {
      return null;
    }

    if (disablePortal) {
      return (
        <Box
          data-testid={testId ? `${testId}-modal-inline` : undefined}
          sx={{
            position: 'relative',
            display: 'flex',
            justifyContent: position === 'right' ? 'flex-end' : 'flex-start',
            minHeight: 320,
            width: '100%',
            bgcolor: alpha(theme.palette.common.black, 0.35),
            borderRadius: 1,
            overflow: 'hidden',
          }}
        >
          <Box
            aria-hidden="true"
            onClick={handleCloseModal}
            sx={{ position: 'absolute', inset: 0, cursor: 'pointer' }}
          />
          <Box sx={{ position: 'relative', zIndex: 1, display: 'flex' }}>
            {sidebarSurface}
          </Box>
        </Box>
      );
    }

    return (
      <Drawer
        anchor={position}
        open={isOpen}
        onClose={handleCloseModal}
        ModalProps={{ keepMounted: false }}
      >
        {sidebarSurface}
      </Drawer>
    );
  }

  if (!isOpen) {
    return null;
  }

  return sidebarSurface;
}
