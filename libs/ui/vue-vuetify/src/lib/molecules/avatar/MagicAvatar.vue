<script setup lang="ts">
defineOptions({ inheritAttrs: false });

export interface MagicAvatarProps {
  label?: string;
  disabled?: boolean;
  loading?: boolean;
}

withDefaults(defineProps<MagicAvatarProps>(), {
  label: 'MagicAvatar',
  disabled: false,
  loading: false,
});
</script>

<template>
  <div v-bind="$attrs" :aria-disabled="disabled || undefined" :aria-busy="loading || undefined">
    <slot>{{ label }}</slot>
  </div>
</template>
