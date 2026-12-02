import { useMemo, type ReactNode, type Ref } from 'react';
import {
  Modal,
  Pressable,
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
import { useMagicPaperColors } from '../../theme/paper-theme';

export type {
  MagicSidebarGroup,
  MagicSidebarItem,
  MagicSidebarPosition,
  MagicSidebarVariant,
};

/**
 * Props for {@link MagicSidebar} in `@mono-magic/rn-paper`, extending
 * {@link SidebarOrganismProps} with React Native Paper ergonomics (`headerLogo`,
 * `footerContent`, `style`, and React 19 `ref`).
 */
export interface MagicSidebarProps
  extends Omit<SidebarOrganismProps, 'headerLogo' | 'footerContent'> {
  /** Optional brand logo React node or Material Icons name rendered in the header. */
  headerLogo?: ReactNode;
  /** Optional custom React node rendered in the bottom footer section. */
  footerContent?: ReactNode;
  /** Optional style override applied to the outer container `View`. */
  style?: StyleProp<ViewStyle>;
  /** React 19 ref forwarded to the outer container `View`. */
  ref?: Ref<View>;
}

interface FlattenedSidebarEntry {
  readonly item: MagicSidebarItem;
  readonly depth: number;
  readonly key: string;
}

const MAX_NESTING_DEPTH = 4;

const SIDEBAR_SIZE_METRICS: Record<
  AtomicSize,
  { headerPy: number; itemSize: AtomicSize; titleSize: number; subtitleSize: number; iconPx: number }
> = {
  xs: { headerPy: 8, itemSize: 'xs', titleSize: 13, subtitleSize: 11, iconPx: 16 },
  sm: { headerPy: 10, itemSize: 'sm', titleSize: 14, subtitleSize: 12, iconPx: 18 },
  md: { headerPy: 12, itemSize: 'md', titleSize: 16, subtitleSize: 12, iconPx: 20 },
  lg: { headerPy: 14, itemSize: 'lg', titleSize: 18, subtitleSize: 13, iconPx: 22 },
  xl: { headerPy: 16, itemSize: 'xl', titleSize: 20, subtitleSize: 14, iconPx: 24 },
};

function toDimension(value: number | string): DimensionValue {
  return value as DimensionValue;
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

const styles = StyleSheet.create({
  surface: {
    flexDirection: 'column',
    overflow: 'hidden',
    maxWidth: '100%',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    borderBottomWidth: 1,
  },
  headerCollapsed: {
    justifyContent: 'center',
  },
  headerBrand: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flexShrink: 1,
  },
  headerTextWrap: {
    flexShrink: 1,
  },
  headerTitle: {
    fontWeight: '700',
  },
  body: {
    flex: 1,
  },
  bodyContent: {
    padding: 8,
    gap: 2,
  },
  bodyContentCollapsed: {
    paddingHorizontal: 4,
    paddingVertical: 8,
    alignItems: 'center',
    gap: 4,
  },
  miniItemRow: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 2,
  },
  groupWrap: {
    paddingVertical: 6,
  },
  groupHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingBottom: 4,
  },
  groupTitle: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.8,
    textTransform: 'uppercase',
  },
  footer: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderTopWidth: 1,
  },
  modalInlineWrap: {
    position: 'relative',
    flexDirection: 'row',
    minHeight: 320,
    width: '100%',
    borderRadius: 8,
    overflow: 'hidden',
  },
  modalOverlay: {
    flex: 1,
    flexDirection: 'row',
  },
  backdrop: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: 'rgba(0,0,0,0.38)',
  },
  drawerLayer: {
    zIndex: 1,
  },
});

