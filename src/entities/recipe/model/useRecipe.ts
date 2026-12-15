import { onScopeDispose, ref, shallowRef, toValue, watch } from 'vue'
import type { MaybeRefOrGetter } from 'vue'
import { HttpError } from '@/shared/api'
import { recipeRepository } from '../api/recipeRepository'
import type { Recipe } from './types'

export function useRecipe(id: MaybeRefOrGetter<string | undefined>) {
  const data = shallowRef<Recipe | null>(null)
  const loading = ref(false)
  const error = ref('')
  const notFound = ref(false)
  let controller: AbortController | undefined

  async function refresh() {
    controller?.abort()
    const request = new AbortController()
    controller = request
    data.value = null
    error.value = ''
    notFound.value = false
    loading.value = false

    const value = toValue(id)
    const recipeId = Number(value)
    if (!value || !/^\d+$/.test(value) || !Number.isSafeInteger(recipeId) || recipeId <= 0) {
      notFound.value = true
      return
    }

    loading.value = true
    try {
      const recipe = await recipeRepository.getById(recipeId, { signal: request.signal })
      if (!request.signal.aborted) data.value = recipe
    } catch (reason) {
      if (!request.signal.aborted) {
        if (reason instanceof HttpError && reason.status === 404) {
          notFound.value = true
        } else {
          error.value = 'We could not load this recipe. Please try again.'
        }
      }
    } finally {
      if (controller === request) loading.value = false
    }
  }

  watch(() => toValue(id), () => { void refresh() }, { immediate: true })
  onScopeDispose(() => controller?.abort())

  return { data, loading, error, notFound, refresh }
}
