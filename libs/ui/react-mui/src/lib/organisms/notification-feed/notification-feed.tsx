import {
  useMemo,
  type HTMLAttributes,
  type ReactNode,
  type Ref,
} from 'react';
import Box from '@mui/material/Box';
import Divider from '@mui/material/Divider';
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
  AlertSeverity,
  ColorIntent,
  MagicNotificationAction,
  MagicNotificationFilter,
  MagicNotificationItem,
  NotificationFeedOrganismProps,
  TabItem,
} from '@mono-magic/atomic-design-interfaces';
import { MagicBadge } from '../../atoms/badge/badge';
import { MagicButton } from '../../atoms/button/button';
import { MagicChip } from '../../atoms/chip/chip';
import { MagicProgressIndicator } from '../../atoms/progress-indicator/progress-indicator';
import { MagicIcon } from '../../core/icon';
import { useControllableState } from '../../core/use-controllable-state';
import { MagicAvatar } from '../../molecules/avatar/avatar';
import { MagicCard } from '../../molecules/card/card';
import { MagicListItem } from '../../molecules/list-item/list-item';
import { MagicTabs } from '../../molecules/tabs/tabs';
import { resolveMagicIntentColors } from '../../theme/mui-theme';

export type {
  MagicNotificationAction,
  MagicNotificationFilter,
  MagicNotificationItem,
};

/**
 * Slot-level HTML prop overrides for {@link MagicNotificationFeed}.
 */
export interface MagicNotificationFeedSlotProps {
  /** Additional native attributes applied to the root card container. */
  root?: Omit<HTMLAttributes<HTMLDivElement>, 'color'>;
}

/**
 * Props for {@link MagicNotificationFeed}, extending {@link NotificationFeedOrganismProps}
 * with React 19 / MUI v9 slots, styling overrides, and direct `ref` prop.
 */
export interface MagicNotificationFeedProps
  extends NotificationFeedOrganismProps {
  /** Optional custom header action slot rendered alongside Mark All Read / Clear All. */
  headerActionsSlot?: ReactNode;
  /** Optional custom empty state slot overriding `emptyMessage` / `emptyFilterMessage`. */
  emptySlot?: ReactNode;
  /** Optional MUI `sx` overrides applied to the outer `MagicCard`. */
  sx?: SxProps<Theme>;
  /** Optional slot-level attribute overrides forwarded to the root element. */
  slotProps?: MagicNotificationFeedSlotProps;
  /** Optional CSS class name applied to the outer `MagicCard`. */
  className?: string;
  /** React 19 ref forwarded directly to the underlying card `<div>` element. */
  ref?: Ref<HTMLDivElement>;
}

const SEVERITY_COLOR_MAP: Record<AlertSeverity, ColorIntent> = {
  info: 'primary',
  success: 'success',
  warning: 'warning',
  error: 'error',
};

const SEVERITY_ICON_MAP: Record<AlertSeverity, string> = {
  info: 'info',
  success: 'check_circle',
  warning: 'warning',
  error: 'error',
};

function toCssLength(value: number | string | undefined): string | undefined {
  if (value === undefined) {
    return undefined;
  }
  return typeof value === 'number' ? `${value}px` : value;
}

/**
 * Material 3 React 19 implementation of `MagicNotificationFeed` (Organism).
 *
 * Composes `MagicCard`, `MagicTabs`, `MagicListItem`, `MagicAvatar`,
 * `MagicBadge`, `MagicChip`, `MagicButton`, and `MagicProgressIndicator`
 * to render a filterable real-time activity/alert stream (`all` / `unread` / `critical`).
 */