/**
 * React Native Paper v5 implementation of `MagicSidebar` (Organism).
 *
 * Composes `MagicListItem`, `MagicBadge`, `MagicAccordion`, `MagicButton`,
 * `MagicToolTip`, and `MagicProgressIndicator` to provide persistent,
 * collapsible mini-rail, and modal navigation drawers.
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
  style,
  ref,
}: MagicSidebarProps) {
  const { colors, resolveIntent } = useMagicPaperColors();
  const intent = resolveIntent(color);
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
    ? toDimension(collapsedWidth)
    : toDimension(width);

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
    const hasBadge = item.badgeCount !== undefined && item.badgeCount > 0;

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
          testId={testId ? `${testId}-item-${item.id}` : undefined}
          onPress={() => handleSelectItem(item)}
        />
      );

      return (
        <View key={key} style={styles.miniItemRow}>
          <MagicToolTip
            message={item.tooltip ?? item.label}
            position={position === 'left' ? 'right' : 'left'}
          >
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
          </MagicToolTip>
        </View>
      );
    }

    return (
      <MagicListItem
        key={key}
        primaryText={item.label}
        leadingIcon={item.icon}
        trailingBadge={hasBadge ? item.badgeCount : undefined}
        selected={active}
        selectable
        interactive={!itemDisabled}
        disabled={itemDisabled}
        color={color}
        size={metrics.itemSize}
        testId={testId ? `${testId}-item-${item.id}` : undefined}
        onPress={() => handleSelectItem(item)}
        style={{
          paddingLeft: depth > 0 ? depth * 16 : 0,
          borderRadius: 8,
        }}
      />
    );
  };

  const renderGroup = (group: MagicSidebarGroup) => {
    const groupEntries = flattenSidebarItems(group.items);

    if (effectiveCollapsed) {
      return (
        <View key={group.id} style={{ width: '100%', alignItems: 'center' }}>
          <Divider style={{ width: '80%', marginVertical: 4 }} />
          {groupEntries.map(renderNavItem)}
        </View>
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
        <View key={group.id} style={{ paddingVertical: 2 }}>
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
            renderContent={() => (
              <View style={{ gap: 2 }}>{groupEntries.map(renderNavItem)}</View>
            )}
          />
        </View>
      );
    }

    return (
      <View key={group.id} style={styles.groupWrap}>
        {group.title && (
          <View style={styles.groupHeader}>
            {group.icon && (
              <MagicIcon
                icon={group.icon}
                size={14}
                color={colors.onSurfaceVariant}
              />
            )}
            <Text style={[styles.groupTitle, { color: colors.onSurfaceVariant }]}>
              {group.title}
            </Text>
          </View>
        )}
        <View style={{ gap: 2 }}>{groupEntries.map(renderNavItem)}</View>
      </View>
    );
  };

  const showHeader =
    Boolean(headerTitle) ||
    Boolean(headerSubtitle) ||
    Boolean(headerLogo) ||
    showCollapseToggle ||
    variant === 'modal';

  const sidebarSurface = (
    <View
      ref={ref}
      nativeID={id}
      testID={testId}
      role="navigation"
      accessibilityLabel={ariaLabel}
      accessibilityState={{ disabled, busy: loading }}
      style={[
        styles.surface,
        {
          width: resolvedWidth,
          minWidth: resolvedWidth,
          backgroundColor: colors.surface,
          borderRightWidth: position === 'left' ? 1 : 0,
          borderLeftWidth: position === 'right' ? 1 : 0,
          borderColor: colors.outlineVariant,
          opacity: disabled ? 0.65 : 1,
        },
        style,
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
        <View
          style={[
            styles.header,
            effectiveCollapsed && styles.headerCollapsed,
            {
              paddingHorizontal: effectiveCollapsed ? 6 : 14,
              paddingVertical: metrics.headerPy,
              borderBottomColor: colors.outlineVariant,
            },
          ]}
        >
          <View style={styles.headerBrand}>
            {headerLogo !== undefined &&
              (typeof headerLogo === 'string' ? (
                <MagicIcon
                  icon={headerLogo}
                  size={metrics.iconPx}
                  color={intent.main}
                />
              ) : (
                headerLogo
              ))}
            {!effectiveCollapsed && (headerTitle || headerSubtitle) && (
              <View style={styles.headerTextWrap}>
                {headerTitle && (
                  <Text
                    numberOfLines={1}
                    style={[
                      styles.headerTitle,
                      { fontSize: metrics.titleSize, color: colors.onSurface },
                    ]}
                  >
                    {headerTitle}
                  </Text>
                )}
                {headerSubtitle && (
                  <Text
                    numberOfLines={1}
                    style={{
                      fontSize: metrics.subtitleSize,
                      color: colors.onSurfaceVariant,
                    }}
                  >
                    {headerSubtitle}
                  </Text>
                )}
              </View>
            )}
          </View>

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
              testId={testId ? `${testId}-collapse-toggle` : undefined}
              onPress={handleToggleCollapse}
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
              testId={testId ? `${testId}-close` : undefined}
              onPress={handleCloseModal}
            />
          )}
        </View>
      )}

      <ScrollView
        style={styles.body}
        contentContainerStyle={
          effectiveCollapsed ? styles.bodyContentCollapsed : styles.bodyContent
        }
      >
        {flattenedTopItems.map(renderNavItem)}
        {groups.map(renderGroup)}
      </ScrollView>

      {footerContent !== undefined && !effectiveCollapsed && (
        <View
          style={[styles.footer, { borderTopColor: colors.outlineVariant }]}
        >
          {footerContent}
        </View>
      )}
    </View>
  );

  if (!isOpen) {
    return null;
  }

  if (variant === 'modal') {
    const justify = position === 'right' ? 'flex-end' : 'flex-start';

    if (disablePortal) {
      return (
        <View
          testID={testId ? `${testId}-modal-inline` : undefined}
          style={[styles.modalInlineWrap, { justifyContent: justify }]}
        >
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Close sidebar backdrop"
            onPress={handleCloseModal}
            style={styles.backdrop}
          />
          <View style={styles.drawerLayer}>{sidebarSurface}</View>
        </View>
      );
    }

    return (
      <Modal
        visible={isOpen}
        transparent
        animationType="fade"
        onRequestClose={handleCloseModal}
      >
        <View style={[styles.modalOverlay, { justifyContent: justify }]}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Close sidebar backdrop"
            onPress={handleCloseModal}
            style={styles.backdrop}
          />
          <View style={styles.drawerLayer}>{sidebarSurface}</View>
        </View>
      </Modal>
    );
  }

  return sidebarSurface;
}
