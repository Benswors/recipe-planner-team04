import { onScopeDispose, ref, shallowRef } from 'vue'
import { recipeTagRepository } from '../api/recipeTagRepository'
import type { RecipeTag } from './types'

export function useRecipeTags() {
  const tags = shallowRef<RecipeTag[]>([])
  const loading = ref(false)
  const error = ref('')
  let controller: AbortController | undefined

  async function refresh() {
    controller?.abort()
    const request = new AbortController()
    controller = request
    loading.value = true
    error.value = ''

    try {
      const result = await recipeTagRepository.getAll({ signal: request.signal })
      if (!request.signal.aborted) tags.value = result
    } catch {
      if (!request.signal.aborted) error.value = 'Recipe tags could not be loaded.'
    } finally {
      if (controller === request) loading.value = false
    }
  }

  void refresh()
  onScopeDispose(() => controller?.abort())

  return { tags, loading, error, refresh }
}
