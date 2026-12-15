export const RECIPE_PAGE_SIZE = 12

export const RECIPE_SORT_OPTIONS = [
  { value: 'default', label: 'Recommended' },
  { value: 'name-asc', label: 'Name: A to Z', sortBy: 'name', order: 'asc' },
  { value: 'name-desc', label: 'Name: Z to A', sortBy: 'name', order: 'desc' },
  { value: 'rating-desc', label: 'Highest rated', sortBy: 'rating', order: 'desc' },
] as const

export type RecipeSort = (typeof RECIPE_SORT_OPTIONS)[number]['value']

export const RECIPE_MEAL_TYPES = [
  'Breakfast', 'Lunch', 'Dinner', 'Snack', 'Dessert', 'Side Dish', 'Appetizer', 'Beverage',
] as const

export function normalizeRecipeMealType(value: string): string {
  return value.toLowerCase() === 'snacks' ? 'Snack' : value
}
