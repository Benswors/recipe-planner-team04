export interface RecipeDto {
  id: number
  name: string
  image: string
  ingredients: string[]
  instructions: string[]
  prepTimeMinutes: number
  cookTimeMinutes: number
  servings: number
  difficulty: 'Easy' | 'Medium' | 'Hard'
  cuisine: string
  caloriesPerServing: number
  tags: string[]
  userId: number
  rating: number
  reviewCount: number
  mealType: string[]
}

export interface RecipeListDto {
  recipes: RecipeDto[]
  total: number
  skip: number
  limit: number
}
