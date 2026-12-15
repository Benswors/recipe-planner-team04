<script setup lang="ts">
import { computed } from 'vue'

const props = defineProps<{
  page: number
  pageSize: number
  total: number
  disabled?: boolean
}>()

const emit = defineEmits<{ 'update:page': [page: number] }>()
const pageCount = computed(() => Math.max(1, Math.ceil(props.total / Math.max(1, props.pageSize))))
const currentPage = computed(() => Math.min(pageCount.value, Math.max(1, props.page)))
const pages = computed(() => {
  const count = Math.min(5, pageCount.value)
  const start = Math.max(1, Math.min(currentPage.value - 2, pageCount.value - count + 1))
  return Array.from({ length: count }, (_, index) => start + index)
})

function changePage(page: number) {
  if (props.disabled || page < 1 || page > pageCount.value || page === currentPage.value) return
  emit('update:page', page)
}
</script>

<template>
  <nav
    v-if="pageCount > 1"
    class="ui-pagination"
    aria-label="Pagination"
  >
    <button
      type="button"
      class="ui-pagination__button"
      aria-label="Previous page"
      :disabled="disabled || currentPage === 1"
      @click="changePage(currentPage - 1)"
    >
      <span aria-hidden="true">‹</span>
    </button>
    <button
      v-for="number in pages"
      :key="number"
      type="button"
      class="ui-pagination__button ui-pagination__button--page"
      :class="{
        'ui-pagination__button--current': number === currentPage,
        'ui-pagination__button--near': Math.abs(number - currentPage) <= 1,
      }"
      :aria-label="'Page ' + number"
      :aria-current="number === currentPage ? 'page' : undefined"
      :disabled="disabled"
      @click="changePage(number)"
    >
      {{ number }}
    </button>
    <button
      type="button"
      class="ui-pagination__button"
      aria-label="Next page"
      :disabled="disabled || currentPage === pageCount"
      @click="changePage(currentPage + 1)"
    >
      <span aria-hidden="true">›</span>
    </button>
  </nav>
</template>

<style scoped lang="scss">
.ui-pagination {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: 8px;

  &__button {
    display: grid;
    place-items: center;
    min-width: 36px;
    height: 36px;
    padding: 4px 10px;
    border: 1px solid var(--color-border);
    border-radius: var(--radius-pill);
    background: var(--color-surface);
    color: var(--color-text);
    font: inherit;
    cursor: pointer;

    &:enabled:hover { border-color: var(--color-olive); }

    &--current {
      border-color: var(--color-olive);
      background: var(--color-olive);
      color: var(--color-surface);
    }

    &:disabled {
      opacity: 0.45;
      cursor: not-allowed;
    }
  }
}
@media (max-width: 700px) {
  .ui-pagination__button { min-width: 44px; height: 44px; }
}

@media (max-width: 480px) {
  .ui-pagination__button--page:not(.ui-pagination__button--near) { display: none; }
}
</style>
