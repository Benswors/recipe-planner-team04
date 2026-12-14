import type { LocationQuery } from 'vue-router'
import { RECIPE_PAGE_SIZE, RECIPE_SORT_OPTIONS } from '@/entities/recipe'

function readText(value: LocationQuery[string]) {
  return typeof value === 'string' ? value.trim().slice(0, 200) : ''
}

export function readCatalogQuery(query: LocationQuery) {
  const rawPage = typeof query.page === 'string' ? query.page : ''
  const page = /^\d+$/.test(rawPage) ? Number(rawPage) : 1
  const validPage = Number.isSafeInteger(page) && page > 0 &&
    Number.isSafeInteger((page - 1) * RECIPE_PAGE_SIZE)
  const sort = RECIPE_SORT_OPTIONS.find((option) => option.value === query.sort)
    ?? RECIPE_SORT_OPTIONS[0]

  return {
    search: readText(query.q),
    tag: readText(query.tag),
    mealType: readText(query.mealType),
    sort: sort.value,
    ...('sortBy' in sort ? { sortBy: sort.sortBy, order: sort.order } : {}),
    page: validPage ? page : 1,
  }
}
