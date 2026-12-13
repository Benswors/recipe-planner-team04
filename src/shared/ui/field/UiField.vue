<script setup lang="ts">
import { computed } from 'vue'

const props = defineProps<{
  id: string
  label: string
  error?: string
  hint?: string
  required?: boolean
}>()

const descriptionId = computed(() => {
  if (props.error) return props.id + '-error'
  if (props.hint) return props.id + '-hint'
  return undefined
})
</script>

<template>
  <div class="ui-field">
    <label
      class="ui-field__label"
      :for="id"
    >
      {{ label }}<span
        v-if="required"
        aria-hidden="true"
      > *</span>
    </label>
    <slot
      :input-id="id"
      :described-by="descriptionId"
      :invalid="Boolean(error)"
      :required="required"
    />
    <p
      v-if="error"
      :id="id + '-error'"
      class="ui-field__error"
      role="alert"
    >
      {{ error }}
    </p>
    <p
      v-else-if="hint"
      :id="id + '-hint'"
      class="ui-field__hint"
    >
      {{ hint }}
    </p>
  </div>
</template>

<style scoped lang="scss">
.ui-field {
  display: grid;
  gap: 6px;

  &__label { font-weight: 600; }

  &__error,
  &__hint {
    margin: 0;
    font-size: 15px;
    line-height: 1.4;
  }

  &__error { color: var(--color-error); }
  &__hint { color: var(--color-muted); }
}
</style>
