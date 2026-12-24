<script setup lang="ts">
import { computed, ref } from 'vue';
import { MagicTextInput } from '../src';
import { showcaseHref } from './navigation';
import StoryExample from './StoryExample.vue';
import { SHOWCASE_ENTRIES, SHOWCASE_EXAMPLE_COUNT, TIER_ORDER, type ShowcaseEntry } from './stories';

/** The components grid, or one component's detail page when `componentId` is set. */
const props = defineProps<{ componentId?: string }>();

const query = ref('');
const entry = computed(() => SHOWCASE_ENTRIES.find((item) => item.id === props.componentId));

/**
 * Returns whether a component matches the search query.
 *
 * @param item - The catalog entry.
 * @returns True when the name, tier or a story name matches.
 */
function matches(item: ShowcaseEntry): boolean {
  const normalized = query.value.trim().toLowerCase().replace(/^magic/, '');
  if (!normalized) return true;
  return [item.name.replace(/^Magic/, ''), item.tier, ...item.stories.map((story) => story.name)]
    .some((text) => text.toLowerCase().includes(normalized));
}

const visible = computed(() => SHOWCASE_ENTRIES.filter(matches));
const groups = computed(() =>
  TIER_ORDER.map((tier) => ({ tier, items: visible.value.filter((item) => item.tier === tier) }))
    .filter((group) => group.items.length > 0),
);
</script>

<template>
  <section v-if="entry" class="foundation component-detail">
    <a class="back-link" :href="showcaseHref('components')">← All components</a>
    <p class="eyebrow">{{ entry.tier }} / {{ entry.stories.length }} EXAMPLES</p>
    <h2 class="component-detail__name">{{ entry.name }}</h2>
    <p class="section-copy">{{ entry.description }}</p>
    <div class="story-list">
      <StoryExample v-for="story in entry.stories" :key="story.id" :story="story" />
    </div>
  </section>

  <section v-else class="foundation">
    <p class="eyebrow">04 / LIVE LIBRARY · {{ SHOWCASE_ENTRIES.length }} COMPONENTS · {{ SHOWCASE_EXAMPLE_COUNT }} LIVE EXAMPLES</p>
    <h2>Every component, live.</h2>
    <p class="section-copy">
      Each card opens the component with every example from its Storybook stories,
      rendered live in the active theme, with the code to reproduce it.
    </p>
    <div class="gallery-controls">
      <MagicTextInput
        v-model="query"
        type="search"
        label="Search components"
        placeholder="Search components or examples"
      />
      <p role="status" class="result-count">{{ visible.length }} of {{ SHOWCASE_ENTRIES.length }} components</p>
    </div>
    <div v-if="!visible.length" class="empty-state">
      <h3>No matching components</h3>
      <p>Try “button”, “field”, or “table”.</p>
    </div>
    <div v-for="group in groups" :key="group.tier" class="tier-group">
      <h3 class="tier-title">{{ group.tier }} <span>{{ group.items.length }} components</span></h3>
      <div class="component-grid">
        <a
          v-for="item in group.items"
          :key="item.id"
          class="component-card"
          :href="showcaseHref('components', item.id)"
        >
          <span class="component-card__head">
            <strong>{{ item.name }}</strong>
            <span class="example-count">{{ item.stories.length }} examples</span>
          </span>
          <span class="component-card__copy">{{ item.description }}</span>
        </a>
      </div>
    </div>
  </section>
</template>
