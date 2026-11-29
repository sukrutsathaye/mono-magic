<script setup lang="ts">
defineOptions({ inheritAttrs: false });

export interface MagicAccordionProps {
  label?: string;
  disabled?: boolean;
  loading?: boolean;
}

withDefaults(defineProps<MagicAccordionProps>(), {
  label: 'MagicAccordion',
  disabled: false,
  loading: false,
});
</script>

<template>
  <div v-bind="$attrs" :aria-disabled="disabled || undefined" :aria-busy="loading || undefined">
    <slot>{{ label }}</slot>
  </div>
</template>
