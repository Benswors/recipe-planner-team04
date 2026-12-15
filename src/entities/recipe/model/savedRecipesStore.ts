import { ref } from 'vue'
import { defineStore } from 'pinia'

function isRecipeId(value: unknown): value is number {
  return typeof value === 'number' && Number.isSafeInteger(value) && value > 0
}

function restoreRecipeIds(value: string): { recipeIds: number[] } {
  try {
    const data: unknown = JSON.parse(value)
    if (
      typeof data === 'object' && data !== null &&
      'recipeIds' in data && Array.isArray(data.recipeIds)
    ) {
      return { recipeIds: [...new Set(data.recipeIds.filter(isRecipeId))] }
    }
  } catch {
    return { recipeIds: [] }
  }

  return { recipeIds: [] }
}

export const useSavedRecipesStore = defineStore('saved-recipes', () => {
  const recipeIds = ref<number[]>([])

  function isSaved(recipeId: number): boolean {
    return recipeIds.value.includes(recipeId)
  }

  function saveRecipe(recipeId: number) {
    if (!isRecipeId(recipeId)) {
      throw new RangeError('Recipe ID must be a positive integer')
    }
    if (!isSaved(recipeId)) recipeIds.value.push(recipeId)
  }

  function removeRecipe(recipeId: number) {
    recipeIds.value = recipeIds.value.filter((id) => id !== recipeId)
  }

  return { recipeIds, isSaved, saveRecipe, removeRecipe }
}, {
  persist: {
    key: 'recipe-planner:saved-recipes',
    pick: ['recipeIds'],
    serializer: {
      serialize: JSON.stringify,
      deserialize: restoreRecipeIds,
    },
  },
})
