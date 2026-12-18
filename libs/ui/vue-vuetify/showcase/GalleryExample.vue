<script setup lang="ts">
import { computed, ref } from 'vue';
import { MagicButton, MagicTextInput } from '../src';
import { snippet, type Example, type GalleryEntry } from './catalog';

const props = defineProps<{
  entry: GalleryEntry;
  sample: Example;
}>();

const open = ref(false);
const revision = ref(0);
const feedback = ref('');
const copied = ref(false);
const code = computed(() => snippet(props.entry.name, props.sample));
const overlay = computed(() =>
  ['MagicDialog', 'MagicToast'].includes(props.entry.name),
);

function report() {
  feedback.value = 'Demo interaction received. No data was sent.';
  if (props.entry.name === 'MagicDialog') open.value = false;
}

function reset() {
  open.value = false;
  feedback.value = '';
  revision.value += 1;
}

async function copy() {
  try {
    await navigator.clipboard.writeText(code.value);
    copied.value = true;
  } catch {
    feedback.value = 'Clipboard unavailable. Select and copy the snippet below.';
  }
}
</script>

<template>
  <section class="example">
    <div class="example-heading">
      <h3>{{ sample.title }}</h3>
      <MagicButton label="Reset" variant="text" size="xs" @click="reset" />
    </div>

    <div class="example-stage">
      <MagicButton
        v-if="overlay"
        :label="entry.name === 'MagicDialog' ? 'Open dialog' : 'Show notification'"
        variant="outlined"
        @click="open = true"
      />
      <component
        :is="entry.component"
        v-if="overlay"
        :key="revision"
        v-model="open"
        v-bind="sample.props"
        @action-click="report"
      />
      <component
        :is="entry.component"
        v-else-if="entry.name === 'MagicFormField'"
        :key="revision"
        v-bind="sample.props"
      >
        <MagicTextInput label="Workspace slug" aria-label="Workspace slug" placeholder="atlas-team" />
      </component>
      <component
        :is="entry.component"
        v-else
        :key="revision"
        v-bind="sample.props"
        @click="report"
        @change="report"
        @submit="report"
        @search="report"
        @action-click="report"
        @navigate="report"
        @select-item="report"
      />
    </div>

    <p v-if="feedback" class="feedback" role="status">{{ feedback }}</p>
    <details>
      <summary>Usage</summary>
      <div class="snippet-toolbar">
        <MagicButton
          :label="copied ? 'Copied' : 'Copy snippet'"
          variant="text"
          size="xs"
          @click="copy"
        />
      </div>
      <pre><code>{{ code }}</code></pre>
    </details>
  </section>
</template>
