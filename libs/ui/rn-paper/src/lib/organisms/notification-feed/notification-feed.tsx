import { useMemo, type ReactNode, type Ref } from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  View,
  type DimensionValue,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { Divider } from 'react-native-paper';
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
import {
  resolveMagicPaperIntent,
  useMagicPaperColors,
} from '../../theme/paper-theme';

export type {
  MagicNotificationAction,
  MagicNotificationFilter,
  MagicNotificationItem,
};

/**
 * Props for {@link MagicNotificationFeed} in `@mono-magic/rn-paper`, extending
 * {@link NotificationFeedOrganismProps} with React Native Paper ergonomics
 * (`headerActionsSlot`, `emptySlot`, `style`, and React 19 `ref`).
 */
export interface MagicNotificationFeedProps
  extends NotificationFeedOrganismProps {
  /** Optional custom header action slot rendered alongside Mark All Read / Clear All. */
  headerActionsSlot?: ReactNode;
  /** Optional custom empty state slot overriding `emptyMessage` / `emptyFilterMessage`. */
  emptySlot?: ReactNode;
  /** Style override applied to the outer `MagicCard`. */
  style?: StyleProp<ViewStyle>;
  /** React 19 ref forwarded to the outer container `View`. */
  ref?: Ref<View>;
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

const styles = StyleSheet.create({
  card: {
    width: '100%',
    maxWidth: 540,
  },
  body: {
    gap: 12,
  },
  bodyDense: {
    gap: 8,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 8,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  emptyWrap: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 28,
    gap: 8,
  },
  emptyText: {
    fontSize: 13,
    textAlign: 'center',
  },
  listContent: {
    gap: 8,
  },
  listContentDense: {
    gap: 4,
  },
  itemCard: {
    borderRadius: 10,
    overflow: 'hidden',
  },
  trailingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  timestamp: {
    fontSize: 11,
    marginRight: 4,
  },
  itemFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 8,
    paddingLeft: 56,
    paddingRight: 12,
    paddingBottom: 8,
  },
  chipsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  actionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
});

/**
 * React Native Paper v5 implementation of `MagicNotificationFeed` (Organism).
 *
 * Composes `MagicCard`, `MagicTabs`, `MagicListItem`, `MagicAvatar`,
 * `MagicBadge`, `MagicChip`, `MagicButton`, and `MagicProgressIndicator`.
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
  style,
  ref,
}: MagicNotificationFeedProps) {
  const colors = useMagicPaperColors();
  const intent = resolveMagicPaperIntent(colors, color);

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
      { id: 'all', label: 'All', badgeCount: items.length, disabled },
      { id: 'unread', label: 'Unread', badgeCount: unreadCount, disabled },
      { id: 'critical', label: 'Critical', badgeCount: criticalCount, disabled },
    ],
    [items.length, unreadCount, criticalCount, disabled],
  );

  const maxHeightStyle: ViewStyle | undefined =
    maxHeight !== undefined
      ? { maxHeight: maxHeight as DimensionValue }
      : undefined;

  return (
    <MagicCard
      ref={ref}
      id={id}
      testId={testId}
      ariaLabel={ariaLabel}
      appearance={elevated ? 'raised' : 'outlined'}
      style={[styles.card, { opacity: disabled ? 0.65 : 1 }, style]}
    >
      <View
        style={dense ? styles.bodyDense : styles.body}
        accessibilityState={{ busy: loading, disabled }}
      >
        {loading && (
          <MagicProgressIndicator
            type="bar"
            mode="indeterminate"
            color={color}
            size="xs"
          />
        )}

        <View style={styles.headerRow}>
          <View style={styles.titleRow}>
            <MagicBadge
              content={unreadCount}
              hidden={unreadCount === 0}
              color={color}
              size="sm"
              overlap={false}
            >
              <Text
                style={[
                  styles.title,
                  {
                    color: colors.onSurface,
                    paddingRight: unreadCount > 0 ? 14 : 0,
                  },
                ]}
              >
                {title}
              </Text>
            </MagicBadge>
          </View>

          <View style={styles.headerActions}>
            {showMarkAllRead && unreadCount > 0 && (
              <MagicButton
                variant="text"
                color={color}
                size="xs"
                label="Mark all read"
                disabled={disabled}
                testId={testId ? `${testId}-mark-all-read` : undefined}
                onPress={() => {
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
                onPress={() => {
                  if (!disabled) {
                    onClearAll?.();
                  }
                }}
              />
            )}
            {headerActionsSlot}
          </View>
        </View>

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
            <View
              testID={testId ? `${testId}-empty` : undefined}
              style={styles.emptyWrap}
            >
              <MagicIcon
                icon="notifications_none"
                size={28}
                color={colors.onSurfaceVariant}
              />
              <Text style={[styles.emptyText, { color: colors.onSurfaceVariant }]}>
                {items.length === 0 ? emptyMessage : emptyFilterMessage}
              </Text>
            </View>
          )
        ) : (
          <ScrollView
            style={maxHeightStyle}
            contentContainerStyle={
              dense ? styles.listContentDense : styles.listContent
            }
          >
            {filteredItems.map((item) => {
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
                <View style={styles.trailingRow}>
                  <Text
                    style={[
                      styles.timestamp,
                      { color: colors.onSurfaceVariant },
                    ]}
                  >
                    {item.timestamp}
                  </Text>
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
                      ariaLabel={isUnread ? 'Mark as read' : 'Mark as unread'}
                      disabled={itemDisabled}
                      testId={
                        testId ? `${testId}-toggle-read-${item.id}` : undefined
                      }
                      onPress={() => {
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
                      onPress={() => {
                        if (!itemDisabled) {
                          onDismiss(item.id);
                        }
                      }}
                    />
                  )}
                </View>
              );

              return (
                <View
                  key={item.id}
                  style={[
                    styles.itemCard,
                    {
                      backgroundColor: isUnread
                        ? intent.container
                        : 'transparent',
                    },
                  ]}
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
                    onPress={() => {
                      if (!itemDisabled) {
                        onItemClick?.(item);
                      }
                    }}
                  />

                  {((showCategoryChips && item.category) ||
                    item.critical ||
                    (item.actions && item.actions.length > 0)) && (
                    <View style={styles.itemFooter}>
                      <View style={styles.chipsRow}>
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
                      </View>

                      {item.actions && item.actions.length > 0 && (
                        <View style={styles.actionsRow}>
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
                              onPress={() => {
                                if (!itemDisabled) {
                                  onActionClick?.(item, action);
                                }
                              }}
                            />
                          ))}
                        </View>
                      )}
                    </View>
                  )}
                </View>
              );
            })}
          </ScrollView>
        )}
      </View>
    </MagicCard>
  );
}
