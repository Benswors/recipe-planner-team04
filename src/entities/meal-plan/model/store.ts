import { ref } from 'vue'
import { defineStore } from 'pinia'
import { MEAL_TYPES } from './types'
import type { MealPlanEntry, MealPlanInput } from './types'
import { getMealPlanErrors } from './validation'

function prepareInput(input: MealPlanInput) {
  const error = Object.values(getMealPlanErrors(input))[0]
  if (error) throw new Error(error)

  return {
    recipeId: input.recipeId,
    date: input.date,
    mealType: input.mealType,
    portions: input.portions,
    note: input.note?.trim() ?? '',
  }
}

function restoreEntries(value: unknown): MealPlanEntry[] {
  if (!Array.isArray(value)) return []

  const entries: MealPlanEntry[] = []
  const ids = new Set<string>()

  for (const item of value) {
    if (typeof item !== 'object' || item === null) continue
    const entry: Record<string, unknown> = item
    const mealType = MEAL_TYPES.find((meal) => meal.value === entry.mealType)?.value

    if (
      typeof entry.id !== 'string' || !entry.id.trim() || ids.has(entry.id) ||
      typeof entry.recipeId !== 'number' || typeof entry.date !== 'string' ||
      !mealType || typeof entry.portions !== 'number' ||
      (entry.note !== undefined && typeof entry.note !== 'string')
    ) continue

    const input: MealPlanInput = {
      recipeId: entry.recipeId,
      date: entry.date,
      mealType,
      portions: entry.portions,
      note: entry.note,
    }

    if (Object.keys(getMealPlanErrors(input)).length) continue
    entries.push({ id: entry.id, ...prepareInput(input) })
    ids.add(entry.id)
  }

  return entries
}

export const useMealPlanStore = defineStore('meal-plan', () => {
  const entries = ref<MealPlanEntry[]>([])

  function addEntry(input: MealPlanInput): string {
    const values = prepareInput(input)
    const id = crypto.randomUUID()
    entries.value.push({ id, ...values })
    return id
  }

  function updateEntry(id: string, input: MealPlanInput) {
    const index = entries.value.findIndex((entry) => entry.id === id)
    if (index === -1) throw new Error('Meal plan entry not found')
    entries.value[index] = { id, ...prepareInput(input) }
  }

  function removeEntry(id: string) {
    entries.value = entries.value.filter((entry) => entry.id !== id)
  }

  return { entries, addEntry, updateEntry, removeEntry }
}, {
  persist: {
    key: 'recipe-planner:meal-plan',
    pick: ['entries'],
    serializer: {
      serialize: JSON.stringify,
      deserialize(value) {
        try {
          const data: unknown = JSON.parse(value)
          const entries = typeof data === 'object' && data !== null && 'entries' in data
            ? restoreEntries(data.entries)
            : []
          return { entries }
        } catch {
          return { entries: [] }
        }
      },
    },
  },
})
