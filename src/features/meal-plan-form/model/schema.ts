import { z } from 'zod'
import type { TypedSchema } from 'vee-validate'
import { getMealPlanErrors, MEAL_TYPES } from '@/entities/meal-plan'
import type { MealPlanInput, MealType } from '@/entities/meal-plan'

const mealTypes = MEAL_TYPES.map((meal) => meal.value) as [MealType, ...MealType[]]

export function createMealPlanValues(initial: Partial<MealPlanInput> = {}): MealPlanInput {
  const today = new Date()
  const date = [
    today.getFullYear(),
    String(today.getMonth() + 1).padStart(2, '0'),
    String(today.getDate()).padStart(2, '0'),
  ].join('-')

  return {
    recipeId: 0,
    date,
    mealType: 'breakfast',
    portions: 1,
    note: '',
    ...initial,
  }
}

export function createMealPlanSchema(recipeIds: readonly number[]) {
  return z.object({
    recipeId: z.number({ error: 'Choose a recipe' }),
    date: z.string(),
    mealType: z.enum(mealTypes, { error: 'Choose a meal type' }),
    portions: z.number({ error: 'Enter a whole number of portions' }),
    note: z.string().trim().default(''),
  }).superRefine((values, context) => {
    for (const [field, message] of Object.entries(getMealPlanErrors(values))) {
      context.addIssue({ code: 'custom', path: [field], message })
    }

    if (values.recipeId > 0 && !recipeIds.includes(values.recipeId)) {
      context.addIssue({
        code: 'custom',
        path: ['recipeId'],
        message: 'Choose an available recipe',
      })
    }
  })
}

export function createMealPlanValidationSchema(
  recipeIds: readonly number[],
): TypedSchema<MealPlanInput, MealPlanInput> {
  const schema = createMealPlanSchema(recipeIds)

  return {
    __type: 'VVTypedSchema',
    async parse(values) {
      const result = schema.safeParse(values)
      if (result.success) return { value: result.data, errors: [] }

      return {
        errors: result.error.issues.map((issue) => ({
          path: issue.path.join('.'),
          errors: [issue.message],
        })),
      }
    },
  }
}
