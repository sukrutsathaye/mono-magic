<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import {
  NAVBAR_THEME_MODES,
  type MagicNavItem,
  type MagicThemeMode,
  type MenuItem,
  type NavbarOrganismProps,
} from '@mono-magic/atomic-design-interfaces';
import MagicBadge from '../../atoms/badge/MagicBadge.vue';
import MagicButton from '../../atoms/button/MagicButton.vue';
import MagicAvatar from '../../molecules/avatar/MagicAvatar.vue';
import MagicMenu from '../../molecules/menu/MagicMenu.vue';
import MagicSearchBar from '../../molecules/search-bar/MagicSearchBar.vue';
import { mapColorIntentToVuetify } from '../../theme';

/**
 * Vue 3 / Vuetify 3 props for {@link MagicNavbar}, extending {@link NavbarOrganismProps}
 * with custom Vuetify toolbar elevation control.
 */
export interface MagicNavbarProps extends NavbarOrganismProps {
  /** Optional custom Vuetify elevation level when `elevated` is true. */
  elevation?: number;
}

defineOptions({ inheritAttrs: false });

const props = withDefaults(defineProps<MagicNavbarProps>(), {
  items: () => [],
  searchable: false,
  searchQuery: '',
  searchPlaceholder: 'Search...',
  themeMode: undefined,
  sticky: false,
  elevated: true,
  color: 'primary',
  size: 'md',
  userMenuItems: () => [],
  elevation: 2,
});

const emit = defineEmits<{
  /** Emitted when an enabled primary navigation item is clicked. */
  navigate: [item: MagicNavItem];
  /** Emitted when the integrated search bar query updates or submits. */
  searchChange: [query: string];
  /** Emitted when the theme mode toggle cycles through `light`, `dark`, and `system`. */
  themeModeChange: [mode: MagicThemeMode];
  /** Emitted when the notification bell button is clicked. */
  notificationClick: [];
  /** Emitted when an item inside the user avatar dropdown menu is selected. */
  userMenuSelect: [item: MenuItem];
}>();

const THEME_ICON: Readonly<Record<MagicThemeMode, string>> = {
  light: 'light_mode',
  dark: 'dark_mode',
  system: 'brightness_auto',
};

const internalSearch = ref(props.searchQuery);
watch(
  () => props.searchQuery,
  (next) => {
    internalSearch.value = next;
  },
);

const currentTheme = computed<MagicThemeMode>(() => props.themeMode ?? 'system');

function handleThemeCycle() {
  const idx = NAVBAR_THEME_MODES.indexOf(currentTheme.value);
  const next = NAVBAR_THEME_MODES[(idx + 1) % NAVBAR_THEME_MODES.length];
  props.onThemeModeChange?.(next);
  emit('themeModeChange', next);
}

function handleNavigate(item: MagicNavItem, event: MouseEvent) {
  if (item.disabled) {
    event.preventDefault();
    return;
  }
  props.onNavigate?.(item);
  emit('navigate', item);
}

function handleSearch(val: string) {
  internalSearch.value = val;
  props.onSearchChange?.(val);
  emit('searchChange', val);
}
</script>

<template>
  <v-toolbar
    v-bind="$attrs"
    :id="id"
    :data-testid="testId"
    :aria-label="ariaLabel ?? brandTitle ?? 'Navigation bar'"
    :color="mapColorIntentToVuetify(color)"
    :elevation="elevated ? elevation : 0"
    :style="sticky ? { position: 'sticky', top: 0, zIndex: 1100 } : undefined"
    tag="header"
    class="magic-navbar px-3"
  >
    <div class="d-flex align-center ga-2 me-4">
      <slot name="brand">
        <span v-if="brandTitle" class="text-h6 font-weight-bold text-no-wrap">
          {{ brandTitle }}
        </span>
      </slot>
    </div>

    <nav class="d-flex align-center ga-1 flex-wrap" aria-label="Primary">
      <template v-for="item in items" :key="item.id">
        <MagicBadge
          v-if="item.badgeCount !== undefined && item.badgeCount > 0"
          :content="item.badgeCount"
          color="error"
        >
          <MagicButton
            :label="item.label"
            :variant="item.active ? 'tonal' : 'text'"
            :color="item.active ? 'secondary' : 'neutral'"
            :disabled="item.disabled"
            size="sm"
            @click="(e: MouseEvent) => handleNavigate(item, e)"
          />
        </MagicBadge>
        <MagicButton
          v-else
          :label="item.label"
          :variant="item.active ? 'tonal' : 'text'"
          :color="item.active ? 'secondary' : 'neutral'"
          :disabled="item.disabled"
          size="sm"
          @click="(e: MouseEvent) => handleNavigate(item, e)"
        />
      </template>
    </nav>

    <v-spacer />

    <div class="d-flex align-center ga-2">
      <MagicSearchBar
        v-if="searchable"
        :query="internalSearch"
        :placeholder="searchPlaceholder"
        size="sm"
        submit-label="Go"
        @update:query="handleSearch"
        @search="handleSearch"
      />

      <MagicButton
        v-if="themeMode !== undefined || onThemeModeChange"
        kind="icon"
        variant="text"
        size="sm"
        color="neutral"
        label=""
        :leading-icon="THEME_ICON[currentTheme]"
        :aria-label="`Theme: ${currentTheme}`"
        @click="handleThemeCycle"
      />

      <MagicBadge
        v-if="notificationCount !== undefined || onNotificationClick"
        :content="notificationCount ?? 0"
        :invisible="!notificationCount"
        color="error"
      >
        <MagicButton
          kind="icon"
          variant="text"
          size="sm"
          color="neutral"
          label=""
          leading-icon="notifications"
          aria-label="Notifications"
          @click="() => { onNotificationClick?.(); emit('notificationClick'); }"
        />
      </MagicBadge>

      <MagicMenu
        v-if="userMenuItems.length > 0"
        :items="userMenuItems"
        :trigger-label="userName ?? 'Account'"
        size="sm"
        @item-click="(item) => { onUserMenuSelect?.(item); emit('userMenuSelect', item); }"
      >
        <template #trigger="{ activatorProps }">
          <button
            type="button"
            class="bg-transparent border-0 pa-0 cursor-pointer"
            v-bind="activatorProps"
            aria-label="User menu"
          >
            <MagicAvatar :name="userName ?? 'User'" :src="userAvatarSrc" size="sm" />
          </button>
        </template>
      </MagicMenu>
      <MagicAvatar v-else-if="userName || userAvatarSrc" :name="userName" :src="userAvatarSrc" size="sm" />

      <slot name="actions" />
    </div>
  </v-toolbar>
</template>
