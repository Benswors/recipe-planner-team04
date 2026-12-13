export const MEAL_TYPES = [
  { value: 'breakfast', label: 'Breakfast' },
  { value: 'lunch', label: 'Lunch' },
  { value: 'dinner', label: 'Dinner' },
  { value: 'snack', label: 'Snack' },
] as const

export type MealType = (typeof MEAL_TYPES)[number]['value']

export interface MealPlanInput {
  recipeId: number
  date: string
  mealType: MealType
  portions: number
  note?: string
}

export interface MealPlanEntry extends MealPlanInput {
  id: string
  note: string
}

export type MealPlanErrors = Partial<Record<keyof MealPlanInput, string>>
