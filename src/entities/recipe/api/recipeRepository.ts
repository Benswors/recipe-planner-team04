import { http } from '@/shared/api'
import { normalizeRecipeMealType } from '../model/catalog'
import type { Recipe, RecipePage } from '../model/types'
import { mapRecipe } from './mapRecipe'
import type { RecipeDto, RecipeListDto } from './types'

export interface RecipeRequestOptions {
  signal?: AbortSignal
}

export interface RecipeListOptions extends RecipeRequestOptions {
  limit?: number
  offset?: number
  search?: string
  tag?: string
  mealType?: string
  sortBy?: 'name' | 'rating'
  order?: 'asc' | 'desc'
}

async function getList(options: RecipeListOptions = {}): Promise<RecipePage> {
  const { limit = 12, offset = 0, signal, sortBy, order } = options
  const search = options.search?.trim()
  const tag = options.tag?.trim().toLowerCase()
  const mealType = options.mealType
    ? normalizeRecipeMealType(options.mealType.trim()).toLowerCase()
    : ''
  const filterLocally = Boolean(tag || mealType)

  if (
    !Number.isSafeInteger(limit) || limit < 0 ||
    !Number.isSafeInteger(offset) || offset < 0
  ) {
    throw new RangeError('Recipe limit and offset must be non-negative integers')
  }

  const data = await http.get<RecipeListDto>(search ? '/recipes/search' : '/recipes', {
    params: {
      limit: filterLocally ? 0 : limit,
      skip: filterLocally ? 0 : offset,
      q: search || undefined,
      sortBy,
      order,
    },
    signal,
  })

  if (filterLocally) {
    const recipes = data.recipes.filter((recipe) => (
      (!tag || recipe.tags.some((value) => value.toLowerCase() === tag)) &&
      (!mealType || recipe.mealType.some((value) => (
        normalizeRecipeMealType(value).toLowerCase() === mealType
      )))
    ))

    return {
      items: (limit === 0 ? recipes.slice(offset) : recipes.slice(offset, offset + limit))
        .map(mapRecipe),
      total: recipes.length,
      limit,
      offset,
    }
  }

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
