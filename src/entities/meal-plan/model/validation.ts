import { MEAL_TYPES } from './types'
import type { MealPlanErrors, MealPlanInput } from './types'

export function getMealPlanErrors(input: MealPlanInput): MealPlanErrors {
  const errors: MealPlanErrors = {}

  if (!Number.isSafeInteger(input.recipeId) || input.recipeId <= 0) {
    errors.recipeId = 'Choose a recipe'
  }

  const date = new Date(input.date + 'T00:00:00.000Z')
  if (
    !/^\d{4}-\d{2}-\d{2}$/.test(input.date) ||
    Number.isNaN(date.getTime()) ||
    date.toISOString().slice(0, 10) !== input.date
  ) {
    errors.date = 'Enter a valid date'
  }

  if (!MEAL_TYPES.some((meal) => meal.value === input.mealType)) {
    errors.mealType = 'Choose a meal type'
  }

  if (!Number.isSafeInteger(input.portions) || input.portions <= 0) {
    errors.portions = 'Portions must be a positive whole number'
  }

  if ((input.note?.trim().length ?? 0) > 500) {
    errors.note = 'Keep the note within 500 characters'
  }

  return errors
}
