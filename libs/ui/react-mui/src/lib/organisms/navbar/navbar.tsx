import type { ReactNode, Ref } from 'react';
import AppBar, { type AppBarProps } from '@mui/material/AppBar';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Toolbar from '@mui/material/Toolbar';
import Typography from '@mui/material/Typography';
import { useTheme, type SxProps, type Theme } from '@mui/material/styles';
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
import { MagicToolTip } from '../../atoms/tool-tip/tool-tip';
import { MagicIcon } from '../../core/icon';
import { useControllableState } from '../../core/use-controllable-state';
import { MagicAvatar } from '../../molecules/avatar/avatar';
import { MagicMenu } from '../../molecules/menu/menu';
import { MagicSearchBar } from '../../molecules/search-bar/search-bar';
import { resolveMagicIntentColors } from '../../theme/mui-theme';

/**
 * Props for {@link MagicNavbar}, extending {@link NavbarOrganismProps} with
 * React 19 / MUI v9 ergonomics (`brandLogo` ReactNode, `actionsSlot`, `sx`,
 * `slotProps`, `className`, and direct `ref` prop).
 */
export interface MagicNavbarProps extends Omit<NavbarOrganismProps, 'brandLogo'> {
  /** Optional brand logo React node or Material Icons name. */
  brandLogo?: ReactNode;
  /** Optional custom trailing actions slot rendered at the end of the toolbar. */
  actionsSlot?: ReactNode;
  /** Optional MUI `sx` overrides applied to the outer `AppBar`. */
  sx?: SxProps<Theme>;
  /** Optional MUI `slotProps` forwarded to the underlying `AppBar`. */
  slotProps?: AppBarProps['slotProps'];
  /** Optional CSS class name applied to the outer `AppBar`. */
  className?: string;
  /** React 19 ref forwarded directly to the underlying `<header>` `AppBar` element. */
  ref?: Ref<HTMLElement>;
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

/**
 * Material 3 React 19 implementation of `MagicNavbar` (Organism).
 *
 * Composes MUI `AppBar` / `Toolbar` with `MagicButton`, `MagicBadge`,
 * `MagicSearchBar`, `MagicAvatar`, `MagicMenu`, `MagicToolTip`, and
 * `MagicProgressIndicator`.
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
  sx,
  slotProps,
  className,
  ref,
}: MagicNavbarProps) {
  const theme = useTheme();
  const intent = resolveMagicIntentColors(theme, color);
  const toolbarHeight = NAVBAR_HEIGHT_MAP[size];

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

  const handleNavClick = (item: MagicNavItem) => {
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

  const extraSx = Array.isArray(sx) ? sx : sx ? [sx] : [];
  const isNeutral = color === 'neutral';
  const surfaceBg = isNeutral
    ? theme.palette.background.paper
    : intent.main;
  const surfaceFg = isNeutral
    ? theme.palette.text.primary
    : intent.contrastText;

  return (
    <AppBar
      ref={ref}
      id={id}
      data-testid={testId}
      position={sticky ? 'sticky' : 'static'}
      elevation={elevated ? 2 : 0}
      color="default"
      className={className}
      slotProps={slotProps}
      aria-disabled={disabled || undefined}
      aria-busy={loading || undefined}
      sx={[
        {
          backgroundColor: surfaceBg,
          color: surfaceFg,
          borderBottom: elevated
            ? 'none'
            : `1px solid ${theme.palette.divider}`,
        },
        ...extraSx,
      ]}
    >
      <Toolbar
        sx={{
          minHeight: `${toolbarHeight}px !important`,
          gap: 1.5,
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          px: { xs: 1.5, sm: 2.5 },
        }}
      >
        {/* Brand slot */}
        <Stack
          direction="row"
          alignItems="center"
          spacing={1}
          sx={{ flexShrink: 0 }}
        >
          {typeof brandLogo === 'string' ? (
            <MagicIcon icon={brandLogo} size={size} color="inherit" />
          ) : (
            brandLogo
          )}
          {brandTitle && (
            <Typography
              variant={size === 'xs' || size === 'sm' ? 'subtitle1' : 'h6'}
              component="span"
              noWrap
              sx={{ fontWeight: 700, color: 'inherit' }}
            >
              {brandTitle}
            </Typography>
          )}
        </Stack>

        {/* Primary navigation links */}
        {items.length > 0 && (
          <Box
            component="nav"
            aria-label={ariaLabel ?? 'Primary navigation'}
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: 0.5,
              flexWrap: 'wrap',
            }}
          >
            {items.map((item) => {
              const isItemDisabled = disabled || Boolean(item.disabled);
              const buttonNode = (
                <MagicButton
                  key={item.id}
                  label={item.label}
                  icon={item.icon}
                  href={isItemDisabled ? undefined : item.href}
                  variant={item.active ? 'tonal' : 'text'}
                  color={isNeutral ? 'primary' : color}
                  size={size === 'xl' ? 'md' : 'sm'}
                  disabled={isItemDisabled}
                  ariaLabel={item.label}
                  onClick={() => handleNavClick(item)}
                  sx={{
                    color: item.active ? undefined : 'inherit',
                    fontWeight: item.active ? 700 : 500,
                    ...(item.active && !isNeutral
                      ? {
                          backgroundColor: 'rgba(255,255,255,0.18)',
                          color: surfaceFg,
                        }
                      : {}),
                  }}
                  aria-current={item.active ? 'page' : undefined}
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
          </Box>
        )}

        {/* Right utility actions */}
        <Stack
          direction="row"
          alignItems="center"
          spacing={1}
          sx={{ ml: 'auto', flexShrink: 0 }}
        >
          {searchable && (
            <Box
              sx={{
                minWidth: { xs: 160, sm: 220 },
                backgroundColor: theme.palette.background.paper,
                color: theme.palette.text.primary,
                borderRadius: 1,
                px: 0.5,
              }}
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
            </Box>
          )}

          {loading && (
            <MagicProgressIndicator
              type="spinner"
              mode="indeterminate"
              size="xs"
              color={isNeutral ? 'primary' : 'neutral'}
              ariaLabel="Loading"
            />
          )}

          {showThemeSwitcher && (
            <MagicToolTip message={`Theme: ${currentThemeMode}`}>
              <Box component="span" sx={{ display: 'inline-flex' }}>
                <MagicButton
                  kind="icon"
                  variant="text"
                  icon={THEME_MODE_ICON[currentThemeMode]}
                  size="sm"
                  disabled={disabled}
                  ariaLabel={`Theme mode: ${currentThemeMode}`}
                  onClick={handleThemeCycle}
                  sx={{ color: 'inherit' }}
                />
              </Box>
            </MagicToolTip>
          )}

          {showNotifications && (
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
                icon="notifications"
                size="sm"
                disabled={disabled}
                ariaLabel={
                  notificationCount && notificationCount > 0
                    ? `Notifications (${notificationCount} unread)`
                    : 'Notifications'
                }
                onClick={() => {
                  if (!disabled) {
                    onNotificationClick?.();
                  }
                }}
                sx={{ color: 'inherit' }}
              />
            </MagicBadge>
          )}

          {showUserSection &&
            (userMenuItems.length > 0 ? (
              <MagicMenu
                items={userMenuItems}
                triggerLabel={userName ?? 'User menu'}
                disabled={disabled}
                onItemSelect={onUserMenuSelect}
                customTrigger={
                  <Box
                    component="span"
                    sx={{ display: 'inline-flex', cursor: disabled ? 'default' : 'pointer' }}
                  >
                    <MagicAvatar
                      name={userName}
                      src={userAvatarSrc}
                      size="sm"
                      color="secondary"
                    />
                  </Box>
                }
              />
            ) : (
              <MagicAvatar
                name={userName}
                src={userAvatarSrc}
                size="sm"
                color="secondary"
              />
            ))}

          {actionsSlot}
        </Stack>
      </Toolbar>
    </AppBar>
  );
}

