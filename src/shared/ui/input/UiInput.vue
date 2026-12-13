<script setup lang="ts">
import InputText from 'primevue/inputtext'

const model = defineModel<string>({ default: '' })

defineProps<{
  id: string
  invalid?: boolean
  disabled?: boolean
}>()
</script>

<template>
  <InputText
    :id="id"
    v-model="model"
    class="ui-input"
    :invalid="invalid"
    :disabled="disabled"
    :aria-invalid="invalid || undefined"
  />
</template>

<style scoped lang="scss">
.ui-input {
  width: 100%;
  min-width: 0;
  min-height: 44px;
  padding: 8px 18px;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-pill);
  background: var(--color-surface);
  color: var(--color-text);
  font: inherit;

  &::placeholder { color: var(--color-muted); }
  &[aria-invalid='true'] { border-color: var(--color-error); }

  &:disabled {
    background: var(--color-background);
    color: var(--color-muted);
    cursor: not-allowed;
  }
}
</style>
