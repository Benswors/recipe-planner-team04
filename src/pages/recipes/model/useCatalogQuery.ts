import { computed, onScopeDispose, ref, shallowRef, watch } from 'vue'
import { onBeforeRouteLeave, useRoute, useRouter } from 'vue-router'
import type { RecipeFilterValues } from '@/features/filter-recipes'
import type { RecipeSort } from '@/entities/recipe'
import { readCatalogQuery } from './query'

export function useCatalogQuery() {
  const route = useRoute()
  const router = useRouter()
  const isActive = computed(() => route.name === 'recipes')
  const catalogQuery = shallowRef({ ...route.query })
  const query = computed(() => readCatalogQuery(catalogQuery.value))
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

  function changeSort(value: RecipeSort) {
    cancelSearch()
    void router.push({
      query: {
        ...route.query,
        q: search.value.trim() || undefined,
        sort: value === 'default' ? undefined : value,
        page: undefined,
      },
    })
  }

  function changePage(page: number, replace = false) {
    if (!Number.isSafeInteger(page) || page < 1) return
    cancelSearch()
    const nextPage = search.value.trim() === query.value.search ? page : 1
    const location = {
      query: {
        ...route.query,
        q: search.value.trim() || undefined,
        page: nextPage === 1 ? undefined : String(nextPage),
      },
    }
    void (replace ? router.replace(location) : router.push(location))
  }

  const sort = computed({ get: () => query.value.sort, set: changeSort })

  function resetFilters() {
    search.value = ''
    applyFilters({ tag: '', mealType: '' })
  }

  watch(search, (value) => {
    cancelSearch()
    if (!isActive.value || value.trim() === query.value.search) return
    timer = setTimeout(submitSearch, 350)
  }, { flush: 'sync' })

  watch(() => route.fullPath, () => {
    cancelSearch()
    if (!isActive.value) return
    if (JSON.stringify(route.query) !== JSON.stringify(catalogQuery.value)) {
      catalogQuery.value = { ...route.query }
    }
    search.value = query.value.search
  }, { flush: 'sync' })

  onBeforeRouteLeave(cancelSearch)
  onScopeDispose(cancelSearch)

  return { query, search, sort, isActive, submitSearch, applyFilters, resetFilters, changePage }
}