export function MagicNotificationFeed({
  id,
  testId,
  ariaLabel = 'Notification feed',
  title = 'Notifications',
  items,
  activeFilter,
  defaultFilter = 'all',
  showFilters = true,
  showMarkAllRead = true,
  showClearAll = false,
  showCategoryChips = true,
  maxHeight,
  emptyMessage = 'No notifications yet.',
  emptyFilterMessage = 'No notifications match this filter.',
  elevated = true,
  dense = false,
  color = 'primary',
  size = 'md',
  disabled = false,
  loading = false,
  onFilterChange,
  onItemClick,
  onActionClick,
  onMarkRead,
  onMarkAllRead,
  onDismiss,
  onClearAll,
  headerActionsSlot,
  emptySlot,
  sx,
  slotProps,
  className,
  ref,
}: MagicNotificationFeedProps) {
  const theme = useTheme();
  const intent = resolveMagicIntentColors(theme, color);

  const [currentFilter, setCurrentFilter] =
    useControllableState<MagicNotificationFilter>({
      value: activeFilter,
      defaultValue: defaultFilter,
      onChange: onFilterChange,
    });

  const unreadCount = useMemo(
    () => items.filter((item) => !item.read).length,
    [items],
  );

  const criticalCount = useMemo(
    () => items.filter((item) => Boolean(item.critical)).length,
    [items],
  );

  const filteredItems = useMemo(() => {
    if (currentFilter === 'unread') {
      return items.filter((item) => !item.read);
    }
    if (currentFilter === 'critical') {
      return items.filter((item) => Boolean(item.critical));
    }
    return items;
  }, [items, currentFilter]);

  const filterTabs: readonly TabItem[] = useMemo(
    () => [
      {
        id: 'all',
        label: 'All',
        badgeCount: items.length,
        disabled,
      },
      {
        id: 'unread',
        label: 'Unread',
        badgeCount: unreadCount,
        disabled,
      },
      {
        id: 'critical',
        label: 'Critical',
        badgeCount: criticalCount,
        disabled,
      },
    ],
    [items.length, unreadCount, criticalCount, disabled],
  );

  const extraSx = Array.isArray(sx) ? sx : sx ? [sx] : [];
  const listMaxHeight = toCssLength(maxHeight);

  return (
    <MagicCard
      ref={ref}
      id={id}
      testId={testId}
      ariaLabel={ariaLabel}
      appearance={elevated ? 'raised' : 'outlined'}
      className={className}
      slotProps={slotProps}
      sx={[
        {
          width: '100%',
          maxWidth: 540,
          overflow: 'hidden',
          opacity: disabled ? 0.65 : 1,
        },
        ...extraSx,
      ]}
    >
      {loading && (
        <Box sx={{ mb: 1.5 }}>
          <MagicProgressIndicator
            type="bar"
            mode="indeterminate"
            color={color}
            size="xs"
          />
        </Box>
      )}

      <Stack spacing={dense ? 1 : 1.5} aria-busy={loading || undefined}>
        <Stack
          direction="row"
          spacing={1}
          sx={{
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
          }}
        >
          <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
            <MagicBadge
              content={unreadCount}
              hidden={unreadCount === 0}
              color={color}
              size="sm"
              overlap={false}
            >
              <Typography
                variant="h6"
                component="h2"
                sx={{ fontWeight: 700, pr: unreadCount > 0 ? 1.5 : 0 }}
              >
                {title}
              </Typography>
            </MagicBadge>
          </Stack>

          <Stack direction="row" spacing={0.5} sx={{ alignItems: 'center' }}>
            {showMarkAllRead && unreadCount > 0 && (
              <MagicButton
                variant="text"
                color={color}
                size="xs"
                label="Mark all read"
                disabled={disabled}
                testId={testId ? `${testId}-mark-all-read` : undefined}
                onClick={() => {
                  if (!disabled) {
                    onMarkAllRead?.();
                  }
                }}
              />
            )}
            {showClearAll && items.length > 0 && (
              <MagicButton
                variant="text"
                color="neutral"
                size="xs"
                label="Clear all"
                disabled={disabled}
                testId={testId ? `${testId}-clear-all` : undefined}
                onClick={() => {
                  if (!disabled) {
                    onClearAll?.();
                  }
                }}
              />
            )}
            {headerActionsSlot}
          </Stack>
        </Stack>

        {showFilters && (
          <MagicTabs
            items={filterTabs}
            activeTabId={currentFilter}
            color={color}
            size={dense ? 'sm' : size}
            variant="secondary"
            onTabChange={(tabId) => {
              if (!disabled) {
                setCurrentFilter(tabId as MagicNotificationFilter);
              }
            }}
          />
        )}

        <Divider />

        {filteredItems.length === 0 ? (
          emptySlot ?? (
            <Stack
              spacing={1}
              sx={{
                alignItems: 'center',
                justifyContent: 'center',
                py: dense ? 3 : 4,
                textAlign: 'center',
              }}
              data-testid={testId ? `${testId}-empty` : undefined}
            >
              <MagicIcon
                icon="notifications_none"
                size="lg"
                color="neutral"
              />
              <Typography variant="body2" color="text.secondary">
                {items.length === 0 ? emptyMessage : emptyFilterMessage}
              </Typography>
            </Stack>
          )
        ) : (
          <List
            disablePadding
            sx={{
              maxHeight: listMaxHeight,
              overflowY: listMaxHeight ? 'auto' : undefined,
            }}
          >
            {filteredItems.map((item, idx) => {
              const itemDisabled = disabled || Boolean(item.disabled);
              const severity = item.severity ?? 'info';
              const severityColor = SEVERITY_COLOR_MAP[severity];
              const isUnread = !item.read;

              const leadingNode = (
                <MagicBadge
                  content=""
                  hidden={!isUnread}
                  color={item.critical ? 'error' : severityColor}
                  size="xs"
                >
                  {item.avatarSrc || item.avatarText ? (
                    <MagicAvatar
                      src={item.avatarSrc}
                      initials={item.avatarText}
                      alt={item.title}
                      size={dense ? 'sm' : 'md'}
                      color={severityColor}
                    />
                  ) : (
                    <MagicAvatar
                      icon={item.icon ?? SEVERITY_ICON_MAP[severity]}
                      alt={item.title}
                      size={dense ? 'sm' : 'md'}
                      color={severityColor}
                    />
                  )}
                </MagicBadge>
              );

              const trailingNode = (
                <Stack direction="row" spacing={0.25} sx={{ alignItems: 'center' }}>
                  <Typography
                    variant="caption"
                    color="text.secondary"
                    noWrap
                    sx={{ mr: 0.5 }}
                  >
                    {item.timestamp}
                  </Typography>
                  {onMarkRead && (
                    <MagicButton
                      kind="icon"
                      variant="text"
                      color="neutral"
                      size="xs"
                      label={isUnread ? 'Mark as read' : 'Mark as unread'}
                      leadingIcon={
                        isUnread ? 'mark_email_read' : 'mark_email_unread'
                      }
                      ariaLabel={
                        isUnread ? 'Mark as read' : 'Mark as unread'
                      }
                      disabled={itemDisabled}
                      testId={
                        testId ? `${testId}-toggle-read-${item.id}` : undefined
                      }
                      onClick={(e) => {
                        e.stopPropagation();
                        if (!itemDisabled) {
                          onMarkRead(item.id, isUnread);
                        }
                      }}
                    />
                  )}
                  {onDismiss && (
                    <MagicButton
                      kind="icon"
                      variant="text"
                      color="neutral"
                      size="xs"
                      label="Dismiss notification"
                      leadingIcon="close"
                      ariaLabel="Dismiss notification"
                      disabled={itemDisabled}
                      testId={
                        testId ? `${testId}-dismiss-${item.id}` : undefined
                      }
                      onClick={(e) => {
                        e.stopPropagation();
                        if (!itemDisabled) {
                          onDismiss(item.id);
                        }
                      }}
                    />
                  )}
                </Stack>
              );

              return (
                <Box
                  key={item.id}
                  sx={{
                    borderRadius: 1.5,
                    bgcolor: isUnread
                      ? alpha(intent.main, 0.06)
                      : 'transparent',
                    mb: idx < filteredItems.length - 1 ? (dense ? 0.5 : 1) : 0,
                    pb:
                      (showCategoryChips && item.category) ||
                      (item.actions && item.actions.length > 0)
                        ? 1
                        : 0,
                  }}
                >
                  <MagicListItem
                    primaryText={item.title}
                    secondaryText={item.message}
                    leadingSlot={leadingNode}
                    trailingSlot={trailingNode}
                    interactive={!itemDisabled && Boolean(onItemClick)}
                    disabled={itemDisabled}
                    dense={dense}
                    size={dense ? 'sm' : size}
                    color={severityColor}
                    testId={testId ? `${testId}-item-${item.id}` : undefined}
                    onClick={() => {
                      if (!itemDisabled) {
                        onItemClick?.(item);
                      }
                    }}
                  />

                  {((showCategoryChips && item.category) ||
                    item.critical ||
                    (item.actions && item.actions.length > 0)) && (
                    <Stack
                      direction="row"
                      sx={{
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        flexWrap: 'wrap',
                        gap: 1,
                        pl: dense ? 7 : 8.5,
                        pr: 2,
                      }}
                    >
                      <Stack
                        direction="row"
                        spacing={0.75}
                        sx={{ alignItems: 'center' }}
                      >
                        {showCategoryChips && item.category && (
                          <MagicChip
                            chips={[
                              { id: `${item.id}-cat`, label: item.category },
                            ]}
                            color={severityColor}
                            size="xs"
                          />
                        )}
                        {item.critical && (
                          <MagicChip
                            chips={[
                              { id: `${item.id}-crit`, label: 'Critical' },
                            ]}
                            color="error"
                            size="xs"
                          />
                        )}
                      </Stack>

                      {item.actions && item.actions.length > 0 && (
                        <Stack direction="row" spacing={0.75}>
                          {item.actions.map((action) => (
                            <MagicButton
                              key={action.id}
                              label={action.label}
                              variant={action.variant ?? 'outlined'}
                              color={action.color ?? color}
                              size="xs"
                              disabled={itemDisabled}
                              testId={
                                testId
                                  ? `${testId}-action-${item.id}-${action.id}`
                                  : undefined
                              }
                              onClick={(e) => {
                                e.stopPropagation();
                                if (!itemDisabled) {
                                  onActionClick?.(item, action);
                                }
                              }}
                            />
                          ))}
                        </Stack>
                      )}
                    </Stack>
                  )}
                </Box>
              );
            })}
          </List>
        )}
      </Stack>
    </MagicCard>
  );
}
