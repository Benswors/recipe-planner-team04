export type RecipeDifficulty = 'easy' | 'medium' | 'hard'

export interface Recipe {
  id: number
  name: string
  imageUrl: string
  ingredients: string[]
  steps: string[]
  prepTimeMinutes: number
  cookTimeMinutes: number
  totalTimeMinutes: number
  servings: number
  difficulty: RecipeDifficulty
  cuisine: string
  tags: string[]
  mealTypes: string[]
  rating: number
  reviewCount: number
}

export interface RecipePage {
  items: Recipe[]
  total: number
  limit: number
  offset: number
}
