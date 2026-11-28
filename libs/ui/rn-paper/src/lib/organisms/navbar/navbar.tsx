import type { ReactNode, Ref } from 'react';
import {
  StyleSheet,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { Appbar, Text } from 'react-native-paper';
import {
  NAVBAR_THEME_MODES,
  type AtomicSize,
  type MagicNavItem,
  type MagicThemeMode,
  type NavbarOrganismProps,
} from '@mono-magic/atomic-design-interfaces';
import { MagicBadge } from '../../atoms/badge/badge';
import { MagicButton } from '../../atoms/button/button';
import { MagicProgressIndicator } from '../../atoms/progress-indicator/progress-indicator';
import { MagicIcon } from '../../core/icon';
import { useControllableState } from '../../core/use-controllable-state';
import { MagicAvatar } from '../../molecules/avatar/avatar';
import { MagicMenu } from '../../molecules/menu/menu';
import { MagicSearchBar } from '../../molecules/search-bar/search-bar';
import {
  MAGIC_PAPER_SIZE_METRICS,
  useMagicPaperColors,
} from '../../theme/paper-theme';

/**
 * Props for {@link MagicNavbar} in `@mono-magic/rn-paper`, extending
 * {@link NavbarOrganismProps} with React Native Paper ergonomics (`brandLogo`
 * ReactNode, `actionsSlot`, `style`, and React 19 `ref`).
 */
export interface MagicNavbarProps extends Omit<NavbarOrganismProps, 'brandLogo'> {
  /** Optional brand logo React node or Material Icons name. */
  brandLogo?: ReactNode;
  /** Optional custom trailing actions slot rendered at the end of the bar. */
  actionsSlot?: ReactNode;
  /** Style override applied to the outer container `View`. */
  style?: StyleProp<ViewStyle>;
  /** React 19 ref forwarded to the outer container `View`. */
  ref?: Ref<View>;
}

const NAVBAR_HEIGHT_MAP: Record<AtomicSize, number> = {
  xs: 44,
  sm: 52,
  md: 64,
  lg: 72,
  xl: 80,
};

const THEME_MODE_ICON: Record<MagicThemeMode, string> = {
  light: 'light_mode',
  dark: 'dark_mode',
  system: 'brightness_auto',
};

function getNextThemeMode(current: MagicThemeMode): MagicThemeMode {
  const index = NAVBAR_THEME_MODES.indexOf(current);
  return NAVBAR_THEME_MODES[(index + 1) % NAVBAR_THEME_MODES.length];
}

const styles = StyleSheet.create({
  wrapper: {
    width: '100%',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 10,
    paddingHorizontal: 14,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  brandTitle: {
    fontWeight: '700',
  },
  navRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 4,
  },
  actionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginLeft: 'auto',
  },
  searchBox: {
    minWidth: 180,
    borderRadius: 6,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
});

/**
 * React Native Paper v5 implementation of `MagicNavbar` (Organism).
 *
 * Composes `Appbar.Header` with `MagicButton`, `MagicBadge`, `MagicSearchBar`,
 * `MagicAvatar`, `MagicMenu`, and `MagicProgressIndicator`.
 *
 * When navigation items specify `href`, the full `MagicNavItem` (including
 * `href`) is delivered to `onNavigate` so apps can dispatch to `expo-router`
 * or React Native `Linking`.
 */
export function MagicNavbar({
  id,
  testId,
  ariaLabel,
  brandTitle,
  brandLogo,
  items = [],
  searchable = false,
  searchQuery,
  searchPlaceholder = 'Search...',
  onSearchChange,
  themeMode,
  onThemeModeChange,
  sticky = false,
  elevated = true,
  onNavigate,
  notificationCount,
  onNotificationClick,
  userName,
  userAvatarSrc,
  userMenuItems = [],
  onUserMenuSelect,
  color = 'primary',
  size = 'md',
  disabled = false,
  loading = false,
  actionsSlot,
  style,
  ref,
}: MagicNavbarProps) {
  const { colors, resolveIntent } = useMagicPaperColors();
  const intent = resolveIntent(color);
  const isNeutral = color === 'neutral';
  const surfaceBg = isNeutral ? colors.surface : intent.main;
  const surfaceFg = isNeutral ? colors.onSurface : intent.onMain;
  const minHeight = NAVBAR_HEIGHT_MAP[size];

  const [currentQuery, setCurrentQuery] = useControllableState<string>({
    value: searchQuery,
    defaultValue: '',
    onChange: onSearchChange,
  });

  const [currentThemeMode, setCurrentThemeMode] =
    useControllableState<MagicThemeMode>({
      value: themeMode,
      defaultValue: 'system',
      onChange: onThemeModeChange,
    });

  const showThemeSwitcher =
    themeMode !== undefined || onThemeModeChange !== undefined;
  const showNotifications =
    notificationCount !== undefined || onNotificationClick !== undefined;
  const showUserSection =
    Boolean(userName) || Boolean(userAvatarSrc) || userMenuItems.length > 0;

  const handleNavPress = (item: MagicNavItem) => {
    if (disabled || item.disabled) {
      return;
    }
    onNavigate?.(item);
  };

  const handleThemeCycle = () => {
    if (disabled) {
      return;
    }
    setCurrentThemeMode(getNextThemeMode(currentThemeMode));
  };

  return (
    <View
      ref={ref}
      nativeID={id}
      testID={testId}
      accessibilityRole="header"
      accessibilityLabel={ariaLabel ?? brandTitle ?? 'Navigation bar'}
      accessibilityState={{ disabled, busy: loading }}
      style={[
        styles.wrapper,
        sticky ? { zIndex: 100 } : undefined,
        style,
      ]}
    >
      <Appbar.Header
        elevated={elevated}
        statusBarHeight={0}
        style={[
          styles.header,
          {
            minHeight,
            height: undefined,
            backgroundColor: surfaceBg,
            borderBottomWidth: elevated ? 0 : 1,
            borderBottomColor: colors.outlineVariant,
          },
        ]}
      >
        <View style={styles.brandRow}>
          {typeof brandLogo === 'string' ? (
            <MagicIcon
              icon={brandLogo}
              size={MAGIC_PAPER_SIZE_METRICS[size].iconSize}
              color={surfaceFg}
            />
          ) : (
            brandLogo
          )}
          {brandTitle ? (
            <Text
              variant={size === 'xs' || size === 'sm' ? 'titleSmall' : 'titleMedium'}
              style={[styles.brandTitle, { color: surfaceFg }]}
            >
              {brandTitle}
            </Text>
          ) : null}
        </View>

        {items.length > 0 ? (
          <View
            accessibilityRole="menu"
            accessibilityLabel={ariaLabel ?? 'Primary navigation'}
            style={styles.navRow}
          >
            {items.map((item) => {
              const isItemDisabled = disabled || Boolean(item.disabled);
              const buttonNode = (
                <MagicButton
                  key={item.id}
                  label={item.label}
                  leadingIcon={item.icon}
                  variant={item.active ? 'tonal' : 'text'}
                  color={isNeutral ? 'primary' : color}
                  foregroundColor={
                    !isNeutral && !item.active ? surfaceFg : undefined
                  }
                  size={size === 'xl' ? 'md' : 'sm'}
                  disabled={isItemDisabled}
                  ariaLabel={item.label}
                  onPress={() => handleNavPress(item)}
                />
              );

              if (item.badgeCount !== undefined && item.badgeCount > 0) {
                return (
                  <MagicBadge
                    key={item.id}
                    content={item.badgeCount}
                    color="error"
                    size="sm"
                    overlap
                  >
                    {buttonNode}
                  </MagicBadge>
                );
              }
              return buttonNode;
            })}
          </View>
        ) : null}

        <View style={styles.actionsRow}>
          {searchable ? (
            <View
              style={[styles.searchBox, { backgroundColor: colors.surface }]}
            >
              <MagicSearchBar
                query={currentQuery}
                placeholder={searchPlaceholder}
                label="Search navigation"
                submitLabel="Go"
                size="sm"
                disabled={disabled}
                onQueryChange={setCurrentQuery}
                onSearch={setCurrentQuery}
              />
            </View>
          ) : null}

          {loading ? (
            <MagicProgressIndicator
              type="spinner"
              mode="indeterminate"
              size="xs"
              color={isNeutral ? 'primary' : 'neutral'}
              ariaLabel="Loading"
            />
          ) : null}

          {showThemeSwitcher ? (
            <MagicButton
              kind="icon"
              variant="text"
              leadingIcon={THEME_MODE_ICON[currentThemeMode]}
              foregroundColor={isNeutral ? undefined : surfaceFg}
              size="sm"
              disabled={disabled}
              ariaLabel={`Theme mode: ${currentThemeMode}`}
              onPress={handleThemeCycle}
            />
          ) : null}

          {showNotifications ? (
            <MagicBadge
              content={
                notificationCount && notificationCount > 0
                  ? notificationCount
                  : undefined
              }
              hidden={!notificationCount || notificationCount <= 0}
              color="error"
              size="sm"
              overlap
            >
              <MagicButton
                kind="icon"
                variant="text"
                leadingIcon="notifications"
                foregroundColor={isNeutral ? undefined : surfaceFg}
                size="sm"
                disabled={disabled}
                ariaLabel={
                  notificationCount && notificationCount > 0
                    ? `Notifications (${notificationCount} unread)`
                    : 'Notifications'
                }
                onPress={() => {
                  if (!disabled) {
                    onNotificationClick?.();
                  }
                }}
              />
            </MagicBadge>
          ) : null}

          {showUserSection
            ? userMenuItems.length > 0
              ? (
                  <MagicMenu
                    items={userMenuItems}
                    triggerLabel={userName ?? 'User menu'}
                    disabled={disabled}
                    onItemSelect={onUserMenuSelect}
                    triggerSlot={
                      <MagicAvatar
                        name={userName}
                        src={userAvatarSrc}
                        size="sm"
                        color="secondary"
                      />
                    }
                  />
                )
              : (
                  <MagicAvatar
                    name={userName}
                    src={userAvatarSrc}
                    size="sm"
                    color="secondary"
                  />
                )
            : null}

          {actionsSlot}
        </View>
      </Appbar.Header>
    </View>
  );
}

