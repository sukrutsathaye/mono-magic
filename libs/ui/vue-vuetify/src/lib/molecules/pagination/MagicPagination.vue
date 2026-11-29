<script setup lang="ts">
defineOptions({ inheritAttrs: false });

export interface MagicPaginationProps {
  label?: string;
  disabled?: boolean;
  loading?: boolean;
}

withDefaults(defineProps<MagicPaginationProps>(), {
  label: 'MagicPagination',
  disabled: false,
  loading: false,
});
</script>

<template>
  <div v-bind="$attrs" :aria-disabled="disabled || undefined" :aria-busy="loading || undefined">
    <slot>{{ label }}</slot>
  </div>
</template>
