<script setup lang="ts">
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { RecipeList } from '@/widgets/recipe-list'
import { RecipeSearch } from '@/features/search-recipes'
import { RECIPE_PAGE_SIZE, useRecipes } from '@/entities/recipe'
import { UiButton, UiRequestState } from '@/shared/ui'
import { readCatalogQuery } from '../model/query'

import { SaveRecipeButton } from '@/features/save-recipe'

defineOptions({ name: 'RecipesPage' })

const route = useRoute()
const router = useRouter()
const query = computed(() => readCatalogQuery(route.query))
const options = computed(() => ({
  search: query.value.search,
  tag: query.value.tag,
  mealType: query.value.mealType,
  sortBy: query.value.sortBy,
  order: query.value.order,
  limit: RECIPE_PAGE_SIZE,
  offset: (query.value.page - 1) * RECIPE_PAGE_SIZE,
}))
const { data, loading, error, refresh } = useRecipes(options)
const hasFilters = computed(() => Boolean(
  query.value.search || query.value.tag || query.value.mealType || query.value.page > 1,
))

function searchRecipes(search: string) {
  void router.push({ query: { ...route.query, q: search || undefined, page: undefined } })
}

function resetSearch() {
  void router.push({ query: {} })
}
</script>

<template>
  <div class="recipe-catalog">
    <section class="recipe-catalog__hero">
      <h1 class="page-title recipe-catalog__title">
        Recipes
      </h1>
      <RecipeSearch
        :value="query.search"
        @submit="searchRecipes"
      />
    </section>

    <section
      class="recipe-catalog__results"
      aria-label="Recipes"
      :aria-busy="loading"
    >
      <UiRequestState
        v-if="loading"
        status="loading"
        title="Loading recipes…"
      />
      <UiRequestState
        v-else-if="error"
        status="error"
        title="Recipes are unavailable"
        :description="error"
        @retry="refresh"
      />
      <UiRequestState
        v-else-if="!data?.items.length"
        status="empty"
        title="No recipes found"
        description="Try another search or clear your selection."
      >
        <UiButton
          v-if="hasFilters"
          label="Show all recipes"
          variant="secondary"
          @click="resetSearch"
        />
      </UiRequestState>
      <RecipeList
        v-else
        :recipes="data.items"
      >
        <template #overlay="{ recipe }">
          <SaveRecipeButton
            :recipe-id="recipe.id"
            :recipe-name="recipe.name"
            icon-only
          />
        </template>
      </RecipeList>
    </section>
  </div>
</template>

<style scoped lang="scss">
.recipe-catalog {
  &__hero {
    margin: -48px calc(-1 * var(--page-gutter)) 48px;
    padding: 40px var(--page-gutter) 64px;
    border-radius: 0 0 50% 50% / 0 0 32px 32px;
    background: var(--color-forest);
    color: var(--color-header);
  }

  &__title { margin-bottom: 28px; }
  &__results { min-height: 320px; }
}

@media (max-width: 700px) {
  .recipe-catalog__hero {
    margin-top: -32px;
    margin-bottom: 32px;
    padding-block: 32px 48px;
  }
}
</style>
