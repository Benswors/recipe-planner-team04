<script setup lang="ts">
import Dialog from 'primevue/dialog'

const open = defineModel<boolean>('open', { default: false })

defineProps<{
  title: string
  busy?: boolean
}>()

const sections = {
  root: { class: 'ui-dialog' },
  mask: { class: 'ui-dialog__mask' },
  header: { class: 'ui-dialog__header' },
  title: { class: 'ui-dialog__title' },
  content: { class: 'ui-dialog__content' },
  footer: { class: 'ui-dialog__footer' },
  pcCloseButton: {
    root: { class: 'ui-dialog__close' },
    icon: { class: 'ui-dialog__close-icon' },
  },
}
</script>

<template>
  <Dialog
    v-model:visible="open"
    :header="title"
    modal
    block-scroll
    :draggable="false"
    :closable="!busy"
    :close-on-escape="!busy"
    :aria-busy="busy || undefined"
    :pt="sections"
  >
    <slot />
    <template
      v-if="$slots.footer"
      #footer
    >
      <slot name="footer" />
    </template>
  </Dialog>
</template>

<style lang="scss">
.ui-dialog {
  display: flex;
  flex-direction: column;
  width: min(100%, 560px);
  max-height: calc(100dvh - 40px);
  overflow: hidden;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-card);
  background: var(--color-surface);
  color: var(--color-text);
  box-shadow: 0 16px 48px rgb(26 33 22 / 15%);

  &__mask {
    position: fixed;
    inset: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 20px;
    background: rgb(26 33 22 / 35%);
  }

  &__header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 24px 24px 16px;
    gap: 16px;
  }

  &__title {
    min-width: 0;
    overflow-wrap: anywhere;
    font-family: var(--font-heading);
    font-size: 36px;
    line-height: 1.1;
  }

  &__content {
    min-height: 0;
    overflow-y: auto;
    overscroll-behavior: contain;
    padding: 0 24px 24px;
  }

  &__footer {
    display: flex;
    flex-wrap: wrap;
    justify-content: flex-end;
    padding: 0 24px 24px;
    gap: 12px;
  }

  &__close {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex: none;
    width: 36px;
    height: 36px;
    padding: 8px;
    border: 0;
    border-radius: var(--radius-pill);
    background: transparent;
    color: var(--color-text);
    cursor: pointer;
  }

  &__close-icon {
    width: 18px;
    height: 18px;
  }
}
@media (max-width: 480px) {
  .ui-dialog {
    max-height: calc(100dvh - 24px);

    &__mask { padding: 12px; }
    &__header { padding: 20px 20px 12px; }
    &__content { padding: 0 20px 20px; }
    &__footer { padding: 0 20px 20px; }
    &__title { font-size: 32px; }
    &__close { width: 44px; height: 44px; }
  }
}
</style>
