import { onScopeDispose, ref, shallowRef, toValue, watch } from 'vue'
import type { MaybeRefOrGetter } from 'vue'
import { HttpError } from '@/shared/api'
import { recipeRepository } from '../api/recipeRepository'
import type { Recipe } from './types'

export function useSavedRecipes(ids: MaybeRefOrGetter<number[]>) {
  const data = shallowRef<Recipe[]>([])
  const loading = ref(false)
  const error = ref('')
  const missingIds = ref<number[]>([])
  const cache = new Map<number, Recipe>()
  let controller: AbortController | undefined

  async function load(force = false) {
    controller?.abort()
    const request = new AbortController()
    controller = request
    const recipeIds = [...toValue(ids)]
    error.value = ''
    missingIds.value = []
    data.value = recipeIds.flatMap((id) => cache.get(id) ?? [])
    loading.value = recipeIds.some((id) => force || !cache.has(id))

    const results = await Promise.allSettled(recipeIds.map((id) => {
      const cached = cache.get(id)
      return !force && cached
        ? Promise.resolve(cached)
        : recipeRepository.getById(id, { signal: request.signal })
    }))
    if (request.signal.aborted) return

    const recipes: Recipe[] = []
    const missing: number[] = []
    let failed = false

    results.forEach((result, index) => {
      if (result.status === 'fulfilled') {
        recipes.push(result.value)
        cache.set(result.value.id, result.value)
      } else if (result.reason instanceof HttpError && result.reason.status === 404) {
        missing.push(recipeIds[index]!)
        cache.delete(recipeIds[index]!)
      } else {
        failed = true
      }
    })

    data.value = recipes
    missingIds.value = missing
    error.value = failed ? 'Some saved recipes could not be loaded. Please try again.' : ''
    loading.value = false
  }

  function refresh() {
    return load(true)
  }

  watch(() => [...toValue(ids)], () => { void load() }, { immediate: true })
  onScopeDispose(() => controller?.abort())

  return { data, loading, error, missingIds, refresh }
}
