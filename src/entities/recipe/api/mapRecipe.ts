import { normalizeRecipeMealType } from '../model/catalog'
import type { Recipe } from '../model/types'
import type { RecipeDto } from './types'

const difficulties: Record<RecipeDto['difficulty'], Recipe['difficulty']> = {
  Easy: 'easy',
  Medium: 'medium',
  Hard: 'hard',
}

export function mapRecipe(dto: RecipeDto): Recipe {
  return {
    id: dto.id,
    name: dto.name,
    imageUrl: dto.image,
    ingredients: [...dto.ingredients],
    steps: [...dto.instructions],
    prepTimeMinutes: dto.prepTimeMinutes,
    cookTimeMinutes: dto.cookTimeMinutes,
    totalTimeMinutes: dto.prepTimeMinutes + dto.cookTimeMinutes,
    servings: dto.servings,
    difficulty: difficulties[dto.difficulty],
    cuisine: dto.cuisine,
    tags: [...dto.tags],
    mealTypes: [...new Set(dto.mealType.map(normalizeRecipeMealType))],
    rating: dto.rating,
    reviewCount: dto.reviewCount,
  }
}
