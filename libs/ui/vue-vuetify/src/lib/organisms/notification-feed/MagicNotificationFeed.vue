<script setup lang="ts">
defineOptions({ inheritAttrs: false });

export interface MagicNotificationFeedProps {
  label?: string;
  disabled?: boolean;
  loading?: boolean;
}

withDefaults(defineProps<MagicNotificationFeedProps>(), {
  label: 'MagicNotificationFeed',
  disabled: false,
  loading: false,
});
</script>

<template>
  <div v-bind="$attrs" :aria-disabled="disabled || undefined" :aria-busy="loading || undefined">
    <slot>{{ label }}</slot>
  </div>
</template>
