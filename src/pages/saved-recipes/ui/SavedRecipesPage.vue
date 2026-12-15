<script setup lang="ts">
import { RouterLink } from 'vue-router'
import { RecipeList } from '@/widgets/recipe-list'
import { SaveRecipeButton } from '@/features/save-recipe'
import { useSavedRecipes, useSavedRecipesStore } from '@/entities/recipe'
import { UiButton, UiNotice, UiRequestState } from '@/shared/ui'

defineOptions({ name: 'SavedRecipesPage' })

const store = useSavedRecipesStore()
const { data: recipes, loading, error, missingIds, refresh } = useSavedRecipes(() => store.recipeIds)

function removeUnavailable() {
  for (const id of missingIds.value) store.removeRecipe(id)
}
</script>

<template>
  <div class="saved-recipes">
    <header class="saved-recipes__header">
      <h1 class="page-title">
        Favorites
      </h1>
      <p class="saved-recipes__intro">
        Your recipes, ready for the next meal.
      </p>
      <p
        v-if="store.recipeIds.length"
        class="saved-recipes__count"
        role="status"
      >
        {{ store.recipeIds.length }} saved {{ store.recipeIds.length === 1 ? 'recipe' : 'recipes' }}
      </p>
    </header>

    <UiRequestState
      v-if="!store.recipeIds.length"
      status="empty"
      title="Your favorites start here"
      description="Save recipes you like and find them here whenever you need a little inspiration."
    >
      <RouterLink
        class="saved-recipes__link"
        :to="{ name: 'recipes' }"
      >
        Browse recipes
      </RouterLink>
    </UiRequestState>
    <UiRequestState
      v-else-if="loading"
      status="loading"
      title="Loading your favorites…"
    />
    <template v-else>
      <div
        v-if="error"
        class="saved-recipes__notice"
      >
        <UiNotice
          :message="error"
          tone="error"
        />
        <UiButton
          label="Try again"
          variant="secondary"
          @click="refresh"
        />
      </div>
      <div
        v-if="missingIds.length"
        class="saved-recipes__notice"
      >
        <p
          class="saved-recipes__unavailable"
          role="status"
        >
          {{ missingIds.length }} saved {{ missingIds.length === 1 ? 'recipe is' : 'recipes are' }}
          no longer available.
        </p>
        <UiButton
          label="Remove unavailable recipes"
          variant="secondary"
          @click="removeUnavailable"
        />
      </div>
      <RecipeList
        v-if="recipes.length"
        :recipes="recipes"
      >
        <template #overlay="{ recipe }">
          <SaveRecipeButton
            :recipe-id="recipe.id"
            :recipe-name="recipe.name"
            icon-only
          />
        </template>
        <template #actions="{ recipe }">
          <RouterLink
            class="saved-recipes__link"
            :to="{ name: 'meal-plan', query: { recipeId: String(recipe.id) } }"
          >
            Add to meal plan
          </RouterLink>
        </template>
      </RecipeList>
    </template>
  </div>
</template>

<style scoped lang="scss">
.saved-recipes {
  &__header {
    margin-bottom: 40px;
    text-align: center;
  }

  &__intro {
    margin: 16px 0 0;
    color: var(--color-muted);
  }

  &__count {
    margin: 12px 0 0;
    color: var(--color-olive);
    font-size: 16px;
  }

  &__notice {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 24px;
    gap: 16px;
  }

  &__unavailable {
    margin: 0;
    color: var(--color-muted);
  }

  &__link {
    display: inline-flex;
    min-height: 44px;
    align-items: center;
    justify-content: center;
    padding: 8px 24px;
    border-radius: var(--radius-pill);
    background: var(--color-accent);
    font-weight: 600;
    text-align: center;
    text-decoration: none;

    @media (hover: hover) {
      &:hover {
        background: var(--color-accent-hover);
      }
    }
  }
}
</style>
