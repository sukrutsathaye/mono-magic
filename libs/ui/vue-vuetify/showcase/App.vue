<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { useTheme } from 'vuetify';
import { MagicButton, MagicSearchBar, MagicSelect } from '../src';
import {
  MAGIC_VUETIFY_PALETTES,
  MAGIC_VUETIFY_THEME_TOKENS,
  type MagicVuetifyPaletteName,
} from '../src/lib/vuetify';
import GalleryExample from './GalleryExample.vue';
import { catalog } from './catalog';

const theme = useTheme();
const selectedTheme = ref<MagicVuetifyPaletteName>('azure-blue');
const query = ref('');
const group = ref('All');
const navigation = [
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
const filtered = computed(() => {
  const search = query.value.trim().toLowerCase();
  return catalog.filter((entry) =>
    (group.value === 'All' || entry.group === group.value) &&
    `${entry.name} ${entry.description} ${entry.group}`.toLowerCase().includes(search),
  );
});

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
    <a class="skip-link" href="#main">Skip to content</a>

    <header class="masthead">
      <a class="brand" href="#overview" aria-label="Magic showcase home">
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
          <a v-for="[id, label] in navigation" :key="id" :href="`#${id}`">
            {{ label }}
          </a>
        </nav>
        <div class="rail-note">
          <strong>{{ catalog.length }} components. Eleven perspectives.</strong>
          <p>Real components, local interactions, and production theme tokens.</p>
        </div>
      </aside>

      <main id="main">
        <section id="overview" class="hero">
          <p class="eyebrow">ONE SYSTEM. EVERY EXPRESSION.</p>
          <h1>Make it feel<br /><span class="text-primary">like your product.</span></h1>
          <p class="hero-copy">
            Explore the Vue + Vuetify design system. Switch themes, try the
            components, and take the patterns into your next workspace.
          </p>
          <a class="primary-link" href="#components">
            Explore {{ catalog.length }} components <span aria-hidden="true">↗</span>
          </a>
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

        <section id="colors" class="foundation">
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

        <section id="typography" class="foundation">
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

        <section id="icons" class="foundation">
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

        <section id="components" class="foundation">
          <p class="eyebrow">04 / LIVE LIBRARY</p>
          <h2>Built to be tried.</h2>
          <p class="section-copy">
            Every exported component, with realistic states and compact usage.
            All actions are local demonstrations.
          </p>

          <div class="gallery-controls">
            <MagicSearchBar
              v-model="query"
              label="Search components"
              placeholder="Try button, navigation, or feedback"
              submit-label="Find"
            />
            <div class="group-filters" role="group" aria-label="Component category">
              <MagicButton
                v-for="category in ['All', 'Atoms', 'Molecules', 'Organisms']"
                :key="category"
                :label="category"
                :variant="group === category ? 'filled' : 'text'"
                :aria-pressed="group === category"
                size="sm"
                @click="group = category"
              />
            </div>
            <p role="status" class="result-count">
              {{ filtered.length }} of {{ catalog.length }} components
            </p>
          </div>

          <div v-if="!filtered.length" class="empty-state">
            <h3>No matching components</h3>
            <p>Try a shorter name or choose another category.</p>
            <MagicButton label="Clear filters" @click="query = ''; group = 'All'" />
          </div>

          <article
            v-for="entry in filtered"
            :id="entry.name"
            :key="entry.name"
            class="gallery-entry"
          >
            <header class="entry-header">
              <div>
                <p class="eyebrow">{{ entry.group }}</p>
                <h3><a :href="`#${entry.name}`">{{ entry.name }}</a></h3>
                <p>{{ entry.description }}</p>
              </div>
              <span class="example-count">{{ entry.examples.length }} examples</span>
            </header>
            <div class="examples-grid">
              <GalleryExample
                v-for="sample in entry.examples"
                :key="sample.title"
                :entry="entry"
                :sample="sample"
              />
            </div>
          </article>
        </section>

        <footer class="footer">
          Magic / Vue + Vuetify · Standalone showcase · No backend connections
          <a href="#overview">Back to top ↑</a>
        </footer>
      </main>
    </div>
  </v-app>
</template>
