import { computed, onScopeDispose, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import type { RecipeFilterValues } from '@/features/filter-recipes'
import { readCatalogQuery } from './query'

export function useCatalogQuery() {
  const route = useRoute()
  const router = useRouter()
  const query = computed(() => readCatalogQuery(route.query))
  const search = ref(query.value.search)
  let timer: ReturnType<typeof setTimeout> | undefined

  function cancelSearch() {
    clearTimeout(timer)
    timer = undefined
  }

  function applyFilters(filters: RecipeFilterValues) {
    cancelSearch()
    void router.push({
      query: {
        ...route.query,
        q: search.value.trim() || undefined,
        tag: filters.tag || undefined,
        mealType: filters.mealType || undefined,
        page: undefined,
      },
    })
  }

  function submitSearch() {
    applyFilters({ tag: query.value.tag, mealType: query.value.mealType })
  }

  function resetFilters() {
    search.value = ''
    applyFilters({ tag: '', mealType: '' })
  }

  watch(search, (value) => {
    cancelSearch()
    if (value.trim() === query.value.search) return
    timer = setTimeout(submitSearch, 350)
  }, { flush: 'sync' })

  watch(() => route.fullPath, () => {
    cancelSearch()
    search.value = query.value.search
  }, { flush: 'sync' })

  onScopeDispose(cancelSearch)

  return { query, search, submitSearch, applyFilters, resetFilters }
}
