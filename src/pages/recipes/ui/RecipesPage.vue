<script setup lang="ts">
import { computed, ref } from 'vue'
import { RecipeList } from '@/widgets/recipe-list'
import { RecipeSearch } from '@/features/search-recipes'
import { RecipeFilters } from '@/features/filter-recipes'
import type { RecipeFilterValues } from '@/features/filter-recipes'
import { RECIPE_PAGE_SIZE, RECIPE_MEAL_TYPES, useRecipes } from '@/entities/recipe'
import { UiButton, UiDialog, UiRequestState } from '@/shared/ui'
import { useCatalogQuery } from '../model/useCatalogQuery'

import { SaveRecipeButton } from '@/features/save-recipe'

defineOptions({ name: 'RecipesPage' })

const { query, search, submitSearch, applyFilters, resetFilters } = useCatalogQuery()
const filtersOpen = ref(false)
const filterValues = computed(() => ({ tag: query.value.tag, mealType: query.value.mealType }))
const filterCount = computed(() => (
  Number(Boolean(query.value.tag)) + Number(Boolean(query.value.mealType))
))
const activeFilters = computed(() => [
  query.value.search ? 'Search: ' + query.value.search : '',
  query.value.tag ? 'Tag: ' + query.value.tag : '',
  query.value.mealType ? 'Meal: ' + query.value.mealType : '',
].filter(Boolean))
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

function filterRecipes(values: RecipeFilterValues) {
  applyFilters(values)
  filtersOpen.value = false
}

function toggleMeal(mealType: string) {
  applyFilters({
    tag: query.value.tag,
    mealType: query.value.mealType === mealType ? '' : mealType,
  })
}
</script>

<template>
  <div class="recipe-catalog">
    <section class="recipe-catalog__hero">
      <h1 class="page-title recipe-catalog__title">
        Recipes
      </h1>
      <div class="recipe-catalog__search-tools">
        <RecipeSearch
          v-model="search"
          @submit="submitSearch"
        />
        <UiButton
          class="recipe-catalog__filter-toggle"
          variant="secondary"
          :aria-expanded="filtersOpen"
          @click="filtersOpen = true"
        >
          <svg
            viewBox="0 0 24 24"
            fill="currentColor"
            aria-hidden="true"
          >
            <path d="M3 5h18l-7 8v5l-4 2v-7z" />
          </svg>
          Filters{{ filterCount ? ' (' + filterCount + ')' : '' }}
        </UiButton>
      </div>
    </section>

    <section
      class="recipe-catalog__meal-types"
      aria-label="Filter by meal"
    >
      <button
        v-for="meal in RECIPE_MEAL_TYPES"
        :key="meal"
        type="button"
        class="recipe-catalog__meal"
        :class="{ 'recipe-catalog__meal--active': query.mealType === meal }"
        :aria-pressed="query.mealType === meal"
        @click="toggleMeal(meal)"
      >
        {{ meal }}
      </button>
    </section>
    <div
      v-if="activeFilters.length"
      class="recipe-catalog__selection"
    >
      <p
        class="recipe-catalog__selection-text"
        role="status"
      >
        {{ activeFilters.join(' · ') }}
      </p>
      <UiButton
        label="Clear all"
        variant="secondary"
        @click="resetFilters"
      />
    </div>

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
          @click="resetFilters"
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
    <UiDialog
      v-model:open="filtersOpen"
      title="Filter recipes"
    >
      <RecipeFilters
        v-if="filtersOpen"
        :value="filterValues"
        @apply="filterRecipes"
      />
    </UiDialog>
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

  &__search-tools {
    display: flex;
    align-items: center;
    max-width: 840px;
    margin-inline: auto;
    gap: 12px;
  }

  &__filter-toggle {
    flex: none;
    min-height: 58px;
    border-color: var(--color-border);
    color: var(--color-header);

    &:enabled:hover { background: var(--color-olive); }
    svg { width: 20px; height: 20px; }
  }

  &__meal-types {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    margin-bottom: 32px;
    gap: 10px;
  }

  &__meal {
    padding: 6px 20px;
    border: 1px solid var(--color-border);
    border-radius: var(--radius-pill);
    background: var(--color-surface);
    color: var(--color-text);
    font-weight: 600;
    cursor: pointer;

    &:hover { border-color: var(--color-olive); }
    &--active { background: var(--color-forest); color: var(--color-header); }
  }

  &__selection {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 24px;
    gap: 12px;
  }

  &__selection-text { margin: 0; color: var(--color-muted); overflow-wrap: anywhere; }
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

@media (max-width: 540px) {
  .recipe-catalog {
    &__search-tools { flex-wrap: wrap; justify-content: center; }
    &__filter-toggle { min-height: 44px; }
    &__meal { padding-inline: 14px; font-size: 16px; }
  }
}
</style>
