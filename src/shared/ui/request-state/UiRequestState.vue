<script setup lang="ts">
import UiButton from '../button/UiButton.vue'

withDefaults(defineProps<{
  status: 'loading' | 'empty' | 'error'
  title?: string
  description?: string
  retryLabel?: string
}>(), { title: '', description: '', retryLabel: 'Try again' })

const emit = defineEmits<{ retry: [] }>()
const titles = {
  loading: 'Loading…',
  empty: 'Nothing here yet',
  error: 'Could not load data',
}
</script>

<template>
  <section
    class="ui-request-state"
    role="status"
    aria-live="polite"
    :aria-busy="status === 'loading'"
  >
    <h2 class="ui-request-state__title">
      {{ title || titles[status] }}
    </h2>
    <p
      v-if="description"
      class="ui-request-state__description"
    >
      {{ description }}
    </p>
    <slot />
    <UiButton
      v-if="status === 'error'"
      :label="retryLabel"
      @click="emit('retry')"
    />
  </section>
</template>

<style scoped lang="scss">
.ui-request-state {
  display: grid;
  justify-items: center;
  padding: 56px 24px;
  gap: 20px;
  text-align: center;

  &__title {
    margin: 0;
    font-size: clamp(30px, 4vw, 40px);
  }

  &__description {
    max-width: 44ch;
    margin: 0;
    color: var(--color-muted);
  }
}
</style>
