<script setup lang="ts">
import { onErrorCaptured, ref } from 'vue';
import { MagicButton } from '../src';
import type { ShowcaseStory } from './stories';

/** One live example: a composed Storybook story with a "Show code" toggle. */
const props = defineProps<{ story: ShowcaseStory }>();

const showCode = ref(false);
const copied = ref(false);
const error = ref<string | null>(null);

// Keeps one failing example from blanking the whole detail page.
onErrorCaptured((cause) => {
  error.value = cause instanceof Error ? cause.message : String(cause);
  console.error(`Showcase example "${props.story.name}" failed to render`, cause);
  return false;
});

async function copy() {
  await navigator.clipboard.writeText(props.story.snippet);
  copied.value = true;
  window.setTimeout(() => (copied.value = false), 1600);
}
</script>

<template>
  <section :id="story.id" class="story-card" :aria-labelledby="`${story.id}-title`">
    <header class="story-card__header">
      <h3 :id="`${story.id}-title`">{{ story.name }}</h3>
      <MagicButton
        :label="showCode ? 'Hide code' : 'Show code'"
        leading-icon="code-tags"
        variant="text"
        size="sm"
        @click="showCode = !showCode"
      />
    </header>
    <div class="story-card__stage">
      <p v-if="error" role="alert" class="story-card__error">This example failed to render: {{ error }}</p>
      <component :is="story.Story" v-else v-bind="story.overrides" />
    </div>
    <div v-if="showCode" class="story-card__code">
      <MagicButton
        :label="copied ? 'Copied' : 'Copy code'"
        variant="text"
        size="xs"
        class="story-card__copy"
        @click="copy"
      />
      <pre><code>{{ story.snippet }}</code></pre>
    </div>
  </section>
</template>
