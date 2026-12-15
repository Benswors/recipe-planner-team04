<script setup lang="ts">
import Button from 'primevue/button'

withDefaults(defineProps<{
  label?: string
  variant?: 'primary' | 'secondary' | 'danger'
  type?: 'button' | 'submit' | 'reset'
  disabled?: boolean
  loading?: boolean
}>(), {
  label: '',
  variant: 'primary',
  type: 'button',
  disabled: false,
  loading: false,
})

const emit = defineEmits<{ click: [event: MouseEvent] }>()
</script>

<template>
  <Button
    class="ui-button"
    :class="'ui-button--' + variant"
    :type="type"
    :disabled="disabled || loading"
    :loading="loading"
    :aria-busy="loading || undefined"
    @click="emit('click', $event)"
  >
    <span
      v-if="loading"
      class="ui-button__spinner"
      aria-hidden="true"
    />
    <slot>{{ label }}</slot>
  </Button>
</template>

<style scoped lang="scss">
.ui-button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: 42px;
  padding: 8px 24px;
  gap: 8px;
  border: 1px solid transparent;
  border-radius: var(--radius-pill);
  color: var(--color-text);
  font: inherit;
  font-weight: 600;
  line-height: 1.3;
  cursor: pointer;

  &--primary {
    background: var(--color-accent);

    &:enabled:hover {
      background: var(--color-accent-hover);
    }
  }

  &--secondary {
    border-color: var(--color-olive);
    background: transparent;
    color: var(--color-olive);

    &:enabled:hover {
      background: var(--color-surface);
    }
  }

  &--danger {
    border-color: var(--color-error);
    background: var(--color-error-surface);
    color: var(--color-error);

    &:enabled:hover {
      background: var(--color-error);
      color: var(--color-surface);
    }
  }

  &:disabled {
    border-color: var(--color-border);
    background: var(--color-border);
    color: var(--color-muted);
    cursor: not-allowed;
  }

  &__spinner {
    width: 16px;
    height: 16px;
    border: 2px solid currentColor;
    border-right-color: transparent;
    border-radius: 50%;
    animation: ui-button-spin 700ms linear infinite;
  }
}

@keyframes ui-button-spin {
  to { transform: rotate(360deg); }
}

@media (prefers-reduced-motion: reduce) {
  .ui-button__spinner { animation: none; }
}
@media (max-width: 700px) {
  .ui-button { min-height: 44px; }
}
</style>
