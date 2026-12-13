<script setup lang="ts">
withDefaults(defineProps<{
  message: string
  tone?: 'success' | 'error'
  dismissible?: boolean
}>(), { tone: 'success', dismissible: false })

const emit = defineEmits<{ dismiss: [] }>()
</script>

<template>
  <div
    class="ui-notice"
    :class="'ui-notice--' + tone"
    :role="tone === 'error' ? 'alert' : 'status'"
  >
    <span>{{ message }}</span>
    <button
      v-if="dismissible"
      type="button"
      class="ui-notice__close"
      aria-label="Dismiss notification"
      @click="emit('dismiss')"
    >
      <span aria-hidden="true">×</span>
    </button>
  </div>
</template>

<style scoped lang="scss">
.ui-notice {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 14px 20px;
  gap: 16px;
  border: 1px solid var(--color-accent);
  border-radius: 16px;
  background: var(--color-surface);
  color: var(--color-olive);

  &--error {
    border-color: var(--color-error);
    background: var(--color-error-surface);
    color: var(--color-error);
  }

  &__close {
    display: grid;
    place-items: center;
    flex: none;
    width: 30px;
    height: 30px;
    padding: 0;
    border: 0;
    border-radius: var(--radius-pill);
    background: transparent;
    color: inherit;
    font: inherit;
    font-size: 26px;
    cursor: pointer;
  }
}
</style>
