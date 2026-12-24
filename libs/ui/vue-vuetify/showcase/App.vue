<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { useTheme } from 'vuetify';
import { MagicSelect } from '../src';
import {
  MAGIC_VUETIFY_PALETTES,
  MAGIC_VUETIFY_THEME_TOKENS,
  type MagicVuetifyPaletteName,
} from '../src/lib/vuetify';
import ComponentsView from './ComponentsView.vue';
import { showcaseHref, useShowcaseLocation, type Page } from './navigation';
import { SHOWCASE_ENTRIES, SHOWCASE_EXAMPLE_COUNT } from './stories';

const theme = useTheme();
const selectedTheme = ref<MagicVuetifyPaletteName>('azure-blue');
const location = useShowcaseLocation();
const navigation: [Page, string][] = [
  ['overview', 'Overview'],
  ['colors', 'Semantic colors'],
  ['typography', 'Typography'],
  ['icons', 'Iconography'],
  ['components', 'Components'],
];

const themes = Object.entries(MAGIC_VUETIFY_THEME_TOKENS).map(([value, tokens]) => ({
  value,
  label: tokens.displayName,
}));

const tokens = computed(() => MAGIC_VUETIFY_THEME_TOKENS[selectedTheme.value]);
const palette = computed(() => MAGIC_VUETIFY_PALETTES[selectedTheme.value]);
const colors = computed(() =>
  Object.entries(palette.value.colors ?? {}).filter(([name]) =>
    [
      'primary', 'secondary', 'tertiary', 'success', 'warning',
      'error', 'neutral', 'background', 'surface',
    ].includes(name),
  ),
);
/** Moves focus to the main region without touching the routing hash. */
function skipToMain() {
  document.getElementById('main')?.focus();
}

watch(selectedTheme, (name) => {
  theme.change(name);
}, { immediate: true });

const icons = [
  ['view-dashboard-outline', 'Dashboard'],
  ['folder-outline', 'Projects'],
  ['account-group-outline', 'Team'],
  ['bell-outline', 'Notifications'],
  ['cog-outline', 'Settings'],
  ['check-circle-outline', 'Success'],
  ['alert-outline', 'Warning'],
  ['magnify', 'Search'],
];
</script>

