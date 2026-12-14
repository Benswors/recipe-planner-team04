import { onScopeDispose, ref, shallowRef, toValue, watch } from 'vue'
import type { MaybeRefOrGetter } from 'vue'
import { recipeRepository } from '../api/recipeRepository'
import type { RecipeListOptions } from '../api/recipeRepository'
import type { RecipePage } from './types'

export function useRecipes(options: MaybeRefOrGetter<RecipeListOptions>) {
  const data = shallowRef<RecipePage | null>(null)
  const loading = ref(false)
  const error = ref('')
  let controller: AbortController | undefined

  async function refresh() {
    controller?.abort()
    const request = new AbortController()
    controller = request
    loading.value = true
    error.value = ''
    data.value = null

    try {
      const result = await recipeRepository.getList({
        ...toValue(options),
        signal: request.signal,
      })
      if (!request.signal.aborted) data.value = result
    } catch {
      if (!request.signal.aborted) {
        error.value = 'We could not load the recipes. Please try again.'
      }
    } finally {
      if (controller === request) loading.value = false
    }
  }

  watch(() => toValue(options), () => { void refresh() }, { immediate: true })
  onScopeDispose(() => controller?.abort())

  return { data, loading, error, refresh }
}
