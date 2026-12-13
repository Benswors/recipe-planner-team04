import { http } from '@/shared/api'
import type { RecipeTag } from '../model/types'

export interface RecipeTagRequestOptions {
  signal?: AbortSignal
}

async function getAll(
  options: RecipeTagRequestOptions = {},
): Promise<RecipeTag[]> {
  const names = await http.get<string[]>('/recipes/tags', options)
  return names.map((name) => ({ name }))
}

export const recipeTagRepository = { getAll }
