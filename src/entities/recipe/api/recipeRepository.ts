import { http } from '@/shared/api'
import type { Recipe, RecipePage } from '../model/types'
import { mapRecipe } from './mapRecipe'
import type { RecipeDto, RecipeListDto } from './types'

export interface RecipeRequestOptions {
  signal?: AbortSignal
}

export interface RecipeListOptions extends RecipeRequestOptions {
  limit?: number
  offset?: number
}

async function getList(options: RecipeListOptions = {}): Promise<RecipePage> {
  const { limit = 12, offset = 0, signal } = options

  if (
    !Number.isSafeInteger(limit) || limit < 0 ||
    !Number.isSafeInteger(offset) || offset < 0
  ) {
    throw new RangeError('Recipe limit and offset must be non-negative integers')
  }

  const data = await http.get<RecipeListDto>('/recipes', {
    params: { limit, skip: offset },
    signal,
  })

  return {
    items: data.recipes.map(mapRecipe),
    total: data.total,
    limit: data.limit,
    offset: data.skip,
  }
}

async function getById(
  id: number,
  options: RecipeRequestOptions = {},
): Promise<Recipe> {
  if (!Number.isSafeInteger(id) || id <= 0) {
    throw new RangeError('Recipe ID must be a positive integer')
  }

  const data = await http.get<RecipeDto>(`/recipes/${id}`, options)
  return mapRecipe(data)
}

export const recipeRepository = { getList, getById }