<template>
  <v-app>
    <a class="skip-link" href="#main" @click.prevent="skipToMain">Skip to content</a>

    <header class="masthead">
      <a class="brand" :href="showcaseHref('overview')" aria-label="Magic showcase home">
        <span class="brand-mark" aria-hidden="true">M</span>
        <span>magic<span class="brand-dot">.</span></span>
      </a>
      <span class="package-label">VUE + VUETIFY / MATERIAL 3</span>
      <div class="theme-picker">
        <MagicSelect
          v-model="selectedTheme"
          label="Theme"
          :options="themes"
          size="sm"
          hide-details
        />
      </div>
    </header>

    <div class="workspace">
      <aside class="rail">
        <p class="eyebrow">DESIGN EXPLORER</p>
        <nav aria-label="Showcase sections">
          <a v-for="[id, label] in navigation" :key="id" :href="showcaseHref(id)" :aria-current="location.page === id ? 'page' : undefined">
            {{ label }}
          </a>
        </nav>
        <div class="rail-note">
          <strong>{{ SHOWCASE_ENTRIES.length }} components. {{ SHOWCASE_EXAMPLE_COUNT }} live examples. {{ themes.length }} themes.</strong>
          <p>Real components, local interactions, and production theme tokens.</p>
        </div>
      </aside>

      <main id="main" tabindex="-1">
        <section v-if="location.page === 'overview'" id="overview" class="hero">
          <p class="eyebrow">ONE SYSTEM. EVERY EXPRESSION.</p>
          <h1>Make it feel<br /><span class="text-primary">like your product.</span></h1>
          <p class="hero-copy">
            Explore the Vue + Vuetify design system. Switch themes, try the
            components, and take the patterns into your next workspace.
          </p>
          <a class="primary-link" :href="showcaseHref('components')">
            Explore {{ SHOWCASE_ENTRIES.length }} components <span aria-hidden="true">↗</span>
          </a>
          <dl class="stat-row">
            <div><dt>Components</dt><dd>{{ SHOWCASE_ENTRIES.length }}</dd></div>
            <div><dt>Live examples</dt><dd>{{ SHOWCASE_EXAMPLE_COUNT }}</dd></div>
            <div><dt>Themes</dt><dd>{{ themes.length }}</dd></div>
          </dl>
          <div class="theme-cards" role="list" aria-label="Themes">
            <button
              v-for="option in themes"
              :key="option.value"
              type="button"
              role="listitem"
              class="theme-card"
              :aria-pressed="selectedTheme === option.value"
              @click="selectedTheme = option.value as MagicVuetifyPaletteName"
            >
              <span class="theme-card__swatches" aria-hidden="true">
                <span
                  v-for="role in ['primary', 'secondary', 'tertiary', 'surface']"
                  :key="role"
                  :style="{ backgroundColor: String(MAGIC_VUETIFY_PALETTES[option.value as MagicVuetifyPaletteName].colors?.[role] ?? 'transparent') }"
                />
              </span>
              <strong>{{ option.label }}</strong>
            </button>
          </div>
          <div class="theme-description">
            <p class="eyebrow">NOW EXPLORING / {{ tokens.displayName }}</p>
            <p>{{ tokens.description }}</p>
            <div class="token-row">
              <span>{{ tokens.radius }}px radius</span>
              <span>{{ tokens.iconStyle }} icon preference</span>
              <span>{{ palette.dark ? 'Dark' : 'Light' }} canvas</span>
            </div>
          </div>
        </section>

        <section v-else-if="location.page === 'colors'" id="colors" class="foundation">
          <p class="eyebrow">01 / FOUNDATIONS</p>
          <h2>Color with purpose.</h2>
          <p class="section-copy">
            Semantic roles stay consistent while their values adapt to the selected theme.
          </p>
          <div class="swatch-grid">
            <article v-for="[name, value] in colors" :key="name" class="swatch-card">
              <div class="swatch" :style="{ backgroundColor: value }" />
              <strong>{{ name }}</strong>
              <code>{{ value }}</code>
            </article>
          </div>
        </section>

        <section v-else-if="location.page === 'typography'" id="typography" class="foundation">
          <p class="eyebrow">02 / FOUNDATIONS</p>
          <h2>A voice, not just a font.</h2>
          <div class="type-specimen">
            <h3 class="display-specimen">Designed for the details.</h3>
            <p class="lead-specimen">Clear hierarchy. Comfortable reading. Confident actions.</p>
            <p>
              Body copy brings clarity to complex workflows, from the first
              invitation to the final delivery.
            </p>
            <p class="eyebrow">LABEL / CAPTION / 0123456789</p>
          </div>
          <dl class="font-tokens">
            <dt>Display stack</dt><dd>{{ tokens.displayFontFamily }}</dd>
            <dt>Body stack</dt><dd>{{ tokens.bodyFontFamily }}</dd>
          </dl>
          <p class="section-copy">
            This standalone demo uses local fallback fonts; named typefaces must
            be supplied by a host application if desired.
          </p>
        </section>

        <section v-else-if="location.page === 'icons'" id="icons" class="foundation">
          <p class="eyebrow">03 / FOUNDATIONS</p>
          <h2>Small signals. Clear meaning.</h2>
          <p class="section-copy">
            The library renders Material Design Icons via MDI. The theme’s
            “{{ tokens.iconStyle }}” preference is advisory, not a different loaded icon set.
          </p>
          <div class="icon-grid">
            <figure v-for="[icon, label] in icons" :key="icon">
              <v-icon :icon="`mdi-${icon}`" size="28" color="primary" aria-hidden="true" />
              <figcaption>{{ label }}<code>mdi-{{ icon }}</code></figcaption>
            </figure>
          </div>
        </section>

        <ComponentsView v-else :component-id="location.componentId" />

        <footer class="footer">
          Magic / Vue + Vuetify · Standalone showcase · No backend connections
          <a :href="showcaseHref('overview')">Overview ↑</a>
        </footer>
      </main>
    </div>
  </v-app>
</template>
